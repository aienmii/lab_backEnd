"use client";

import { useActionState } from "react";
import { addProductAction } from "@/app/actions/cart";
import { INITIAL_CART_ACTION_STATE } from "@/lib/cart/action-state";

export default function AddToCartForm({
  productId,
  productName,
  available,
}: {
  productId: number;
  productName: string;
  available: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    addProductAction,
    INITIAL_CART_ACTION_STATE,
  );

  return (
    <div className="cart-add">
      <form action={formAction}>
        <input type="hidden" name="productId" value={productId} />
        <button type="submit" disabled={!available || pending}>
          {pending ? "Dodawanie…" : "Dodaj do koszyka"}
          <span className="sr-only">: {productName}</span>
        </button>
      </form>
      {state.error && <p role="alert">{state.error}</p>}
      {state.success && <p role="status">{state.success}</p>}
    </div>
  );
}
