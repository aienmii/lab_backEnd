import { describe, expect, it } from "vitest";
import { parseCatalogSearchParams, parseProductCriteria } from "@/lib/products/criteria";
import { parseProductId } from "@/lib/products/route";

const parse = (query: string) => parseProductCriteria(new URLSearchParams(query));

describe("parseProductCriteria", () => {
  it("accepts an empty query", () => {
    expect(parse("")).toEqual({ ok: true, criteria: {} });
  });

  describe("parseCatalogSearchParams", () => {
    it("uses defaults for missing values", () => {
      expect(parseCatalogSearchParams({}).criteria).toEqual({ type: "all", stock: "all", sort: "name" });
    });

    describe("parseProductId", () => {
      it.each(["abc", "12abc", "0", "-1", "01", "2147483648", "9007199254740992"])(
        "rejects %s",
        (value) => expect(parseProductId(value)).toBeNull(),
      );

      it("accepts canonical signed-free decimal IDs in range", () => {
        expect(parseProductId("1")).toBe(1);
        expect(parseProductId("2147483647")).toBe(2147483647);
      });
    });

    it("keeps valid values and reports invalid values", () => {
      const result = parseCatalogSearchParams({ type: "gpu", stock: "available", sort: "bad", extra: "ignored" });
      expect(result.criteria).toEqual({ type: "gpu", stock: "available", sort: "name" });
      expect(result.warnings).toHaveLength(1);
    });

    it("rejects empty and repeated values without mutating input", () => {
      const params = { type: ["gpu", "cpu"], stock: "", sort: "newest" };
      expect(parseCatalogSearchParams(params)).toEqual({
        criteria: { type: "all", stock: "all", sort: "newest" },
        warnings: ["Pominięto błędne ustawienie „type”.", "Pominięto błędne ustawienie „stock”."],
      });
      expect(params).toEqual({ type: ["gpu", "cpu"], stock: "", sort: "newest" });
    });
  });

  it("accepts valid values", () => {
    expect(parse("type=gpu&stock=available&sort=newest")).toEqual({
      ok: true,
      criteria: { type: "gpu", stock: "available", sort: "newest" },
    });
  });

  it.each(["type=psu", "stock=yes", "sort=price", "type=", "TYPE=cpu", "type=cpu&type=gpu", "type=CPU"])(
    "rejects %s",
    (query) => {
      expect(parse(query).ok).toBe(false);
    },
  );
});
