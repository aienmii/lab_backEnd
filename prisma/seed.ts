import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { nameSortKey } from "../lib/products/query";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPES } from "../lib/products/types";
import { validateProducts } from "../lib/products/validation";
import { DEMO_USER } from "../lib/demo-user";
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before seeding.");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function seed() {
  const file = path.join(process.cwd(), "data", "products.json");
  const products = validateProducts(JSON.parse(await readFile(file, "utf8")));
  if (products.length !== 100) {
    throw new Error(`Expected exactly 100 demo products, received ${products.length}.`);
  }
  const categories = new Set(products.map((product) => product.type));
  if (PRODUCT_TYPES.some((type) => !categories.has(type))) {
    throw new Error("Demo products must include all four product categories.");
  }
  const productsById = new Map(products.map((product) => [product.id, product]));
  const demoOrders = [
    { id: "lab08-order-001", orderNumber: "LAB08-2026-001", status: "PAID" as const, date: "2026-10-10T09:00:00.000Z", items: [[1, 1], [3, 2]] },
    { id: "lab08-order-002", orderNumber: "LAB08-2026-002", status: "SHIPPED" as const, date: "2026-10-12T11:30:00.000Z", items: [[2, 1], [4, 1]] },
    { id: "lab08-order-003", orderNumber: "LAB08-2026-003", status: "PENDING" as const, date: "2026-10-14T15:15:00.000Z", items: [[5, 2], [6, 1]] },
    { id: "lab08-order-004", orderNumber: "LAB08-2026-004", status: "CANCELLED" as const, date: "2026-10-16T08:45:00.000Z", items: [[7, 1], [8, 3]] },
  ];

  await prisma.$transaction(async (transaction) => {
    for (const [code, name] of Object.entries(PRODUCT_TYPE_LABELS)) {
      await transaction.category.upsert({
        where: { code },
        create: { code, name },
        update: { name },
      });
    }

    await transaction.user.upsert({
      where: { id: DEMO_USER.id },
      create: {
        ...DEMO_USER,
        createdAt: new Date("2026-10-01T00:00:00.000Z"),
        updatedAt: new Date("2026-10-01T00:00:00.000Z"),
      },
      update: {
        name: DEMO_USER.name,
        email: DEMO_USER.email,
        emailVerified: DEMO_USER.emailVerified,
        image: DEMO_USER.image,
      },
    });

    for (const product of products) {
      const data = {
        code: product.code,
        name: product.name,
        description: product.description,
        image: product.image,
        price: product.price,
        amount: product.amount,
        date: new Date(product.date),
        nameSortKey: nameSortKey(product.name),
        categoryCode: product.type,
      };
      await transaction.product.upsert({
        where: { id: product.id },
        create: { id: product.id, ...data },
        update: data,
      });
    }

    const cart = await transaction.cart.upsert({
      where: { userId: DEMO_USER.id },
      create: { id: "lab08-demo-cart", userId: DEMO_USER.id },
      update: {},
    });
    await transaction.cartItem.deleteMany({ where: { cartId: cart.id } });
    await transaction.cartItem.createMany({
      data: [
        { cartId: cart.id, productId: 9, quantity: 1 },
        { cartId: cart.id, productId: 10, quantity: 2 },
        { cartId: cart.id, productId: 11, quantity: 1 },
      ],
    });

    for (const order of demoOrders) {
      const items = order.items.map(([productId, quantity]) => {
        const product = productsById.get(productId);
        if (!product) throw new Error(`Demo order references missing product ${productId}.`);
        const unitPrice = BigInt(product.price);
        return {
          productId,
          productName: product.name,
          productCode: product.code,
          quantity,
          unitPrice,
          lineTotal: unitPrice * BigInt(quantity),
        };
      });
      const totalAmount = items.reduce((total, item) => total + item.lineTotal, 0n);
      const savedOrder = await transaction.order.upsert({
        where: { orderNumber: order.orderNumber },
        create: {
          id: order.id,
          orderNumber: order.orderNumber,
          userId: DEMO_USER.id,
          status: order.status,
          totalAmount,
          createdAt: new Date(order.date),
        },
        update: {
          userId: DEMO_USER.id,
          status: order.status,
          totalAmount,
          createdAt: new Date(order.date),
        },
      });
      await transaction.orderItem.deleteMany({ where: { orderId: savedOrder.id } });
      await transaction.orderItem.createMany({
        data: items.map((item) => ({ ...item, orderId: savedOrder.id })),
      });
    }
  });

  const [categoryCount, productCount, cartCount, cartItemCount, orderCount] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.cart.count({ where: { userId: DEMO_USER.id } }),
    prisma.cartItem.count({ where: { cart: { userId: DEMO_USER.id } } }),
    prisma.order.count({ where: { userId: DEMO_USER.id } }),
  ]);
  console.log(`Seed complete: ${categoryCount} categories, ${productCount} products, ${cartCount} demo cart, ${cartItemCount} cart items, and ${orderCount} demo orders.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Product seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
