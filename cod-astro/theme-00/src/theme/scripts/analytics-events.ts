import type { BasketLine } from "@wocart/storefront";

export type Item = { item_id: string; item_name: string; item_variant?: string; price: number; quantity: number };
export type AnalyticsEvent = "page_view" | "view_item_list" | "select_item" | "view_item" | "add_to_cart" | "remove_from_cart" | "view_cart" | "begin_checkout";
export type Listener = (event: AnalyticsEvent, items?: Item[]) => void;
let subscriber: Listener | undefined;

export function subscribeAnalytics(listener?: Listener) {
  subscriber = listener;
}

export function trackAnalytics(event: AnalyticsEvent, items?: Item[]) {
  subscriber?.(event, items);
}

export function cartItem(line: BasketLine, quantity = line.quantity): Item {
  return {
    item_id: line.productId,
    item_name: line.productName.slice(0, 100),
    ...(line.variantLabel && { item_variant: line.variantLabel.slice(0, 100) }),
    price: line.unitPrice,
    quantity,
  };
}

export function recordCartChange(before: BasketLine[], after: BasketLine[]) {
  if (!subscriber) return;
  function changes(a: BasketLine[], b: BasketLine[]) {
    return a.flatMap((line) => {
      const other = b.find((row) => row.productId === line.productId && row.variantId === line.variantId);
      const delta = line.quantity - (other?.quantity ?? 0);
      return delta > 0 ? [cartItem(line, delta)] : [];
    });
  }
  const added = changes(after, before);
  const removed = changes(before, after);
  if (added.length) trackAnalytics("add_to_cart", added);
  if (removed.length) trackAnalytics("remove_from_cart", removed);
}

export function cleanLocation(href: string) {
  const url = new URL(href);
  const clean = new URL(url.origin);
  const privateSegment = /(@|%40|\d{7,}|%2[bB]\d)/;
  clean.pathname = url.pathname.split("/").map((s) => privateSegment.test(s) ? "_" : s).join("/");
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "gclid", "gbraid", "wbraid"]) {
    const value = url.searchParams.get(key);
    if (value && /^[\p{L}\p{N}._ \-]{1,160}$/u.test(value) && !/^\d{7,}$/.test(value)) clean.searchParams.set(key, value);
  }
  return clean.href;
}
