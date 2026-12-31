/**
 * Migration 0046 drops stores.font_url, which nothing read; the store's font
 * is its theme's setting, and /store/config has neither. Real D1, real
 * migrations, real route.
 */
import { OpenAPIHono } from "@hono/zod-openapi";
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { errorHandler } from "@/middleware/error";
import { openApiValidationHook } from "@/openapi/validation-hook";
import { createTestD1, migrationFiles, replay, type TestD1 } from "@/test-utils/d1";
import type { AppContext } from "@/types";
import storeRoutes from "../store/routes";
import { TEST_MEDIA_VARS } from "@/test-utils/media";

const T = "2026-10-01T00:00:00.000Z";
let d1: TestD1;
let columns: string[];
let earlyStore: unknown;

beforeAll(async () => {
  d1 = await createTestD1({ before: "0046_drop_store_font_url.sql" });
  await d1.db.run(sql`
    INSERT INTO stores (id, name, lang, font_family, font_url, created_at, updated_at)
    VALUES ('s1', 'Boutique', 'ar', 'Tajawal, sans-serif', 'https://fonts.googleapis.com/css2?family=Tajawal', ${T}, ${T})`);
  await d1.db.run(sql`INSERT INTO store_locales (store_id, locale, published, created_at) VALUES ('s1', 'ar', 1, ${T})`);
  // Up to 0077, which drops font_family with the rest of the old branding.
  const until = "0077_drop_unread_columns.sql";
  await d1.applyRemaining({ until });
  columns = (await d1.raw.prepare("PRAGMA table_info(stores)").all<{ name: string }>()).results.map((column) => column.name);
  earlyStore = await d1.raw.prepare("SELECT name, font_family FROM stores").first();
  // The current storefront reads the current schema. Keep the historical
  // evidence above, then finish upgrading this same store before the HTTP test.
  await replay(d1.raw, migrationFiles().filter(file => file >= until));
}, 120_000);

afterAll(async () => {
  await d1?.dispose();
});

describe("migration 0046", () => {
  it("drops the column and keeps the store and its font family", async () => {
    expect(columns).not.toContain("font_url");
    expect(columns).toContain("font_family");
    expect(earlyStore).toEqual({ name: "Boutique", font_family: "Tajawal, sans-serif" });
  });

  it("leaves /store/config serving, with neither the font nor its URL — the font is a theme setting", async () => {
    const app = new OpenAPIHono<AppContext>({ defaultHook: openApiValidationHook });
    app.use("*", async (c, next) => {
      c.env = { DB: d1.raw, ...TEST_MEDIA_VARS } as AppContext["Bindings"];
      c.set("storeId", "s1");
      await next();
    });
    app.onError(errorHandler);
    app.route("/store", storeRoutes);
    const response = await app.request("/store/config");
    expect(response.status).toBe(200);
    const { data } = (await response.json()) as { data: Record<string, unknown> };
    expect(data).toMatchObject({ name: "Boutique", country: "DZ", timezone: "Africa/Algiers" });
    expect(data).not.toHaveProperty("fontUrl");
    expect(data).not.toHaveProperty("fontFamily");
  });
});
