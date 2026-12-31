import { it, expect, beforeAll, beforeEach, afterAll, vi } from "vitest";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { businessEvents, shipments, shipmentEvents, products, stockMovements } from "@/db/schema";
import { findShopperOrder } from "../../../../cod-shared/queries/store-order-status";
import { jsonRequest, seedOrder, seedStore, shipmentsApp } from "./test/harness";

const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("@/db", () => mocks);

let d1: TestD1;
let app: ReturnType<typeof shipmentsApp>;
let scopes: string[];
let companyId: string;
const api = (path: string, body?: unknown, method = body ? "POST" : "GET") => jsonRequest(app, method, "/api/shipments/" + path, body);
async function data(path: string, body?: unknown, method?: string) {
  const response = await api(path, body, method);
  const result = (await response.json()) as { data: any };
  expect(response.status, JSON.stringify(result)).toBe(200);
  return result.data;
}
const carrier = {
  name: "MPL",
  code: "mpl",
  active: true,
  template: "https://example.org/track?q={tracking_number}",
  isDefault: true,
  priority: 1,
};
const row = (orderNumber = "ORD-A", trackingNumber = "00123") => ({ companyId, orderNumber, trackingNumber });
beforeAll(async () => {
  d1 = await createTestD1();
  app = shipmentsApp(d1, () => scopes);
}, 120000);
afterAll(async () => {
  await d1?.dispose();
});
beforeEach(async () => {
  mocks.getDb.mockReturnValue(d1.db);
  scopes = ["delivery:dispatch", "delivery:read", "orders:read", "delivery:create", "delivery:update"];
  const place = await seedStore(d1.db, { baseUrl: "https://example.org", token: "test" });
  for (const id of ["A", "B", "C"]) await seedOrder(d1.db, place, { id, status: id === "C" ? "new" : "ready" });
  companyId = await data("external-carriers", carrier);
});

it("previews without dispatch, then records once and corrects tracking without a second handoff", async () => {
  const rows = [row(), row("ORD-C", "345"), row("ORD-X", "444")];
  expect(await data("external", { preview: true, rows })).toEqual(["ok", "not_ready", "missing"]);
  expect(await d1.db.select().from(shipments)).toHaveLength(0);
  const submit = (r: object) => data("external", { preview: false, rows: [r] });
  expect(await submit(row())).toEqual(["ok"]);
  expect(await submit(row())).toEqual(["duplicate"]);
  expect(await submit(row("ORD-B"))).toEqual(["conflict"]);
  expect(await submit(row("ORD-A", "00234"))).toEqual(["shipped"]);
  const [first] = await data("external?search=00123");
  expect(first).toMatchObject({ state: "shipped", trackingNumber: "00123" });
  const change = { ...row("ORD-A", "0002+A/B"), previous: { shipmentId: first.id, companyId, trackingNumber: "00123" } };
  expect(await submit(change)).toEqual(["ok"]);
  expect(await submit(change)).toEqual(["changed"]);
  const identity = { orderNumber: "ORD-A", phone: "0551234567" };
  expect(await findShopperOrder(d1.db, { ...identity, phone: "0551111111" })).toBeNull();
  expect((await findShopperOrder(d1.db, identity))?.tracking).toEqual({
    number: change.trackingNumber,
    carrier: "MPL",
    url: "https://example.org/track?q=0002%2BA%2FB",
  });
  expect(await d1.db.select().from(shipments)).toHaveLength(1);
  expect(await d1.db.select().from(shipmentEvents)).toHaveLength(2);
  const emitted = await d1.db.select().from(businessEvents);
  expect(emitted.map(e => e.type).sort()).toEqual(["shipment.handed_off", "shipment.tracking_updated"]);
  expect(JSON.stringify(emitted)).toContain("0002%2BA%2FB");
});

it("records refusal before physical return, keeps final statuses and external-only reporting", async () => {
  await d1.db.update(products).set({ trackInventory: true, inventory: 10 });
  const stock = async () => (await d1.db.select({ inventory: products.inventory }).from(products).get())?.inventory;
  expect(await data("external", { preview: false, rows: [row(), row("ORD-B", "002")] })).toEqual(["ok", "ok"]);
  const report = (status: string, orderNumbers = ["ORD-A"]) => data("external-status", { status, orderNumbers });
  expect(await report("refused")).toEqual(["ok"]);
  const [a] = await data("external?search=ORD-A");
  expect(a.state).toBe("refused");
  expect(await stock()).toBe(10);
  expect(await report("delivered", ["ORD-A", "ORD-B"])).toEqual(["invalid_status", "ok"]);
  expect(await report("returned")).toEqual(["ok"]);
  expect(await report("returned")).toEqual(["invalid_status"]);
  expect((await data("external?search=ORD-A"))[0].state).toBe("returned");
  expect(await stock()).toBe(11);
  expect(await d1.db.select().from(stockMovements)).toHaveLength(1);
});

it("enforces template safety, default selection, disabled carriers, legacy isolation and scopes", async () => {
  for (const template of ["javascript:alert(1)", "https://{tracking_number}.example.org/", "https://bad.invalid/{phone}"])
    expect((await api("external-carriers", { ...carrier, template })).status).toBeGreaterThanOrEqual(400);
  expect((await api("external-carriers", { ...carrier, id: "yal" }, "PATCH")).status).toBe(404);
  expect((await api("external-carriers", carrier)).status).toBe(409);
  await data("external-carriers", { ...carrier, code: "other", name: "Other" });
  expect((await data("external-carriers")).map((c: any) => c.isDefault)).toEqual([true, false]);
  await data("external-carriers", { ...carrier, id: companyId, active: false }, "PATCH");
  const body = { preview: false, rows: [row()] };
  expect(await data("external", body)).toEqual(["unavailable"]);
  scopes = ["delivery:read"];
  expect((await api("external", body)).status).toBe(403);
  expect((await api("external-carriers", carrier)).status).toBe(403);
  scopes = ["delivery:dispatch", "orders:read_assigned"];
  expect(await data("external", body)).toEqual(["missing"]);
});

it("serializes simultaneous shipment claims and only accepts a correction based on current tracking", async () => {
  const submit = (orderNumber: string, trackingNumber: string) =>
    data("external", { preview: false, rows: [row(orderNumber, trackingNumber)] });
  const claims = await Promise.all([submit("ORD-A", "001"), submit("ORD-A", "002")]);
  expect(claims.flat().filter((code) => code === "ok")).toHaveLength(1);
  expect(await d1.db.select().from(businessEvents)).toHaveLength(1);
  const [winner] = await data("external");
  expect(await submit("ORD-B", winner.trackingNumber)).toEqual(["conflict"]);
  const detail = await data(winner.id);
  expect(detail.external).toBe(true);
  expect(detail.actions).toEqual(["report"]);
  expect(detail.codAmount).toBe(1900);
  expect(await data("external-status", { orderNumbers: ["ORD-A"], status: "delivered" })).toEqual(["ok"]);
  expect(
    await data("external", {
      preview: false,
      rows: [
        {
          ...row("ORD-A", "003"),
          previous: { shipmentId: winner.id, companyId, trackingNumber: winner.trackingNumber },
        },
      ],
    }),
  ).toEqual(["invalid_status"]);
});

it("cannot replace or mark an integrated shipment delivered through external dispatch", async () => {
  await d1.db
    .insert(shipments)
    .values({
      id: "integrated",
      orderId: "A",
      companyId: "yal",
      kind: "carrier",
      handoffState: "accepted",
      trackingNumber: "old",
      carrierParcelId: "parcel",
      deliveryType: "home",
      codAmount: 1900,
      createdAt: "2026-10-14T09:00:00.000Z",
      updatedAt: "2026-10-14T09:00:00.000Z",
      revision: "r1",
    });
  expect(await data("external-status", { orderNumbers: ["ORD-A"], status: "delivered" })).toEqual(["invalid_status"]);
  expect(
    await data("external", {
      preview: false,
      rows: [{ ...row(), previous: { shipmentId: "integrated", companyId: "yal", trackingNumber: "old" } }],
    }),
  ).toEqual(["changed"]);
  expect(await data("external")).toEqual([]);
  expect(await d1.db.select().from(businessEvents)).toHaveLength(0);
});

it("uses the supplied handoff time and guards the order date and assigned visibility", async () => {
  const dispatchAt = (dispatchedAt: string) => data("external", { preview: false, rows: [{ ...row(), dispatchedAt }] });
  expect(await dispatchAt("2026-10-13T10:00:00.000Z")).toEqual(["invalid_time"]);
  expect(await dispatchAt("2026-10-14T11:30:00.000+02:00")).toEqual(["ok"]);
  const [record] = await data("external");
  expect(record.createdAt).toBe("2026-10-14T09:30:00.000Z");
  expect((await data(record.id)).events[0].occurredAt).toBe(record.createdAt);
  scopes = ["delivery:dispatch", "orders:read_assigned"];
  expect(await data("external")).toEqual([]);
  expect(await data("external-status", { orderNumbers: ["ORD-A"], status: "delivered" })).toEqual(["missing"]);
});
