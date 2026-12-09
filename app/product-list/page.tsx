import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import ProductList from "@/components/products/ProductList";
import { parseCatalogSearchParams, type CatalogSearchParams } from "@/lib/products/criteria";
import { productRepository } from "@/lib/products/repository";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/types";

export const metadata: Metadata = {
  title: "Katalog produktów",
};

export default async function ProductListPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  await connection();
  const { criteria, warnings } = parseCatalogSearchParams(await searchParams);
  const products = await productRepository.getProducts({
    ...(criteria.type === "all" ? {} : { type: criteria.type }),
    stock: criteria.stock,
    sort: criteria.sort,
  });

  return (
    <>
      {/*<h1>Katalog produktów</h1>*/}
      <form className="catalog-filters rounded-xl border border-slate-200 bg-white p-4 shadow-sm" method="get" aria-label="Filtry katalogu">
        <label>
          Kategoria
          <select name="type" defaultValue={criteria.type}>
            <option value="all">Wszystkie</option>
            {Object.entries(PRODUCT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Dostępność
          <select name="stock" defaultValue={criteria.stock}>
            <option value="all">Wszystkie</option>
            <option value="available">Dostępne</option>
            <option value="unavailable">Niedostępne</option>
          </select>
        </label>
        <label>
          Kolejność
          <select name="sort" defaultValue={criteria.sort}>
            <option value="name">Nazwa (A–Z)</option>
            <option value="newest">Najnowsze</option>
          </select>
        </label>
        <button type="submit">Zastosuj</button>
        <Link href="/product-list">Wyczyść filtry</Link>
      </form>
      {warnings.length > 0 && (
        <p role="status" className="filter-warning">{warnings.join(" ")}</p>
      )}
      <p className="catalog-summary">
        Filtry: {criteria.type === "all" ? "wszystkie kategorie" : PRODUCT_TYPE_LABELS[criteria.type]}, {criteria.stock === "all" ? "każda dostępność" : criteria.stock === "available" ? "dostępne" : "niedostępne"}. Liczba produktów:{" "}
        {products.length}.
      </p>

      <ProductList products={products} />
    </>
  );
}