import { settingsOf, type ExtensionContext, type StoredDocument } from "@wocart/extension";
import { passport } from "./passport";
import { request, SyncError } from "./client";
import { eventPayloads, type Input } from "./mapping";

export type Job = {
  type: Input["type"];
  number: string;
  state: "waiting" | "sending" | "failed" | "sent";
  error: string;
  due: number | null;
  failures: number;
  total: number;
  pending: ReturnType<typeof eventPayloads>;
};

export const jobs = (ctx: ExtensionContext) => ctx.storage!.collection<Job>("jobs");

async function deliver(ctx: ExtensionContext, row: StoredDocument<Job>, limit: number, deadline: number) {
  if (row.data.due === null || row.data.due > Date.now()) return 0;
  const collection = jobs(ctx);
  if (row.data.state === "sending") {
    await collection.compareAndSet(row.id, row.revision, {
      ...row.data,
      state: "failed",
      due: null,
      error: "上次推送中断，请先在 Omnisend 核对再重试",
    });
    return 0;
  }
  const claim = await collection.compareAndSet(row.id, row.revision, {
    ...row.data,
    state: "sending",
    due: Date.now() + 60_000,
  });
  if (!claim.ok) return 0;
  let current = claim.document;
  let calls = 0;
  while (current.data.pending.length && calls < limit && Date.now() < deadline) {
    const job = current.data;
    calls++;
    try {
      await request(ctx, "events", "POST", job.pending[0]);
    } catch (error) {
      if (!(error instanceof SyncError)) throw error;
      const failures = job.failures + 1;
      const retry = error.retryMs > 0 && failures < 7;
      await collection.compareAndSet(row.id, current.revision, {
        ...job,
        failures,
        state: retry ? "waiting" : "failed",
        due: retry ? Date.now() + Math.max(error.retryMs, 60_000 * 2 ** (failures - 1)) : null,
        error: error.message,
      });
      return calls;
    }
    const pending = job.pending.slice(1);
    const saved = await collection.compareAndSet(row.id, current.revision, {
      ...job,
      error: "",
      failures: 0,
      pending,
      state: pending.length ? "sending" : "sent",
      due: pending.length ? Date.now() + 60_000 : null,
    });
    if (!saved.ok) return calls;
    current = saved.document;
  }
  if (current.data.pending.length) {
    await collection.compareAndSet(row.id, current.revision, { ...current.data, state: "waiting", due: Date.now() });
  }
  return calls;
}

export async function receive(event: Input, ctx: ExtensionContext) {
  if (!settingsOf(passport, ctx).enabled) return;
  const pending = eventPayloads(event);
  if (!pending.length) return;
  const result = await jobs(ctx).compareAndSet(event.id, null, {
    type: event.type,
    number: event.data.order.number,
    pending,
    total: pending.length,
    state: "waiting",
    due: Date.now(),
    error: "",
    failures: 0,
  });
  if (result.ok) await deliver(ctx, result.document, 8, Date.now() + 10_000);
}

export async function drain(ctx: ExtensionContext) {
  if (!settingsOf(passport, ctx).enabled) return;
  const deadline = Date.now() + 15_000;
  const due = await jobs(ctx).query({ where: { due: { lte: Date.now() } }, limit: 30 });
  let budget = 30;
  for (const job of due.items) {
    if (!budget || Date.now() >= deadline) break;
    budget -= await deliver(ctx, job, Math.min(budget, 8), deadline);
  }
}

export async function retry(ctx: ExtensionContext, id: string) {
  if (!settingsOf(passport, ctx).enabled) return false;
  const collection = jobs(ctx);
  const row = await collection.get(id);
  if (row?.data.state !== "failed") return false;
  const result = await collection.compareAndSet(id, row.revision, {
    ...row.data,
    due: Date.now(),
    failures: 0,
    error: "",
    state: "waiting",
  });
  return result.ok;
}
