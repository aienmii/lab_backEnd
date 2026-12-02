import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CloseModal from "@/components/products/CloseModal";
import { productRepository } from "@/lib/products/repository";
import { parseProductId } from "@/lib/products/route";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/types";

export default async function ProductImageModal({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const id = parseProductId((await params).id);
  if (id === null) notFound();
  const product = await productRepository.getProductById(id);
  if (product === null) notFound();
  return (
    <div className="image-modal-backdrop" role="presentation">
      <div className="image-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <CloseModal />
        <h2 id="modal-title">{product.name}</h2>
        <Image src={product.image} alt={`Ilustracja kategorii: ${PRODUCT_TYPE_LABELS[product.type]}`} width={640} height={640} priority />
        <Link href={`/product-list/${product.id}`}>Otwórz pełne szczegóły</Link>
      </div>
    </div>
  );
}
