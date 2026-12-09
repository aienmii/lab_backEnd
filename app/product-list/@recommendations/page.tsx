import Link from "next/link";
import { connection } from "next/server";
import { formatPrice } from "@/lib/format";
import { productRepository } from "@/lib/products/repository";

export default async function Recommendations() {
  await connection();
  const products = (await productRepository.getProducts({ sort: "newest" })).slice(0, 3);
  return (
    <aside className="recommendations" aria-labelledby="recommendations-title">
      <h2 id="recommendations-title">Polecane produkty</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <Link href={`/product-list/${product.id}`}>
              <strong>{product.name}</strong><span>{formatPrice(product.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
