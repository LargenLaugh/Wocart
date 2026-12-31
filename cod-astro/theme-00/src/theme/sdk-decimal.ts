import {
  LandingPageSchema,
  ProductSchema,
  ProductVariantSchema,
  QuantityPricingSchema,
  StoreConfigSchema,
  type LandingPage,
  type ProductDetail,
  type StoreConfig,
} from "@wocart/storefront";
import { z } from "zod";

const ProductVariantDecimalSchema = ProductVariantSchema.extend({
  price: z.number().min(0),
  compareAtPrice: z.number().min(0).nullable(),
});

const QuantityPricingDecimalSchema = QuantityPricingSchema.extend({
  tiers: z.array(
    z.object({
      quantity: z.number().int(),
      price: z.number(),
      freeShipping: z.boolean(),
    }),
  ),
});

const ProductDetailDecimalSchema = ProductSchema.extend({
  variants: z.array(ProductVariantDecimalSchema),
  quantityPricing: QuantityPricingDecimalSchema.nullable(),
});

const StoreConfigDecimalSchema = StoreConfigSchema.extend({
  domainAllowed: z.boolean().optional(),
  country: z.string().length(2).optional(),
  timezone: z.string().optional(),
  ga4MeasurementId: z.string().regex(/^G-[A-Z0-9]{4,20}$/).optional().catch(undefined),
  intlCheckout: z.object({ geolocationEnabled: z.boolean() }).nullish(),
  freeShippingThreshold: z.number().nullable(),
});

const LandingPageDecimalSchema = LandingPageSchema.extend({
  product: ProductDetailDecimalSchema.nullable(),
});

export interface DecimalClientOptions {
  host?: string;
  serverUrl: string;
  apiKey: string;
  theme: string;
  locale?: string;
  onError: (error: { operation: string; code: string }) => void;
}

interface DecimalClientTarget {
  config: { get: () => Promise<StoreConfig | null> };
  products: { get: (handle: string) => Promise<ProductDetail | null> };
  pages: { landing: (slug: string, options?: { preview?: boolean }) => Promise<LandingPage | null> };
}

function localizedUrl(opts: DecimalClientOptions, path: string, params: Record<string, string | undefined> = {}): string {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) search.set(name, value);
  }
  if (opts.locale !== undefined) search.set("locale", opts.locale);
  const base = opts.serverUrl.replace(/\/$/, "");
  const query = search.toString();
  return query === "" ? `${base}${path}` : `${base}${path}?${query}`;
}

async function fetchJson(
  url: string,
  apiKey: string,
  retries = 2,
  host?: string,
): Promise<{ status: number; body: unknown }> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "X-Store-API-Key": apiKey,
          ...(host && { "X-Storefront-Host": host }),
          "Content-Type": "application/json",
        },
      });
      if ((response.status === 429 || response.status >= 500) && attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
        continue;
      }
      const text = await response.text();
      const body = text ? (JSON.parse(text) as unknown) : null;
      return { status: response.status, body };
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Network error");
}

function unwrapData(body: unknown): unknown {
  if (typeof body === "object" && body !== null && "data" in body) {
    return (body as { data: unknown }).data;
  }
  return body;
}

export function withDecimalSupport<T extends DecimalClientTarget>(client: T, opts: DecimalClientOptions): T {
  let cachedConfig: StoreConfig | null = null;

  const configGet = async (): Promise<StoreConfig | null> => {
    if (cachedConfig !== null) return cachedConfig;
    try {
      const { status, body } = await fetchJson(localizedUrl(opts, "/store/config", { theme: opts.theme }), opts.apiKey, 2, opts.host);
      if (status < 200 || status >= 300) {
        opts.onError({ operation: "config.get", code: `HTTP_${status}` });
        return null;
      }
      const parsed = StoreConfigDecimalSchema.nullable().safeParse(unwrapData(body));
      if (!parsed.success) {
        opts.onError({ operation: "config.get", code: "SCHEMA_VALIDATION_FAILED" });
        return null;
      }
      if (parsed.data !== null) cachedConfig = parsed.data as StoreConfig;
      return parsed.data as StoreConfig | null;
    } catch {
      opts.onError({ operation: "config.get", code: "NETWORK_ERROR" });
      return null;
    }
  };

  const productsGet = async (handle: string): Promise<ProductDetail | null> => {
    try {
      const { status, body } = await fetchJson(
        localizedUrl(opts, `/store/products/${encodeURIComponent(handle)}`),
        opts.apiKey,
      );
      if (status === 404) return null;
      if (status < 200 || status >= 300) {
        opts.onError({ operation: "products.get", code: `HTTP_${status}` });
        return null;
      }
      const parsed = ProductDetailDecimalSchema.nullable().safeParse(unwrapData(body));
      if (!parsed.success) {
        opts.onError({ operation: "products.get", code: "SCHEMA_VALIDATION_FAILED" });
        return null;
      }
      return parsed.data as ProductDetail | null;
    } catch {
      opts.onError({ operation: "products.get", code: "NETWORK_ERROR" });
      return null;
    }
  };

  const pagesLanding = async (slug: string, options: { preview?: boolean } = {}): Promise<LandingPage | null> => {
    try {
      const { status, body } = await fetchJson(
        localizedUrl(opts, `/store/landing-pages/${encodeURIComponent(slug)}`, {
          theme: opts.theme,
          preview: options.preview === true ? "1" : undefined,
        }),
        opts.apiKey,
      );
      if (status === 404) return null;
      if (status < 200 || status >= 300) {
        opts.onError({ operation: "pages.landing", code: `HTTP_${status}` });
        return null;
      }
      const parsed = LandingPageDecimalSchema.nullable().safeParse(unwrapData(body));
      if (!parsed.success) {
        opts.onError({ operation: "pages.landing", code: "SCHEMA_VALIDATION_FAILED" });
        return null;
      }
      return parsed.data as LandingPage | null;
    } catch {
      opts.onError({ operation: "pages.landing", code: "NETWORK_ERROR" });
      return null;
    }
  };

  return {
    ...client,
    config: { ...client.config, get: configGet },
    products: { ...client.products, get: productsGet },
    pages: { ...client.pages, landing: pagesLanding },
  };
}
