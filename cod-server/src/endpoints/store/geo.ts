import { z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { stores } from "@/db/schema";
import { storefrontClientIp } from "@/lib/storefront-client-ip";
import type { Env } from "@/types/env";
import type { AppContext } from "@/types";
import type { Context } from "hono";

export const reverseInput = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  locale: z.enum(["ar", "en", "fr", "hu", "pl", "nl", "da"]).optional(),
});
export const reverseAddress = z.object({
  countryCode: z.string().length(2),
  city: z.string().max(120),
  region: z.string().max(120),
  postalCode: z.string().max(20),
  address: z.string().max(300),
});
type Location = z.infer<typeof reverseInput>;
type Config = Pick<Env, "REVERSE_GEOCODER_URL" | "GOOGLE_MAPS_API_KEY">;

const googleBody = z.object({ results: z.array(z.object({
  address_components: z.array(z.object({ long_name: z.string(), short_name: z.string(), types: z.array(z.string()) })),
})) });
const osmBody = z.object({ address: z.record(z.string(), z.string()) });

export function hasGeocoder(env: Config) {
  return Boolean(env.GOOGLE_MAPS_API_KEY || osmEndpoint(env.REVERSE_GEOCODER_URL));
}

function osmEndpoint(value?: string) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.hostname.replace(/\.$/, "") === "nominatim.openstreetmap.org") return null;
  return url;
}

export async function reverseGeocode(env: Config, point: Location) {
  const [lat, lon] = [point.lat.toFixed(5), point.lng.toFixed(5)];
  const language = point.locale ?? "en";
  const key = env.GOOGLE_MAPS_API_KEY;
  const url = key ? new URL("https://maps.googleapis.com/maps/api/geocode/json") : osmEndpoint(env.REVERSE_GEOCODER_URL);
  if (!url) return null;
  const params = key ? { latlng: lat + "," + lon, language, key } : { lat, lon, "accept-language": language, format: "jsonv2", addressdetails: "1" };
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const response = await fetch(url, { signal: AbortSignal.timeout(4500), redirect: "error", headers: { Accept: "application/json" } });
  if (!response.ok) return null;
  const body: unknown = await response.json();
  if (key) {
    const parts = googleBody.parse(body).results[0]?.address_components;
    if (!parts) return null;
    const get = (type: string) => parts.find(part => part.types.includes(type));
    return reverseAddress.parse({
      countryCode: get("country")?.short_name.toUpperCase(),
      postalCode: get("postal_code")?.long_name ?? "",
      city: get("locality")?.long_name ?? get("postal_town")?.long_name ?? "",
      region: get("administrative_area_level_1")?.long_name ?? "",
      address: [get("route")?.long_name, get("street_number")?.long_name].filter(Boolean).join(" "),
    });
  }
  const a = osmBody.parse(body).address;
  return reverseAddress.parse({
    countryCode: a.country_code?.toUpperCase(),
    postalCode: a.postcode ?? "",
    city: a.city ?? a.town ?? a.village ?? a.municipality ?? "",
    region: a.state ?? a.county ?? "",
    address: [a.road ?? a.pedestrian, a.house_number].filter(Boolean).join(" "),
  });
}

export async function reverseLocation(c: Context<AppContext>) {
  c.header("Cache-Control", "private, no-store");
  const failure = { success: false, error: "Address unavailable" };
  if (!hasGeocoder(c.env) || !c.env.REVIEW_RATE_LIMITER) return c.json(failure, 503);
  try {
    const ip = storefrontClientIp(c);
    if (!ip || !(await c.env.REVIEW_RATE_LIMITER.limit({ key: "geo:" + ip })).success) return c.json(failure, 429);
    const store = await getDb(c.env.DB).select({ country: stores.country, settings: stores.intlCheckout })
      .from(stores).where(eq(stores.id, c.get("storeId")!)).get();
    if (!store?.settings?.geolocationEnabled || store.country === "DZ") return c.json(failure, 403);
    const address = await reverseGeocode(c.env, reverseInput.parse(await c.req.json()));
    if (!address || address.countryCode !== store.country) return c.json(failure, 422);
    return c.json({ success: true, data: address }, 200);
  } catch {
    return c.json(failure, 503);
  }
}
