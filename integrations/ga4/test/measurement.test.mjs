import { strict as assert } from "node:assert";
import { test } from "node:test";
import { measurement, publish, withdraw } from "../src/measurement.ts";

const cash = (amount) => ({ amount: String(amount), currency: "HUF" });
const event = (type = "order.created") => ({
  id: "event-id",
  type,
  occurredAt: new Date().toISOString(),
  data: {
    order: {
      id: "ord-1", number: "ORD-0001", sourceDomain: "shop.example", analytics: { clientId: "591.123", sessionId: "1700000000" },
      customer: { phone: "private", email: "private", name: "private" }, notes: "private",
      type: "online", payment: { test: false }, subtotal: cash(2000), deliveryFee: cash(1490), total: cash(3490),
      lines: [{ productId:"p1", sku:"SKU-R", quantity:2, variantLabel:"R", name:"Demo", total:cash(2000), discount:cash(150) }],
    },
    payment: { test: false, amount: cash(750) },
  },
});
function harness() {
  const calls = [];
  const states = new Map();
  let rev = 1;
  function collection(name) {
    if (!states.has(name)) states.set(name, new Map());
    const values = states.get(name);
    return {
      async get(key) { return values.get(key) ?? null; },
      async put(key, data) {
        const doc = { revision: String(++rev), data };
        values.set(key, doc);
        return doc;
      },
      async compareAndSet(key, revision, value) {
        const current = values.get(key);
        if ((current?.revision ?? null) !== revision) return { ok: false, current };
        return { ok: true, document: await this.put(key, value) };
      },
      async compareAndDelete(key, revision) {
        if (values.get(key)?.revision === revision) values.delete(key);
      },
    };
  }
  return {
    calls,
    ctx: {
      settings: { measurementId: "G-0000TEST" }, secret: () => "sample",
      storage: { collection }, async fetch(url, init) {
        calls.push({ url, request: JSON.parse(init.body) });
        return new Response(null, { status: 204 });
      },
    },
  };
}

test("an online COD order uses net items, shipping, currency, SKU and origin with no customer fields", () => {
  const request = measurement(event());
  const [{ name, params }] = request.events;
  assert.equal(name, "purchase");
  assert.equal(request.client_id, "591.123");
  assert.equal(params.session_id, 1700000000);
  assert.equal(params.transaction_id, "ORD-0001");
  assert.equal(params.value, 2000);
  assert.equal(params.shipping, 1490);
  assert.equal(params.source_domain, "shop.example");
  assert.equal(params.currency, "HUF");
  assert.deepEqual(params.items[0], { item_id:"p1", item_name:"Demo", item_variant:"R", sku:"SKU-R", quantity:2, price:1000, discount:75 });
  assert.ok(!JSON.stringify(request).includes("private"));
});

test("consent is mandatory, no fake session, test or offline orders are excluded", () => {
  const issued = event();
  delete issued.data.order.analytics.sessionId;
  assert.ok(!("session_id" in measurement(issued).events[0].params));
  for (const fields of [
    { analytics: null }, { type:"offline" }, { payment: { test:true } }, { sourceDomain: "a@example.org" },
    { analytics: { clientId:"pii" } },
  ]) {
    const item = event();
    Object.assign(item.data.order, fields);
    assert.equal(measurement(item), null);
  }
});
test("delivery and real refunds are separate from purchase, with the actual refunded amount", () => {
  const delivered = measurement(event("shipment.delivered")).events[0];
  assert.equal(delivered.name, "order_delivered");
  assert.ok(!("value" in delivered.params));
  const refund = event("order.refunded");
  assert.equal(measurement(refund).events[0].name, "refund");
  assert.equal(measurement(refund).events[0].params.value, 750);
  refund.data.payment.test = true;
  assert.equal(measurement(refund), null);
});
test("a successful purchase is sent only once, even if the queue delivers concurrently", async () => {
  const { ctx, calls } = harness();
  const issued = event();
  await Promise.allSettled([publish(issued, ctx), publish(issued, ctx)]);
  await publish({ ...issued, id:"another-task" }, ctx);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url.origin, "https://www.google-analytics.com");
  assert.equal(calls[0].url.searchParams.get("measurement_id"), "G-0000TEST");
});
test("failed sends can be retried safely; withdrawal prevents late delivery", async () => {
  const { ctx, calls } = harness();
  const issued = event();
  const send = ctx.fetch;
  ctx.fetch = async () => { throw Error("sample"); };
  await assert.rejects(publish(issued, ctx), (e) => !String(e).includes("sample"));
  ctx.fetch = send;
  await publish(issued, ctx);
  assert.equal(calls.length, 1);
  await withdraw(ctx, issued.data.order.analytics.clientId);
  await publish(event("shipment.delivered"), ctx);
  assert.equal(calls.length, 1);
});
