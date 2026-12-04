const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => persianDigits[Number(d)]!);
}

export function formatRial(amount: number | bigint): string {
  const n = typeof amount === "bigint" ? Number(amount) : amount;
  const formatted = new Intl.NumberFormat("fa-IR").format(Math.round(n));
  return `${formatted} ریال`;
}

export function formatRialShort(amount: number | bigint): string {
  const n = typeof amount === "bigint" ? Number(amount) : amount;
  return new Intl.NumberFormat("fa-IR").format(Math.round(n));
}

export function parseRialInput(value: string): bigint {
  const cleaned = value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^\d]/g, "");
  if (!cleaned) return BigInt(0);
  return BigInt(cleaned);
}
