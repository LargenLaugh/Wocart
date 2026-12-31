/**
 * How each store language writes the Algerian dinar, and the symbol a page
 * shows. A store keeps one symbol in its primary language and may translate
 * it like any of its texts; while it keeps its language's usual symbol and has
 * not translated it, a page in another language shows that language's usual
 * one ("دج" → "DA" in French), so no French or English page reads Arabic
 * money. A symbol of the merchant's own making is theirs in every language.
 */
import type { StoreLocale } from "./locales";

export const STORE_CURRENCIES = ["DZD", "HUF", "PLN", "EUR", "DKK", "USD"] as const;
export type StoreCurrency = (typeof STORE_CURRENCIES)[number];
export const DEFAULT_STORE_CURRENCY: StoreCurrency = "DZD";

export interface StoreCurrencyInfo {
  code: StoreCurrency;
  name: string;
  defaultSymbol: string;
  decimals: 0 | 2;
  symbolPosition: "prefix" | "suffix";
  numberLocale: string;
}

export const STORE_CURRENCY_INFO: Readonly<Record<StoreCurrency, StoreCurrencyInfo>> = {
  DZD: { code: "DZD", name: "Algerian Dinar", defaultSymbol: "دج", decimals: 0, symbolPosition: "suffix", numberLocale: "ar-DZ" },
  HUF: { code: "HUF", name: "Hungarian Forint", defaultSymbol: "Ft", decimals: 0, symbolPosition: "suffix", numberLocale: "hu-HU" },
  PLN: { code: "PLN", name: "Polish Złoty", defaultSymbol: "zł", decimals: 2, symbolPosition: "suffix", numberLocale: "pl-PL" },
  EUR: { code: "EUR", name: "Euro", defaultSymbol: "€", decimals: 2, symbolPosition: "prefix", numberLocale: "nl-NL" },
  DKK: { code: "DKK", name: "Danish Krone", defaultSymbol: "kr.", decimals: 2, symbolPosition: "suffix", numberLocale: "da-DK" },
  USD: { code: "USD", name: "US Dollar", defaultSymbol: "$", decimals: 2, symbolPosition: "prefix", numberLocale: "en-US" },
};

export function isStoreCurrency(value: string): value is StoreCurrency {
  return (STORE_CURRENCIES as readonly string[]).includes(value);
}

export function currencyInfo(code: string | null | undefined): StoreCurrencyInfo {
  if (code && isStoreCurrency(code)) return STORE_CURRENCY_INFO[code];
  return STORE_CURRENCY_INFO[DEFAULT_STORE_CURRENCY];
}

export function currencyDecimals(code: string | null | undefined): 0 | 2 {
  return currencyInfo(code).decimals;
}

export function defaultCurrencySymbol(code: string | null | undefined, locale?: string): string {
  const info = currencyInfo(code);
  if (info.code === "DZD" && locale && locale in DINAR_SYMBOLS) {
    return DINAR_SYMBOLS[locale as StoreLocale];
  }
  return info.defaultSymbol;
}

export function roundMoney(amount: number, decimals: 0 | 2 = 2): number {
  const factor = 10 ** decimals;
  const scaled = amount * factor;
  const rounded = Math.sign(scaled) * Math.round(Math.abs(scaled) + Number.EPSILON);
  const value = rounded / factor;
  return Object.is(value, -0) ? 0 : value;
}

export function toMinorUnits(amount: number, decimals: 0 | 2): number {
  const value = Math.round(amount * 10 ** decimals);
  return Object.is(value, -0) ? 0 : value;
}

export function fromMinorUnits(minor: number, decimals: 0 | 2): number {
  const value = minor / 10 ** decimals;
  return Object.is(value, -0) ? 0 : value;
}

export function hasAtMostDecimals(amount: number, decimals: 0 | 2): boolean {
  if (!Number.isFinite(amount)) return false;
  const scaled = amount * 10 ** decimals;
  return Math.abs(scaled - Math.round(scaled)) < 1e-6;
}

export const DINAR_SYMBOLS: Readonly<Record<StoreLocale, string>> = {
  ar: "دج",
  fr: "DA",
  en: "DZD",
  hu: "DZD",
  pl: "DZD",
  nl: "DZD",
  da: "DZD",
};

export function servedCurrencySymbol(store: {
  currency: string;
  /** The store's own symbol, in its primary language. */
  symbol: string;
  /** The symbol after the served language's translation (the store's own when none). */
  translated: string;
  primary: string;
  locale: string;
}): string {
  if (store.translated !== store.symbol || store.locale === store.primary || store.currency !== "DZD") return store.translated;
  const usual = DINAR_SYMBOLS[store.primary as StoreLocale];
  const served = DINAR_SYMBOLS[store.locale as StoreLocale];
  return usual !== undefined && served !== undefined && store.symbol === usual ? served : store.translated;
}
