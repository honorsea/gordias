import type { CurrencyType } from '../types/market';

/**
 * Number formatting follows Midas / Atlas conventions:
 *  - currency symbol is a prefix: ₺441.447,76 · $199,84
 *  - percent sign is a prefix (Turkish): %0,91 · -%0,75
 *  - positives carry no "+" by default; color communicates direction
 */

const nfCache = new Map<string, Intl.NumberFormat>();

function nf(min: number, max: number): Intl.NumberFormat {
  const key = `${min}-${max}`;
  let f = nfCache.get(key);
  if (!f) {
    f = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: min, maximumFractionDigits: max });
    nfCache.set(key, f);
  }
  return f;
}

export const MASK = '••••••';

export function currencySymbol(currency: CurrencyType): string {
  return currency === 'TRY' ? '₺' : '$';
}

export function formatNumber(value: number, decimals = 2): string {
  return nf(decimals, decimals).format(value);
}

export function formatMoney(value: number, currency: CurrencyType, decimals = 2): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}${currencySymbol(currency)}${nf(decimals, decimals).format(Math.abs(value))}`;
}

export function priceDecimals(value: number): number {
  const abs = Math.abs(value);
  return abs >= 1000 ? 1 : abs < 1 ? 4 : 2;
}

export function formatPrice(value: number, currency?: CurrencyType): string {
  const d = priceDecimals(value);
  const sign = value < 0 ? '-' : '';
  const body = nf(d, d).format(Math.abs(value));
  if (!currency) return `${sign}${body}`;
  return `${sign}${currencySymbol(currency)}${body}`;
}

export function formatSignedPct(pct: number, plus = false, decimals = 2): string {
  const sign = pct < 0 ? '-' : pct > 0 && plus ? '+' : '';
  return `${sign}%${nf(decimals, decimals).format(Math.abs(pct))}`;
}

export function formatPct(pct: number, decimals = 1): string {
  return `%${nf(decimals, decimals).format(pct)}`;
}

export function formatSignedMoney(value: number, currency: CurrencyType, plus = false, decimals = 2): string {
  const sign = value < 0 ? '-' : value > 0 && plus ? '+' : '';
  return `${sign}${currencySymbol(currency)}${nf(decimals, decimals).format(Math.abs(value))}`;
}

/** Splits a money value so the decimals can be rendered muted (Atlas: ₺441.447,76). */
export function moneyParts(value: number, currency: CurrencyType, decimals = 2) {
  const body = nf(decimals, decimals).format(Math.abs(value));
  const [int, dec] = decimals > 0 ? body.split(',') : [body, ''];
  return { sign: value < 0 ? '-' : '', symbol: currencySymbol(currency), int, dec };
}

export function formatCompactNumber(num: number): string {
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) return `${nf(2, 2).format(num / 1_000_000_000)} Mr`;
  if (abs >= 1_000_000) return `${nf(2, 2).format(num / 1_000_000)} Mn`;
  if (abs >= 1_000) return `${nf(1, 1).format(num / 1_000)} B`;
  return nf(0, 0).format(num);
}

export function formatQty(value: number): string {
  return Number.isInteger(value) ? nf(0, 0).format(value) : nf(0, 4).format(value);
}

export function getChangePct(price: number, prevClose: number): number {
  if (!prevClose) return 0;
  return ((price - prevClose) / prevClose) * 100;
}

export function parseDecimal(input: string): number {
  const normalized = input.replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  const direct = Number(input.replace(',', '.'));
  if (Number.isFinite(direct)) return direct;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : NaN;
}
