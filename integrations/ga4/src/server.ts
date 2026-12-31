import { defineServerExtension } from "@wocart/extension";
import { passport } from "./passport";
import { publish, withdraw } from "./measurement";

export default defineServerExtension({
  passport,
  storefront: {
    preferences: {
      label: { ar: "统计授权", en: "统计授权", fr: "统计授权" },
      render: () => null,
      actions: {
        revoke: {
          fields: { client: { type: "text", maxLength: 25, required: true } },
          async run({ fields }, ctx) {
            await withdraw(ctx, fields.client);
            return [];
          },
        },
      },
    },
  },
  events: {
    "order.created": publish,
    "shipment.delivered": publish,
    "order.refunded": publish,
  },
});
