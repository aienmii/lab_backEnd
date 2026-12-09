"use client";

import { useActionState } from "react";
import { updateCartItemAction } from "@/app/actions/cart";
import { INITIAL_CART_ACTION_STATE } from "@/lib/cart/action-state";

export default function CartItemControls({
  productId,
  productName,
  quantity,
  stock,
}: {
  productId: number;
  productName: string;
  quantity: number;
  stock: number;
}) {
  const [state, formAction, pending] = useActionState(
    updateCartItemAction,
    INITIAL_CART_ACTION_STATE,
  );
  const maximumQuantity = stock >= 1 ? Math.min(99, stock) : Math.max(quantity, 1);
  const errorId = `cart-item-error-${productId}`;
  const stockWarningId = `cart-item-stock-${productId}`;
  const exceedsStock = quantity > stock;
  const describedBy = [state.error ? errorId : null, exceedsStock ? stockWarningId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="cart-item-controls">
      {exceedsStock && (
        <p id={stockWarningId} role="alert">
          {stock < 1
            ? "Ten produkt jest już niedostępny. Usuń go z koszyka."
            : `Dostępnych jest tylko ${stock} szt., a w koszyku masz ${quantity}. Zmniejsz ilość lub usuń pozycję.`}
        </p>
      )}
      <form action={formAction}>
        <input type="hidden" name="productId" value={productId} />
        <button
          type="submit"
          name="intent"
          value="decrease"
          aria-label={`Zmniejsz ilość produktu ${productName}`}
          disabled={pending || quantity <= 1}
        >
          −
        </button>
        <label>
          Ilość produktu {productName}
          <input
            type="number"
            name="quantity"
            min={1}
            max={maximumQuantity}
            defaultValue={quantity}
            required
            inputMode="numeric"
            aria-invalid={state.error ? true : undefined}
            aria-describedby={describedBy || undefined}
          />
        </label>
        <button type="submit" name="intent" value="set" disabled={pending || stock < 1}>
          {pending ? "Zapisywanie…" : "Zmień ilość"}
        </button>
        <button
          type="submit"
          name="intent"
          value="increase"
          aria-label={`Zwiększ ilość produktu ${productName}`}
          disabled={pending || quantity >= maximumQuantity}
        >
          +
        </button>
        <button
          type="submit"
          name="intent"
          value="remove"
          disabled={pending}
        >
          Usuń
          <span className="sr-only">: {productName}</span>
        </button>
      </form>
      {state.error && <p id={errorId} role="alert">{state.error}</p>}
      {state.success && <p role="status">{state.success}</p>}
    </div>
  );
}
