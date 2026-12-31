import { settingsOf, type ExtensionContext } from "@wocart/extension";
import { passport } from "./passport";
import { configured, request, SyncError, problem } from "./client";
import { productPayload, domain } from "./mapping";

type Catalog = {
  run: string;
  state: "running" | "failed" | "done";
  manual: boolean;
  cursor: string | null;
  lease: number;
  sent: number;
  error: string;
  next: number;
};

export const catalog = (ctx: ExtensionContext) => ctx.storage!.collection<Catalog>("catalog");

function start(manual: boolean): Catalog {
  return { run: crypto.randomUUID(), state: "running", manual, cursor: null, sent: 0, error: "", lease: 0, next: 0 };
}

export async function scheduleCatalog(ctx: ExtensionContext) {
  const current = await catalog(ctx).get("state");
  if (current && current.data.state === "running" && current.data.lease > Date.now()) return false;
  const row = await catalog(ctx).compareAndSet("state", current?.revision ?? null, start(true));
  return row.ok;
}

export async function syncCatalog(ctx: ExtensionContext) {
  const db = catalog(ctx);
  const current = await db.get("state");
  const resume = current?.data.state === "running";
  if (!settingsOf(passport, ctx).catalog && !(resume && current.data.manual)) return;
  if (current && Math.max(current.data.next, current.data.lease) > Date.now()) return;
  const initial = resume ? current.data : start(false);
  const claim = await db.compareAndSet("state", current?.revision ?? null, { ...initial, lease: Date.now() + 60_000 });
  if (!claim.ok) return;
  const deadline = Date.now() + 10_000;
  const state = { ...initial, lease: 0, next: 0, error: "" };
  const known = ctx.storage!.collection<{ run: string }>("products");
  try {
    if (!configured(ctx)) throw new SyncError("请先在应用设置中保存 API Key");
    const hostname = domain(ctx.store.domain);
    if (!hostname) throw new SyncError("请先为店铺设置默认域名");
    const page = await ctx.data!.products!.list({ cursor: state.cursor, limit: 15 });
    const synced = page.items.length
      ? await known.getMany(page.items.map((item) => item.id))
      : new Map<string, { data: { run: string } }>();
    let complete = true;
    for (const item of page.items) {
      const previous = synced.get(item.id);
      if (previous?.data.run === state.run || (!previous && (item.status !== "active" || !item.inStore))) continue;
      if (Date.now() >= deadline) {
        complete = false;
        break;
      }
      const payload = productPayload(item, hostname);
      const path = "products/" + encodeURIComponent(item.id);
      const exists = await request(ctx, path, "GET", undefined, true);
      if (exists) await request(ctx, path, "PUT", payload);
      else if (item.status === "active" && item.inStore) await request(ctx, "products", "POST", payload);
      else continue;
      await known.put(item.id, { run: state.run });
      state.sent++;
    }
    if (complete) {
      state.cursor = page.cursor;
      if (!page.cursor) {
        state.state = "done";
        state.next = Date.now() + 6 * 3600_000;
      }
    }
  } catch (error) {
    state.error = problem(error);
    if (error instanceof SyncError && error.retryMs) {
      state.next = Date.now() + error.retryMs;
    } else {
      state.state = "failed";
      state.next = Date.now() + 6 * 3600_000;
    }
  }
  await db.compareAndSet("state", claim.document.revision, state);
}
