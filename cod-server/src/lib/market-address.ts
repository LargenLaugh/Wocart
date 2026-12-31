import { z } from "zod";
import { LAST_WILAYA_ID } from "../../../cod-shared/places";
import { STORE_COUNTRIES } from "../../../cod-shared/i18n/markets";
import { canonicalPhone, normalizePhoneForCountry } from "../../../cod-shared/lib/phone";

/** Updates and contacts outside checkout carry a canonical local DZ or E.164 phone. */
export const contactPhone = z.string().trim().max(64).refine(
  value => canonicalPhone(value) === value, "Invalid phone number",
);

export const marketAddress = {
  phone: z.string().trim().max(64),
  countryCode: z.enum(STORE_COUNTRIES).optional(),
  postalCode: z.string().trim().min(1).max(20).optional(),
  region: z.string().trim().max(120).optional(),
  city: z.string().trim().max(120).nullish(),
  wilayaId: z.number().int().min(1).max(LAST_WILAYA_ID).nullable().default(null),
  communeId: z.string().trim().min(1).max(200).nullable().default(null),
};

const addressSchema = z.object(marketAddress);
type Destination = z.infer<typeof addressSchema> & { address?: string | null; deliveryType?: string };

export function checkMarketAddress(data: Destination, ctx: z.RefinementCtx) {
  const country = data.countryCode ?? "DZ";
  const issue = (key: string, message = "Required for this market") =>
    ctx.addIssue({ code: "custom", path: [key], message });
  const phone = normalizePhoneForCountry(data.phone, country);
  if (!phone) issue("phone", country === "DZ" ? "رقم الهاتف غير صحيح — أدخل رقماً جزائرياً يبدأ بـ 05 أو 06 أو 07" : "Invalid phone number for " + country);
  if (country === "DZ") {
    if (!data.wilayaId) issue("wilayaId");
    if (!data.communeId) issue("communeId");
  } else {
    if (data.wilayaId || data.communeId) issue("countryCode", "Unexpected province or commune ID");
    if (data.deliveryType && data.deliveryType !== "home") issue("deliveryType", "Only home delivery is available");
    for (const key of ["city", "postalCode", "address"] as const) if (!data[key]?.trim()) issue(key);
  }
}

export function normalizeDestination<T extends Destination>(data: T): T {
  return { ...data, phone: normalizePhoneForCountry(data.phone, data.countryCode ?? "DZ") ?? data.phone };
}
