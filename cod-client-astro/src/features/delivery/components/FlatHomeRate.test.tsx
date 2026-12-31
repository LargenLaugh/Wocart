import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { resetActiveStoreCurrency, setActiveStoreCurrency } from "@/lib/store-currency";
import { FlatHomeRate } from "./FlatHomeRate";

vi.mock("@/i18n/react", () => ({ useLocale: () => "zh-CN", useT: () => (key: string) => key }));
afterEach(resetActiveStoreCurrency);

it("distinguishes a store rate, free delivery, a missing rate and a disabled service", () => {
  setActiveStoreCurrency({ currency: "HUF", currencySymbol: "Ft" });
  const display = (flatHomePrice: number | null, flatHomeEnabled = true) =>
    renderToStaticMarkup(<FlatHomeRate profile={{ flatHomePrice, flatHomeEnabled }} />);
  expect(display(1490)).toContain("1,490 Ft");
  expect(display(0)).toContain("0 Ft");
  expect(display(null)).toContain("shipping.no_rates_configured");
  expect(display(1490, false)).toContain("statuses.inactive");
  setActiveStoreCurrency({ currency: "EUR" });
  expect(display(4.75)).toContain("€4.75");
});
