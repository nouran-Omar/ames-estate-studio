const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
export const fmtUSD = (n: number) => usd.format(Math.round(n));
export const fmtInt = (n: number) => int.format(Math.round(n));
export const fmtK = (n: number) => `$${Math.round(n / 1000)}k`;
export const fmtSigned = (n: number) => `${n >= 0 ? "+" : "−"}${usd.format(Math.abs(Math.round(n)))}`;
export const QUALITY_LABELS = ["", "Very Poor", "Poor", "Fair", "Below Average", "Average", "Above Average", "Good", "Very Good", "Excellent", "Very Excellent"];
