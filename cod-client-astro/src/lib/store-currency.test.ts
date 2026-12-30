// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { activeStoreCurrency, resetActiveStoreCurrency, resolveStoreCurrency, setActiveStoreCurrency } from "./store-currency";
import { formatMoney } from "@/features/orders/model";

afterEach(() => {
  resetActiveStoreCurrency();
  sessionStorage.clear();
});

describe("store currency state", () => {
  it("defaults to DZD / DA with 0 decimals and suffix placement", () => {
    expect(activeStoreCurrency()).toEqual({ code: "DZD", symbol: "DA", decimals: 0, symbolPosition: "suffix" });
    expect(formatMoney(4500, "en")).toBe("4,500 DA");
  });

  it("maps DZD default Arabic symbol to DA unless customized", () => {
    expect(resolveStoreCurrency({ currency: "DZD", currencySymbol: "دج" }).symbol).toBe("DA");
    expect(resolveStoreCurrency({ currency: "DZD", currencySymbol: "DZD" }).symbol).toBe("DZD");
  });

  it("resolves all Scheme B currencies with expected decimals and placement", () => {
    expect(resolveStoreCurrency({ currency: "HUF" })).toEqual({ code: "HUF", symbol: "Ft", decimals: 0, symbolPosition: "suffix" });
    expect(resolveStoreCurrency({ currency: "PLN" })).toEqual({ code: "PLN", symbol: "zł", decimals: 2, symbolPosition: "suffix" });
    expect(resolveStoreCurrency({ currency: "EUR" })).toEqual({ code: "EUR", symbol: "€", decimals: 2, symbolPosition: "prefix" });
    expect(resolveStoreCurrency({ currency: "DKK" })).toEqual({ code: "DKK", symbol: "kr.", decimals: 2, symbolPosition: "suffix" });
    expect(resolveStoreCurrency({ currency: "USD" })).toEqual({ code: "USD", symbol: "$", decimals: 2, symbolPosition: "prefix" });
  });

  it("formats positive and negative amounts according to active store currency", () => {
    setActiveStoreCurrency({ currency: "HUF", currencySymbol: "Ft" });
    expect(formatMoney(12500, "hu")).toContain("Ft");

    setActiveStoreCurrency({ currency: "EUR", currencySymbol: "€" });
    expect(formatMoney(19.99, "en")).toBe("€19.99");
    expect(formatMoney(-19.99, "en")).toBe("\u2068-€19.99\u2069");

    setActiveStoreCurrency({ currency: "USD", currencySymbol: "$" });
    expect(formatMoney(20, "en")).toBe("$20.00");

    setActiveStoreCurrency({ currency: "PLN", currencySymbol: "zł" });
    expect(formatMoney(89.9, "en")).toBe("89.90 zł");

    setActiveStoreCurrency({ currency: "DKK", currencySymbol: "kr." });
    expect(formatMoney(149, "en")).toBe("149.00 kr.");
  });
});
