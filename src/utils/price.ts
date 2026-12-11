/** Mention accolée aux prix mensuels. */
export const PRICE_UNIT = "/ mois";

/** Montant en euros au format français : 29 → « 29 € ». */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}
