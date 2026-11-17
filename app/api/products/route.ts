
import { parseProductCriteria } from "@/lib/products/criteria";
import { productRepository } from "@/lib/products/repository";

/**
 * GET /api/products
 *
 * Query parameters:
 * type = cpu | gpu | ram | disk
 * stock = all | available | unavailable
 * sort = name | newest
 *
 * 200: Product[] (possibly empty)
 * 400: Invalid query parameters
 * 500: Repository error
 */
export async function GET(request: Request) {
  const parsed = parseProductCriteria(
    new URL(request.url).searchParams
  );

  if (!parsed.ok) {
    return Response.json(
      {
        error: "Invalid query parameters",
        details: parsed.errors,
      },
      { status: 400 }
    );
  }

  try {
    const products = await productRepository.getProducts(
      parsed.criteria
    );

    return Response.json(products);
  } catch (error) {
    console.error("GET /api/products failed", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
