/**
 * The theme's ONE money-format binding.
 *
 * Every amount the theme shows goes through `formatAmount`, which is the SDK's
 * `formatMoney` (the platform's digit, grouping and rounding rule) with the
 * currency symbol left out — call sites render the symbol themselves because
 * prices are styled with it in its own element.
 *
 * Browser-safe: the SDK root entry point is safe for scripts, so
 * `scripts/product.ts` imports this module like any other theme util.
 */
import { formatMoney } from "@wocart/storefront";

/** The digit/grouping locale the theme formats DZD amounts with by default. */
export const MONEY_LOCALE = "ar-DZ";

interface CurrencyFormat {
  decimals: 0 | 2;
  position: "prefix" | "suffix";
  locale: string;
}

const CURRENCY_FORMATS: Record<string, CurrencyFormat> = {
  DZD: { decimals: 0, position: "suffix", locale: "ar-DZ" },
  HUF: { decimals: 0, position: "suffix", locale: "hu-HU" },
  PLN: { decimals: 2, position: "suffix", locale: "pl-PL" },
  EUR: { decimals: 2, position: "prefix", locale: "nl-NL" },
  DKK: { decimals: 2, position: "suffix", locale: "da-DK" },
  USD: { decimals: 2, position: "prefix", locale: "en-US" },
};

const NUMBER_LOCALES: Record<string, string> = {
  ar: "ar-DZ",
  fr: "fr-DZ",
  en: "en-US",
  hu: "hu-HU",
  pl: "pl-PL",
  nl: "nl-NL",
  da: "da-DK",
};

export function currencyDecimals(currencyCode?: string): 0 | 2 {
  if (!currencyCode) return 0;
  return CURRENCY_FORMATS[currencyCode]?.decimals ?? 0;
}

export function isPrefixCurrency(currencyCode?: string, symbol?: string): boolean {
  if (currencyCode && CURRENCY_FORMATS[currencyCode]?.position === "prefix") return true;
  if (!currencyCode && (symbol === "€" || symbol === "$")) return true;
  return false;
}

export function pageMoney(element: HTMLElement) {
  const store = element.ownerDocument.documentElement.dataset;
  return {
    currency: store.storeSymbol || element.dataset.currency || element.dataset.cur || "",
    currencyCode: store.storeCurrency || element.dataset.currencyCode || "",
  };
}

export function resolveNumberLocale(locale: string, currencyCode?: string): string {
  if (locale !== MONEY_LOCALE) return NUMBER_LOCALES[locale] ?? locale;
  if (currencyCode && CURRENCY_FORMATS[currencyCode]) return CURRENCY_FORMATS[currencyCode].locale;
  return MONEY_LOCALE;
}

/** The number part of a price, locale-formatted, no symbol. */
export function formatAmount(amount: number, locale: string = MONEY_LOCALE, currencyCode?: string): string {
  const numberLocale = resolveNumberLocale(locale, currencyCode);
  if (!currencyCode || currencyCode === "DZD") {
    return formatMoney(amount, { symbol: "", locale: numberLocale }).trim();
  }
  const decimals = currencyDecimals(currencyCode);
  return amount.toLocaleString(numberLocale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrency(
  amount: number,
  symbol: string,
  locale: string = MONEY_LOCALE,
  currencyCode?: string,
): string {
  if ((!currencyCode || currencyCode === "DZD") && !isPrefixCurrency(currencyCode, symbol)) {
    return formatMoney(amount, { symbol, locale: resolveNumberLocale(locale, currencyCode) });
  }
  const formatted = formatAmount(amount, locale, currencyCode);
  return isPrefixCurrency(currencyCode, symbol) ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
}
