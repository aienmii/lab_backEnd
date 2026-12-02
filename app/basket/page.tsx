import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { connection } from "next/server";
import CartItemControls from "@/components/cart/CartItemControls";
import CheckoutForm from "@/components/cart/CheckoutForm";
import { cartService } from "@/lib/cart/server";
import { DEMO_USER } from "@/lib/demo-user";
import { formatBigIntPrice, formatPrice } from "@/lib/format";
import styles from "./basket.module.css";

export const metadata: Metadata = { title: "Koszyk" };

export default async function BasketPage() {
  await connection();
  const { items, total } = await cartService.getCart(DEMO_USER.id);

  return (
    <section className={styles.page} aria-labelledby="basket-title">
      <header className={styles.pageHeader}>
        <h1 id="basket-title">Koszyk</h1>
        <p>Konto demonstracyjne: {DEMO_USER.name} ({DEMO_USER.email})</p>
      </header>
      {items.length > 0 ? (
        <>
          <ul className={styles.items}>
            {items.map(({ product, quantity }) => (
              <li key={product.id} className={styles.item}>
                <article>
                  <h2 className={styles.productName}>
                    <Link href={`/product-list/${product.id}`}>{product.name}</Link>
                  </h2>
                  <p className={styles.productInfo}>
                    Kod: {product.code}; {formatPrice(product.price)} za sztukę; dostępnych:{" "}
                    {product.amount}
                  </p>
                  <CartItemControls
                    productId={product.id}
                    productName={product.name}
                    quantity={quantity}
                    stock={product.amount}
                  />
                </article>
              </li>
            ))}
          </ul>
          <p className={styles.summary}>
            <strong>Wartość koszyka według aktualnych cen: {formatBigIntPrice(total)}</strong>
          </p>
          <CheckoutForm checkoutKey={randomUUID()} />
        </>
      ) : (
        <p className={styles.emptyState} role="status">
          Koszyk jest pusty. Możesz <Link href="/product-list">przejrzeć katalog</Link>.
        </p>
      )}
    </section>
  );
}
