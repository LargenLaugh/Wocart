/**
 * Hungarian (hu) - coupon.
 */

import type { CouponStrings } from "../types/coupon";

export const huCoupon: CouponStrings = {
  couponToggle: "Van kuponkódod?",
  couponLabel: "Kuponkód",
  couponPlaceholder: "Add meg a kódot",
  couponRemove: "Eltávolítás",
  couponApply: "Alkalmazás",
  couponChecking: "Kód ellenőrzése…",
  couponApplied: "Kód alkalmazva: {amount} kedvezmény",
  couponAppliedFreeShipping: "Kód alkalmazva: ingyenes szállítás",
  couponSummaryLabel: "Kupon: {code}",
  couponNotFound: "Ez a kód nem létezik.",
  couponNotStarted: "Ez a kód {date} napján lép életbe.",
  couponExpired: "Ez a kód lejárt.",
  couponUsedUp: "Ennek a kódnak elfogyott a felhasználási kerete.",
  couponIdentifyFirst: "A kód használatához add meg a telefonszámodat.",
  couponNotEligible: "Ez a kód nem érhető el ehhez a telefonszámhoz.",
  couponAlreadyUsed: "Ezt a kódot már felhasználtad.",
  couponOfferApplied: "Erre a termékre már érvényes egy ajánlat, amely nem vonható össze kuponnal.",
  couponNoEligibleProducts: "Ez a kód nem érvényes ezekre a termékekre.",
  couponBelowSubtotal: "Adj hozzá még {amount} értékben jogosult termékeket a kód használatához.",
  couponBelowQuantity_one: "Adj hozzá még {count} jogosult terméket a kód használatához.",
  couponBelowQuantity_other: "Adj hozzá még {count} jogosult terméket a kód használatához.",
  couponDeliveryAlreadyFree: "A szállítás már ingyenes ehhez a rendeléshez.",
  couponRefused: "Ez a kód nem használható ehhez a rendeléshez.",
};
