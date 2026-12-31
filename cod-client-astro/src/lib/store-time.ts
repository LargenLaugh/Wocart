import { DEFAULT_ZONE, storeDayOf } from "../../../cod-shared/time/store-day";

export function activeTimeZone(): string {
  try {
    const zone = JSON.parse(sessionStorage.getItem("codflow:store-summary") ?? "{}").timezone;
    return zone || DEFAULT_ZONE;
  } catch {
    return DEFAULT_ZONE;
  }
}

const DAY_MS = 86_400_000;

/** The store's calendar day (YYYY-MM-DD) at `now`. */
export function storeDay(now: Date = new Date()): string {
  return storeDayOf(now.toISOString(), activeTimeZone());
}

export function shiftDay(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The store's month (YYYY-MM) at `now`. */
export function storeMonth(now: Date = new Date()): string {
  return storeDay(now).slice(0, 7);
}

export function shiftMonth(month: string, months: number): string {
  const [year, index] = [Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + months];
  return new Date(Date.UTC(year, index, 1)).toISOString().slice(0, 7);
}

/** The first and last store days of a month (YYYY-MM). */
export function monthDays(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: shiftDay(`${shiftMonth(month, 1)}-01`, -1) };
}

const INTL_LOCALES: Record<string, string> = {
  "zh-CN": "zh-CN",
  ar: "ar-DZ",
  fr: "fr-DZ",
  en: "en-DZ",
  hu: "hu-HU",
  pl: "pl-PL",
  nl: "nl-NL",
  da: "da-DK",
};

export const intlLocale = (locale: string) => INTL_LOCALES[locale] ?? `${locale}-DZ`;

/** A store day (YYYY-MM-DD) as the merchant reads it: 1 Nov 2026. */
export function formatStoreDay(day: string, locale: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(new Date(`${day}T00:00:00.000Z`));
}

const DAY_STYLES = {
  /** 14 Nov */
  short: { day: "numeric", month: "short" },
  weekday: { weekday: "short" },
  /** Saturday 14 November */
  long: { weekday: "long", day: "numeric", month: "long" },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

/** A store day whose year the merchant already sees. */
export function dayText(day: string, locale: string, style: keyof typeof DAY_STYLES): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { ...DAY_STYLES[style], timeZone: "UTC" }).format(new Date(`${day}T00:00:00.000Z`));
}

/** A month (YYYY-MM) as the merchant reads it: November 2026. */
export function formatMonth(month: string, locale: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${month}-01T00:00:00.000Z`));
}

/** A month in a few letters: Nov. */
export function monthText(month: string, locale: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "UTC", month: "short" }).format(new Date(`${month}-01T00:00:00.000Z`));
}
