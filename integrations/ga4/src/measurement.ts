import type { ExtensionContext, OrderSnapshot, StoreEvent } from "@wocart/extension";

type Change = StoreEvent<"order.created"> | StoreEvent<"shipment.delivered"> | StoreEvent<"order.refunded">;
type Receipt = { state: "posting" | "sent"; at: number };
type AttributedOrder = OrderSnapshot & {
  analytics?: { clientId: string; sessionId?: string } | null;
  sourceDomain?: string | null;
};

export function measurement(event: Change, now = Date.now()) {
  const order = event.data.order as AttributedOrder;
  const { analytics, sourceDomain } = order;
  if (
    !analytics || !/^\d{1,12}\.\d{1,12}$/.test(analytics.clientId) ||
    (analytics.sessionId !== undefined && !/^[1-9]\d{9}$/.test(analytics.sessionId)) ||
    order.type !== "online" || order.payment.test ||
    !sourceDomain || !/^[a-z0-9][a-z0-9.-]{0,252}$/i.test(sourceDomain)
  ) return null;
  const at = Date.parse(event.occurredAt);
  if (!Number.isFinite(at) || now - at > 72 * 3600_000) return null;
  const common = {
    transaction_id: order.number,
    event_id: event.id,
    source_domain: sourceDomain,
    page_location: "https://" + sourceDomain + "/",
    currency: order.subtotal.currency,
  };
  function conversion() {
    if (event.type === "shipment.delivered") return { name: "order_delivered", params: common };
    if (event.type === "order.refunded") {
      const { amount, test } = event.data.payment;
      if (test || !(Number(amount.amount) > 0)) return null;
      return { name: "refund", params: { ...common, currency: amount.currency, value: Number(amount.amount) } };
    }
    return {
      name: "purchase",
      params: {
        ...common,
        ...(analytics?.sessionId && { session_id: Number(analytics.sessionId) }),
        engagement_time_msec: 1,
        value: Number(order.subtotal.amount),
        shipping: Number(order.deliveryFee.amount),
        items: order.lines.slice(0, 200).map((line) => ({
          item_id: line.productId ?? line.sku ?? line.id,
          item_name: line.name.slice(0, 100),
          ...(line.variantLabel && { item_variant: line.variantLabel.slice(0, 100) }),
          ...(line.sku && { sku: line.sku.slice(0, 100) }),
          quantity: line.quantity,
          price: Number((Number(line.total.amount) / line.quantity).toFixed(6)),
          discount: Number((Number(line.discount.amount) / line.quantity).toFixed(6)),
        })),
      },
    };
  }
  const hit = conversion();
  if (!hit) return null;
  return {
    client_id: analytics.clientId,
    timestamp_micros: Math.min(at, now) * 1000,
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [hit],
  };
}

async function anonymousKey(client: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(client));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function withdraw(ctx: ExtensionContext, client: string) {
  if (/^\d{1,12}\.\d{1,12}$/.test(client)) {
    await ctx.storage!.collection("withdrawn").put(await anonymousKey(client), {});
  }
}

export async function publish(event: Change, ctx: ExtensionContext) {
  const id = String(ctx.settings.measurementId ?? "").trim().toUpperCase();
  if (!/^G-[A-Z0-9]{4,20}$/.test(id)) return;
  const body = measurement(event);
  if (!body || await ctx.storage!.collection("withdrawn").get(await anonymousKey(body.client_id))) return;
  const secret = ctx.secret!("API_SECRET").trim();
  if (!secret) return;
  const receipts = ctx.storage!.collection<Receipt>("dispatched");
  const key = event.type === "order.created" ? "purchase:" + event.data.order.id : event.id;
  const seen = await receipts.get(key);
  if (seen?.data.state === "sent") return;
  if (seen && Date.now() - seen.data.at < 30000) throw new Error("统计事件正在投递");
  const claim = await receipts.compareAndSet(key, seen?.revision ?? null, { state: "posting", at: Date.now() });
  if (!claim.ok) {
    if (claim.current?.data.state === "sent") return;
    throw new Error("统计事件正在投递");
  }
  try {
    const url = new URL("https://www.google-analytics.com/mp/collect");
    url.searchParams.set("measurement_id", id);
    url.searchParams.set("api_secret", secret);
    const response = await ctx.fetch!(url, {
      method: "POST",
      redirect: "manual",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error();
  } catch {
    await receipts.compareAndDelete(key, claim.document.revision);
    throw new Error("GA4 未接收统计请求，将由事件队列重试");
  }
  await receipts.put(key, { state: "sent", at: Date.now() });
}
