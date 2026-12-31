import { useMemo } from "react";
import { useStoreCurrency, type ActiveStoreCurrency } from "@/lib/store-currency";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { getDict, type Namespace } from "./dictionaries";
import { makeT, type Translate } from "./core";

export function useLocale(): Locale {
  useStoreCurrency();
  return DEFAULT_LOCALE;
}

export function useT(ns: Namespace): Translate {
  const currency = useStoreCurrency();
  return useMemo(() => dashboardT(DEFAULT_LOCALE, ns, currency), [ns, currency]);
}

export function dashboardT(_locale: Locale, ns: Namespace, currency: ActiveStoreCurrency): Translate {
  return makeT(getDict(DEFAULT_LOCALE, ns), {}, DEFAULT_LOCALE, {
    storeSymbol: currency.symbol,
    storeCode: currency.code,
    ...(ns === "common" && { storeCurrencyName: new Intl.DisplayNames(DEFAULT_LOCALE, { type: "currency" }).of(currency.code) ?? currency.code }),
  });
}
