import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AddToCartForm from "@/components/cart/AddToCartForm";
import { formatPrice } from "@/lib/format";
import { productRepository } from "@/lib/products/repository";
import { parseProductId } from "@/lib/products/route";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/types";

async function getProduct(idText: string) {
  await connection();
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
        <div><dt>Data dodania</dt><dd>{new Intl.DateTimeFormat("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3, timeZone: "UTC" }).format(new Date(product.date))} UTC</dd></div>
      </dl>
      <AddToCartForm
        productId={product.id}
        productName={product.name}
        available={available}
      />
    </article>
  );
}
