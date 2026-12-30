// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { pickLocalized } from "@/i18n/config";
import { extensionMakeT, localizeStudioManifest } from "./studio-i18n";

const studioEn = {
  title: "Studio",
  page: { home: "Home page" },
  publish: { action: "Publish" },
  sections: { moved: "{section} moved to position {position} of {total}." },
  picker: { products_one: "{count} product", products_other: "{count} products" },
};

describe("Studio zh-CN localization", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("translates Studio UI strings, placeholders, and plurals when dashboard locale is zh-CN", () => {
    window.localStorage.setItem("locale", "zh-CN");
    const t = extensionMakeT(studioEn, studioEn, "en");
    expect(t("publish.action")).toBe("发布");
    expect(t("sections.moved", { section: "首屏", position: 1, total: 5 })).toBe("首屏 已移动至第 1 / 5 位。");
    expect(t("picker.products", { count: 3 })).toBe("3 件商品");
    expect(t("unknown.key")).toBe("unknown.key");
  });

  it("passes through unchanged for non-zh-CN locales and non-Studio dictionaries", () => {
    window.localStorage.setItem("locale", "en");
    expect(extensionMakeT(studioEn, studioEn, "en")("publish.action")).toBe("Publish");

    window.localStorage.setItem("locale", "zh-CN");
    const other = { title: "Other App", publish: { action: "Go" } };
    expect(extensionMakeT(other, other, "en")("publish.action")).toBe("Go");
  });

  it("translates manifest UI metadata labels while keeping manifest.content intact", () => {
    const payload = {
      success: true,
      data: {
        manifest: {
          surfaces: [{ key: "product", label: { ar: "صفحة المنتج", fr: "Page produit", en: "Product page" } }],
          components: {
            "product-order": {
              fields: [
                {
                  key: "packPickerStyle",
                  label: { ar: "اختيار قطع الباقة", fr: "Choix des pièces du pack", en: "Bundle piece picker" },
                  optionLabels: {
                    counter: { ar: "عدّاد", fr: "Compteur", en: "Counter" },
                  },
                },
              ],
            },
          },
          content: {
            en: { label: { ar: "تسمية", fr: "Libellé", en: "Price" } },
          },
        },
      },
    };

    const localized = localizeStudioManifest(payload);
    expect(localized.data.manifest.surfaces[0]!.label.en).toBe("商品详情页");
    expect(localized.data.manifest.components["product-order"].fields[0]!.label.en).toBe("套餐选品方式");
    expect(localized.data.manifest.components["product-order"].fields[0]!.optionLabels.counter.en).toBe("计数器");
    expect(localized.data.manifest.content.en.label.en).toBe("Price");
    expect(payload.data.manifest.surfaces[0]!.label.en).toBe("Product page");
  });

  it("translates known Studio passport strings in pickLocalized without affecting other labels", () => {
    expect(pickLocalized({ ar: "التصميم", fr: "Apparence", en: "Design" }, "zh-CN")).toBe("主题设计");
    expect(pickLocalized({ ar: "التقارير", fr: "Rapports", en: "Reports" }, "zh-CN")).toBe("Reports");
    expect(pickLocalized({ ar: "التصميم", fr: "Apparence", en: "Design" }, "en")).toBe("Design");
  });
});
