import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { readCheckoutKey, readProductId, readQuantity } from "@/lib/cart/form-input";

describe("cart form input validation", () => {
  it("accepts only canonical in-range product IDs", () => {
    expect(readProductId(new FormData())).toBeNull();
    const formData = new FormData();
    formData.set("productId", "12");
    expect(readProductId(formData)).toBe(12);

    for (const invalid of ["0", "-1", "01", "1.5", "2147483648", ""]) {
      formData.set("productId", invalid);
      expect(readProductId(formData)).toBeNull();
    }
  });

  it("accepts only integer cart quantities from 1 through 99", () => {
    const formData = new FormData();
    for (const [value, expected] of [["1", 1], ["99", 99]] as const) {
      formData.set("quantity", value);
      expect(readQuantity(formData)).toBe(expected);
    }

    for (const invalid of ["0", "-1", "100", "1.5", "1e2", ""]) {
      formData.set("quantity", invalid);
      expect(readQuantity(formData)).toBeNull();
    }
  });

  it("accepts only UUID checkout idempotency keys", () => {
    const formData = new FormData();
    const key = randomUUID();
    formData.set("checkoutKey", key);
    expect(readCheckoutKey(formData)).toBe(key);

    for (const invalid of ["", "not-a-uuid", "00000000-0000-0000-0000-000000000000"]) {
      formData.set("checkoutKey", invalid);
      expect(readCheckoutKey(formData)).toBeNull();
    }
  });
});
