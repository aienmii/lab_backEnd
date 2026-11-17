/** Validates the canonical decimal ID used by /product-list/[id]. */
export function parseProductId(value: string): number | null {
  if (!/^(?:0|[1-9]\d*)$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id >= 1 && id <= 2_147_483_647 ? id : null;
}
