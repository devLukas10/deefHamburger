export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-AO", {
    style: "currency",
    currency: "AOA",
    currencyDisplay: "code",
  });
}
