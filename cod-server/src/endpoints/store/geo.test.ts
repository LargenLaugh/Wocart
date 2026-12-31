import { afterEach, describe, expect, it, vi } from "vitest";
import { hasGeocoder, reverseGeocode } from "./geo";

afterEach(() => vi.unstubAllGlobals());

describe("optional store geocoding", () => {
  it.each(["", "http://example.org", "invalid", "https://nominatim.openstreetmap.org/reverse"])("disables %s", value => {
    expect(hasGeocoder({ REVERSE_GEOCODER_URL: value })).toBe(false);
  });

  it("maps Google address components and sends only the rounded point and locale", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ results: [{
      address_components: [
        { types: ["country"], long_name: "Denmark", short_name: "DK" },
        { types: ["locality"], long_name: "Town", short_name: "Town" },
        { types: ["postal_code"], long_name: "1000", short_name: "1000" },
      ],
    }] }));
    vi.stubGlobal("fetch", fetcher);
    const address = await reverseGeocode({ GOOGLE_MAPS_API_KEY: "test" }, { lat: 1.234567, lng: -2.000002, locale: "da" });
    expect(address).toMatchObject({ countryCode: "DK", city: "Town", postalCode: "1000" });
    const url = fetcher.mock.calls[0][0] as URL;
    expect(url.searchParams.get("latlng")).toBe("1.23457,-2.00000");
    expect(url.searchParams.get("language")).toBe("da");
  });
});
