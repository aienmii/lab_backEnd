import { parseProductId } from "@/lib/products/route";

export function readProductId(formData: FormData): number | null {
  const value = formData.get("productId");
  return typeof value === "string" ? parseProductId(value) : null;
}

export function readQuantity(formData: FormData): number | null {
  const value = formData.get("quantity");
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity <= 99 ? quantity : null;
}

export function readCheckoutKey(formData: FormData): string | null {
  const value = formData.get("checkoutKey");
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
    ? value
    : null;
}
