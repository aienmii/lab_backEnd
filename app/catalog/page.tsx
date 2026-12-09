import Link from "next/link";

export default function CatalogExamplesPage() {
  return (
    <section className="content">
      <h1>Przykłady segmentów katalogu</h1>
      <p>Segmenty ścieżki są tablicą parametrów, a query string jest osobnym obiektem ustawień.</p>
      <ul>
        <li><Link href="/catalog/strict/gpu">Strict: kategoria GPU</Link></li>
        <li><Link href="/catalog/strict/gpu/2">Strict: GPU i produkt 2</Link></li>
        <li><Link href="/catalog/optional">Optional: brak segmentów</Link></li>
        <li><Link href="/catalog/optional/gpu/2">Optional: GPU i produkt 2</Link></li>
      </ul>
    </section>
  );
}
