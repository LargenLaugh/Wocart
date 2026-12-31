import { checkMarketAddress, contactPhone, marketAddress } from "@/lib/market-address";
/**
 * Customers Validation Schemas
 * 
 * Zod schemas for customer management request validation.
 */

import { z } from "zod";
import { editedEmailField, newEmailField } from "@/lib/email-field";
import { parseOrderCursor } from "../../../../cod-shared/queries/orders";
import { LAST_WILAYA_ID } from "../../../../cod-shared/places";
import { CUSTOMER_SORTS } from "../../../../cod-shared/customers/sorts";
import { RISKY_RETURNED_PARCELS, RISKY_RETURNED_RATE } from "../../../../cod-shared/orders/delivery-record";

export const createCustomerSchema = z.object({
  name: z.string().min(1, "Name is required").describe("The full name of the customer"),
  ...marketAddress,
  phone: contactPhone,
  phone2: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    contactPhone.optional()
  ).describe("Secondary phone number (optional)"),
  email: newEmailField().describe("Email address (optional); stored lower-cased"),
  address: z.string().optional().describe("Full residential or business address (optional)"),
}).superRefine(checkMarketAddress);

export const updateCustomerSchema = z.object({
  postalCode: marketAddress.postalCode,
  city: z.string().trim().min(1).max(120).optional(),
  region: marketAddress.region,
  name: z.string().min(1, "Name is required").optional().describe("Updated full name of the customer"),
  phone: contactPhone.optional().describe("Updated primary phone number"),
  phone2: z.preprocess(
    (v) => (v === "" ? null : v),
    contactPhone.nullable().optional()
  ).describe("Updated secondary phone number (can be null)"),
  email: editedEmailField().describe("Updated email address (null or empty clears it)"),
  wilayaId: z.number().int().min(1).max(LAST_WILAYA_ID).optional().describe(`Updated numeric ID of the wilaya (1–${LAST_WILAYA_ID})`),
  communeId: z.string().min(1, "Commune is required").nullable().optional().describe("Updated ID of the commune (can be null to clear)"),
  address: z.string().optional().nullable().describe("Updated full address"),
});

export const customerFiltersSchema = z.object({
  wilayaId: z.coerce.number().int().min(1).max(LAST_WILAYA_ID).optional().describe(`Filter by Algerian wilaya ID (1–${LAST_WILAYA_ID})`),
  search: z.string().optional().describe("Search term for name, phone number or email; a phone may be typed with spaces or +213"),
  groupId: z.string().optional().describe("Filter by customer group UUID"),
  tagId: z.string().optional().describe("Filter by customer tag UUID"),
  exceptGroupId: z.string().optional().describe("Leave out the customers of this customer group (UUID)"),
  exceptTagId: z.string().optional().describe("Leave out the customers with this customer tag (UUID)"),
  risky: z.enum(["true"]).transform(() => true).optional().describe(`true: only the customers who send back too many parcels: at least ${RISKY_RETURNED_PARCELS}, and at least ${RISKY_RETURNED_RATE}% of their finished ones`),
  sort: z.enum(CUSTOMER_SORTS).default("created").describe("What to order by: when they joined (created), their name, how many orders they placed, or what they spent"),
  direction: z.enum(["asc", "desc"]).default("desc").describe("desc for the newest, or the most, first"),
  limit: z.coerce.number().int().positive().max(100).default(50).describe("Maximum number of results to return (max 100)"),
  offset: z.coerce.number().int().min(0).default(0).describe("Number of results to skip for pagination"),
});

/** The customers of an export: what the list is filtered by, one page after the other. */
export const customerExportSchema = customerFiltersSchema.omit({ sort: true, direction: true, limit: true, offset: true }).extend({
  cursor: z
    .string()
    .max(300)
    .refine((cursor) => parseOrderCursor(cursor) !== null, "Invalid cursor")
    .optional()
    .describe("The `nextCursor` of the page before; left out for the first page"),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerExportInput = z.infer<typeof customerExportSchema>;
export type CustomerFiltersInput = z.infer<typeof customerFiltersSchema>;