// @vitest-environment node
/**
 * What the offer tiles say. Every tile states how many pieces it sells, read
 * from the data and never from the offer's name, and a free reward of more than
 * one unit says so. Arabic uses the language's own plural forms.
 */
/// <reference types="vitest/globals" />

import { testLocals } from "../../../__tests__/support/locals";
import { Window } from "happy-dom";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { OfferSchema, type Offer } from "@wocart/storefront";
import { productFixture as product } from "../../../__tests__/support/product";
import OfferTiers from "../OfferTiers.astro";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";

/** Built through the SDK's own schema, so the fixture cannot drift from the storefront contract. */
function offer(overrides: Partial<Offer> = {}): Offer {
  return OfferSchema.parse({
    id: "offer_1",
    name: "عرض",
    discountType: "free",
    triggerQuantity: 3,
    triggerVariantId: null,
    rewardQuantity: 1,
    rewardProductId: "prod_1",
    rewardProductName: "Casque Bluetooth",
    rewardVariantId: null,
    rewardVariantLabel: null,
    rewardUnitPrice: 4500,
    ...overrides,
  });
}

async function render(props: Record<string, unknown>, locale: "en" | "ar" = "en") {
  const container = await AstroContainer.create();
  const html = await container.renderToString(OfferTiers, {
    locals: testLocals(locale === "ar" ? { locale, isRTL: true, routing: { primary: "ar", published: ["ar"] }, content: ar } : {}),
    props: {
      product: product(),
      offers: [],
      basePrice: 4500,
      comparePrice: null,
      cur: "DA",
      isRTL: locale === "ar",
      content: locale === "ar" ? ar : en,
      defaultVariantId: null,
      ...props,
    },
  });
  const document = new Window().document;
  document.body.innerHTML = html;
  return document;
}

const text = (element: { textContent: string | null } | null) => element?.textContent?.replace(/\s+/g, " ").trim() ?? "";

describe("an offer tile", () => {
  it("states the pieces it sells from the trigger quantity, whatever the offer is named", async () => {
    const doc = await render({ offers: [offer({ triggerQuantity: 3, name: "عرض" })] });
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-qty"))).toBe("3 pieces");
  });

  it("says how many units a free reward gives when that is more than one", async () => {
    const doc = await render({ offers: [offer({ triggerQuantity: 3, rewardQuantity: 2, rewardProductName: "Logitech" })] });
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-reward"))).toBe("2 × Logitech · Free");
  });

  it("names a single free unit without a count", async () => {
    const doc = await render({ offers: [offer({ rewardQuantity: 1, rewardProductName: "Casque" })] });
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-reward"))).toBe("Casque · Free");
  });

  it("gives the base tile its one piece", async () => {
    const doc = await render({ offers: [offer()] });
    expect(text(doc.querySelector("#tier-card-base .tier-qty"))).toBe("1 piece");
  });
});

describe("a quantity tier", () => {
  it("states its pieces beside its per-unit price", async () => {
    const doc = await render({
      product: product({
        quantityPricing: {
          offerId: "qp_1",
          name: "Bundle",
          triggerVariantId: null,
          tiers: [
            { quantity: 2, price: 8000, freeShipping: false },
            { quantity: 3, price: 11000, freeShipping: true },
          ],
        },
      }),
    });
    const tiles = [...doc.querySelectorAll(".qty-tier")];
    expect(tiles.map((tile) => text(tile.querySelector(".tier-qty")))).toEqual(["1 piece", "2 pieces", "3 pieces"]);
    expect(tiles[2]!.textContent).toContain("Free Shipping");
  });
});

describe("the same tiles in Arabic", () => {
  it("uses the language's own forms for two pieces and for a few", async () => {
    const doc = await render({ offers: [offer({ triggerQuantity: 2 }), offer({ id: "offer_2", triggerQuantity: 3 })] }, "ar");
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-qty"))).toBe("قطعتان");
    expect(text(doc.querySelector("#tier-card-offer_2 .tier-qty"))).toBe("3 قطع");
  });
});

describe("quantity pack picker modes", () => {
  const pricing = {
    offerId: "qp_mix",
    name: "Mix & Match",
    triggerVariantId: null,
    tiers: [
      { quantity: 1, price: 2000, freeShipping: false },
      { quantity: 3, price: 5400, freeShipping: false },
      { quantity: 5, price: 8000, freeShipping: true },
    ],
  };

  const singleAxisProduct = () =>
    product({
      hasVariants: true,
      variantOptions: [{ name: "Flavor", values: [{ value: "Strawberry", hexColor: null }, { value: "Mango", hexColor: null }] }],
      images: [
        { id: "img_s", key: "products/s.jpg", url: "https://cdn.example.com/s.jpg", altText: "Strawberry", width: 600, height: 600, position: 1 },
        { id: "img_m", key: "products/m.jpg", url: "https://cdn.example.com/m.jpg", altText: "Mango", width: 600, height: 600, position: 2 },
      ],
      variants: [
        { id: "v_s", variations: { Flavor: "Strawberry" }, price: 2000, compareAtPrice: null, sku: null, inventory: 4, lowStockThreshold: 2, imageId: "img_s", isDefault: true },
        { id: "v_m", variations: { Flavor: "Mango" }, price: 2000, compareAtPrice: null, sku: null, inventory: 5, lowStockThreshold: 2, imageId: "img_m", isDefault: false },
      ],
      quantityPricing: pricing,
    });

  const twoAxisProduct = () =>
    product({
      hasVariants: true,
      variantOptions: [
        { name: "Color", values: [{ value: "Black", hexColor: "#111111" }, { value: "White", hexColor: "#ffffff" }] },
        { name: "Size", values: [{ value: "M", hexColor: null }, { value: "L", hexColor: null }] },
      ],
      variants: [
        { id: "bm", variations: { Color: "Black", Size: "M" }, price: 2000, compareAtPrice: null, sku: null, inventory: 4, lowStockThreshold: 2, imageId: null, isDefault: true },
        { id: "bl", variations: { Color: "Black", Size: "L" }, price: 2000, compareAtPrice: null, sku: null, inventory: 4, lowStockThreshold: 2, imageId: null, isDefault: false },
        { id: "wm", variations: { Color: "White", Size: "M" }, price: 2000, compareAtPrice: null, sku: null, inventory: 4, lowStockThreshold: 2, imageId: null, isDefault: false },
        { id: "wl", variations: { Color: "White", Size: "L" }, price: 2000, compareAtPrice: null, sku: null, inventory: 4, lowStockThreshold: 2, imageId: null, isDefault: false },
      ],
      quantityPricing: pricing,
    });

  it("auto renders counter mode for a single-axis flavor product with thumbnails", async () => {
    const doc = await render({ product: singleAxisProduct(), packPickerStyle: "auto" });
    const picker = doc.querySelector("#qty-tier-picker");
    expect(picker?.getAttribute("data-pack-mode")).toBe("counter");
    expect(doc.querySelectorAll(".pack-card")).toHaveLength(2);
    expect(doc.querySelectorAll(".pack-card-img")).toHaveLength(2);
    expect(doc.querySelector("#pack-bar-fill")).not.toBeNull();
  });

  it("auto renders slots mode for a two-axis variant product", async () => {
    const doc = await render({ product: twoAxisProduct(), packPickerStyle: "auto" });
    const picker = doc.querySelector("#qty-tier-picker");
    expect(picker?.getAttribute("data-pack-mode")).toBe("slots");
    expect(doc.querySelectorAll(".qty-slot")).toHaveLength(5);
  });

  it("respects explicit slots and counter overrides", async () => {
    const singleSlots = await render({ product: singleAxisProduct(), packPickerStyle: "slots" });
    expect(singleSlots.querySelector("#qty-tier-picker")?.getAttribute("data-pack-mode")).toBe("slots");
    expect(singleSlots.querySelectorAll(".qty-slot")).toHaveLength(5);

    const twoCounter = await render({ product: twoAxisProduct(), packPickerStyle: "counter" });
    expect(twoCounter.querySelector("#qty-tier-picker")?.getAttribute("data-pack-mode")).toBe("counter");
    expect(twoCounter.querySelectorAll(".pack-card")).toHaveLength(4);
  });
});
