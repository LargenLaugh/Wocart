import { useEffect, useMemo, useState } from "react";
import { useStoreCurrency, type ActiveStoreCurrency } from "@/lib/store-currency";
import { detectLocale, persistLocale, applyDocumentLocale, type Locale } from "./config";
import { getDict, type Namespace } from "./dictionaries";
import { makeT as buildT, type Translate } from "./core";

/** Current locale, read once per island mount (client-only islands only). */
export function useLocale(): Locale {
  useStoreCurrency();
  return useDashboardLocale();
}

function useDashboardLocale(): Locale {
  const [locale, setLocale] = useState<Locale>(() => detectLocale());

  useEffect(() => {
    const sync = () => setLocale(detectLocale());
    window.addEventListener("codflow:locale", sync);
    return () => window.removeEventListener("codflow:locale", sync);
  }, []);

  return locale;
}

/** Translator for a namespace. Synchronous — dictionaries are bundled. */
export function useT(ns: Namespace): Translate {
  const locale = useDashboardLocale();
  const currency = useStoreCurrency();
  return useMemo(() => dashboardT(locale, ns, currency), [locale, ns, currency]);
}

export function dashboardT(locale: Locale, ns: Namespace, currency: ActiveStoreCurrency): Translate {
  return buildT(getDict(locale, ns), getDict("en", ns), locale, {
    storeSymbol: currency.symbol,
    storeCode: currency.code,
    ...(ns === "common" && { storeCurrencyName: new Intl.DisplayNames(locale, { type: "currency" }).of(currency.code) ?? currency.code }),
  });
}

export function switchLocale(locale: Locale): void {
  persistLocale(locale);
  applyDocumentLocale(locale);
  // Dictionaries are bundled per locale — a reload swaps every string at once.
  window.location.reload();
}
