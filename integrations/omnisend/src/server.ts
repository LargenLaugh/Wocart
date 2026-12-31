import { defineServerExtension, settingsOf, ExtensionError, type ExtensionContext } from "@wocart/extension";
import { passport } from "./passport";
import { configured, request, problem } from "./client";
import { receive, jobs, drain, retry } from "./events";
import { catalog, syncCatalog, scheduleCatalog } from "./catalog";

const permission = "omnisend:manage";

function requireScope(ctx: ExtensionContext, scope: string) {
  if (!ctx.scopes.includes(scope)) throw new ExtensionError(403, "FORBIDDEN", "当前账号无此权限");
}

export default defineServerExtension({
  passport,
  events: {
    "order.created": receive,
    "order.cancelled": receive,
    "order.paid": receive,
    "order.refunded": receive,
    "shipment.handed_off": receive,
  },
  schedules: {
    deliveries: { every: "5m", run: (_job, ctx) => drain(ctx) },
    catalog: { every: "5m", run: (_job, ctx) => syncCatalog(ctx) },
  },
  routes: [
    {
      method: "GET",
      path: "/status",
      permission,
      summary: "查看同步状态",
      async handle({ query }, ctx) {
        const options = settingsOf(passport, ctx);
        const queue = jobs(ctx);
        const canRead = ctx.scopes.includes("orders:read");
        const [sent, failed, waiting, sending, rows, products] = await Promise.all([
          queue.count({ state: "sent" }),
          queue.count({ state: "failed" }),
          queue.count({ state: "waiting" }),
          queue.count({ state: "sending" }),
          queue.query({
            ...(query.failed === "1"
              ? { where: { state: "failed" } }
              : { orderBy: { field: "updatedAt", direction: "desc" } }),
            cursor: query.cursor || null,
            limit: 20,
          }),
          catalog(ctx).get("state"),
        ]);
        return {
          body: {
            configured: configured(ctx),
            enabled: options.enabled,
            automatic: options.catalog,
            domain: ctx.store.domain,
            catalog: products && {
              state: products.data.state,
              sent: products.data.sent,
              error: products.data.error,
              at: products.updatedAt,
            },
            waiting: waiting + sending,
            sent,
            failed,
            cursor: rows.cursor,
            logs: rows.items.map(({ id, data, updatedAt }) => ({
              id,
              type: data.type,
              state: data.state,
              error: data.error,
              number: canRead ? data.number : null,
              at: updatedAt,
              total: data.total,
              sent: data.total - data.pending.length,
            })),
          },
        };
      },
    },
    {
      method: "POST",
      path: "/check",
      permission,
      summary: "测试品牌密钥的商品读取权限",
      async handle(_req, ctx) {
        try {
          await request(ctx, "products?limit=1");
          return { body: { ok: true } };
        } catch (error) {
          throw new ExtensionError(422, "CHECK_FAILED", problem(error));
        }
      },
    },
    {
      method: "POST",
      path: "/products",
      permission,
      summary: "重新同步商品目录",
      async handle(_req, ctx) {
        requireScope(ctx, "products:read");
        if (!configured(ctx) || !ctx.store.domain)
          throw new ExtensionError(422, "NOT_CONFIGURED", "请先设置品牌密钥和默认域名");
        if (!(await scheduleCatalog(ctx))) throw new ExtensionError(409, "BUSY", "正在同步商品，请稍后再试");
        return { body: { queued: true } };
      },
    },
    {
      method: "POST",
      path: "/retry/:id",
      permission,
      summary: "重新发送失败任务",
      async handle({ params }, ctx) {
        requireScope(ctx, "orders:read");
        if (!(await retry(ctx, params.id))) throw new ExtensionError(409, "NOT_FAILED", "同步未启用或该任务已被处理");
        return { body: { queued: true } };
      },
    },
  ],
});
