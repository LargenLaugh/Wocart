/**
 * The Dutch pack, assembled per area.
 */

import type { StoreFrontContent } from "../types";
import { nlHome } from "./home";
import { nlLayout } from "./layout";
import { nlOrderForm } from "./order-form";
import { nlOrderSummary } from "./order-summary";
import { nlCoupon } from "./coupon";
import { nlOtp } from "./otp";
import { nlWhatsappWidget } from "./whatsapp-widget";
import { nlCart } from "./cart";
import { nlReviews } from "./reviews";
import { nlOffers } from "./offers";
import { nlThankYou } from "./thank-you";
import { nlStates } from "./states";
import { nlMisc } from "./misc";
import { nlProduct } from "./product";
import { nlListing } from "./listing";
import { nlTrackOrder } from "./track-order";
import { nlContact } from "./contact";
import { nlPayment } from "./payment";

export const nl: StoreFrontContent = {
  ...nlHome,
  ...nlLayout,
  ...nlOrderForm,
  ...nlOrderSummary,
  ...nlCoupon,
  ...nlOtp,
  ...nlWhatsappWidget,
  ...nlCart,
  ...nlReviews,
  ...nlOffers,
  ...nlThankYou,
  ...nlStates,
  ...nlMisc,
  ...nlProduct,
  ...nlListing,
  ...nlTrackOrder,
  ...nlContact,
  ...nlPayment,
};
