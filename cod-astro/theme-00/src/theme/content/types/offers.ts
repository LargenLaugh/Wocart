/**
 * Content pack types - offers (split from types.ts).
 *
 * Groups: offers.
 */

import type { Plural } from "./plural";

export type OffersStrings = Plural<"offerQuantity"> & Plural<"packRemaining"> & {
  /** Label for the free item row in the order summary */
  offerFreeLabel: string;
  /** Title above the offer tier selector section */
  offerSectionTitle: string;
  /** Badge text on free-shipping offer tiers */
  offerFreeShippingBadge: string;
  /** "Buy 1" label on the base tier card */
  offerBuyOne: string;
  /** "Most Popular" badge on the first offer tier */
  offerBestValue: string;
  /** A quantity tier's per-unit price: `{price}`. */
  qtyTierEach: string;
  /** A quantity tier's saving: `{pct}`. */
  qtyTierSave: string;
  /** Title above the quantity-pack variant picker */
  packPickerTitle: string;
  /** Progress counter: `{selected}` and `{total}` */
  packProgress: string;
  /** Hint shown once every piece in the pack is chosen */
  packReady: string;
  /** Button label clearing counter selections */
  packReset: string;
  /** Error hint when chosen slot variants exceed stock */
  packStockExceeded: string;
  /** Aria label to add one unit of `{item}` in counter mode */
  packAddOne: string;
  /** Aria label to remove one unit of `{item}` in counter mode */
  packRemoveOne: string;
  /** Trigger label / hint for opening the enlarged variant preview */
  variantPreviewZoom: string;
  /** Aria label for closing the variant preview modal */
  variantPreviewClose: string;
};
