import { and, asc, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import type { AppDb } from "../db/client";
import { deliveryCompanies as companies } from "../db/schema";
import type { ExternalCarrier } from "../shipments/external";

export const externalCompany = and(isNull(companies.provider), isNotNull(companies.externalTrackingTemplate));

export function listExternalCarriers(db: AppDb) {
  return db
    .select({
      id: companies.id,
      name: companies.name,
      code: companies.code,
      active: companies.active,
      template: sql<string>`${companies.externalTrackingTemplate}`,
      priority: companies.externalPriority,
      isDefault: companies.externalDefault,
    })
    .from(companies)
    .where(externalCompany)
    .orderBy(desc(companies.externalDefault), asc(companies.externalPriority), asc(companies.name))
    .all();
}

export async function saveExternalCarrier(db: AppDb, carrier: Omit<ExternalCarrier, "id">, id?: string) {
  const now = new Date().toISOString();
  const fields = {
    name: carrier.name,
    nameAr: carrier.name,
    code: carrier.code,
    active: carrier.active,
    externalTrackingTemplate: carrier.template,
    externalPriority: carrier.priority,
    externalDefault: carrier.active && carrier.isDefault,
    updatedAt: now,
  };
  const companyId = id ?? crypto.randomUUID();
  const existing = and(eq(companies.id, companyId), externalCompany);
  const write = id
    ? db.update(companies).set(fields).where(existing)
    : db.insert(companies).values({ ...fields, id: companyId, supportsStopDesk: false, createdAt: now });
  const clear = db
    .update(companies)
    .set({ externalDefault: false })
    .where(
      and(
        eq(companies.externalDefault, true),
        id
          ? sql`exists(select 1 from delivery_companies where id = ${id} and provider is null and external_tracking_template is not null)`
          : undefined,
      ),
    );
  const result = fields.externalDefault ? (await db.batch([clear, write]))[1] : await write.run();
  return result.meta.changes ? companyId : null;
}
