export const fa = (n: number, digits = 0) => n.toLocaleString("fa-IR", { maximumFractionDigits: digits });
export const toman = (n: number) => {
  if (n >= 1_000_000_000) return `${fa(n / 1_000_000_000, 1)} میلیارد تومان`;
  if (n >= 1_000_000) return `${fa(n / 1_000_000, 0)} میلیون تومان`;
  return `${fa(n)} تومان`;
};
export const pct = (n: number) => `${fa(n, 0)}٪`;
/** Simple-interest estimate used by the investment calculator. */
export function estimateReturn(amount: number, annualPct: number, months: number) {
  const profit = Math.round((amount * annualPct * months) / 1200);
  return { profit, total: amount + profit };
}
