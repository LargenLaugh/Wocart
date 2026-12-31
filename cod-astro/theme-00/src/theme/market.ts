import { message } from "./content/messages";
import type { StoreFrontContent } from "./content/types";

export const REVOKE_ANALYTICS_PATH = "/api/analytics/revoke";
export const GEO_PATH = "/api/geo/reverse";
export const INTERNATIONAL_MARKETS = ["HU", "PL", "NL", "DK", "US"] as const;

export function marketContent(
  words: StoreFrontContent,
  country: string,
  lang: string,
  overrides?: Readonly<Record<string, unknown>> | null,
): StoreFrontContent {
  if (country === "DZ") return words;

  // Locale is the reader's language, not the destination. Keep merchant edits.
  const name = new Intl.DisplayNames(lang, { type: "region" }).of(country) ?? country;
  const home = message({ formMarketHome: words.formMarketHome }, "formMarketHome", { country: name }, lang);
  const defaults: Partial<Record<keyof StoreFrontContent, string>> = {
    announcementText: home,
    footerAbout: home,
    defaultMetaDescription: "{storeName} · " + home,
    heroSubtitle: home,
    trust2Title: home,
    feature2Title: words.formHomeDelivery,
    feature2Sub: home,
    howStep1Sub: words.formMarketInstructions,
    productDeliveryNote: home,
    productAssureDelivery: words.formHomeDelivery,
    shippingCalculated: words.formMarketCalculating,
    formPhoneInvalid: words.formMarketPhoneInvalid,
  };
  const content = { ...words };
  for (const [key, text] of Object.entries(defaults)) {
    if (typeof overrides?.[key] !== "string") content[key as keyof StoreFrontContent] = text;
  }
  return content;
}
