import { describe, expect, it } from "vitest";
import { dashboardT } from "./react";
import { resolveStoreCurrency } from "@/lib/store-currency";
import type { Namespace } from "./dictionaries";

const labels: [Namespace, string][] = [
  ["offers", "form.tier_price_label"],
  ["coupons", "form.value_amount_label"],
  ["coupons", "form.max_discount_label"],
  ["coupons", "form.minimum_subtotal_label"],
  ["confirmation", "pay.amount"],
  ["orders", "parcel.amount"],
  ["orders", "payment.refund.amount"],
  ["delivery", "compensations.fee_unit"],
  ["settings", "shipping.copy.add"],
  ["finance", "rate_sheet.amount"],
  ["ads", "real_cost.row_meta_price"],
];

describe("store currency in merchant messages", () => {
  for (const locale of ["zh-CN", "en", "ar", "fr"] as const) {
    it(`uses the merchant's symbol in ${locale} without changing template values`, () => {
      for (const [namespace, key] of labels) {
        for (const [currency, symbol] of [["HUF", "Ft"], ["EUR", "€"], ["PLN", "zł"], ["DKK", "kr."], ["USD", "$"], ["DZD", "DA"]] as const) {
          const t = dashboardT(locale, namespace, resolveStoreCurrency({ currency }));
          expect(t(key), key).toContain(symbol);
          expect(t(key), key).not.toContain("{store");
        }
      }
    });
  }
});

it("keeps card currency and shop currency independent, including custom signs", () => {
  const store = resolveStoreCurrency({ currency: "HUF", currencySymbol: "Ft." });
  const t = dashboardT("en", "ads", store);
  expect(t("rate.set_rate", { currency: "EUR" })).toContain("EUR");
  expect(t("rate.set_rate", { currency: "EUR" })).toContain("HUF");
  expect(dashboardT("zh-CN", "offers", store)("form.tier_price_label")).toBe("该数量总价（Ft.）");
});
