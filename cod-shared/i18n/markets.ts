export const STORE_COUNTRIES = ["DZ", "HU", "PL", "NL", "DK", "US"] as const;
export type StoreCountry = (typeof STORE_COUNTRIES)[number];
export const MARKET_ZONES: Record<StoreCountry, string> = {
  DZ: "Africa/Algiers", HU: "Europe/Budapest", PL: "Europe/Warsaw",
  NL: "Europe/Amsterdam", DK: "Europe/Copenhagen", US: "America/New_York",
};

export function isStoreTimezone(value: string): boolean {
  if (value !== "UTC" && !value.includes("/")) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
