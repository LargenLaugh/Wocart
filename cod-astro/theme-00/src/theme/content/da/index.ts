/**
 * The Danish pack, assembled per area.
 */

import type { StoreFrontContent } from "../types";
import { daHome } from "./home";
import { daLayout } from "./layout";
import { daOrderForm } from "./order-form";
import { daOrderSummary } from "./order-summary";
import { daCoupon } from "./coupon";
import { daOtp } from "./otp";
import { daWhatsappWidget } from "./whatsapp-widget";
import { daCart } from "./cart";
import { daReviews } from "./reviews";
import { daOffers } from "./offers";
import { daThankYou } from "./thank-you";
import { daStates } from "./states";
import { daMisc } from "./misc";
import { daProduct } from "./product";
import { daListing } from "./listing";
import { daTrackOrder } from "./track-order";
import { daContact } from "./contact";
import { daPayment } from "./payment";

export const da: StoreFrontContent = {
  ...daHome,
  ...daLayout,
  ...daOrderForm,
  ...daOrderSummary,
  ...daCoupon,
  ...daOtp,
  ...daWhatsappWidget,
  ...daCart,
  ...daReviews,
  ...daOffers,
  ...daThankYou,
  ...daStates,
  ...daMisc,
  ...daProduct,
  ...daListing,
  ...daTrackOrder,
  ...daContact,
  ...daPayment,
};
