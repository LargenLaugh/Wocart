/**
 * The Polish pack, assembled per area.
 */

import type { StoreFrontContent } from "../types";
import { plHome } from "./home";
import { plLayout } from "./layout";
import { plOrderForm } from "./order-form";
import { plOrderSummary } from "./order-summary";
import { plCoupon } from "./coupon";
import { plOtp } from "./otp";
import { plWhatsappWidget } from "./whatsapp-widget";
import { plCart } from "./cart";
import { plReviews } from "./reviews";
import { plOffers } from "./offers";
import { plThankYou } from "./thank-you";
import { plStates } from "./states";
import { plMisc } from "./misc";
import { plProduct } from "./product";
import { plListing } from "./listing";
import { plTrackOrder } from "./track-order";
import { plContact } from "./contact";
import { plPayment } from "./payment";

export const pl: StoreFrontContent = {
  ...plHome,
  ...plLayout,
  ...plOrderForm,
  ...plOrderSummary,
  ...plCoupon,
  ...plOtp,
  ...plWhatsappWidget,
  ...plCart,
  ...plReviews,
  ...plOffers,
  ...plThankYou,
  ...plStates,
  ...plMisc,
  ...plProduct,
  ...plListing,
  ...plTrackOrder,
  ...plContact,
  ...plPayment,
};
