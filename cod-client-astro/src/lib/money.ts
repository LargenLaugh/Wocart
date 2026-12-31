import type { Locale } from "@/i18n/config";
import type { StoreLocale } from "../../../cod-shared/i18n/locales";
import { apart } from "./apart";
import { isStoreCurrency } from "../../../cod-shared/i18n/currency";
import { activeStoreCurrency, resolveStoreCurrency } from "./store-currency";
import { intlLocale } from "./store-time";

/** A currency's sign as merchants write it: DA, Ft, zł, €, kr., $; any other by its code. */
export function signOf(currency: string): string {
  const active = activeStoreCurrency();
  if (currency === active.code) return active.symbol;
  return isStoreCurrency(currency) ? resolveStoreCurrency({ currency }).symbol : currency;
}

/** An amount then its sign, kept in one direction inside any sentence: money with two decimals when it has cents, a rate with up to `digits`. */
export function formatIn(amount: number, currency: string, locale: string, digits = 2): string {
  const cents = digits === 2 && !Number.isInteger(amount) ? 2 : 0;
  return `⁨${new Intl.NumberFormat(intlLocale(locale), { minimumFractionDigits: cents, maximumFractionDigits: digits }).format(amount)} ${signOf(currency)}⁩`;
}

export function formatMoney(
  amount: number | null | undefined,
  locale: Locale | StoreLocale,
  currency?: string,
  digits: Pick<Intl.NumberFormatOptions, "minimumFractionDigits" | "maximumFractionDigits"> = {},
): string {
  if (amount == null) return "-";
  const active = activeStoreCurrency();
  const useActive = currency === undefined;
  const symbol = useActive ? active.symbol : currency;
  const hasDigits = digits.minimumFractionDigits !== undefined || digits.maximumFractionDigits !== undefined;
  const formatOptions = hasDigits
    ? digits
    : useActive && active.decimals === 2
      ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      : {};
  const isPrefix = useActive && active.symbolPosition === "prefix";
  if (isPrefix) {
    const abs = new Intl.NumberFormat(intlLocale(locale), formatOptions).format(Math.abs(amount));
    return amount < 0 ? apart(`-${symbol}${abs}`) : `${symbol}${abs}`;
  }
  const number = new Intl.NumberFormat(intlLocale(locale), formatOptions).format(amount);
  return amount < 0 ? `${apart(number)} ${symbol}` : `${number} ${symbol}`;
}
