import { and, eq, sql } from "drizzle-orm";
import { getDb, type AppDb } from "../db/client";
import { orderAnalytics, orders, stores, storefrontDomains as domains } from "../db/schema";

export const DOMAIN_ACTIONS = ["add", "enable", "disable", "default"] as const;
export type DomainAction = (typeof DOMAIN_ACTIONS)[number];

export function validDomain(host: string) {
  if (/^(localhost|127\.0\.0\.1|[a-z0-9-]+\.localhost)(:\d{1,5})?$/.test(host))
    return !host.includes(":") || (Number(host.split(":")[1]) > 0 && Number(host.split(":")[1]) <= 65535);
  return host.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/.test(host);
}

export async function readConversion(d1: D1Database, orderId: string) {
  const row = await getDb(d1).select().from(orderAnalytics).where(eq(orderAnalytics.orderId, orderId)).get();
  return row ? { clientId: row.clientId, ...(row.sessionId && { sessionId: row.sessionId }) } : null;
}

export async function domainList(db: AppDb) {
  const store = await db.select({ domain: stores.domain }).from(stores).get();
  const primary = store?.domain?.toLowerCase();
  const rows = await db.select().from(domains).orderBy(domains.host).all();
  if (primary && !rows.some(d => d.host === primary)) rows.unshift({ host: primary, active: true, lastSeenAt: null, createdAt: "" });
  const counts = await db.select({ host: orders.sourceDomain, count: sql<number>`count(*)` })
    .from(orders).where(sql`${orders.sourceDomain} is not null`).groupBy(orders.sourceDomain).all();
  return rows.map(d => ({ ...d, isDefault: primary === d.host, orders: counts.find(c => c.host === d.host)?.count ?? 0 }));
}

export async function changeDomain(db: AppDb, host: string, action: DomainAction) {
  const now = new Date().toISOString();
  const target = eq(domains.host, host);
  if (action === "add") {
    const [, inserted] = await db.batch([
      db.insert(domains).select(db.select({
        host: sql<string>`lower(${stores.domain})`.as("host"), active: sql<boolean>`1`.as("active"),
        lastSeenAt: sql<string | null>`null`.as("last_seen_at"), createdAt: sql<string>`${now}`.as("created_at"),
      }).from(stores).where(sql`${stores.domain} is not null and ${stores.domain} <> ''`)).onConflictDoNothing(),
      db.insert(domains).values({ host, createdAt: now }).onConflictDoNothing(),
      db.update(stores).set({ domain: host, updatedAt: now }).where(sql`coalesce(${stores.domain}, '') = ''`),
    ]);
    return Boolean(inserted.meta.changes);
  }
  if (action === "default") {
    const result = await db.update(stores).set({ domain: host, updatedAt: now })
      .where(sql`exists(select 1 from storefront_domains where host = ${host} and active = 1)`).run();
    return Boolean(result.meta.changes);
  }
  const result = await db.update(domains).set({ active: action === "enable" })
    .where(and(target, action === "disable" ? sql`not exists(select 1 from stores where lower(domain) = ${host})` : undefined)).run();
  return Boolean(result.meta.changes);
}

export async function storefrontAccess(db: AppDb, host: string | undefined, observe = false) {
  if (host && !validDomain(host)) return false;
  const entry = await db.select({ active: domains.active, lastSeen: domains.lastSeenAt }).from(domains)
    .where(eq(domains.host, host || "")).get();
  if (!entry) {
    const configured = await db.select({ host: domains.host }).from(domains).limit(1).get();
    if (configured) return false;
    const current = await db.select({ host: stores.domain }).from(stores).limit(1).get();
    return !host || !current?.host || host === current.host.toLowerCase() || /^localhost:|^127\.0\.0\.1:/.test(host);
  }
  if (observe && entry.active && (!entry.lastSeen || Date.parse(entry.lastSeen) < Date.now() - 300000)) {
    await db.update(domains).set({ lastSeenAt: new Date().toISOString() }).where(eq(domains.host, host!)).run();
  }
  return entry.active;
}
