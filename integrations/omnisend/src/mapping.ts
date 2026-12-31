import type { OrderSnapshot, ProductSnapshot, ShipmentSnapshot, StoreEvent } from "@wocart/extension";

const names = {
  "order.created": "placed order",
  "order.cancelled": "order canceled",
  "order.paid": "paid for order",
  "order.refunded": "order refunded",
  "shipment.handed_off": "order fulfilled",
} as const;

export type Input = StoreEvent<keyof typeof names>;
type Order = OrderSnapshot & { sourceDomain?: string | null; marketingOptIn?: boolean };
type Shipment = ShipmentSnapshot & { trackingUrl?: string | null };

const amount = (value: { amount: string }) => Number(value.amount);
const rounded = (value: number) => Number(value.toFixed(2));

export function domain(value: string | null | undefined) {
  if (!value || !/^[a-z0-9.-]+$/i.test(value)) return null;
  try {
    return new URL("https://" + value).hostname;
  } catch {
    return null;
  }
}

export function eventPayloads(event: Input) {
  const { order }: { order: Order } = event.data;
  const { email, name } = order.customer;
  if (!email || order.payment.test || ("payment" in event.data && event.data.payment.test)) return [];
  const source = domain(order.sourceDomain);
  const tags = source ? ["source-domain:" + source] : [];
  const base = { origin: "api", eventTime: event.occurredAt, eventVersion: "v2", contact: { email } };
  const contact = {
    email,
    ...(source && { tags }),
    ...(event.type === "order.created" && {
      ...(name && { firstName: name.slice(0, 50) }),
      ...(order.locale && { customProperties: { wocartLanguage: order.locale } }),
      ...(order.marketingOptIn === true && { optIns: [{ channel: "email", createdAt: order.placedAt, source: "WoCart" }] }),
    }),
  };
  const shipment: Shipment | null = "shipment" in event.data ? event.data.shipment : null;
  const subtotal = amount(order.subtotal);
  const shipping = amount(order.deliveryFee);
  const total = rounded(subtotal + shipping);
  const paid = amount(order.payment.paidOnline);
  const refunded = amount(order.payment.refunded);
  const paymentStatus =
    refunded > 0
      ? refunded >= total
        ? "refunded"
        : "partiallyRefunded"
      : event.type === "order.paid" || (paid > 0 && paid >= total)
        ? "paid"
        : paid > 0
          ? "partiallyPaid"
          : "awaitingPayment";
  const lineItems = order.lines.map((line) => ({
    productID: line.productId ?? line.id,
    productTitle: line.name,
    productPrice: amount(line.unitPrice),
    productDiscount: amount(line.discount),
    productQuantity: line.quantity,
    ...(line.sku && { productSKU: line.sku }),
    ...(line.variantId && { productVariantID: line.variantId, productVariantTitle: line.variantLabel ?? line.name }),
  }));
  const properties = {
    orderID: order.id,
    orderNumber: order.number,
    createdAt: order.placedAt,
    currency: order.subtotal.currency,
    subTotalPrice: subtotal,
    totalPrice: total,
    shippingPrice: shipping,
    totalDiscount: order.coupon ? amount(order.coupon.discount) : 0,
    paymentMethod: order.payment.method,
    paymentStatus,
    lineItems,
    ...(source && { tags, orderStatusURL: "https://" + source + "/track-order?order=" + encodeURIComponent(order.number) }),
    ...(event.type === "order.created" && { fulfillmentStatus: "unfulfilled" }),
    ...(event.type === "order.refunded" &&
      "payment" in event.data && { totalRefundedAmount: amount(event.data.payment.amount) }),
    ...(shipment && {
      fulfillmentStatus: "fulfilled",
      ...(shipment.trackingNumber && {
        tracking: {
          code: shipment.trackingNumber,
          ...(shipment.carrier && { courierTitle: shipment.carrier.name }),
          ...(shipment.trackingUrl?.startsWith("https://") && { courierURL: shipment.trackingUrl }),
        },
      }),
    }),
  };
  return [
    { ...base, eventID: event.id, eventName: names[event.type], contact, properties },
    ...(event.type === "order.created"
      ? lineItems.map((product) => ({
          ...base,
          eventID: crypto.randomUUID(),
          eventName: "ordered product",
          properties: { orderID: order.id, currency: order.subtotal.currency, product },
        }))
      : []),
  ];
}

export function productPayload(item: ProductSnapshot, hostname: string) {
  const url = "https://" + hostname + "/products/" + encodeURIComponent(item.handle);
  const available = item.status === "active" && item.inStore;
  const status = (stock: number | null, active: boolean) =>
    !available || !active ? "notAvailable" : stock != null && stock <= 0 ? "outOfStock" : "inStock";
  const variants = (item.variants.length ? item.variants : [{ ...item, label: item.name, active: true }]).map((v) => ({
    id: v.id,
    title: (v.label || item.name).slice(0, 255),
    price: amount(v.price),
    url,
    ...(v.sku && { sku: v.sku }),
    ...(v.compareAtPrice && amount(v.compareAtPrice) > amount(v.price) && { strikeThroughPrice: amount(v.compareAtPrice) }),
    status: status(v.inventory, v.active),
  }));
  return {
    id: item.id,
    title: item.name.slice(0, 255),
    currency: item.price.currency,
    url,
    variants,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    ...(item.image && { defaultImageUrl: item.image.url }),
    tags: item.tags.slice(0, 100),
    status: variants.some((v) => v.status === "inStock")
      ? "inStock"
      : variants.some((v) => v.status === "outOfStock")
        ? "outOfStock"
        : "notAvailable",
  };
}
