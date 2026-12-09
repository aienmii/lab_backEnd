import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import AuthControls from "@/components/AuthControls";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";
import { formatBigIntPrice } from "@/lib/format";
import styles from "./order-history.module.css";

export const metadata: Metadata = {
  title: "Historia Twoich zamówień",
  description:
    "Przeglądaj wyłącznie własne zamówienia w Computer Shop, sprawdzaj ich daty i statusy oraz zapisane ceny produktów kupionych wcześniej.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Historia Twoich zamówień | Computer Shop 2026",
    description:
      "Przeglądaj wyłącznie własne zamówienia w Computer Shop, sprawdzaj ich daty i statusy oraz zapisane ceny produktów kupionych wcześniej.",
    type: "website",
    images: [{ url: "/images/products/cpu.webp", alt: "Procesor komputerowy" }],
  },
  twitter: {
    card: "summary",
    title: "Historia Twoich zamówień | Computer Shop 2026",
    description:
      "Przeglądaj wyłącznie własne zamówienia w Computer Shop, sprawdzaj ich daty i statusy oraz zapisane ceny produktów kupionych wcześniej.",
    images: ["/images/products/cpu.webp"],
  },
};

const statusLabels = {
  PENDING: "Oczekujące",
  PAID: "Opłacone",
  SHIPPED: "Wysłane",
  CANCELLED: "Anulowane",
} as const;

const statusStyles = {
  PENDING: styles.pending,
  PAID: styles.paid,
  SHIPPED: styles.shipped,
  CANCELLED: styles.cancelled,
} as const;

export default async function OrderHistoryPage() {
  await connection();
  const session = await getCurrentSession();
  if (!session) {
    return (
      <section className={styles.page} aria-labelledby="history-title">
        <header className={styles.pageHeader}>
          <p className={styles.eyebrow}>Twoje zakupy</p>
          <h1 id="history-title">Historia zamówień</h1>
        </header>
        <div className={styles.emptyState} role="status">
          <p>Zaloguj się przez GitHub, aby zobaczyć własne zamówienia.</p>
          <AuthControls />
        </div>
      </section>
    );
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: { items: { orderBy: { productName: "asc" } } },
  });

  return (
    <section className={styles.page} aria-labelledby="history-title">
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Twoje zakupy</p>
        <h1 id="history-title">Historia zamówień</h1>
        <p>Zamówienia użytkownika: {session.user.name}</p>
      </header>
      {orders.length > 0 ? (
        <ul className={styles.orders} aria-label="Lista zamówień">
          {orders.map((order) => (
            <li className={styles.orderItem} key={order.id}>
              <article className={styles.orderCard} aria-labelledby={`order-${order.id}`}>
                <header className={styles.orderHeader}>
                  <div>
                    <p className={styles.orderLabel}>Zamówienie</p>
                    <h2 id={`order-${order.id}`} className={styles.orderNumber}>
                      {order.orderNumber}
                    </h2>
                  </div>
                  <span className={`${styles.status} ${statusStyles[order.status]}`}>
                    {statusLabels[order.status]}
                  </span>
                </header>
                <p className={styles.orderDate}>
                  <span className={styles.metaLabel}>Data złożenia</span>
                  <time dateTime={order.createdAt.toISOString()}>
                    {new Intl.DateTimeFormat("pl-PL", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "UTC",
                    }).format(order.createdAt)} UTC
                  </time>
                </p>
                <h3 className={styles.itemsHeading}>Produkty w zamówieniu</h3>
                <ul className={styles.orderItems} aria-label={`Produkty w zamówieniu ${order.orderNumber}`}>
                  {order.items.map((item) => (
                    <li className={styles.orderLine} key={item.productId}>
                      <div className={styles.productDetails}>
                        <h4 className={styles.productName}>
                          <Link href={`/product-list/${item.productId}`}>{item.productName}</Link>
                        </h4>
                        <p className={styles.productCode}>Kod produktu: {item.productCode}</p>
                      </div>
                      <dl className={styles.itemValues}>
                        <div>
                          <dt>Ilość</dt>
                          <dd>{item.quantity} szt.</dd>
                        </div>
                        <div>
                          <dt>Cena za sztukę</dt>
                          <dd>{formatBigIntPrice(item.unitPrice)}</dd>
                        </div>
                        <div className={styles.lineTotal}>
                          <dt>Wartość pozycji</dt>
                          <dd>{formatBigIntPrice(item.lineTotal)}</dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
                <footer className={styles.orderFooter}>
                  <span>Razem za zamówienie</span>
                  <strong>{formatBigIntPrice(order.totalAmount)}</strong>
                </footer>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyState} role="status">
          <span className={styles.emptyIcon} aria-hidden="true">—</span>
          <h2>Brak zamówień</h2>
          <p>Gdy złożysz zamówienie, jego szczegóły pojawią się tutaj.</p>
          <Link className={styles.emptyLink} href="/product-list/">
            Przejdź do katalogu produktów
          </Link>
        </div>
      )}
      <p className={styles.catalogLink}>
        Wróć do <Link href="/product-list/">katalogu produktów</Link>, aby złożyć kolejne zamówienie.
      </p>
    </section>
  );
}
