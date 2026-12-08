"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { CartWorkflowError, type CartMutation } from "@/lib/cart/service";
import { cartService } from "@/lib/cart/server";
import { readCheckoutKey, readProductId, readQuantity } from "@/lib/cart/form-input";
import type { CartActionState } from "@/lib/cart/action-state";
import { getCurrentSession } from "@/lib/auth-session";

function errorState(error: unknown): CartActionState {
  if (error instanceof CartWorkflowError) return { error: error.message };
  console.error("Cart operation failed", error);
  return { error: "Nie udało się zapisać zmian. Spróbuj ponownie za chwilę." };
}

function revalidateCartAndProducts(productId?: number) {
  revalidatePath("/basket");
  revalidatePath("/product-list");
  if (productId !== undefined) revalidatePath(`/product-list/${productId}`);
}

export async function addProductAction(
  _previousState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const productId = readProductId(formData);
  if (productId === null) return { error: "Nieprawidłowy identyfikator produktu." };

  try {
    const session = await getCurrentSession();
    if (!session) return { error: "Zaloguj się, aby dodać produkt do własnego koszyka." };
    await cartService.addProduct(productId, session.user.id);
    revalidateCartAndProducts(productId);
    return { success: "Produkt dodano do koszyka." };
  } catch (error) {
    return errorState(error);
  }
}

export async function updateCartItemAction(
  _previousState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const productId = readProductId(formData);
  const intent = formData.get("intent");
  if (productId === null) return { error: "Nieprawidłowy identyfikator produktu." };

  let mutation: CartMutation;
  if (intent === "increase" || intent === "decrease" || intent === "remove") {
    mutation = { type: intent };
  } else if (intent === "set") {
    const quantity = readQuantity(formData);
    if (quantity === null) {
      return { error: "Podaj ilość będącą liczbą całkowitą od 1 do 99." };
    }
    mutation = { type: "set", quantity };
  } else {
    return { error: "Nieprawidłowa operacja koszyka." };
  }

  try {
    const session = await getCurrentSession();
    if (!session) return { error: "Zaloguj się, aby zmienić własny koszyk." };
    await cartService.updateItem(productId, mutation, session.user.id);
    revalidateCartAndProducts(productId);
    return { success: mutation.type === "remove" ? "Produkt usunięto z koszyka." : "Koszyk został zaktualizowany." };
  } catch (error) {
    return errorState(error);
  }
}

export async function checkoutAction(
  _previousState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  void _previousState;
  const checkoutKey = readCheckoutKey(formData);
  if (checkoutKey === null) {
    return { error: "Nieprawidłowy identyfikator zamówienia. Odśwież stronę i spróbuj ponownie." };
  }

  try {
    const session = await getCurrentSession();
    if (!session) return { error: "Zaloguj się, aby złożyć zamówienie z własnego koszyka." };
    const order = await cartService.checkout(session.user.id, checkoutKey);
    revalidatePath("/basket");
    revalidatePath("/order-history");
    revalidatePath("/product-list");
    return {
      success: `Zamówienie ${order.orderNumber} zostało złożone.`,
      checkoutKey: randomUUID(),
    };
  } catch (error) {
    return errorState(error);
  }
}
