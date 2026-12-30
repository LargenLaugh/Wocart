import { describe, expect, it } from "vitest";
import {
  currencyDecimals,
  currencyInfo,
  defaultCurrencySymbol,
  fromMinorUnits,
  hasAtMostDecimals,
  isStoreCurrency,
  roundMoney,
  toMinorUnits,
} from "./currency";
import { allocate } from "../pricing/allocate";
import { priceCoupon } from "../coupons/engine";
import { couponProblem, type CouponShape } from "../coupons/model";
import { applyOffers } from "../offers/engine";
import { tieredTotal, tiersProblem } from "../offers/model";
import { planOrderLines, type EditCatalog, type OrderLineRow } from "../orders/line-edit";

function makeCoupon(overrides: Partial<CouponShape> = {}): CouponShape {
  return {
    code: "SAVE10",
    kind: "fixed_amount",
    value: 5.5,
    maxDiscount: null,
    minSubtotal: 20.25,
    minQuantity: null,
    scope: "store",
    productIds: [],
    collectionIds: [],
    audience: "everyone",
    customerIds: [],
    groupIds: [],
    usageLimit: null,
    oncePerCustomer: false,
    startsAt: null,
    endsAt: null,
    ...overrides,
  };
}

describe("currency helpers", () => {
  it("recognizes all Scheme B currencies and falls back to DZD for unknown values", () => {
    for (const code of ["DZD", "HUF", "PLN", "EUR", "DKK", "USD"]) {
      expect(isStoreCurrency(code), code).toBe(true);
    }
    expect(isStoreCurrency("GBP")).toBe(false);
    expect(currencyInfo("GBP").code).toBe("DZD");
  });

  it("exposes decimals, default symbols, and DZD locale symbol overrides", () => {
    expect(currencyDecimals("DZD")).toBe(0);
    expect(currencyDecimals("HUF")).toBe(0);
    expect(currencyDecimals("PLN")).toBe(2);
    expect(currencyDecimals("EUR")).toBe(2);
    expect(currencyDecimals("DKK")).toBe(2);
    expect(currencyDecimals("USD")).toBe(2);

    expect(defaultCurrencySymbol("DZD", "ar")).toBe("دج");
    expect(defaultCurrencySymbol("DZD", "fr")).toBe("DA");
    expect(defaultCurrencySymbol("DZD", "en")).toBe("DZD");
    expect(defaultCurrencySymbol("HUF")).toBe("Ft");
    expect(defaultCurrencySymbol("PLN")).toBe("zł");
    expect(defaultCurrencySymbol("EUR")).toBe("€");
    expect(defaultCurrencySymbol("DKK")).toBe("kr.");
    expect(defaultCurrencySymbol("USD")).toBe("$");
  });

  it("rounds, converts minor units, and checks decimal precision accurately", () => {
    expect(roundMoney(19.995, 2)).toBe(20);
    expect(roundMoney(19.994, 2)).toBe(19.99);
    expect(roundMoney(19.6, 0)).toBe(20);
    expect(roundMoney(-0.001, 2)).toBe(0);

    expect(toMinorUnits(19.99, 2)).toBe(1999);
    expect(toMinorUnits(12500, 0)).toBe(12500);
    expect(fromMinorUnits(1999, 2)).toBe(19.99);
    expect(fromMinorUnits(12500, 0)).toBe(12500);

    expect(hasAtMostDecimals(19.99, 2)).toBe(true);
    expect(hasAtMostDecimals(19.999, 2)).toBe(false);
    expect(hasAtMostDecimals(19, 0)).toBe(true);
    expect(hasAtMostDecimals(19.5, 0)).toBe(false);
    expect(hasAtMostDecimals(Number.NaN, 2)).toBe(false);
  });
});

describe("decimal pricing arithmetic", () => {
  it("allocates decimal totals in integer minor units without losing cents", () => {
    expect(allocate(10.0, [1, 1, 1], 2)).toEqual([3.34, 3.33, 3.33]);
    expect(allocate(19.99, [1, 1], 2)).toEqual([10, 9.99]);
    expect(allocate(100, [1, 1, 1], 0)).toEqual([34, 33, 33]);
  });

  it("validates and prices decimal coupons accurately", () => {
    expect(couponProblem(makeCoupon())).toBeNull();
    expect(couponProblem(makeCoupon({ value: 0.99 }))).toBe("invalid_value");
    expect(couponProblem(makeCoupon({ value: 5.555 }))).toBe("invalid_value");
    expect(couponProblem(makeCoupon({ minSubtotal: 10.123 }))).toBe("invalid_amount");

    const below = priceCoupon(
      [{ productId: "p1", quantity: 1, lineTotal: 15.5, offerId: null }],
      { kind: "fixed_amount", value: 5.5, maxDiscount: null, minSubtotal: 20.25, minQuantity: null, productIds: null },
      2,
    );
    expect(below).toEqual({ applied: false, reason: "below_minimum_subtotal", shortBy: 4.75 });

    const percent = priceCoupon(
      [
        { productId: "p1", quantity: 1, lineTotal: 19.99, offerId: null },
        { productId: "p2", quantity: 1, lineTotal: 10.01, offerId: null },
      ],
      { kind: "percentage", value: 15, maxDiscount: null, minSubtotal: null, minQuantity: null, productIds: null },
      2,
    );
    expect(percent).toEqual({
      applied: true,
      discount: 4.5,
      discounts: [3, 1.5],
      freeShipping: false,
    });
  });

  it("validates and applies decimal quantity-pricing offers accurately", () => {
    expect(tiersProblem([{ quantity: 2, price: 34.5, freeShipping: false }])).toBeNull();
    expect(tiersProblem([{ quantity: 2, price: 34.567, freeShipping: false }])).toBe("invalid_tier");
    expect(tieredTotal({ quantity: 2, price: 34.5, freeShipping: false }, 3, 2)).toBe(51.75);

    const applied = applyOffers(
      [
        { productId: "p1", variantId: "v1", quantity: 1, unitPrice: 19.99 },
        { productId: "p1", variantId: "v2", quantity: 1, unitPrice: 19.99 },
      ],
      [
        {
          id: "off_1",
          discountType: "quantity_price",
          triggerProductId: "p1",
          triggerVariantId: null,
          triggerQuantity: 2,
          rewardProductId: null,
          rewardVariantId: null,
          rewardQuantity: 0,
          tiers: [{ quantity: 2, price: 34.5, freeShipping: false }],
        },
      ],
      () => null,
    );
    expect(applied.lines).toEqual([
      { lineTotal: 17.25, offerId: "off_1" },
      { lineTotal: 17.25, offerId: "off_1" },
    ]);
  });

  it("prorates decimal coupon discounts accurately when editing order lines", () => {
    const existing: OrderLineRow = {
      id: "line_1",
      productId: "p1",
      variantId: null,
      productName: "Coffee",
      variantLabel: null,
      sku: "COF",
      quantity: 3,
      returnedQuantity: 0,
      pricePerUnit: 18.99,
      lineTotal: 56.97,
      discount: 3,
      offerId: null,
      offerName: null,
      reward: false,
    };
    const catalog: EditCatalog = {
      products: new Map([
        [
          "p1",
          {
            id: "p1",
            name: "Coffee",
            price: 19.99,
            sku: "COF",
            trackInventory: true,
            inventory: 10,
            status: "ACTIVE",
            visibility: true,
            showInStore: true,
            hasVariants: false,
            variantOptions: null,
          },
        ],
      ]),
      variants: new Map(),
      offers: [],
      variantRequired: new Set(),
    };

    const result = planOrderLines([existing], [{ id: "line_1", quantity: 2 }], catalog);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.plan.lines[0]?.discount).toBe(2);
    expect(result.plan.lines[0]?.lineTotal).toBe(37.98);
    expect(result.plan.couponDiscount).toBe(2);
    expect(result.plan.price).toBe(37.98);
  });
});
