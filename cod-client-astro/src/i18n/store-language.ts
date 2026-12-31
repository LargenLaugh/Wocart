import type { StoreLocale } from "../../../cod-shared/i18n/locales";
import { DEFAULT_LOCALE } from "./config";

const names = new Intl.DisplayNames(DEFAULT_LOCALE, { type: "language" });

export function storeLanguageName(locale: StoreLocale) {
  return names.of(locale) ?? locale;
}
