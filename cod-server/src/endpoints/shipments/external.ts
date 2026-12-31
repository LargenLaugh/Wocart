import { z } from "@hono/zod-openapi";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { actingOf } from "@/lib/acting";
import { ConflictError, NotFoundError } from "@/lib/errors/classes";
import { ownOrdersOf } from "@/lib/order-visibility";
import { defineRoute } from "@/lib/route-builder";
import { SuccessResponseSchema } from "@/openapi/schemas";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import { listExternalCarriers, saveExternalCarrier } from "../../../../cod-shared/queries/external-carriers";
import { EXTERNAL_RESULTS, EXTERNAL_STATUSES, trackingLink } from "../../../../cod-shared/shipments/external";
import { externalDispatch, externalStatus, externalRecords } from "../../../../cod-shared/shipments/external-writer";

const id = z.string().min(1).max(100);
const carrier = z
  .object({
    name: z.string().trim().min(1).max(100),
    code: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{1,40}$/)
      .toUpperCase(),
    active: z.boolean(),
    template: z
      .string()
      .trim()
      .max(1000)
      .refine((v) => !v || Boolean(trackingLink(v, "TEST"))),
    priority: z.number().int().min(0).max(9999),
    isDefault: z.boolean(),
  })
  .strict();
const edit = carrier.extend({ id });
const orderNumber = z.string().trim().min(1).max(64).toUpperCase();
const trackingNumber = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[^\s\p{Cc}]+$/u);
const dispatch = z.object({
  preview: z.boolean(),
  rows: z
    .array(
      z
        .object({
          orderNumber,
          companyId: id,
          trackingNumber,
          dispatchedAt: z.string().datetime({ offset: true }).optional(),
          previous: z.object({ shipmentId: id, companyId: id, trackingNumber }).optional(),
        })
        .strict(),
    )
    .min(1)
    .max(10),
});
const status = z.object({ orderNumbers: z.array(orderNumber).min(1).max(5), status: z.enum(EXTERNAL_STATUSES) });
const listQuery = z.object({ search: z.string().trim().max(100).default(""), offset: z.coerce.number().int().min(0).default(0) });
const records = z.array(
  z.object({
    id,
    orderId: id,
    orderNumber: z.string(),
    trackingNumber: z.string(),
    carrier: z.string(),
    companyId: id,
    createdAt: z.string(),
    state: z.enum(["shipped", ...EXTERNAL_STATUSES]),
  }),
);
const success = (schema: z.ZodType) => ({
  200: { description: "Success", content: { "application/json": { schema: SuccessResponseSchema(schema) } } },
});
const results = success(z.array(z.enum(EXTERNAL_RESULTS)));
const tags = ["Shipments"];
const dispatchAuth = { scope: SCOPES.DELIVERY_DISPATCH };
async function save(c: Context<AppContext>) {
  const body = (c.req as any).valid("json") as z.infer<typeof edit>;
  try {
    const saved = await saveExternalCarrier(getDb(c.env.DB), body, body.id);
    if (!saved) throw new NotFoundError("Carrier", body.id);
    return c.json({ success: true, data: saved });
  } catch (err) {
    if (/UNIQUE constraint failed/i.test(String(err) + String((err as Error).cause)))
      throw new ConflictError("Carrier code already exists", ERROR_CODES.DUPLICATE_ENTITY);
    throw err;
  }
}

export const externalRoutes = [
  defineRoute({
    method: "get",
    path: "/external-carriers",
    auth: { anyOf: [SCOPES.DELIVERY_READ, SCOPES.DELIVERY_DISPATCH] },
    tags,
    operationId: "listExternalCarriers",
    summary: "List the store's external carriers",
    responses: success(z.array(edit)),
    handler: async (c) => c.json({ success: true, data: await listExternalCarriers(getDb(c.env.DB)) }),
  }),
  defineRoute({
    method: "post",
    path: "/external-carriers",
    auth: { scope: SCOPES.DELIVERY_CREATE },
    tags,
    operationId: "createExternalCarrier",
    summary: "Add a carrier without an API connection",
    body: carrier,
    responses: success(id),
    handler: save,
  }),
  defineRoute({
    method: "patch",
    path: "/external-carriers",
    auth: { scope: SCOPES.DELIVERY_UPDATE },
    tags,
    operationId: "editExternalCarrier",
    summary: "Edit a carrier without an API connection",
    body: edit,
    responses: success(id),
    handler: save,
  }),
  defineRoute({
    method: "post",
    path: "/external",
    auth: dispatchAuth,
    tags,
    operationId: "recordExternalDispatch",
    summary: "Preview or record external shipments, or correct a specified tracking number",
    body: dispatch,
    responses: results,
    handler: async (c) => {
      const { rows, preview } = (c.req as any).valid("json") as z.infer<typeof dispatch>;
      return c.json({
        success: true,
        data: await externalDispatch(getDb(c.env.DB), rows, preview, actingOf(c).author, ownOrdersOf(c)),
      });
    },
  }),
  defineRoute({
    method: "get",
    path: "/external",
    auth: dispatchAuth,
    tags,
    operationId: "listExternalShipments",
    summary: "External shipments in pages of 50",
    query: listQuery,
    responses: success(records),
    handler: async (c) => {
      const { search, offset } = (c.req as any).valid("query") as z.infer<typeof listQuery>;
      return c.json({ success: true, data: await externalRecords(getDb(c.env.DB), search, offset, ownOrdersOf(c)) });
    },
  }),
  defineRoute({
    method: "post",
    path: "/external-status",
    auth: dispatchAuth,
    tags,
    operationId: "reportExternalShipments",
    summary: "Report delivery, refusal or physical return of external shipments",
    body: status,
    responses: results,
    handler: async (c) => {
      const input = (c.req as any).valid("json") as z.infer<typeof status>;
      return c.json({
        success: true,
        data: await externalStatus(getDb(c.env.DB), input.orderNumbers, input.status, actingOf(c).author, ownOrdersOf(c)),
      });
    },
  }),
];
