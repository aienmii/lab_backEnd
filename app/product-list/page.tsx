import type { Metadata } from "next";
import { connection } from "next/server";
import ProductList from "@/components/products/ProductList";
import { productRepository } from "@/lib/products/repository";

export const metadata: Metadata = {
  title: "Katalog produktów",
};

export default async function ProductListPage() {
  await connection();

  // Artificial 2-second delay for the loading experiment.
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const products = await productRepository.getProducts({
    sort: "name",
  });

  return (
    <>
      <h1>Katalog produktów</h1>
      <p className="catalog-summary">
        Sortowanie: po nazwie (A–Z). Liczba produktów:{" "}
        {products.length}.
      </p>

      <ProductList products={products} />
    </>
  );
}