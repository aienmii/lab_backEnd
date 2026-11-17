import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Koszyk" };

// A missing feature is a normal, expected state — not an error and not a 404.
export default function BasketPage() {
  return (
    <section className="content placeholder" aria-labelledby="basket-title">
      <h1 id="basket-title">Koszyk</h1>
      <p role="status">Koszyk will to be implemented in a future update.</p>
      <p>
       <Link href="/Users/aienmee/Documents/lab06/app/layout.tsx">przejrzeć katalog</Link>.
      </p>
    </section>
  );
}
