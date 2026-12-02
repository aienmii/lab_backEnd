import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { productRepository } from "@/lib/products/repository";
import { parseProductId } from "@/lib/products/route";
import { PRODUCT_TYPES, PRODUCT_TYPE_LABELS, type ProductType } from "@/lib/products/types";

export default async function CatalogSlugPage({ slug = [], mode }: { slug?: string[]; mode: "strict" | "optional" }) {
  if (slug.length === 0) {
    if (mode === "strict") notFound();
    return <section className="content"><h1>Katalog opcjonalny</h1><p>[[...slug]] dopuszcza brak segmentów.</p></section>;
  }
  if (slug.length > 2 || !(PRODUCT_TYPES as readonly string[]).includes(slug[0])) notFound();
  const type = slug[0] as ProductType;
  if (slug.length === 1) {
    await connection();
    const products = await productRepository.getProducts({ type, sort: "name" });
    return <section className="content"><h1>{PRODUCT_TYPE_LABELS[type]}</h1><p>Produktów: {products.length}</p><Link href="/catalog">Wróć do katalogu segmentowego</Link></section>;
  }
  const id = parseProductId(slug[1]);
  if (id === null) notFound();
  await connection();
  const product = await productRepository.getProductById(id);
  if (!product || product.type !== type) notFound();
  return <section className="content"><h1>{product.name}</h1><p>Kategoria: {PRODUCT_TYPE_LABELS[type]}</p><p>{product.description}</p><Link href={`/product-list/${product.id}`}>Pełne szczegóły</Link></section>;
}
