import { storefrontBinding } from "@/lib/storefront-binding";
import { z } from "@hono/zod-openapi";
import { defineRoute } from "@/lib/route-builder";
import { getDb } from "@/db";
import { ConflictError } from "@/lib/errors/classes";
import { SuccessResponseSchema } from "@/openapi/schemas";
import { DOMAIN_ACTIONS, changeDomain, domainList, validDomain } from "../../../../cod-shared/queries/storefront-domains";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";

const request = z.object({ action: z.enum(DOMAIN_ACTIONS), host: z.string().trim().toLowerCase().refine(validDomain) }).strict();
const domain = z.object({ host: z.string(), active: z.boolean(), isDefault: z.boolean(), lastSeenAt: z.string().nullable(), createdAt: z.string(), orders: z.number() });
const responses = { 200: { description: "Configured storefront domains", content: { "application/json": { schema: SuccessResponseSchema(z.array(domain)) } } } };

export const listDomains = defineRoute({
  method: "get", path: "/me/domains", auth: "admin", operationId: "listStorefrontDomains",
  tags: ["Store Settings"], summary: "List storefront domains and order counts", responses,
  handler: async c => c.json({ success: true, data: await domainList(getDb(c.env.DB)) }),
});

export const editDomains = defineRoute({
  method: "post", path: "/me/domains", auth: "admin", operationId: "manageStorefrontDomain",
  tags: ["Store Settings"], summary: "Add, activate, deactivate or select the primary storefront domain", body: request, responses,
  handler: async c => {
    const db = getDb(c.env.DB);
    const { action, host } = (c.req as any).valid("json") as z.infer<typeof request>;
    if (!await changeDomain(db, host, action)) throw new ConflictError("Domain change refused", ERROR_CODES.VALIDATION_FAILED);
    return c.json({ success: true, data: await domainList(db) });
  },
});

const bindingRequest = z.object({ host: z.string().trim().toLowerCase().refine(validDomain), attach: z.boolean() }).strict();
const state = z.enum(["unconfigured", "unbound", "bound", "conflict", "error"]);
export const domainBinding = defineRoute({
  method: "post", path: "/me/domains/binding", auth: "admin", operationId: "storefrontDomainBinding",
  tags: ["Store Settings"], summary: "Check or attach a registered custom domain", body: bindingRequest,
  responses: { 200: { description: "Cloudflare binding status", content: { "application/json": { schema: SuccessResponseSchema(state) } } } },
  handler: async c => {
    const { host, attach } = (c.req as any).valid("json") as z.infer<typeof bindingRequest>;
    const rows = await domainList(getDb(c.env.DB));
    if (!rows.some(row => row.host === host && (!attach || row.active)))
      throw new ConflictError("Unknown or inactive domain", ERROR_CODES.VALIDATION_FAILED);
    return c.json({ success: true, data: await storefrontBinding(c.env, host, attach) });
  },
});
