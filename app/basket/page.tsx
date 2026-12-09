import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import AuthControls from "@/components/AuthControls";
import CartItemControls from "@/components/cart/CartItemControls";
import CheckoutForm from "@/components/cart/CheckoutForm";
import { cartService } from "@/lib/cart/server";
import { getCurrentSession } from "@/lib/auth-session";
import { formatBigIntPrice, formatPrice } from "@/lib/format";
import styles from "./basket.module.css";

export const metadata: Metadata = {
  title: "Twój koszyk zakupów",
  description:
    "Sprawdź zdjęcia produktów, dostępne ilości i aktualną wartość koszyka w Computer Shop. Zaloguj się, aby zarządzać własnymi zakupami.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Twój koszyk zakupów | Computer Shop 2026",
    description:
      "Sprawdź zdjęcia produktów, dostępne ilości i aktualną wartość koszyka w Computer Shop. Zaloguj się, aby zarządzać własnymi zakupami.",
    type: "website",
    images: [{ url: "/images/products/cpu.webp", alt: "Procesor komputerowy" }],
  },
  twitter: {
    card: "summary",
    title: "Twój koszyk zakupów | Computer Shop 2026",
    description:
      "Sprawdź zdjęcia produktów, dostępne ilości i aktualną wartość koszyka w Computer Shop. Zaloguj się, aby zarządzać własnymi zakupami.",
    images: ["/images/products/cpu.webp"],
  },
};

export default async function BasketPage() {
  await connection();
  const session = await getCurrentSession();
  if (!session) {
    return (
      <section className={styles.page} aria-labelledby="basket-title">
        <header className={styles.pageHeader}>
          <h1 id="basket-title">Koszyk</h1>
        </header>
        <div className={styles.emptyState} role="status">
          <p>Zaloguj się przez GitHub, aby zobaczyć i zapisać własny koszyk.</p>
          <AuthControls />
        </div>
      </section>
    );
  }

  const { items, total } = await cartService.getCart(session.user.id);

  return (
    <section className={styles.page} aria-labelledby="basket-title">
      <header className={styles.pageHeader}>
        <h1 id="basket-title">Koszyk</h1>
        <p>Koszyk użytkownika: {session.user.name}</p>
      </header>
      {items.length > 0 ? (
        <>
          <ul className={styles.items}>
            {items.map(({ product, quantity }) => (
              <li key={product.id} className={styles.item}>
                <Image
                  className={styles.productImage}
                  src={product.image}
                  alt={product.name}
                  width={96}
                  height={96}
                  sizes="6rem"
                  loading="lazy"
                />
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
