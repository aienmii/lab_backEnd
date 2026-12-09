import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="content error">
      <h1>Nie znaleziono produktu</h1>
      <p>Produkt o podanym identyfikatorze nie istnieje.</p>
      <Link href="/product-list">Wróć do katalogu</Link>
    </section>
  );
}
