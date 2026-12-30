// @vitest-environment node
/// <reference types="vitest/globals" />

import { Window } from "happy-dom";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { testLocals } from "../../../__tests__/support/locals";
import { productFixture } from "../../../__tests__/support/product";
import { en } from "@/theme/content/en";
import VariantPreview from "../VariantPreview.astro";
import VariantSelector from "../VariantSelector.astro";

async function renderComponent(Component: Parameters<AstroContainer["renderToString"]>[0], props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Component, {
    locals: testLocals(),
    props,
  });
  const doc = new Window().document;
  doc.body.innerHTML = html;
  return doc;
}

describe("VariantPreview and VariantSelector thumbnails", () => {
  const twoAxisWithColorPhotos = productFixture({
    hasVariants: true,
    variantOptions: [
      { name: "Color", values: [{ value: "Black", hexColor: "#111111" }, { value: "White", hexColor: "#ffffff" }] },
      { name: "Size", values: [{ value: "M", hexColor: null }, { value: "L", hexColor: null }] },
    ],
    images: [
      { id: "img_black", key: "products/black.jpg", url: "https://cdn.example.com/black.jpg", altText: "Black shirt", width: 800, height: 800, position: 1 },
      { id: "img_white", key: "products/white.jpg", url: "https://cdn.example.com/white.jpg", altText: "White shirt", width: 800, height: 800, position: 2 },
    ],
    variants: [
      { id: "bm", variations: { Color: "Black", Size: "M" }, price: 2500, compareAtPrice: null, sku: null, inventory: 5, lowStockThreshold: 2, imageId: "img_black", isDefault: true },
      { id: "bl", variations: { Color: "Black", Size: "L" }, price: 2500, compareAtPrice: null, sku: null, inventory: 5, lowStockThreshold: 2, imageId: "img_black", isDefault: false },
      { id: "wm", variations: { Color: "White", Size: "M" }, price: 2500, compareAtPrice: null, sku: null, inventory: 5, lowStockThreshold: 2, imageId: "img_white", isDefault: false },
      { id: "wl", variations: { Color: "White", Size: "L" }, price: 2500, compareAtPrice: null, sku: null, inventory: 5, lowStockThreshold: 2, imageId: "img_white", isDefault: false },
    ],
  });

  it("renders inline preview and modal dialog when variants have images", async () => {
    const doc = await renderComponent(VariantPreview, { product: twoAxisWithColorPhotos, content: en });
    expect(doc.querySelector("#variant-preview")).not.toBeNull();
    expect(doc.querySelector("#variant-preview-dialog")).not.toBeNull();
    expect(doc.querySelector("#variant-preview-img")?.getAttribute("src")).toBe("https://cdn.example.com/black.jpg");
    expect(doc.querySelector("#variant-preview-label")?.textContent?.trim()).toBe("Black / M");
  });

  it("omits inline preview when no variant has an image", async () => {
    const noImgs = productFixture({
      hasVariants: true,
      variantOptions: [{ name: "Size", values: [{ value: "M", hexColor: null }] }],
      variants: [{ id: "m", variations: { Size: "M" }, price: 2500, compareAtPrice: null, sku: null, inventory: 5, lowStockThreshold: 2, imageId: null, isDefault: true }],
    });
    const doc = await renderComponent(VariantPreview, { product: noImgs, content: en });
    expect(doc.querySelector("#variant-preview")).toBeNull();
    expect(doc.querySelector("#variant-preview-dialog")).toBeNull();
  });

  it("shows option thumbnails only on the axis whose values map to distinct images", async () => {
    const doc = await renderComponent(VariantSelector, { product: twoAxisWithColorPhotos });
    const colorBtns = [...doc.querySelectorAll('.variant-opt[data-option="Color"]')];
    const sizeBtns = [...doc.querySelectorAll('.variant-opt[data-option="Size"]')];
    expect(colorBtns.every((btn) => btn.querySelector("img.opt-thumb") !== null)).toBe(true);
    expect(sizeBtns.every((btn) => btn.querySelector("img.opt-thumb") === null)).toBe(true);
  });
});
