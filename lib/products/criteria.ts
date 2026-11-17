import {
  PRODUCT_SORTS,
  PRODUCT_TYPES,
  STOCK_FILTERS,
  type ProductCriteria,
  type ProductSort,
  type ProductType,
  type StockFilter,
} from "./types";

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export interface CatalogCriteria {
  type: ProductType | "all";
  stock: StockFilter;
  sort: ProductSort;
}

export type CriteriaParseResult =
  | { ok: true; criteria: ProductCriteria }
  | { ok: false; errors: string[] };

const ALLOWED_PARAMS = ["type", "stock", "sort"] as const;

export function parseCatalogSearchParams(params: CatalogSearchParams): {
  criteria: CatalogCriteria;
  warnings: string[];
} {
  const warnings: string[] = [];
  const read = (key: string) => {
    const value = params[key];
    if (Array.isArray(value) || value === "") {
      warnings.push(`Pominięto błędne ustawienie „${key}”.`);
      return undefined;
    }
    return value;
  };

  const typeValue = read("type");
  const stockValue = read("stock");
  const sortValue = read("sort");
  const type = typeValue && (PRODUCT_TYPES as readonly string[]).includes(typeValue)
    ? (typeValue as ProductType)
    : typeValue === undefined
      ? "all"
      : (warnings.push("Pominięto błędne ustawienie „type”."), "all");
  const stock = stockValue && (STOCK_FILTERS as readonly string[]).includes(stockValue)
    ? (stockValue as StockFilter)
    : stockValue === undefined
      ? "all"
      : (warnings.push("Pominięto błędne ustawienie „stock”."), "all");
  const sort = sortValue && (PRODUCT_SORTS as readonly string[]).includes(sortValue)
    ? (sortValue as ProductSort)
    : sortValue === undefined
      ? "name"
      : (warnings.push("Pominięto błędne ustawienie „sort”."), "name");

  return { criteria: { type, stock, sort }, warnings };
}

/**
 * Parses URL query parameters (type, stock, sort) into ProductCriteria.
 * Unknown parameters, repeated parameters and unknown values are errors.
 */
export function parseProductCriteria(params: URLSearchParams): CriteriaParseResult {
  const errors: string[] = [];
  const criteria: ProductCriteria = {};

  for (const key of new Set(params.keys())) {
    if (!(ALLOWED_PARAMS as readonly string[]).includes(key)) {
      errors.push(`Unknown parameter "${key}". Allowed: ${ALLOWED_PARAMS.join(", ")}.`);
    } else if (params.getAll(key).length > 1) {
      errors.push(`Parameter "${key}" may appear only once.`);
    }
  }

  const type = params.get("type");
  if (type !== null) {
    if ((PRODUCT_TYPES as readonly string[]).includes(type)) criteria.type = type as ProductType;
    else errors.push(`Invalid "type": expected one of ${PRODUCT_TYPES.join(", ")}.`);
  }

  const stock = params.get("stock");
  if (stock !== null) {
    if ((STOCK_FILTERS as readonly string[]).includes(stock)) criteria.stock = stock as StockFilter;
    else errors.push(`Invalid "stock": expected one of ${STOCK_FILTERS.join(", ")}.`);
  }

  const sort = params.get("sort");
  if (sort !== null) {
    if ((PRODUCT_SORTS as readonly string[]).includes(sort)) criteria.sort = sort as ProductSort;
    else errors.push(`Invalid "sort": expected one of ${PRODUCT_SORTS.join(", ")}.`);
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, criteria };
}
