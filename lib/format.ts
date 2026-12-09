const priceFormat = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" });

/** Formats an integer amount of grosze as złoty, e.g. 129999 → "1299,99 zł". */
export function formatPrice(grosze: number): string {
  return priceFormat.format(grosze / 100);
}

/** Formats arbitrarily large integer grosze without converting the amount to a float. */
export function formatBigIntPrice(grosze: bigint): string {
  const whole = grosze / 100n;
  const fraction = String(grosze % 100n).padStart(2, "0");
  return `${new Intl.NumberFormat("pl-PL").format(whole)},${fraction} zł`;
}
