export function formatCurrency(amount) {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (typeof value !== "number" || Number.isNaN(value)) return "";

  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
