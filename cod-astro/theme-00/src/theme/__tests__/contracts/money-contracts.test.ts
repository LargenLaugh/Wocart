// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatMoney, type ProductDetail, type StoreConfig } from "@wocart/storefront";
import type { StoreClient } from "@/theme/sdk";
import { currencyDecimals, formatAmount, formatCurrency, isPrefixCurrency, MONEY_LOCALE } from "@/theme/utils/money";
import { withDecimalSupport } from "@/theme/sdk-decimal";
import { TEST_CONFIG } from "../support/locals";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function makeProduct(): ProductDetail {
  return {
    id: "prod_1",
    name: "Coffee",
    description: null,
    descriptionFormat: "text",
    descriptionPlain: null,
    handle: "coffee",
    currency: "EUR",
    price: 19.99,
    compareAtPrice: 24.99,
    type: "PHYSICAL",
    hasVariants: true,
    variantOptions: [{ name: "Size", values: [{ value: "250g", hexColor: null }] }],
    sku: null,
    inventory: 10,
    trackInventory: true,
    lowStockThreshold: 2,
    categoryId: null,
    tags: [],
    metaTitle: null,
    metaDescription: null,
    reviewStats: null,
    category: null,
    variants: [
      {
        id: "var_1",
        variations: { Size: "250g" },
        price: 19.99,
        compareAtPrice: 24.99,
        sku: "COF-250",
        inventory: 10,
        lowStockThreshold: 2,
        imageId: null,
        isDefault: true,
      },
    ],
    images: [],
    quantityPricing: {
      offerId: "off_1",
      name: "Bundle",
      triggerVariantId: null,
      tiers: [{ quantity: 2, price: 34.5, freeShipping: true }],
    },
    offers: [],
  };
}

describe("theme-00 money formatting", () => {
  it("resolves decimals and prefix placement for all supported currencies", () => {
    expect(currencyDecimals("DZD")).toBe(0);
    expect(currencyDecimals("HUF")).toBe(0);
    expect(currencyDecimals("PLN")).toBe(2);
    expect(currencyDecimals("EUR")).toBe(2);
    expect(currencyDecimals("DKK")).toBe(2);
    expect(currencyDecimals("USD")).toBe(2);

    expect(isPrefixCurrency("EUR", "€")).toBe(true);
    expect(isPrefixCurrency("USD", "$")).toBe(true);
    expect(isPrefixCurrency("DZD", "دج")).toBe(false);
    expect(isPrefixCurrency("HUF", "Ft")).toBe(false);
    expect(isPrefixCurrency("PLN", "zł")).toBe(false);
    expect(isPrefixCurrency("DKK", "kr.")).toBe(false);
  });

  it("keeps DZD byte-identical to the SDK formatter", () => {
    expect(formatAmount(4500, MONEY_LOCALE, "DZD")).toBe(formatMoney(4500, { symbol: "", locale: MONEY_LOCALE }).trim());
    expect(formatCurrency(4500, "دج", MONEY_LOCALE, "DZD")).toBe(formatMoney(4500, { symbol: "دج", locale: MONEY_LOCALE }));
  });

  it("formats 0- and 2-decimal currencies with prefix/suffix placement", () => {
    expect(formatCurrency(12500, "Ft", MONEY_LOCALE, "HUF")).toBe(`${(12500).toLocaleString("hu-HU", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} Ft`);
    expect(formatCurrency(89.9, "zł", MONEY_LOCALE, "PLN")).toBe(`${(89.9).toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} zł`);
    expect(formatCurrency(19.99, "€", MONEY_LOCALE, "EUR")).toBe(`€${(19.99).toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
    expect(formatCurrency(149, "kr.", MONEY_LOCALE, "DKK")).toBe(`${(149).toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr.`);
    expect(formatCurrency(20, "$", MONEY_LOCALE, "USD")).toBe(`$${(20).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  });
});

describe("withDecimalSupport", () => {
  it("parses cloudflare StoreConfig with decimal freeShippingThreshold and ProductDetail with decimal variant and tier prices", async () => {
    const configPayload: StoreConfig = {
      ...TEST_CONFIG,
      currency: "EUR",
      currencySymbol: "€",
      media: { kind: "cloudflare", origin: "https://media.example.test" },
      freeShippingThreshold: 49.99,
    };
    const productPayload = makeProduct();

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/store/config")) {
        return new Response(JSON.stringify({ data: configPayload }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (url.includes("/store/products/coffee")) {
        return new Response(JSON.stringify({ data: productPayload }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      return new Response(null, { status: 404 });
    });
    globalThis.fetch = fetchMock as typeof fetch;

    const onError = vi.fn();
    const wrapped = withDecimalSupport(
      { config: { get: async () => null }, products: { get: async () => null }, pages: { landing: async () => null } } as unknown as StoreClient,
      { serverUrl: "https://api.example.test", apiKey: "test-key", theme: "theme-00", onError },
    );

    const cfg = await wrapped.config.get();
    expect(cfg?.media.kind).toBe("cloudflare");
    expect(cfg?.freeShippingThreshold).toBe(49.99);

    const prod = await wrapped.products.get("coffee");
    expect(prod?.variants[0]?.price).toBe(19.99);
    expect(prod?.variants[0]?.compareAtPrice).toBe(24.99);
    expect(prod?.quantityPricing?.tiers[0]?.price).toBe(34.5);
    expect(onError).not.toHaveBeenCalled();
  });
});
