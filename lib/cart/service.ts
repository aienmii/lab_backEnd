import { randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "@/lib/generated/prisma/client";

const MAX_INT32 = 2_147_483_647;
const MAX_CART_QUANTITY = 99;
const MAX_TRANSACTION_ATTEMPTS = 8;

export type CartMutation =
  | { type: "increase" }
  | { type: "decrease" }
  | { type: "set"; quantity: number }
  | { type: "remove" };

export class CartWorkflowError extends Error {
  constructor(
    public readonly code:
      | "USER_NOT_FOUND"
      | "PRODUCT_NOT_FOUND"
      | "PRODUCT_UNAVAILABLE"
      | "ITEM_NOT_IN_CART"
      | "INVALID_QUANTITY"
      | "INSUFFICIENT_STOCK"
      | "EMPTY_CART"
      | "INVALID_CHECKOUT_KEY",
    message: string,
  ) {
    super(message);
    this.name = "CartWorkflowError";
  }
}

function assertProductId(productId: number): void {
  if (!Number.isSafeInteger(productId) || productId < 1 || productId > MAX_INT32) {
    throw new CartWorkflowError("PRODUCT_NOT_FOUND", "Nie znaleziono takiego produktu.");
  }
}

function assertQuantity(quantity: number): void {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_CART_QUANTITY) {
    throw new CartWorkflowError(
      "INVALID_QUANTITY",
      `Ilość musi być liczbą całkowitą od 1 do ${MAX_CART_QUANTITY}.`,
    );
  }
}

function isRetryableTransactionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2034" || error.code === "P2002";
  }

  if (typeof error !== "object" || error === null || !("name" in error) || error.name !== "DriverAdapterError") {
    return false;
  }

  const cause = "cause" in error ? error.cause : null;
  return (
    typeof cause === "object" &&
    cause !== null &&
    "kind" in cause &&
    (cause.kind === "TransactionWriteConflict" || cause.kind === "UniqueConstraintViolation")
  );
}

async function serializable<T>(
  client: PrismaClient,
  operation: (transaction: Prisma.TransactionClient, attempt: number) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; attempt < MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      return await client.$transaction(
        (transaction) => operation(transaction, attempt),
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 5_000,
          timeout: 10_000,
        },
      );
    } catch (error) {
      if (!isRetryableTransactionError(error) || attempt === MAX_TRANSACTION_ATTEMPTS - 1) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 20 * (attempt + 1)));
    }
  }
  throw new Error("Transaction retry limit reached.");
}

function ensureQuantityFitsStock(quantity: number, stock: number): void {
  assertQuantity(quantity);
  if (quantity > stock) {
    throw new CartWorkflowError(
      "INSUFFICIENT_STOCK",
      "Dostępna liczba sztuk jest mniejsza niż wybrana ilość.",
    );
  }
}

export function createCartService(client: PrismaClient) {
  return {
    async getCart(userId: string) {
      const cart = await client.cart.findUnique({
        where: { userId },
        include: {
          items: {
            orderBy: { productId: "asc" },
            include: {
              product: {
                select: { id: true, name: true, code: true, image: true, price: true, amount: true },
              },
            },
          },
        },
      });
      const items = cart?.items ?? [];
      const total = items.reduce(
        (sum, item) => sum + BigInt(item.product.price) * BigInt(item.quantity),
        0n,
      );
      return { cart, items, total };
    },

    async addProduct(productId: number, userId: string) {
      assertProductId(productId);
      return serializable(client, async (transaction) => {
        const user = await transaction.user.findUnique({ where: { id: userId }, select: { id: true } });
        if (!user) {
          throw new CartWorkflowError("USER_NOT_FOUND", "Nie znaleziono konta właściciela koszyka.");
        }

        const product = await transaction.product.findUnique({
          where: { id: productId },
          select: { amount: true },
        });
        if (!product) {
          throw new CartWorkflowError("PRODUCT_NOT_FOUND", "Nie znaleziono takiego produktu.");
        }
        if (product.amount < 1) {
          throw new CartWorkflowError("PRODUCT_UNAVAILABLE", "Ten produkt jest obecnie niedostępny.");
        }

        const cart = await transaction.cart.upsert({
          where: { userId },
          create: { userId },
          update: {},
        });
        const key = { cartId_productId: { cartId: cart.id, productId } };
        const existing = await transaction.cartItem.findUnique({ where: key });
        const quantity = (existing?.quantity ?? 0) + 1;
        ensureQuantityFitsStock(quantity, product.amount);

        await transaction.cartItem.upsert({
          where: key,
          create: { cartId: cart.id, productId, quantity },
          update: { quantity },
        });
        await transaction.cart.update({
          where: { id: cart.id },
          data: { updatedAt: new Date() },
        });
        return quantity;
      });
    },

    async updateItem(productId: number, mutation: CartMutation, userId: string) {
      assertProductId(productId);
      if (mutation.type === "set") assertQuantity(mutation.quantity);

      return serializable(client, async (transaction) => {
        const item = await transaction.cartItem.findFirst({
          where: { productId, cart: { userId } },
          include: { cart: { select: { id: true } }, product: { select: { amount: true } } },
        });
        if (!item) {
          throw new CartWorkflowError("ITEM_NOT_IN_CART", "Tego produktu nie ma w koszyku.");
        }

        if (mutation.type === "remove") {
          await transaction.cartItem.delete({
            where: { cartId_productId: { cartId: item.cartId, productId } },
          });
          await transaction.cart.update({
            where: { id: item.cartId },
            data: { updatedAt: new Date() },
          });
          return null;
        }

        const quantity =
          mutation.type === "increase"
            ? item.quantity + 1
            : mutation.type === "decrease"
              ? item.quantity - 1
              : mutation.quantity;
        if (mutation.type === "decrease") {
          assertQuantity(quantity);
        } else {
          ensureQuantityFitsStock(quantity, item.product.amount);
        }

        await transaction.cartItem.update({
          where: { cartId_productId: { cartId: item.cartId, productId } },
          data: { quantity },
        });
        await transaction.cart.update({
          where: { id: item.cartId },
          data: { updatedAt: new Date() },
        });
        return quantity;
      });
    },

    async checkout(userId: string, checkoutKey: string) {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          checkoutKey,
        )
      ) {
        throw new CartWorkflowError("INVALID_CHECKOUT_KEY", "Nieprawidłowy identyfikator złożenia zamówienia.");
      }

      return serializable(client, async (transaction) => {
        const user = await transaction.user.findUnique({ where: { id: userId }, select: { id: true } });
        if (!user) {
          throw new CartWorkflowError("USER_NOT_FOUND", "Nie znaleziono konta właściciela koszyka.");
        }

        const existingOrder = await transaction.order.findUnique({
          where: { checkoutKey },
          select: { id: true, orderNumber: true, totalAmount: true, userId: true },
        });
        if (existingOrder) {
          if (existingOrder.userId !== userId) {
            throw new CartWorkflowError(
              "INVALID_CHECKOUT_KEY",
              "Nie można użyć identyfikatora innego zamówienia.",
            );
          }
          return {
            orderId: existingOrder.id,
            orderNumber: existingOrder.orderNumber,
            totalAmount: existingOrder.totalAmount,
          };
        }

        const cart = await transaction.cart.findUnique({
          where: { userId },
          include: {
            items: {
              orderBy: { productId: "asc" },
              include: {
                product: {
                  select: { id: true, name: true, code: true, image: true, price: true, amount: true },
                },
              },
            },
          },
        });
        if (!cart?.items.length) {
          throw new CartWorkflowError(
            "EMPTY_CART",
            "Koszyk jest pusty. Jeśli zamówienie zostało już złożone, znajdziesz je w historii zamówień.",
          );
        }

        const orderItems = cart.items.map(({ productId, quantity, product }) => {
          if (!product || product.id !== productId) {
            throw new CartWorkflowError(
              "PRODUCT_NOT_FOUND",
              "Jeden z produktów nie jest już dostępny. Odśwież koszyk i spróbuj ponownie.",
            );
          }
          ensureQuantityFitsStock(quantity, product.amount);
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
        const totalAmount = orderItems.reduce((sum, item) => sum + item.lineTotal, 0n);

        for (const item of orderItems) {
          const update = await transaction.product.updateMany({
            where: { id: item.productId, amount: { gte: item.quantity } },
            data: { amount: { decrement: item.quantity } },
          });
          if (update.count !== 1) {
            throw new CartWorkflowError(
              "INSUFFICIENT_STOCK",
              "Stan magazynowy właśnie się zmienił. Odśwież koszyk przed złożeniem zamówienia.",
            );
          }
        }

        const uuid = randomUUID().replaceAll("-", "").toUpperCase();
        const orderId = uuid;
        const orderNumber = `ZAM-${uuid.slice(0, 28)}`;
        const order = await transaction.order.create({
          data: {
            id: orderId,
            orderNumber,
            checkoutKey,
            userId,
            status: "PENDING",
            totalAmount,
            createdAt: new Date(),
          },
        });
        await transaction.orderItem.createMany({
          data: orderItems.map((item) => ({ ...item, orderId: order.id })),
        });
        await transaction.cartItem.deleteMany({ where: { cartId: cart.id } });
        await transaction.cart.update({
          where: { id: cart.id },
          data: { updatedAt: new Date() },
        });

        return { orderId: order.id, orderNumber: order.orderNumber, totalAmount };
      });
    },
  };
}
