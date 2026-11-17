import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice } from "@/lib/format";
import { productRepository } from "@/lib/products/repository";
import { parseProductId } from "@/lib/products/route";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/types";

async function getProduct(idText: string) {
  const id = parseProductId(idText);
  if (id === null) notFound();
  const product = await productRepository.getProductById(id);
  if (product === null) notFound();
  return product;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return { title: product.name };
}

export async function generateStaticParams() {
  const products = await productRepository.getProducts({ sort: "name" });
  return products.slice(0, 3).map((product) => ({ id: String(product.id) }));
}

export const dynamicParams = true;

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const product = await getProduct((await params).id);
  const available = product.amount > 0;

  return (
    <article className="product-detail mx-auto max-w-3xl rounded-xl bg-white p-7 shadow-lg">
      <p><Link href="/product-list">← Wróć do katalogu</Link></p>
      <h1>{product.name}</h1>
      <Image src={product.image} alt={`Ilustracja kategorii: ${PRODUCT_TYPE_LABELS[product.type]}`} width={320} height={320} priority />
      <dl>
        <div><dt>Kod</dt><dd>{product.code}</dd></div>
        <div><dt>Kategoria</dt><dd>{PRODUCT_TYPE_LABELS[product.type]}</dd></div>
        <div><dt>Opis</dt><dd>{product.description}</dd></div>
        <div><dt>Cena</dt><dd>{formatPrice(product.price)}</dd></div>
        <div><dt>Stan magazynowy</dt><dd className={available ? "available" : "unavailable"}>{available ? `${product.amount} szt.` : "Niedostępny"}</dd></div>
        <div><dt>Data dodania</dt><dd>{new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium" }).format(new Date(product.date))}</dd></div>
      </dl>
    </article>
  );
}
