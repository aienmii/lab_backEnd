import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/products/route";
import { productRepository } from "@/lib/products/repository";

vi.mock("@/lib/products/repository", () => ({
  productRepository: {
    getProducts: vi.fn(),
    getProductById: vi.fn(),
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/products", () => {
  it("returns an empty result for a valid query with no products", async () => {
    vi.mocked(productRepository.getProducts).mockResolvedValueOnce([]);

    const response = await GET(new Request("http://localhost/api/products?type=disk"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual([]);
  });

  it("rejects invalid filters without querying the repository", async () => {
    const response = await GET(new Request("http://localhost/api/products?type=unknown"));

    expect(response.status).toBe(400);
    expect(productRepository.getProducts).not.toHaveBeenCalled();
  });

  it("returns a generic server error when the repository fails", async () => {
    vi.mocked(productRepository.getProducts).mockRejectedValueOnce(
      new Error("sensitive database detail"),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET(new Request("http://localhost/api/products"));

    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).toEqual({ error: "Internal server error" });
    expect(log).toHaveBeenCalledOnce();
    expect(log.mock.calls[0][0]).toBe("GET /api/products failed");
    expect(JSON.stringify(body)).not.toContain("sensitive database detail");
  });
});
