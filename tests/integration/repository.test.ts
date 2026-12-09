import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { createPrismaProductRepository } from "@/lib/products/prisma-repository";
import { nameSortKey } from "@/lib/products/query";
import { MAX_INT32 } from "@/lib/products/validation";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/types";
import { NAME_FIXTURE, NAME_FIXTURE_EXPECTED_IDS, makeProduct } from "../fixtures";

const databaseUrl = process.env.DATABASE_URL_TEST ?? "postgresql://unused:unused@localhost:5432/unused_test";
const fixtureIds = NAME_FIXTURE.map(({ id }) => MAX_INT32 - 100 + id);


const DEMO_USER_ID = "lab08-demo-user";
const DEMO_CART_ID = "lab08-demo-cart";
const DEMO_ORDER_IDS = ["lab08-order-001", "lab08-order-002", "lab08-order-003", "lab08-order-004"];

if (process.env.DATABASE_URL_TEST) {
  const testDatabase = new URL(process.env.DATABASE_URL_TEST);
  const mainDatabase = process.env.DATABASE_URL_MAIN ?? process.env.DATABASE_URL;
  const main = mainDatabase ? new URL(mainDatabase) : null;
  const testName = decodeURIComponent(testDatabase.pathname.slice(1));
  const mainName = main ? decodeURIComponent(main.pathname.slice(1)) : null;
  if (!/^[a-zA-Z0-9_]+_test$/.test(testName) ||
    process.env.DATABASE_URL_TEST === mainDatabase ||
    testName === mainName) {
    throw new Error("Integration tests may only clean up their dedicated *_test database.");
  }
}

describe.skipIf(!process.env.DATABASE_URL_TEST)("Prisma product repository integration", () => {
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl! }),
  });
  const repository = createPrismaProductRepository(client);

  async function removeDemoOwnerFixture() {
    // Order -> User is ON DELETE RESTRICT, so orders go first; order items cascade.
    await client.order.deleteMany({ where: { userId: DEMO_USER_ID } });
    await client.cart.deleteMany({ where: { userId: DEMO_USER_ID } });
    await client.user.deleteMany({ where: { id: DEMO_USER_ID } });
  }

  async function createDemoOwnerFixture() {
    await removeDemoOwnerFixture();
    const createdAt = new Date("2026-10-01T00:00:00.000Z");
    await client.user.create({
      data: {
        id: DEMO_USER_ID,
        name: "Lab 08 demo user (test fixture)",
        email: "lab08-demo@example.invalid",
        emailVerified: true,
        createdAt,
        updatedAt: createdAt,
      },
    });
    await client.cart.create({
      data: {
        id: DEMO_CART_ID,
        userId: DEMO_USER_ID,
        items: {
          create: [
            { productId: 9, quantity: 1 },
            { productId: 2, quantity: 2 },
            { productId: 3, quantity: 1 },
          ],
        },
      },
    });

    const products = await client.product.findMany({ where: { id: { in: [1, 2, 3, 4] } } });
    const byId = new Map(products.map((product) => [product.id, product]));
    for (const [index, orderId] of DEMO_ORDER_IDS.entries()) {
      const productIds = index === 0 ? [1, 2] : [index + 1];
      const items = productIds.map((productId) => {
        const product = byId.get(productId);
        if (!product) throw new Error(`Catalog product ${productId} is missing; run the seed first.`);
        const unitPrice = BigInt(product.price);
        return {
          productId,
          productName: product.name,
          productCode: product.code,
          quantity: 1,
          unitPrice,
          lineTotal: unitPrice,
        };
      });
      await client.order.create({
        data: {
          id: orderId,
          orderNumber: `LAB08-2026-00${index + 1}`,
          userId: DEMO_USER_ID,
          status: "PENDING",
          totalAmount: items.reduce((sum, item) => sum + item.lineTotal, 0n),
          createdAt: new Date(createdAt.getTime() + index * 1000),
          items: { create: items },
        },
      });
    }
  }

  beforeAll(async () => {
    await client.$connect();
    await client.$transaction(async (transaction) => {
      for (const [code, name] of Object.entries(PRODUCT_TYPE_LABELS)) {
        await transaction.category.upsert({
          where: { code },
          create: { code, name },
          update: { name },
        });
      }

      await transaction.product.deleteMany({ where: { id: { in: fixtureIds } } });
      for (const [index, fixture] of NAME_FIXTURE.entries()) {
        const product = makeProduct({
          id: fixtureIds[index],
          name: fixture.name,
          type: index === 1 ? "gpu" : "cpu",
          amount: index % 2 === 0 ? 0 : 4,
          date: `2026-10-${String(index + 1).padStart(2, "0")}T10:20:30.${String(index).padStart(3, "0")}Z`,
        });
        await transaction.product.create({
          data: {
            id: product.id,
            code: product.code,
            name: product.name,
            description: product.description,
            image: product.image,
            price: product.price,
            amount: product.amount,
            date: new Date(product.date),
            nameSortKey: nameSortKey(product.name),
            categoryCode: product.type,
          },
        });
      }
    });
    await createDemoOwnerFixture();
  });

  afterAll(async () => {
    try {
      await removeDemoOwnerFixture();
      await client.product.deleteMany({ where: { id: { in: fixtureIds } } });
    } finally {
      await client.$disconnect();
    }
  });

  it("preserves UTF-8 name ordering, ties, Unicode normalization and exact timestamps", async () => {
    const products = await repository.getProducts({ sort: "name" });
    const fixtureProducts = products.filter((product) => fixtureIds.includes(product.id));
    expect(fixtureProducts.map(({ id }) => id)).toEqual(
      NAME_FIXTURE_EXPECTED_IDS.map((id) => MAX_INT32 - 100 + id),
    );
    expect(fixtureProducts[0].date).toBe("2026-10-02T10:20:30.001Z");
  });

  it("combines category and stock filters and keeps newest tie ordering", async () => {
    const products = await repository.getProducts({
      type: "cpu",
      stock: "unavailable",
      sort: "newest",
    });
    const fixtures = products.filter((product) => fixtureIds.includes(product.id));
    expect(fixtures.every((product) => product.type === "cpu" && product.amount === 0)).toBe(true);
    expect(fixtures.map(({ id }) => id)).toEqual([8, 5, 3, 2].map((id) => MAX_INT32 - 100 + id));
  });

  it("filters available stock and returns an empty list for a category without products", async () => {
    const available = await repository.getProducts({ type: "cpu", stock: "available" });
    const fixtures = available.filter((product) => fixtureIds.includes(product.id));
    expect(fixtures.every((product) => product.amount > 0)).toBe(true);
    expect(fixtures.map(({ id }) => id)).toEqual([4, 7, 6].map((id) => MAX_INT32 - 100 + id));
    expect(await repository.getProducts({ type: "disk", sort: "newest" })).toHaveLength(25);
  });

  it("returns null for missing or out-of-range ids without querying invalid ids", async () => {
    expect(await repository.getProductById(-1)).toBeNull();
    expect(await repository.getProductById(MAX_INT32 + 1)).toBeNull();
    expect(await repository.getProductById(Number.NaN)).toBeNull();
    expect(await repository.getProductById(MAX_INT32)).toBeNull();
  });

  it("keeps one demo cart and four stable orders with immutable purchase-price snapshots", async () => {
    const user = await client.user.findUniqueOrThrow({
      where: { id: DEMO_USER_ID },
      include: { cart: { include: { items: true } }, orders: { include: { items: true } } },
    });
    expect(user.email).toBe("lab08-demo@example.invalid");
    expect(user.emailVerified).toBe(true);
    expect(user.cart?.items).toHaveLength(3);
    expect(user.orders).toHaveLength(4);
    for (const order of user.orders) {
      expect(order.items.reduce((sum, item) => sum + item.lineTotal, 0n)).toBe(order.totalAmount);
    }
    const firstOrder = user.orders.find((order) => order.orderNumber === "LAB08-2026-001");
    expect(firstOrder).toBeDefined();
    const orderItem = firstOrder?.items.find((item) => item.productId === 1);
    expect(orderItem).toBeDefined();
    const originalPrice = (await client.product.findUniqueOrThrow({ where: { id: 1 } })).price;
    try {
      await client.product.update({ where: { id: 1 }, data: { price: originalPrice + 123 } });
      const unchangedSnapshot = await client.orderItem.findUniqueOrThrow({
        where: { orderId_productId: { orderId: firstOrder!.id, productId: 1 } },
      });
      expect(unchangedSnapshot.unitPrice).toBe(BigInt(originalPrice));
      expect(unchangedSnapshot.lineTotal).toBe(BigInt(originalPrice));
    } finally {
      await client.product.update({ where: { id: 1 }, data: { price: originalPrice } });
    }
  });

  it("enforces one cart per user and cascades cart deletion to cart items", async () => {
    await expect(
      client.cart.create({ data: { id: "lab08-duplicate-cart", userId: DEMO_USER_ID } }),
    ).rejects.toThrow();

    await client.user.create({
      data: {
        id: "lab08-cart-cascade-test",
        name: "Temporary cart test",
        email: "cart-cascade@example.invalid",
        emailVerified: false,
        createdAt: new Date("2026-10-01T00:00:00.000Z"),
        updatedAt: new Date("2026-10-01T00:00:00.000Z"),
      },
    });
    const cart = await client.cart.create({
      data: { id: "lab08-cascade-cart", userId: "lab08-cart-cascade-test" },
    });
    try {
      await client.cartItem.create({
        data: { cartId: cart.id, productId: fixtureIds[0], quantity: 1 },
      });
      await client.cart.delete({ where: { id: cart.id } });
      expect(await client.cartItem.count({ where: { cartId: cart.id } })).toBe(0);
    } finally {
      await client.cart.deleteMany({ where: { id: cart.id } });
      await client.user.deleteMany({ where: { id: "lab08-cart-cascade-test" } });
    }
  });

  it("allows persistent updates and relies on database constraints for invalid writes", async () => {
    const id = fixtureIds[0];
    // The rows the constraint checks target must exist, otherwise "rejects" would only
    // prove "record not found" instead of a CHECK/UNIQUE/FK violation.
    expect(await client.cartItem.count({ where: { cartId: DEMO_CART_ID, productId: 9 } })).toBe(1);
    expect(await client.orderItem.count({ where: { orderId: DEMO_ORDER_IDS[0], productId: 1 } })).toBe(1);

    await client.product.update({ where: { id }, data: { amount: 9 } });
    expect((await repository.getProductById(id))?.amount).toBe(9);
    await expect(client.product.update({ where: { id }, data: { amount: -1 } })).rejects.toThrow();
    await expect(client.product.update({ where: { id }, data: { price: -1 } })).rejects.toThrow();
    await expect(
      client.cartItem.update({
        where: { cartId_productId: { cartId: DEMO_CART_ID, productId: 9 } },
        data: { quantity: 0 },
      }),
    ).rejects.toThrow();
    await expect(
      client.cartItem.update({
        where: { cartId_productId: { cartId: DEMO_CART_ID, productId: 9 } },
        data: { quantity: 100 },
      }),
    ).rejects.toThrow();
    await expect(
      client.cartItem.create({
        data: { cartId: DEMO_CART_ID, productId: 9, quantity: 1 },
      }),
    ).rejects.toThrow();
    await expect(
      client.orderItem.update({
        where: { orderId_productId: { orderId: DEMO_ORDER_IDS[0], productId: 1 } },
        data: { quantity: 0 },
      }),
    ).rejects.toThrow();
    await expect(
      client.orderItem.update({
        where: { orderId_productId: { orderId: DEMO_ORDER_IDS[0], productId: 1 } },
        data: { unitPrice: -1n },
      }),
    ).rejects.toThrow();
    await expect(
      client.orderItem.update({
        where: { orderId_productId: { orderId: DEMO_ORDER_IDS[0], productId: 1 } },
        data: { lineTotal: 0n },
      }),
    ).rejects.toThrow();
    await expect(
      client.order.update({
        where: { id: DEMO_ORDER_IDS[0] },
        data: { orderNumber: "LAB08-2026-002" },
      }),
    ).rejects.toThrow();
    await expect(
      client.product.create({
        data: {
          id: 0,
          code: "ZEROID0001",
          name: "zero ID",
          description: "test",
          image: "/images/products/cpu.webp",
          price: 1,
          amount: 1,
          date: new Date("2026-01-01T00:00:00.000Z"),
          nameSortKey: "zero id",
          categoryCode: "cpu",
        },
      }),
    ).rejects.toThrow();
    await expect(
      client.product.create({
        data: {
          id: MAX_INT32 - 200,
          code: (await client.product.findUniqueOrThrow({ where: { id } })).code,
          name: "duplicate code",
          description: "test",
          image: "/images/products/cpu.webp",
          price: 1,
          amount: 1,
          date: new Date("2026-01-01T00:00:00.000Z"),
          nameSortKey: "duplicate code",
          categoryCode: "cpu",
        },
      }),
    ).rejects.toThrow();
    await expect(
      client.product.create({
        data: {
          id: MAX_INT32 - 201,
          code: "MISS1CAT01",
          name: "missing category",
          description: "test",
          image: "/images/products/cpu.webp",
          price: 1,
          amount: 1,
          date: new Date("2026-01-01T00:00:00.000Z"),
          nameSortKey: "missing category",
          categoryCode: "none",
        },
      }),
    ).rejects.toThrow();
    await expect(client.category.delete({ where: { code: "cpu" } })).rejects.toThrow();
    // Product 1 is referenced by an order item of the fixture order -> FK RESTRICT.
    await expect(client.product.delete({ where: { id: 1 } })).rejects.toThrow();
  });
});
