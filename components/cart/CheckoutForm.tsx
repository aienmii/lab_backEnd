"use client";

import Link from "next/link";
import { useActionState } from "react";
import { checkoutAction } from "@/app/actions/cart";
import { INITIAL_CART_ACTION_STATE } from "@/lib/cart/action-state";

export default function CheckoutForm({ checkoutKey }: { checkoutKey: string }) {
  const [state, formAction, pending] = useActionState(
    checkoutAction,
    INITIAL_CART_ACTION_STATE,
  );

  return (
    <div className="checkout-form">
      <form action={formAction}>
        <input
          type="hidden"
          name="checkoutKey"
          value={state.checkoutKey ?? checkoutKey}
        />
        <button type="submit" disabled={pending}>
          {pending ? "Składanie zamówienia…" : "Złóż zamówienie"}
        </button>
      </form>
      {state.error && <p role="alert">{state.error}</p>}
      {state.success && (
        <p role="status">
          {state.success}{" "}
          <Link href="/order-history">Przejdź do historii zamówień</Link>
        </p>
      )}
    </div>
  );
}
