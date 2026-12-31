import test from "node:test";
import assert from "node:assert/strict";
import type { ExtensionContext, ExtensionRequest, ProductSnapshot } from "@wocart/extension";
import server from "../src/server";
import { eventPayloads, type Input } from "../src/mapping";
import { jobs, drain, receive, retry } from "../src/events";
import { catalog, scheduleCatalog, syncCatalog } from "../src/catalog";
import { request } from "../src/client";

const money = (amount: string) => ({ amount, currency: "HUF" });
const shipment = {
  trackingNumber: "000123",
  trackingUrl: "https://example.org/status?parcel=000123",
  carrier: { name: "MPL" },
};
function event(type: Input["type"] = "order.created", opts: Record<string, unknown> = {}): Input {
  return {
    id: crypto.randomUUID(),
    type,
    occurredAt: "2026-10-01T12:03:04.000Z",
    data: {
      order: {
        id: "id-1",
        number: "ORDER-42",
        placedAt: "2026-10-01T12:03:00.000Z",
        type: "online",
        locale: "hu",
        sourceDomain: "store-b.example",
        customer: { email: "buyer@example.com", name: "Test", phone: "PRIVATE" },
        notes: "private notes",
        subtotal: money("2500.00"),
        deliveryFee: money("1490"),
        total: money("0.00"),
        payment: { method: "cod", paidOnline: money("0"), refunded: money("0"), test: false },
        lines: [
          {
            id: "line-a",
            productId: "p1",
            variantId: "v1",
            name: "T-shirt",
            unitPrice: money("1250"),
            quantity: 2,
            discount: money("0"),
          },
        ],
        ...opts,
      },
      ...(type === "shipment.handed_off" && { shipment }),
      ...(type === "order.refunded" && { payment: { amount: money("15") } }),
    },
  } as unknown as Input;
}

function memory() {
  const db = new Map<string, any>();
  return {
    async get(id: string) {
      return db.get(id) ?? null;
    },
    async getMany(ids: string[]) {
      return new Map(ids.filter((id) => db.has(id)).map((id) => [id, db.get(id)]));
    },
    async put(id: string, data: unknown) {
      const value = {
        id,
        data: JSON.parse(JSON.stringify(data)),
        revision: crypto.randomUUID(),
        updatedAt: new Date().toISOString(),
      };
      db.set(id, value);
      return value;
    },
    async compareAndSet(id: string, revision: string | null, data: unknown) {
      if ((db.get(id)?.revision ?? null) !== revision) return { ok: false, current: db.get(id) ?? null };
      return { ok: true, document: await this.put(id, data) };
    },
    async query(opts: any) {
      const items = [...db.values()].filter((row) => {
        if (opts.where?.due) return row.data.due !== null && row.data.due <= opts.where.due.lte;
        return !opts.where?.state || row.data.state === opts.where.state;
      });
      return { items: items.slice(0, opts.limit), cursor: null };
    },
    async count({ state }: { state: string }) {
      return [...db.values()].filter((row) => row.data.state === state).length;
    },
  };
}

function setup(statuses: number[] = []) {
  const calls: { url: string; method: string; payload: any; headers: Headers }[] = [];
  const collections = new Map<string, ReturnType<typeof memory>>();
  const ctx = {
    store: { domain: "main.example" },
    settings: { enabled: true, catalog: false },
    scopes: ["products:read", "orders:read"],
    secret: () => "synthetic-test-key",
    fetch: async (url: string, opts: RequestInit) => {
      assert.match(url, /^https:\/\/api\.omnisend\.com\/api\//);
      assert.equal(opts.redirect, "manual");
      calls.push({
        url,
        method: opts.method!,
        payload: opts.body ? JSON.parse(String(opts.body)) : null,
        headers: new Headers(opts.headers),
      });
      return new Response("private response", { status: statuses.shift() ?? 202 });
    },
    storage: {
      collection(name: string) {
        if (!collections.has(name)) collections.set(name, memory());
        return collections.get(name)!;
      },
    },
  } as unknown as ExtensionContext;
  return { ctx, calls };
}

test("one brand uses API version 2026-03-15, emits one order and one event per line, without implicit consent", async () => {
  const { ctx, calls } = setup();
  const input = event();
  await Promise.all([receive(input, ctx), receive(input, ctx)]);
  await receive(input, ctx);
  assert.equal(calls.length, 2);
  const [{ payload: order, headers }, { payload: line }] = calls;
  assert.equal(headers.get("Omnisend-Version"), "2026-03-15");
  assert.equal(headers.get("Authorization"), "Omnisend-API-Key synthetic-test-key");
  assert.equal(order.eventID, input.id);
  assert.equal(order.eventTime, input.occurredAt);
  assert.equal(order.eventName, "placed order");
  assert.equal(order.origin, "api");
  assert.equal(order.eventVersion, "v2");
  assert.equal(order.properties.orderStatusURL, "https://store-b.example/track-order?order=ORDER-42");
  assert.equal(order.properties.totalPrice, 3990);
  assert.equal(order.properties.currency, "HUF");
  assert.equal(order.properties.paymentStatus, "awaitingPayment");
  assert.deepEqual(order.contact.tags, ["source-domain:store-b.example"]);
  assert.equal(order.contact.customProperties.wocartLanguage, "hu");
  assert.equal(order.contact.optIns, undefined);
  assert.doesNotMatch(JSON.stringify(order), /private/i);
  assert.notEqual(line.eventID, input.id);
  assert.equal(line.eventName, "ordered product");
  assert.equal(line.properties.product.productQuantity, 2);
  assert.equal(line.properties.product.productVariantID, "v1");
  assert.equal(line.properties.product.productPrice, 1250);
  assert.deepEqual((await jobs(ctx).get(input.id))?.data.pending, []);
});

test("email opt-in is submitted only for the explicit decision at checkout", () => {
  const sent = (type: Input["type"]) => eventPayloads(event(type, { marketingOptIn: true }))[0] as any;
  assert.equal(sent("order.created").contact.optIns[0].channel, "email");
  assert.equal(sent("order.cancelled").contact.optIns, undefined);
  assert.equal(sent("order.cancelled").eventName, "order canceled");
  assert.equal(sent("order.paid").properties.paymentStatus, "paid");
  assert.equal(sent("order.refunded").properties.totalRefundedAmount, 15);
  const shipped = sent("shipment.handed_off");
  assert.equal(shipped.eventName, "order fulfilled");
  assert.deepEqual(shipped.properties.tracking, { code: "000123", courierTitle: "MPL", courierURL: shipment.trackingUrl });
  const other = eventPayloads(event("order.created", { sourceDomain: "store-a.example" }))[0] as any;
  assert.deepEqual(other.contact.tags, ["source-domain:store-a.example"]);
});

test("unconfigured, disabled, test, or missing email never sends an event", async () => {
  const { ctx, calls } = setup();
  await receive(event("order.created", { customer: { email: null } }), ctx);
  await receive(event("order.created", { payment: { test: true } }), ctx);
  await receive(event(), { ...ctx, settings: { enabled: false } });
  await receive(event(), { ...ctx, secret: undefined });
  assert.equal(calls.length, 0);
  assert.equal(await jobs(ctx).count({ state: "failed" }), 1);
});

test("manual retry after partial failure does not repeat the order and keeps the original event key and time", async () => {
  const { ctx, calls } = setup([202, 422, 202]);
  const input = event();
  await receive(input, ctx);
  const status = server.routes.find((route) => route.path === "/status")!;
  const result = await status.handle({ query: {} } as ExtensionRequest, ctx);
  assert.doesNotMatch(JSON.stringify(result), /buyer@|private response|synthetic-test-key/);
  assert.equal((await jobs(ctx).get(input.id))?.data.state, "failed");
  assert.equal(await retry(ctx, input.id), true);
  assert.equal(await retry(ctx, input.id), false);
  await drain(ctx);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[1].payload, calls[2].payload);
  assert.equal((await jobs(ctx).get(input.id))?.data.state, "sent");
});

test("retryable errors wait, duplicate deliveries and stale workers do not bypass the scheduled retry", async () => {
  const { ctx, calls } = setup([429]);
  const input = event();
  await receive(input, ctx);
  await receive(input, ctx);
  await drain(ctx);
  const row = (await jobs(ctx).get(input.id))!;
  assert.equal(calls.length, 1);
  assert.ok(row.data.due! > Date.now());
  await jobs(ctx).put(input.id, { ...row.data, due: 1, state: "waiting" });
  await Promise.all([drain(ctx), drain(ctx)]);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[0].payload, calls[1].payload);
});

test("large baskets continue within scheduled job budgets", async () => {
  const { ctx, calls } = setup();
  const input = event();
  input.data.order.lines = Array.from({ length: 20 }, (_, n) => ({ ...input.data.order.lines[0]!, id: String(n) }));
  await receive(input, ctx);
  assert.equal(calls.length, 8);
  await drain(ctx);
  await drain(ctx);
  assert.equal(calls.length, 21);
  assert.equal(new Set(calls.map((call) => call.payload.eventID)).size, 21);
});

test("connection test only reads products and never returns an upstream error body", async () => {
  const { ctx, calls } = setup([200, 403]);
  const action = server.routes.find((route) => route.path === "/check")!;
  await action.handle({} as ExtensionRequest, ctx);
  assert.equal(calls[0].url, "https://api.omnisend.com/api/products?limit=1");
  assert.equal(calls[0].method, "GET");
  await assert.rejects(() => request(ctx, "products"), /验证失败/);
});

test("catalog creates available products, then updates the same product in the same brand with its default shop URL", async () => {
  const { ctx, calls } = setup([404, 201, 200, 200]);
  const active = {
    id: "tee",
    status: "active",
    name: "T-shirt",
    handle: "tee shirt",
    inStore: true,
    price: money("2900"),
    inventory: 0,
    tags: [],
    variants: [],
  } as unknown as ProductSnapshot;
  const activeCtx = {
    ...ctx,
    data: { products: { list: async () => ({ items: [active, { ...active, id: "draft", status: "draft" }], cursor: null }) } },
  } as ExtensionContext;
  await syncCatalog(activeCtx);
  assert.equal(calls.length, 0);
  await scheduleCatalog(activeCtx);
  await syncCatalog(activeCtx);
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].payload.url, "https://main.example/products/tee%20shirt");
  assert.equal(calls[1].payload.variants[0].price, 2900);
  assert.equal(calls[1].payload.status, "outOfStock");
  assert.equal((await catalog(ctx).get("state"))?.data.sent, 1);
  active.status = "archived";
  await scheduleCatalog(activeCtx);
  await syncCatalog(activeCtx);
  assert.equal(calls[3].method, "PUT");
  assert.equal(calls[3].payload.status, "notAvailable");
  assert.equal(calls.length, 4);
});

test("a limited operator cannot enqueue catalog or resend an order without the matching platform permission", async () => {
  const { ctx } = setup();
  for (const path of ["/products", "/retry/:id"]) {
    const action = server.routes.find((route) => route.path === path)!;
    await assert.rejects(
      async () => action.handle({ params: { id: "x" } } as unknown as ExtensionRequest, { ...ctx, scopes: [] }),
      /无此权限/,
    );
  }
});

test("an unknown acknowledgement never automatically repeats a potentially processed real-time event", async () => {
  const { ctx, calls } = setup([503]);
  const input = event();
  await receive(input, ctx);
  await drain(ctx);
  const row = (await jobs(ctx).get(input.id))!;
  assert.equal(row.data.state, "failed");
  assert.match(row.data.error, /核对/);
  await jobs(ctx).put(input.id, { ...row.data, due: 1, state: "sending" });
  await drain(ctx);
  assert.equal((await jobs(ctx).get(input.id))?.data.state, "failed");
  assert.equal(calls.length, 1);
});
