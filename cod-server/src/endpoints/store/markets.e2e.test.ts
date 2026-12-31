import { SYSTEM } from "@/test-utils/events";
import { exportOrders } from "../../../../cod-shared/queries/exports";
import { quoteOrderLines } from "../../../../cod-shared/queries/order-lines";
import { updateOrder } from "../../../../cod-shared/queries/orders";
import { orderDelivery } from "../orders/delivery";
import { findShopperOrder } from "../../../../cod-shared/queries/store-order-status";
import { getOrderActivity } from "../../../../cod-shared/queries/analytics";
import { afterEach, vi, afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { OpenAPIHono } from "@hono/zod-openapi";
import { sql } from "drizzle-orm";
import type { AppContext } from "@/types";
import { errorHandler } from "@/middleware/error";
import { openApiValidationHook } from "@/openapi/validation-hook";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { TEST_MEDIA_VARS } from "@/test-utils/media";
import * as schema from "@/db/schema";
import storeRouter from "./routes";
import storesRouter from "../stores/routes";
import { readConversion } from "../../../../cod-shared/queries/storefront-domains";
import { ADMIN, apiAs, staff } from "@/test-utils/api";
import profiles from "../shipping-profiles/routes";
import customers from "../customers/routes";
import drivers from "../drivers/routes";

let geo: Partial<AppContext["Bindings"]> = {};
afterEach(() => {
  geo = {};
  vi.unstubAllGlobals();
});
let d1: TestD1;
let app: OpenAPIHono<AppContext>;
const T = "2026-10-01T00:00:00.000Z";
const STORE = "store-once";

beforeAll(async () => {
  d1 = await createTestD1();
  app = new OpenAPIHono<AppContext>({ defaultHook: openApiValidationHook });
  app.use("*", async (c, next) => {
    c.env = { DB: d1.raw, ...geo } as never;
    c.set("storeId", STORE);
    await next();
  });
  app.onError(errorHandler);
  app.route("/store", storeRouter);
}, 120_000);

afterAll(async () => d1?.dispose());

beforeEach(async () => {
  for (const table of ["storefront_domains", "business_events", "order_products", "stock_movements", "orders", "coupons", "customers", "products", "shipping_rules", "shipping_profiles", "store_turnstile_config", "stores"]) {
    await d1.db.run(sql.raw(`DELETE FROM ${table}`));
  }
  await d1.db.insert(schema.stores).values({ id: STORE, name: "Boutique", lang: "fr", createdAt: T, updatedAt: T });
  await d1.db.insert(schema.shippingProfiles).values({ id: "default", flatHomePrice: 4.75, name: "Default", isDefault: true, createdAt: T, updatedAt: T });
  await d1.db.insert(schema.shippingRules).values({ id: "r16", profileId: "default", wilayaId: 16, homePrice: 600, stopDeskPrice: 300, homeEnabled: true, stopDeskEnabled: true, createdAt: T });
  await d1.db.insert(schema.products).values({ id: "robe", name: "Robe", handle: "robe", price: 3000, sku: "ROBE", status: "ACTIVE", trackInventory: true, inventory: 10, createdAt: T, updatedAt: T });
});

const KEY = "6f1c2a0e-8b1d-4c3a-9e2f-0a1b2c3d4e5f";

async function checkout(extra: Record<string, unknown> = {}, phone = "0551234567") {
  const response = await app.request("/store/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "amel@example.com", customerName: "Amel Kaci", phone, postalCode: "01234", city: "Example", region: "Region", deliveryType: "home", address: "Rue 1", items: [{ productId: "robe", productName: "Robe", quantity: 2 }], ...extra }),
  });
  return { status: response.status, json: (await response.json()) as any };
}

describe("international checkout", () => {
  it.each([
    ["HU", "06 30 123 4567", "+36301234567", "HUF"],
    ["PL", "501-234-567", "+48501234567", "PLN"],
    ["NL", "06 12345678", "+31612345678", "EUR"],
    ["DK", "20 12 34 56", "+4520123456", "DKK"],
    ["US", "(202) 555-0132", "+12025550132", "USD"],
  ])("%s quotes, places and replays a single order", async (countryCode, phone, normalized, currency) => {
    const fee = currency === "HUF" ? 900 : 4.75;
    await d1.db.update(schema.stores).set({ country: countryCode, currency });
    await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: fee });
    const response = await app.request("/store/cart/validate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ productId: "robe", productName: "Robe", quantity: 2 }] }),
    });
    expect(await response.json()).toMatchObject({ data: { delivery: { available: true, fee, total: 6000 + fee } } });
    const first = await checkout({ countryCode, checkoutKey: KEY }, phone);
    expect(first.json).toMatchObject({ data: { price: 6000, deliveryFee: fee, total: 6000 + fee } });
    expect((await checkout({ countryCode, checkoutKey: KEY }, normalized)).json).toEqual(first.json);
    const fields = { countryCode, phone: normalized, postalCode: "01234", city: "Example", region: "Region", address: "Rue 1", wilayaId: null, communeId: null };
    expect(await d1.db.select().from(schema.orders)).toMatchObject([{ ...fields, codAmount: 6000 + fee }]);
    expect(await d1.db.select().from(schema.customers)).toMatchObject([fields]);
    const [order] = await d1.db.select().from(schema.orders);
    const [line] = await d1.db.select().from(schema.orderProducts);
    expect(await quoteOrderLines(d1.db, order.id, { lines: [{ id: line.id, quantity: 1 }] }))
      .toMatchObject({ ok: true, quote: { deliveryQuote: { available: true, fee } } });
    expect(await findShopperOrder(d1.db, { phone, orderNumber: order.orderNumber })).toMatchObject({ total: 6000 + fee });
    expect(await findShopperOrder(d1.db, { phone: "+213551234567", orderNumber: order.orderNumber })).toBeNull();
    const corrected = { postalCode: "00100", region: "New Region", city: "New town", address: "Second 12" };
    expect(await updateOrder(d1.db, order.id, corrected, SYSTEM)).toEqual({ ok: true });
    expect((await exportOrders(d1.db, {})).rows).toMatchObject([{ ...fields, ...corrected, deliveryFee: fee }]);
    expect(await d1.db.select().from(schema.customers)).toMatchObject([{ ...fields, ...corrected }]);
    expect((await checkout({ countryCode, postalCode: "" }, phone)).status).toBe(400);
    expect((await checkout({ countryCode, city: " " }, phone)).status).toBe(400);
  });

  it("rejects a mismatched country, a missing price and a disabled profile even above threshold", async () => {
    await d1.db.update(schema.stores).set({ country: "NL", currency: "EUR", freeShippingThreshold: 6000 });
    expect((await checkout({ countryCode: "PL" }, "501234567")).status).toBe(400);
    const buy = () => checkout({ countryCode: "NL" }, "0612345678");
    await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: null });
    expect((await buy()).status).toBeGreaterThanOrEqual(400);
    await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: 9, flatHomeEnabled: false });
    expect((await buy()).status).toBeGreaterThanOrEqual(400);
    expect(await d1.db.select().from(schema.orders)).toEqual([]);
    await d1.db.update(schema.shippingProfiles).set({ flatHomeEnabled: true });
    expect((await buy()).json).toMatchObject({ data: { deliveryFee: 0, total: 6000 } });
  });
});

it("groups orders by the new local midnight on a DST transition in D1", async () => {
  await d1.db.update(schema.stores).set({ country: "PL", timezone: "Europe/Warsaw", currency: "PLN" });
  expect((await checkout({ countryCode: "PL" }, "501234567")).status).toBeLessThan(300);
  for (const [instant, day] of [
    ["2026-03-29T21:59:59.999Z", "2026-03-29"],
    ["2026-03-29T22:00:00.000Z", "2026-03-30"],
  ]) {
    await d1.db.update(schema.orders).set({ createdAt: instant });
    const activity = await getOrderActivity(d1.db, 7, new Date("2026-03-31T00:00:00Z"));
    expect(activity.days).toMatchObject([{ date: day, orders: 1 }]);
  }
});

it("gates reverse lookup on provider, IP limit, shop permission and country", async () => {
  const post = () => app.request("/store/geo/reverse", {
    method: "POST", headers: { "Content-Type": "application/json", "X-Forwarded-For": "192.0.2.1" },
    body: JSON.stringify({ lat: 1.000001, lng: 2, locale: "pl" }),
  });
  await d1.db.update(schema.stores).set({ country: "PL" });
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect((await post()).status).toBe(503);
  const limit = vi.fn().mockResolvedValueOnce({ success: false }).mockResolvedValue({ success: true });
  geo = { REVERSE_GEOCODER_URL: "https://geocoder.example/reverse", REVIEW_RATE_LIMITER: { limit } };
  expect((await post()).status).toBe(429);
  expect(limit).toHaveBeenCalledWith({ key: "geo:192.0.2.1" });
  expect((await post()).status).toBe(403);
  expect(fetcher).not.toHaveBeenCalled();
  await d1.db.update(schema.stores).set({ intlCheckout: { geolocationEnabled: true } });
  const address = { country_code: "pl", postcode: "00-001", town: "Example", road: "Main", house_number: "1" };
  fetcher.mockResolvedValueOnce(Response.json({ address: { ...address, country_code: "nl" } }))
    .mockResolvedValueOnce(Response.json({ address })).mockRejectedValueOnce(new Error("timeout"));
  expect((await post()).status).toBe(422);
  const res = await post();
  expect(res.headers.get("cache-control")).toContain("no-store");
  expect(await res.json()).toMatchObject({ data: { countryCode: "PL", city: "Example", postalCode: "00-001", address: "Main 1" } });
  expect((await post()).status).toBe(503);
});

it("uses the store price for a manual order, distinguishing zero, missing and explicit overrides", async () => {
  await d1.db.update(schema.stores).set({ country: "HU", currency: "HUF" });
  const request = { orderType: "offline", countryCode: "HU", price: 3000, deliveryType: "home", wilayaId: null,
    products: [{ productId: "robe", quantity: 1 }] } as const;
  const quote = (deliveryFee?: number) => orderDelivery(d1.db, { ...request, products: [...request.products], deliveryFee });
  await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: 850 });
  expect(await quote()).toMatchObject({ deliveryFee: 850 });
  await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: 0 });
  expect(await quote()).toMatchObject({ deliveryFee: 0 });
  await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: null });
  await expect(quote()).rejects.toThrow();
  await expect(quote(1.5)).rejects.toThrow();
  expect(await quote(0)).toMatchObject({ deliveryFee: 0 });
});

it("checks the threshold after discounts and ties a single-use coupon to a canonical international phone", async () => {
  await d1.db.update(schema.stores).set({ country: "PL", currency: "PLN", freeShippingThreshold: 5900 });
  await d1.db.insert(schema.coupons).values({
    id: "once", code: "ONCE", kind: "percentage", value: 10, oncePerCustomer: true, createdAt: T, updatedAt: T,
  });
  const ask = { countryCode: "PL", couponCode: "ONCE" };
  const first = await checkout(ask, "501-234-567");
  expect(first.json).toMatchObject({ data: { price: 5400, deliveryFee: 4.75, total: 5404.75, couponDiscount: 600 } });
  expect((await checkout(ask, "+48501234567")).status).toBeGreaterThanOrEqual(400);
  expect(await d1.db.select().from(schema.orders)).toHaveLength(1);
});

it("uses the highest profile price or the store default, including for a mixed basket", async () => {
  await d1.db.update(schema.stores).set({ country: "PL", currency: "PLN", cartShippingMode: "highest" });
  await d1.db.insert(schema.shippingProfiles).values({ id: "big", name: "Large", flatHomePrice: 9.5, createdAt: T, updatedAt: T });
  await d1.db.insert(schema.products).values({ id: "box", name: "Box", handle: "box", price: 40, sku: "BOX", status: "ACTIVE", shippingProfileId: "big", inventory: 10, createdAt: T, updatedAt: T });
  const items = [{ productId: "robe", productName: "Robe", quantity: 1 }, { productId: "box", productName: "Box", quantity: 1 }];
  const buy = () => checkout({ countryCode: "PL", items }, "501234567");
  expect((await buy()).json).toMatchObject({ data: { deliveryFee: 9.5 } });
  await d1.db.update(schema.stores).set({ cartShippingMode: "default_profile" });
  expect((await buy()).json).toMatchObject({ data: { deliveryFee: 4.75 } });
  expect(await d1.db.select().from(schema.customers)).toHaveLength(1);
});

it("persists international rates through the merchant API before quoting and placing an order", async () => {
  await d1.db.update(schema.stores).set({ country: "HU", currency: "HUF" });
  const admin = apiAs(d1, ADMIN, { "/api/shipping-profiles": profiles });
  const endpoint = "/api/shipping-profiles";
  const created = await admin.post(endpoint, { name: "Second", flatHomePrice: 0, flatHomeEnabled: false });
  expect(created.body.data).toMatchObject({ flatHomePrice: 0, flatHomeEnabled: false });
  const path = endpoint + "/default";
  const rate = { flatHomePrice: 1490, flatHomeEnabled: true };
  expect((await admin.patch(path, rate)).body.data).toMatchObject(rate);
  expect((await admin.patch(path, { flatHomePrice: 4.75 })).status).toBeGreaterThanOrEqual(400);
  expect((await admin.get(path)).body.data).toMatchObject({ ...rate, rules: [{ homePrice: 600 }] });
  expect((await admin.get(endpoint)).body.data).toContainEqual(expect.objectContaining(rate));
  const placed = await checkout({ countryCode: "HU", postalCode: "1051", city: "Budapest" }, "06 30 123 4567");
  expect(placed.json.data).toMatchObject({ price: 6000, deliveryFee: 1490, total: 7490 });
  await d1.db.update(schema.stores).set({ country: "PL", currency: "PLN" });
  expect((await admin.patch(path, { flatHomePrice: 4.75 })).body.data.flatHomePrice).toBe(4.75);
});

it("accepts the merchant dashboard's international customer and driver contacts over HTTP", async () => {
  await d1.db.update(schema.stores).set({ country: "HU", currency: "HUF" });
  const admin = apiAs(d1, ADMIN, { "/api/customers": customers, "/api/drivers": drivers });
  const address = { countryCode: "HU", postalCode: "1051", city: "Budapest", address: "Example 1" };
  const created = await admin.post("/api/customers", { ...address, name: "Buyer", phone: "+36301234567" });
  expect(created.body.data).toMatchObject({ ...address, phone: "+36301234567" });
  const patch = { phone: "+36301234568", city: "Updated", postalCode: "1052", region: "Test" };
  expect((await admin.patch("/api/customers/" + created.body.data.id, patch)).body.data).toMatchObject(patch);
  const driver = await admin.post("/api/drivers", { firstName: "Test", lastName: "Driver", phone: "+36301234569" });
  expect(driver.body.data).toMatchObject({ phone: "+36301234569" });
  expect((await admin.patch("/api/drivers/" + driver.body.data.id, { phone2: "+36301234560" })).body.data)
    .toMatchObject({ phone2: "+36301234560" });
});

describe("storefront domains", () => {
  it("registers an existing primary host once and observes its next storefront visit", async () => {
    geo = TEST_MEDIA_VARS;
    const host = "a.example.org";
    await d1.db.update(schema.stores).set({ domain: host });
    const admin = apiAs(d1, ADMIN, { "/api/stores": storesRouter });
    const path = "/api/stores/me/domains";
    const add = () => admin.post(path, { action: "add", host });
    expect((await add()).status).toBe(200);
    expect((await add()).status).toBe(409);
    const config = await app.request("/store/config", { headers: { "X-Storefront-Host": host } });
    expect(await config.json()).toMatchObject({ data: { domainAllowed: true } });
    expect((await admin.get(path)).body.data).toEqual([
      expect.objectContaining({ host, active: true, isDefault: true, lastSeenAt: expect.any(String) }),
    ]);
  });

  it("limits changes to admins, protects the default and scopes a purchase to the verified host", async () => {
    const routes = { "/api/stores": storesRouter };
    const admin = apiAs(d1, ADMIN, routes);
    const path = "/api/stores/me/domains";
    const edit = (action: string, host: string) => admin.post(path, { action, host });
    expect((await apiAs(d1, staff(["orders:read"]), routes).get(path)).status).toBe(403);
    expect((await edit("add", "https://bad.invalid/")).status).toBe(400);
    await d1.db.update(schema.stores).set({ country: "HU", currency: "HUF", domain: "a.example.org" });
    await d1.db.update(schema.shippingProfiles).set({ flatHomePrice: 1490 });
    expect((await edit("add", "B.example.org")).body.data).toEqual(expect.arrayContaining([
      expect.objectContaining({ host: "a.example.org", isDefault: true }),
      expect.objectContaining({ host: "b.example.org", isDefault: false }),
    ]));
    expect((await edit("disable", "a.example.org")).status).toBe(409);
    expect((await edit("add", "b.example.org")).status).toBe(409);
    expect((await admin.post(path + "/binding", { host: "b.example.org", attach: false })).body.data).toBe("unconfigured");
    const submit = (extra = {}) => checkout({ countryCode: "HU", sourceDomain: "b.example.org", ...extra }, "+36301234567");
    for (const bad of [{ email: "" }, { sourceDomain: undefined }, { sourceDomain: "bad.example.org" }, { paymentReturnUrl: "https://a.example.org/payment" }])
      expect((await submit(bad)).status).toBe(400);
    const analytics = { clientId: "987654321.123456789", sessionId: "1780000000" };
    const created = await submit({ marketingOptIn: true, analytics });
    expect(created.status, JSON.stringify(created.json)).toBe(201);
    const [row] = await d1.db.select().from(schema.orders);
    expect(row).toMatchObject({ sourceDomain: "b.example.org", marketingOptIn: true, customerEmail: "amel@example.com" });
    expect(await readConversion(d1.raw, row.id)).toEqual(analytics);
    const events = JSON.stringify(await d1.db.select().from(schema.businessEvents));
    expect(events).toContain("b.example.org");
    expect(events).not.toContain(analytics.clientId);
    expect((await exportOrders(d1.db, { search: "b.example.org" })).rows[0]?.sourceDomain).toBe("b.example.org");
    expect((await edit("default", "b.example.org")).body.data).toContainEqual(expect.objectContaining({ host: "b.example.org", orders: 1, isDefault: true }));
    expect((await edit("disable", "a.example.org")).status).toBe(200);
    expect((await submit({ sourceDomain: "a.example.org" })).status).toBe(400);
    expect((await edit("default", "a.example.org")).status).toBe(409);
    expect((await edit("enable", "a.example.org")).status).toBe(200);
    expect(await findShopperOrder(d1.db, { orderNumber: row.orderNumber, phone: row.phone })).toMatchObject({ orderNumber: row.orderNumber });
  });
});
