import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanLocation, recordCartChange, subscribeAnalytics, trackAnalytics } from "../analytics-events";

vi.mock("@wocart/theme/lifecycle", () => ({ onEachPage: vi.fn() }));
import { mountAnalytics } from "../analytics";

const fake = "G-TEST0000";
const sales = [{
  productId: "id", productName: "Sale", variantId: null, variantLabel: null, quantity: 2, unitPrice: 10,
}];
const button = (name: string) => document.querySelector<HTMLButtonElement>("[data-analytics-" + name + "]")!;
const layer = () => ((window as Window & { dataLayer?: IArguments[] }).dataLayer ?? []).map((call) => Array.from(call));

describe("GA4 analytics", () => {
  beforeEach(() => {
    document.body.innerHTML = '<aside hidden data-ga4="' + fake + '"><button data-analytics-settings></button><div id="analytics-choice" hidden><button data-analytics-deny></button><button data-analytics-allow></button></div></aside>' +
      '<main><a data-list-item="id" data-item-price="10" data-item-name="Sale"></a><div id="page-data" data-product-id="id" data-product-name="Sale" data-base-price="10"></div><form data-checkout><input type="text"></form></main>';
    document.documentElement.dataset.storeCurrency = "HUF";
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    subscribeAnalytics();
    for (const name of ["wc_ga4_choice", "wc_ga4", "wc_ga4_client"]) document.cookie = name + "=; Max-Age=0; Path=/";
    document.body.innerHTML = "";
  });
  it("omits query strings, order keys, phone numbers, private paths and fragments from GA page locations", () => {
    expect(cleanLocation("https://shop.example/en/orders/0123456789?email=a@example.com&order=x&utm_source=mail#secret"))
      .toBe("https://shop.example/en/orders/_?utm_source=mail");
    expect(cleanLocation("https://shop.example/search?query=Private&utm_campaign=a%40b.com")).toBe("https://shop.example/search");
  });
  it("only measures real basket changes in this tab", () => {
    const capture = vi.fn();
    subscribeAnalytics(capture);
    recordCartChange([], sales);
    recordCartChange(sales, sales);
    recordCartChange(sales, [{ ...sales[0]!, quantity: 1 }]);
    expect(capture.mock.calls).toMatchObject([
      ["add_to_cart", [{ item_id: "id", quantity: 2 }]],
      ["remove_from_cart", [{ item_id: "id", quantity: 1 }]],
    ]);
  });
  it("loads nothing when declined, records page and checkout once after consent and drops later hits after withdrawal", () => {
    const load = vi.spyOn(document.head, "appendChild").mockImplementation((node) => node);
    const revoke = vi.fn(async () => new Response());
    vi.stubGlobal("fetch", revoke);
    const stop = mountAnalytics();
    expect(document.querySelector("#analytics-choice")?.hasAttribute("hidden")).toBe(false);
    button("deny").click();
    expect(load).not.toHaveBeenCalled();
    expect(layer()).toEqual([]);
    button("settings").click();
    button("allow").click();
    expect(load).toHaveBeenCalledTimes(1);
    expect(document.cookie).toMatch(/wc_ga4=\d+\.\d+(;|$)/);
    const get = layer().find((entry) => entry[0] === "get")!;
    get[3](1700000000);
    expect(document.cookie).toMatch(/wc_ga4=\d+\.\d+\.1700000000/);
    document.querySelector("input")!.focus();
    document.querySelector("input")!.dispatchEvent(new Event("focusin", { bubbles: true }));
    document.querySelector("a")!.dispatchEvent(new Event("click", { bubbles: true }));
    expect(layer().filter(([action]) => action === "event").map(([, name]) => name)).toEqual([
      "page_view", "view_item", "view_item_list", "begin_checkout", "select_item",
    ]);
    button("settings").click();
    button("deny").click();
    expect(document.cookie).not.toContain("wc_ga4=");
    expect(revoke).toHaveBeenCalledTimes(1);
    const before = layer().length;
    trackAnalytics("view_cart");
    expect(layer()).toHaveLength(before);
    stop?.();
  });
});
