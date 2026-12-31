import { and, desc, eq, exists, inArray, isNull, like, or, notExists, sql } from "drizzle-orm";
import type { AppDb } from "../db/client";
import { insertSelectRow } from "../db/insert-select";
import { deliveryCompanies, orders, shipments } from "../db/schema";
import { staffOf, type Author } from "../events/actor";
import { dueOnDeliverySql } from "../payments/money";
import { externalCompany } from "../queries/external-carriers";
import { codflowEvent, handedOff } from "./handoff";
import { recordShipmentEvents } from "./record-events";
import { trackingLink } from "./external";
import type { ExternalResult, ExternalRow, ExternalStatus } from "./external";

const fields = {
  orderId: orders.id,
  orderNumber: orders.orderNumber,
  status: orders.status,
  orderedAt: orders.createdAt,
  shipmentId: shipments.id,
  companyId: shipments.companyId,
  tracking: shipments.trackingNumber,
  carrier: deliveryCompanies.name,
  revision: shipments.revision,
  external: deliveryCompanies.externalTrackingTemplate,
  accepted: shipments.handoffState,
  returned: shipments.returnedAt,
  delivered: shipments.deliveredAt,
  cancelled: shipments.cancelledAt,
  returning: shipments.returnStartedAt,
};

function lookup(db: AppDb, numbers: string[], owner?: string) {
  return db
    .select(fields)
    .from(orders)
    .leftJoin(shipments, eq(shipments.orderId, orders.id))
    .leftJoin(deliveryCompanies, eq(deliveryCompanies.id, shipments.companyId))
    .where(and(inArray(orders.orderNumber, numbers), owner ? eq(orders.assigneeId, owner) : undefined))
    .all();
}

type Current = Awaited<ReturnType<typeof lookup>>[number];
const parcelKey = (row: ExternalRow) => "external:" + row.trackingNumber.toUpperCase();
const same = (current: Current, row: ExternalRow) => current.companyId === row.companyId && current.tracking === row.trackingNumber;

function check(current: Current | undefined, row: ExternalRow): ExternalResult {
  if (!current) return "missing";
  if (row.previous) {
    const before = row.previous;
    if (
      current.external == null ||
      current.accepted !== "accepted" ||
      current.shipmentId !== before.shipmentId ||
      current.companyId !== before.companyId ||
      current.tracking !== before.trackingNumber
    )
      return "changed";
    if (current.cancelled || current.delivered || current.returned) return "invalid_status";
    return same(current, row) ? "duplicate" : "ok";
  }
  if (current.shipmentId) return same(current, row) ? "duplicate" : "shipped";
  if (current.status !== "ready") return "not_ready";
  if (
    row.dispatchedAt &&
    (Date.parse(row.dispatchedAt) < Date.parse(current.orderedAt) || Date.parse(row.dispatchedAt) > Date.now() + 60000)
  )
    return "invalid_time";
  return "ok";
}

async function write(
  db: AppDb,
  current: Current,
  row: ExternalRow,
  carrier: string,
  template: string | null,
  author: Author,
  owner?: string,
): Promise<ExternalResult> {
  const now = new Date().toISOString();
  const trackingUrl = trackingLink(template, row.trackingNumber);
  const actorId = staffOf(author.actor)?.id ?? null;
  const id = current.shipmentId ?? crypto.randomUUID();
  const revision = crypto.randomUUID();
  const company = exists(
    db
      .select({ id: deliveryCompanies.id })
      .from(deliveryCompanies)
      .where(and(eq(deliveryCompanies.id, row.companyId), externalCompany, eq(deliveryCompanies.active, true))),
  );
  const order = and(eq(orders.id, current.orderId), owner ? eq(orders.assigneeId, owner) : undefined);
  const key = parcelKey(row);
  try {
    if (row.previous && current.revision) {
      const [result] = await db.batch([
        db
          .update(shipments)
          .set({
            companyId: row.companyId,
            trackingNumber: row.trackingNumber,
            carrierParcelId: key,
            updatedAt: now,
            revision,
          })
          .where(
            and(
              eq(shipments.id, id),
              eq(shipments.revision, current.revision),
              company,
              exists(db.select({ id: orders.id }).from(orders).where(order)),
            ),
          ),
        codflowEvent(db, id, revision, "merchant", "tracking_updated", {
          actorId,
          reason: `${current.carrier} · ${current.tracking} → ${carrier} · ${row.trackingNumber}`,
        }),
        handedOff(db, { shipmentId: id, orderId: current.orderId, revision, now, author, trackingUrl, corrected: true }),
      ]);
      return result.meta.changes ? "ok" : "changed";
    }
    const time = row.dispatchedAt ? new Date(row.dispatchedAt).toISOString() : now;
    const [result] = await db.batch([
      db.insert(shipments).select(
        db
          .select(
            insertSelectRow(shipments, {
              id: sql`${id}`,
              orderId: orders.id,
              kind: sql`'carrier'`,
              companyId: sql`${row.companyId}`,
              handoffState: sql`'accepted'`,
              carrierParcelId: sql`${key}`,
              trackingNumber: sql`${row.trackingNumber}`,
              deliveryType: orders.deliveryType,
              codAmount: dueOnDeliverySql(),
              driverFee: sql`0`,
              createdBy: sql`${actorId}`,
              revision: sql`${revision}`,
              createdAt: sql`${time}`,
              updatedAt: sql`${now}`,
            }) as never,
          )
          .from(orders)
          .where(
            and(
              order,
              eq(orders.status, "ready"),
              company,
              notExists(db.select({ id: shipments.id }).from(shipments).where(eq(shipments.orderId, orders.id))),
            ),
          ),
      ),
      codflowEvent(db, id, revision, "handoff", "external_shipped", { actorId, reason: row.trackingNumber, occurredAt: time }),
      handedOff(db, { shipmentId: id, orderId: current.orderId, revision, now: time, author, trackingUrl }),
    ]);
    return result.meta.changes ? "ok" : "changed";
  } catch (error) {
    const message = String(error) + String((error as Error).cause);
    if (/UNIQUE constraint failed: shipments\.(company_id|order_id)/i.test(message)) return "conflict";
    throw error;
  }
}

export async function externalDispatch(db: AppDb, rows: ExternalRow[], preview: boolean, author: Author, owner?: string) {
  const current = await lookup(
    db,
    rows.map((row) => row.orderNumber),
    owner,
  );
  const enabled = await db
    .select({ id: deliveryCompanies.id, name: deliveryCompanies.name, template: deliveryCompanies.externalTrackingTemplate })
    .from(deliveryCompanies)
    .where(
      and(
        externalCompany,
        eq(deliveryCompanies.active, true),
        inArray(
          deliveryCompanies.id,
          rows.map((row) => row.companyId),
        ),
      ),
    )
    .all();
  const taken = await db
    .select({ id: shipments.id, companyId: shipments.companyId, key: shipments.carrierParcelId })
    .from(shipments)
    .where(
      and(
        inArray(
          shipments.companyId,
          rows.map((r) => r.companyId),
        ),
        inArray(shipments.carrierParcelId, rows.map(parcelKey)),
      ),
    )
    .all();
  const results: ExternalResult[] = [];
  for (const row of rows) {
    const order = current.find((o) => o.orderNumber === row.orderNumber);
    let code = check(order, row);
    const carrier = enabled.find((c) => c.id === row.companyId);
    if (code === "ok" && !carrier) code = "unavailable";
    if (
      code === "ok" &&
      (rows.some(
        (r) => r !== row && (r.orderNumber === row.orderNumber || (r.companyId === row.companyId && parcelKey(r) === parcelKey(row))),
      ) ||
        taken.some((t) => t.id !== order?.shipmentId && t.companyId === row.companyId && t.key === parcelKey(row)))
    )
      code = "conflict";
    if (code === "ok" && !preview && order && carrier) code = await write(db, order, row, carrier.name, carrier.template, author, owner);
    results.push(code);
  }
  return results;
}

export async function externalStatus(db: AppDb, numbers: string[], status: ExternalStatus, author: Author, owner?: string) {
  const orders = await lookup(db, numbers, owner);
  const results: ExternalResult[] = [];
  const milestone = status === "refused" ? "return_started" : status;
  for (const number of numbers) {
    const current = orders.find((o) => o.orderNumber === number);
    if (!current) {
      results.push("missing");
      continue;
    }
    if (
      !current.shipmentId ||
      current.external == null ||
      current.accepted !== "accepted" ||
      current.delivered ||
      current.returned ||
      current.cancelled ||
      (current.returning && status !== "returned")
    ) {
      results.push("invalid_status");
      continue;
    }
    const recorded = await recordShipmentEvents(
      db,
      current.shipmentId,
      [
        {
          source: "merchant",
          status: { vocabulary: "merchant", value: status },
          interpretation: { kind: "milestone", milestone },
          actorId: staffOf(author.actor)?.id ?? null,
          occurredAt: new Date().toISOString(),
        },
      ],
      author,
    );
    results.push(recorded.reached.includes(milestone) ? "ok" : "changed");
  }
  return results;
}

export function externalRecords(db: AppDb, search: string, offset: number, owner?: string) {
  return db
    .select({
      id: shipments.id,
      orderId: orders.id,
      orderNumber: orders.orderNumber,
      trackingNumber: shipments.trackingNumber,
      carrier: deliveryCompanies.name,
      companyId: deliveryCompanies.id,
      createdAt: shipments.createdAt,
      state: sql<string>`case when ${shipments.deliveredAt} is not null then 'delivered'
      when ${shipments.returnedAt} is not null then 'returned'
      when ${shipments.returnStartedAt} is not null then 'refused' else 'shipped' end`,
    })
    .from(shipments)
    .innerJoin(orders, eq(orders.id, shipments.orderId))
    .innerJoin(deliveryCompanies, eq(deliveryCompanies.id, shipments.companyId))
    .where(
      and(
        externalCompany,
        isNull(shipments.cancelledAt),
        eq(shipments.handoffState, "accepted"),
        owner ? eq(orders.assigneeId, owner) : undefined,
        search ? or(like(orders.orderNumber, `%${search}%`), like(shipments.trackingNumber, `%${search}%`)) : undefined,
      ),
    )
    .orderBy(desc(shipments.createdAt), desc(shipments.id))
    .limit(50)
    .offset(offset)
    .all();
}
