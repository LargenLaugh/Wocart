// @vitest-environment node
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import CustomerFields from "@/theme/components/order/CustomerFields.astro";
import { resolveContent } from "@/theme/content";
import { ar } from "@/theme/content/ar";
import { en } from "@/theme/content/en";
import { pl } from "@/theme/content/pl";
import { testLocals, TEST_CONFIG } from "../support/locals";

describe("market fields", () => {
  it("uses the configured destination in either payment mode and keeps store text", () => {
    expect(resolveContent("en", null, true, "PL").productDeliveryNote).toBe("Home delivery in Poland");
    expect(resolveContent("en", null, false, "US").announcementText).toContain("United States");
    expect(resolveContent("en", { footerAbout: "Custom" }, true, "DK").footerAbout).toBe("Custom");
  });

  it.each([en, ar, pl])("renders home delivery and a complete international address independently of language", async content => {
    const container = await AstroContainer.create();
    const locals = testLocals({ config: { ...TEST_CONFIG, country: "PL", intlCheckout: { geolocationEnabled: true } } });
    const html = await container.renderToString(CustomerFields, {
      locals, props: { content, fieldErrors: {}, isRTL: content === ar },
    });
    expect(html).toContain('name="countryCode" value="PL"');
    for (const key of ["postalCode", "city", "address"]) expect(html).toMatch(new RegExp('name="' + key + '"[^>]*required'));
    expect(html).toContain('name="region"');
    expect(html).toContain(content.formLocate);
    expect(html).not.toContain('name="wilayaId"');
    expect(html).not.toContain('name="communeId"');
    expect(html).not.toContain('value="stop_desk"');
    expect(html).toContain('value="home"');
  });

  it("leaves lookup off unless enabled by the server", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(CustomerFields, {
      locals: testLocals({ config: { ...TEST_CONFIG, country: "DK" } }),
      props: { content: en, fieldErrors: {}, isRTL: false },
    });
    expect(html).not.toContain("data-use-location");
  });
});
