import { STUDIO_PASSPORT_ZH_CN } from "@/extensions/runtime/studio-zh-cn";

export const DEFAULT_LOCALE = "zh-CN" as const;
export const LOCALES = [DEFAULT_LOCALE] as const;
export type ExtensionLocale = "ar" | "en" | "fr";
export type Locale = ExtensionLocale | typeof DEFAULT_LOCALE;

export function extensionLocale(_locale: Locale): ExtensionLocale {
  return "en";
}

export function pickLocalized(text: Readonly<Partial<Record<string, string>>>, _locale: Locale): string {
  if (text["zh-CN"]) return text["zh-CN"];
  if (typeof text.en === "string" && Object.hasOwn(STUDIO_PASSPORT_ZH_CN, text.en)) return STUDIO_PASSPORT_ZH_CN[text.en]!;
  return text.en ?? "";
}

export function detectLocale(): Locale {
  return DEFAULT_LOCALE;
}
