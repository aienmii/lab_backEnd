import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { createCartService } from "@/lib/cart/service";
import { MAX_INT32 } from "@/lib/products/validation";

const databaseUrl = process.env.DATABASE_URL_TEST;
if (databaseUrl) {
  const testDatabase = new URL(databaseUrl);
  const testName = decodeURIComponent(testDatabase.pathname.slice(1));
  if (!/^[a-zA-Z0-9_]+_test$/.test(testName)) {
    throw new Error("Cart workflow tests may only use a dedicated *_test database.");
  }
}

const userId = "lab08-workflow-test-user";
const otherUserId = "lab09-workflow-test-user-b";
const productIds = [MAX_INT32 - 1_000, MAX_INT32 - 999] as const;
const productCodes = ["WFLW000001", "WFLW000002"] as const;

describe.skipIf(!databaseUrl)("database-backed cart and checkout workflow", () => {
  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl! }) });
  const service = createCartService(client);

  beforeAll(async () => {
    await client.$connect();
    await client.user.upsert({
      where: { id: userId },
      create: {
        id: userId,
        name: "Użytkownik testowy koszyka",
        email: "lab08-workflow-test@example.invalid",
        emailVerified: false,
        createdAt: new Date("2026-10-01T00:00:00.000Z"),
        updatedAt: new Date("2026-10-01T00:00:00.000Z"),
      },
      update: {},
    });
    await client.user.upsert({
      where: { id: otherUserId },
      create: {
        id: otherUserId,
        name: "Drugi użytkownik testowy",
        email: "lab09-workflow-user-b@example.invalid",
        emailVerified: false,
        createdAt: new Date("2026-10-01T00:00:00.000Z"),
        updatedAt: new Date("2026-10-01T00:00:00.000Z"),
      },
      update: {},
    });
    for (const [index, productId] of productIds.entries()) {
      await client.product.upsert({
        where: { id: productId },
        create: {
          id: productId,
          code: productCodes[index],
          name: `Produkt testowy ${index + 1}`,
          description: "Produkt wyłącznie do testów integracyjnych.",
          image: "/images/products/cpu.webp",
          price: index === 0 ? 1_299 : 400,
          amount: index === 0 ? 8 : 5,
          date: new Date("2026-10-01T00:00:00.000Z"),
          nameSortKey: `produkt testowy ${index + 1}`,
          categoryCode: "cpu",
        },
        update: {
          code: productCodes[index],
          name: `Produkt testowy ${index + 1}`,
          price: index === 0 ? 1_299 : 400,
          amount: index === 0 ? 8 : 5,
        },
      });
    }
    await client.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  });

  beforeEach(async () => {
    await client.order.deleteMany({ where: { userId } });
    await client.order.deleteMany({ where: { userId: otherUserId } });
    await client.cartItem.deleteMany({ where: { cart: { userId } } });
    await client.cartItem.deleteMany({ where: { cart: { userId: otherUserId } } });
    for (const [index, productId] of productIds.entries()) {
      await client.product.update({
        where: { id: productId },
        data: {
          code: productCodes[index],
          name: `Produkt testowy ${index + 1}`,
          price: index === 0 ? 1_299 : 400,
          amount: index === 0 ? 8 : 5,
        },
      });
    }
  });

  afterAll(async () => {
    try {
      await client.order.deleteMany({ where: { userId } });
      await client.order.deleteMany({ where: { userId: otherUserId } });
      await client.cart.deleteMany({ where: { userId } });
      await client.cart.deleteMany({ where: { userId: otherUserId } });
      await client.user.deleteMany({ where: { id: userId } });
      await client.user.deleteMany({ where: { id: otherUserId } });
      await client.product.deleteMany({ where: { id: { in: [...productIds] } } });
    } finally {
      await client.$disconnect();
    }
  });

  it("adds a product to an empty cart and increments the existing row on a repeat add", async () => {
    expect((await service.getCart(userId)).items).toHaveLength(0);

    await service.addProduct(productIds[0], userId);
    expect((await service.getCart(userId)).items[0].quantity).toBe(1);

    await service.addProduct(productIds[0], userId);
    const { items } = await service.getCart(userId);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it("keeps each user's cart isolated when another user's product id is submitted", async () => {
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[1], otherUserId);

    await expect(
      service.updateItem(productIds[1], { type: "set", quantity: 2 }, userId),
    ).rejects.toMatchObject({ code: "ITEM_NOT_IN_CART" });
    await expect(
      service.updateItem(productIds[1], { type: "set", quantity: 2 }, otherUserId),
    ).resolves.toBe(2);
    await expect(
      service.updateItem(productIds[1], { type: "remove" }, userId),
    ).rejects.toMatchObject({ code: "ITEM_NOT_IN_CART" });
    expect((await service.getCart(userId)).items).toMatchObject([
      { productId: productIds[0], quantity: 1 },
    ]);
    expect((await service.getCart(otherUserId)).items).toMatchObject([
      { productId: productIds[1], quantity: 2 },
    ]);
  });

  it("handles two concurrent additions without losing an increment or overselling cart stock", async () => {
    await Promise.all([
      service.addProduct(productIds[0], userId),
      service.addProduct(productIds[0], userId),
    ]);
    expect((await service.getCart(userId)).items).toMatchObject([
      { productId: productIds[0], quantity: 2 },
    ]);

    await client.cartItem.deleteMany({ where: { cart: { userId } } });
    await client.product.update({ where: { id: productIds[0] }, data: { amount: 1 } });
    const attempts = await Promise.allSettled([
      service.addProduct(productIds[0], userId),
      service.addProduct(productIds[0], userId),
    ]);
    expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);
    expect((await service.getCart(userId)).items).toMatchObject([
      { productId: productIds[0], quantity: 1 },
    ]);
  });

  it("updates quantity, decreases by one, and removes an item", async () => {
    await service.addProduct(productIds[0], userId);
    await service.updateItem(productIds[0], { type: "set", quantity: 3 }, userId);
    expect((await service.getCart(userId)).items[0].quantity).toBe(3);

    await service.updateItem(productIds[0], { type: "decrease" }, userId);
    expect((await service.getCart(userId)).items[0].quantity).toBe(2);

    await service.updateItem(productIds[0], { type: "remove" }, userId);
    expect((await service.getCart(userId)).items).toHaveLength(0);
  });

  it("rejects malformed quantities, unavailable products, and nonexistent products", async () => {
    await expect(
      service.updateItem(productIds[0], { type: "set", quantity: 0 }, userId),
    ).rejects.toMatchObject({ code: "INVALID_QUANTITY" });
    await expect(
      service.updateItem(productIds[0], { type: "set", quantity: 100 }, userId),
    ).rejects.toMatchObject({ code: "INVALID_QUANTITY" });
    await expect(service.addProduct(MAX_INT32, userId)).rejects.toMatchObject({
      code: "PRODUCT_NOT_FOUND",
    });

    await client.product.update({ where: { id: productIds[0] }, data: { amount: 0 } });
    await expect(service.addProduct(productIds[0], userId)).rejects.toMatchObject({
      code: "PRODUCT_UNAVAILABLE",
    });
  });

  it("does not allow cart quantity to exceed stock", async () => {
    await client.product.update({ where: { id: productIds[0] }, data: { amount: 1 } });
    await service.addProduct(productIds[0], userId);

    await expect(service.addProduct(productIds[0], userId)).rejects.toMatchObject({
      code: "INSUFFICIENT_STOCK",
    });
    await expect(
      service.updateItem(productIds[0], { type: "set", quantity: 2 }, userId),
    ).rejects.toMatchObject({ code: "INSUFFICIENT_STOCK" });
    expect((await service.getCart(userId)).items[0].quantity).toBe(1);
  });

  it("allows an over-stocked item to be reduced after inventory drops to zero", async () => {
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[0], userId);
    await client.product.update({ where: { id: productIds[0] }, data: { amount: 0 } });

    await expect(
      service.updateItem(productIds[0], { type: "decrease" }, userId),
    ).resolves.toBe(1);
    await expect(
      service.updateItem(productIds[0], { type: "set", quantity: 1 }, userId),
    ).rejects.toMatchObject({ code: "INSUFFICIENT_STOCK" });
  });

  it("enforces the quantity range in PostgreSQL even when application validation is bypassed", async () => {
    await service.addProduct(productIds[0], userId);
    const cart = await client.cart.findUniqueOrThrow({ where: { userId } });

    await expect(
      client.$executeRaw`
        UPDATE "CartItem" SET "quantity" = 0
        WHERE "cartId" = ${cart.id} AND "productId" = ${productIds[0]}
      `,
    ).rejects.toThrow();
    await expect(
      client.$executeRaw`
        UPDATE "CartItem" SET "quantity" = 100
        WHERE "cartId" = ${cart.id} AND "productId" = ${productIds[0]}
      `,
    ).rejects.toThrow();
    expect((await service.getCart(userId)).items[0].quantity).toBe(1);
  });

  it("calculates totals from current integer prices", async () => {
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[1], userId);

    expect((await service.getCart(userId)).total).toBe(2_998n);
  });

  it("checks out atomically, decrements stock, clears the cart, and preserves snapshots", async () => {
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[1], userId);

    const checkout = await service.checkout(userId, randomUUID());
    const order = await client.order.findUniqueOrThrow({
      where: { id: checkout.orderId },
      include: { items: { orderBy: { productId: "asc" } } },
    });
    expect(order.orderNumber).toBe(checkout.orderNumber);
    expect(order.status).toBe("PENDING");
    expect(order.totalAmount).toBe(2_998n);
    expect(order.items).toMatchObject([
      {
        productId: productIds[0],
        productName: "Produkt testowy 1",
        productCode: productCodes[0],
        quantity: 2,
        unitPrice: 1_299n,
        lineTotal: 2_598n,
      },
      {
        productId: productIds[1],
        productName: "Produkt testowy 2",
        productCode: productCodes[1],
        quantity: 1,
        unitPrice: 400n,
        lineTotal: 400n,
      },
    ]);
    expect((await service.getCart(userId)).items).toHaveLength(0);
    expect(await client.order.count({ where: { userId } })).toBe(1);
    expect((await client.product.findUniqueOrThrow({ where: { id: productIds[0] } })).amount).toBe(6);
    expect((await client.product.findUniqueOrThrow({ where: { id: productIds[1] } })).amount).toBe(4);

    await client.product.update({
      where: { id: productIds[0] },
      data: { name: "Nazwa po zakupie", code: "WFLW000003", price: 9_999 },
    });
    const unchangedItem = await client.orderItem.findUniqueOrThrow({
      where: { orderId_productId: { orderId: order.id, productId: productIds[0] } },
    });
    expect(unchangedItem).toMatchObject({
      productName: "Produkt testowy 1",
      productCode: productCodes[0],
      unitPrice: 1_299n,
      lineTotal: 2_598n,
    });
  });

  it("rejects empty checkouts and leaves no order", async () => {
    await expect(service.checkout(userId, randomUUID())).rejects.toMatchObject({ code: "EMPTY_CART" });
    expect(await client.order.count({ where: { userId } })).toBe(0);
  });

  it("verifies the owner account exists before checkout", async () => {
    await expect(service.checkout("lab08-missing-user", randomUUID())).rejects.toMatchObject({
      code: "USER_NOT_FOUND",
    });
  });

  it("rejects stale stock without decrementing inventory or clearing the cart", async () => {
    await service.addProduct(productIds[0], userId);
    await service.addProduct(productIds[0], userId);
    await client.product.update({ where: { id: productIds[0] }, data: { amount: 1 } });

    await expect(service.checkout(userId, randomUUID())).rejects.toMatchObject({
      code: "INSUFFICIENT_STOCK",
    });
    expect(await client.order.count({ where: { userId } })).toBe(0);
    expect((await service.getCart(userId)).items[0].quantity).toBe(2);
    expect((await client.product.findUniqueOrThrow({ where: { id: productIds[0] } })).amount).toBe(1);
  });

  it("rolls back order creation and stock changes when order-item persistence fails", async () => {
    await service.addProduct(productIds[0], userId);
    const startingStock = (await client.product.findUniqueOrThrow({
      where: { id: productIds[0] },
    })).amount;
    await client.$executeRawUnsafe(`
      CREATE FUNCTION "lab08_fail_order_item_insert"() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW."productId" = ${productIds[0]} THEN
          RAISE EXCEPTION 'intentional workflow rollback test';
        END IF;
        RETURN NEW;
      END;
      $$;
    `);
    await client.$executeRawUnsafe(`
      CREATE TRIGGER "lab08_fail_order_item_insert"
      BEFORE INSERT ON "OrderItem"
      FOR EACH ROW EXECUTE FUNCTION "lab08_fail_order_item_insert"();
    `);
    try {
      await expect(service.checkout(userId, randomUUID())).rejects.toThrow();
      expect(await client.order.count({ where: { userId } })).toBe(0);
      expect((await client.product.findUniqueOrThrow({ where: { id: productIds[0] } })).amount).toBe(
        startingStock,
      );
      expect((await service.getCart(userId)).items).toHaveLength(1);
    } finally {
      await client.$executeRawUnsafe(
        `DROP TRIGGER IF EXISTS "lab08_fail_order_item_insert" ON "OrderItem"`,
      );
      await client.$executeRawUnsafe(
        `DROP FUNCTION IF EXISTS "lab08_fail_order_item_insert"()`,
      );
    }
  });

  it("does not create duplicate orders for concurrent duplicate checkout submissions", async () => {
    await service.addProduct(productIds[0], userId);
    const checkoutKey = randomUUID();
    const results = await Promise.allSettled([
      service.checkout(userId, checkoutKey),
      service.checkout(userId, checkoutKey),
    ]);
    const fulfilled = results.filter(
      (result): result is PromiseFulfilledResult<Awaited<ReturnType<typeof service.checkout>>> =>
        result.status === "fulfilled",
    );
    expect(fulfilled).toHaveLength(2);
    expect(fulfilled[0].value).toEqual(fulfilled[1].value);
    expect(await client.order.count({ where: { userId } })).toBe(1);
    expect((await service.getCart(userId)).items).toHaveLength(0);
    expect((await client.product.findUniqueOrThrow({ where: { id: productIds[0] } })).amount).toBe(7);
  });

  it("returns the existing order for a retried key without checking out later cart contents", async () => {
    await service.addProduct(productIds[0], userId);
    const checkoutKey = randomUUID();
    const first = await service.checkout(userId, checkoutKey);
    await service.addProduct(productIds[0], userId);

    const retry = await service.checkout(userId, checkoutKey);

    expect(retry).toEqual(first);
    expect(await client.order.count({ where: { userId } })).toBe(1);
    expect((await service.getCart(userId)).items[0].quantity).toBe(1);
    expect((await client.product.findUniqueOrThrow({ where: { id: productIds[0] } })).amount).toBe(7);
  });
});
