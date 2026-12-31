export const DEFAULT_LANGUAGE = "ar";

export function pageLocale(): string {
  return typeof document === "undefined" ? DEFAULT_LANGUAGE : document.documentElement.lang || DEFAULT_LANGUAGE;
}
