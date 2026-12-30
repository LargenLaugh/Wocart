/**
 * The Hungarian pack, assembled per area.
 */

import type { StoreFrontContent } from "../types";
import { huHome } from "./home";
import { huLayout } from "./layout";
import { huOrderForm } from "./order-form";
import { huOrderSummary } from "./order-summary";
import { huCoupon } from "./coupon";
import { huOtp } from "./otp";
import { huWhatsappWidget } from "./whatsapp-widget";
import { huCart } from "./cart";
import { huReviews } from "./reviews";
import { huOffers } from "./offers";
import { huThankYou } from "./thank-you";
import { huStates } from "./states";
import { huMisc } from "./misc";
import { huProduct } from "./product";
import { huListing } from "./listing";
import { huTrackOrder } from "./track-order";
import { huContact } from "./contact";
import { huPayment } from "./payment";

export const hu: StoreFrontContent = {
  ...huHome,
  ...huLayout,
  ...huOrderForm,
  ...huOrderSummary,
  ...huCoupon,
  ...huOtp,
  ...huWhatsappWidget,
  ...huCart,
  ...huReviews,
  ...huOffers,
  ...huThankYou,
  ...huStates,
  ...huMisc,
  ...huProduct,
  ...huListing,
  ...huTrackOrder,
  ...huContact,
  ...huPayment,
};
