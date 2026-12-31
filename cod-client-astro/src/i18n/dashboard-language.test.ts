// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { detectLocale, LOCALES } from "./config";
import { getDict } from "./dictionaries";
import { storeLanguageName } from "./store-language";

describe("Chinese merchant dashboard", () => {
  it.each(["ar", "en", "fr", "hu"])("ignores an old %s cookie and local preference", (saved) => {
    document.cookie = `locale=${saved}`;
    localStorage.setItem("locale", saved);
    expect(LOCALES).toEqual(["zh-CN"]);
    expect(detectLocale()).toBe("zh-CN");
    expect(getDict(detectLocale(), "common").save).toBe("保存");
  });

  it("keeps the shopper language editable with Chinese labels", () => {
    expect(storeLanguageName("ar")).toBe("阿拉伯语");
    expect(storeLanguageName("hu")).toBe("匈牙利语");
  });

  it("prerenders a Chinese shell and imports only Chinese UI messages", () => {
    const read = (file: string) => readFileSync(join(import.meta.dirname, file), "utf8");
    expect(read("../layouts/BaseLayout.astro")).toContain('<html lang={DEFAULT_LOCALE} dir="ltr">');
    expect(read("dictionaries.ts")).not.toMatch(/locales\/(ar|en|fr)\//);
    expect(read("../layouts/AuthLayout.astro")).not.toContain("LanguageSwitcher");
    expect(read("../components/layout/Topbar.tsx")).not.toContain("switchLocale");
  });
});
