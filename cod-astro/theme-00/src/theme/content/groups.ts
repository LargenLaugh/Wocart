/**
 * How the editor groups this theme's words: one group per area file, in the
 * order a shopper meets them, so a key is found where its file sits. The
 * words for screen readers (`aria…`) are grouped apart, whichever file holds
 * them.
 */
import type { ContentGroup } from "@wocart/theme";
import { arCart } from "./ar/cart";
import { arContact } from "./ar/contact";
import { arCoupon } from "./ar/coupon";
import { arHome } from "./ar/home";
import { arLayout } from "./ar/layout";
import { arListing } from "./ar/listing";
import { arMisc } from "./ar/misc";
import { arOffers } from "./ar/offers";
import { arOrderForm } from "./ar/order-form";
import { arOrderSummary } from "./ar/order-summary";
import { arOtp } from "./ar/otp";
import { arProduct } from "./ar/product";
import { arReviews } from "./ar/reviews";
import { arStates } from "./ar/states";
import { arThankYou } from "./ar/thank-you";
import { arPayment } from "./ar/payment";
import { arTrackOrder } from "./ar/track-order";
import { arWhatsappWidget } from "./ar/whatsapp-widget";
import { daCart } from "./da/cart";
import { daContact } from "./da/contact";
import { daCoupon } from "./da/coupon";
import { daHome } from "./da/home";
import { daLayout } from "./da/layout";
import { daListing } from "./da/listing";
import { daMisc } from "./da/misc";
import { daOffers } from "./da/offers";
import { daOrderForm } from "./da/order-form";
import { daOrderSummary } from "./da/order-summary";
import { daOtp } from "./da/otp";
import { daProduct } from "./da/product";
import { daReviews } from "./da/reviews";
import { daStates } from "./da/states";
import { daThankYou } from "./da/thank-you";
import { daPayment } from "./da/payment";
import { daTrackOrder } from "./da/track-order";
import { daWhatsappWidget } from "./da/whatsapp-widget";
import { enCart } from "./en/cart";
import { enContact } from "./en/contact";
import { enCoupon } from "./en/coupon";
import { enHome } from "./en/home";
import { enLayout } from "./en/layout";
import { enListing } from "./en/listing";
import { enMisc } from "./en/misc";
import { enOffers } from "./en/offers";
import { enOrderForm } from "./en/order-form";
import { enOrderSummary } from "./en/order-summary";
import { enOtp } from "./en/otp";
import { enProduct } from "./en/product";
import { enReviews } from "./en/reviews";
import { enStates } from "./en/states";
import { enThankYou } from "./en/thank-you";
import { enPayment } from "./en/payment";
import { enTrackOrder } from "./en/track-order";
import { enWhatsappWidget } from "./en/whatsapp-widget";
import { frCart } from "./fr/cart";
import { frContact } from "./fr/contact";
import { frCoupon } from "./fr/coupon";
import { frHome } from "./fr/home";
import { frLayout } from "./fr/layout";
import { frListing } from "./fr/listing";
import { frMisc } from "./fr/misc";
import { frOffers } from "./fr/offers";
import { frOrderForm } from "./fr/order-form";
import { frOrderSummary } from "./fr/order-summary";
import { frOtp } from "./fr/otp";
import { frProduct } from "./fr/product";
import { frReviews } from "./fr/reviews";
import { frStates } from "./fr/states";
import { frThankYou } from "./fr/thank-you";
import { frPayment } from "./fr/payment";
import { frTrackOrder } from "./fr/track-order";
import { frWhatsappWidget } from "./fr/whatsapp-widget";
import { huCart } from "./hu/cart";
import { huContact } from "./hu/contact";
import { huCoupon } from "./hu/coupon";
import { huHome } from "./hu/home";
import { huLayout } from "./hu/layout";
import { huListing } from "./hu/listing";
import { huMisc } from "./hu/misc";
import { huOffers } from "./hu/offers";
import { huOrderForm } from "./hu/order-form";
import { huOrderSummary } from "./hu/order-summary";
import { huOtp } from "./hu/otp";
import { huProduct } from "./hu/product";
import { huReviews } from "./hu/reviews";
import { huStates } from "./hu/states";
import { huThankYou } from "./hu/thank-you";
import { huPayment } from "./hu/payment";
import { huTrackOrder } from "./hu/track-order";
import { huWhatsappWidget } from "./hu/whatsapp-widget";
import { nlCart } from "./nl/cart";
import { nlContact } from "./nl/contact";
import { nlCoupon } from "./nl/coupon";
import { nlHome } from "./nl/home";
import { nlLayout } from "./nl/layout";
import { nlListing } from "./nl/listing";
import { nlMisc } from "./nl/misc";
import { nlOffers } from "./nl/offers";
import { nlOrderForm } from "./nl/order-form";
import { nlOrderSummary } from "./nl/order-summary";
import { nlOtp } from "./nl/otp";
import { nlProduct } from "./nl/product";
import { nlReviews } from "./nl/reviews";
import { nlStates } from "./nl/states";
import { nlThankYou } from "./nl/thank-you";
import { nlPayment } from "./nl/payment";
import { nlTrackOrder } from "./nl/track-order";
import { nlWhatsappWidget } from "./nl/whatsapp-widget";
import { plCart } from "./pl/cart";
import { plContact } from "./pl/contact";
import { plCoupon } from "./pl/coupon";
import { plHome } from "./pl/home";
import { plLayout } from "./pl/layout";
import { plListing } from "./pl/listing";
import { plMisc } from "./pl/misc";
import { plOffers } from "./pl/offers";
import { plOrderForm } from "./pl/order-form";
import { plOrderSummary } from "./pl/order-summary";
import { plOtp } from "./pl/otp";
import { plProduct } from "./pl/product";
import { plReviews } from "./pl/reviews";
import { plStates } from "./pl/states";
import { plThankYou } from "./pl/thank-you";
import { plPayment } from "./pl/payment";
import { plTrackOrder } from "./pl/track-order";
import { plWhatsappWidget } from "./pl/whatsapp-widget";

type Packs = readonly object[];

const SCREEN_READER = /^aria[A-Z]/;

const keysOf = (packs: Packs): string[] => [...new Set(packs.flatMap((pack) => Object.keys(pack)))];

type GroupLabel = ContentGroup["label"];
const label = (ar: string, fr: string, en: string, hu: string, pl: string, nl: string, da: string): GroupLabel => ({ ar, fr, en, hu, pl, nl, da });

const AREAS: readonly [key: string, label: GroupLabel, packs: Packs][] = [
  ["layout", label("رأس الصفحة والتذييل", "En-tête et pied de page", "Header and footer", "Fejléc és lábléc", "Nagłówek i stopka", "Kop- en voettekst", "Sidehoved og sidefod"), [arLayout, frLayout, enLayout, huLayout, plLayout, nlLayout, daLayout]],
  ["home", label("الصفحة الرئيسية", "Page d’accueil", "Home page", "Kezdőlap", "Strona główna", "Startpagina", "Forside"), [arHome, frHome, enHome, huHome, plHome, nlHome, daHome]],
  ["listing", label("قوائم المنتجات", "Listes de produits", "Product lists", "Terméklisták", "Listy produktów", "Productlijsten", "Produktlister"), [arListing, frListing, enListing, huListing, plListing, nlListing, daListing]],
  ["product", label("صفحة المنتج", "Page produit", "Product page", "Termékoldal", "Strona produktu", "Productpagina", "Produktside"), [arProduct, frProduct, enProduct, huProduct, plProduct, nlProduct, daProduct]],
  ["offers", label("العروض", "Offres", "Offers", "Ajánlatok", "Oferty", "Aanbiedingen", "Tilbud"), [arOffers, frOffers, enOffers, huOffers, plOffers, nlOffers, daOffers]],
  ["reviews", label("التقييمات", "Avis", "Reviews", "Értékelések", "Opinie", "Beoordelingen", "Anmeldelser"), [arReviews, frReviews, enReviews, huReviews, plReviews, nlReviews, daReviews]],
  ["cart", label("السلة", "Panier", "Cart", "Kosár", "Koszyk", "Winkelwagen", "Kurv"), [arCart, frCart, enCart, huCart, plCart, nlCart, daCart]],
  ["order-form", label("استمارة الطلب", "Formulaire de commande", "Order form", "Rendelési űrlap", "Formularz zamówienia", "Bestelformulier", "Bestillingsformular"), [arOrderForm, frOrderForm, enOrderForm, huOrderForm, plOrderForm, nlOrderForm, daOrderForm]],
  ["order-summary", label("ملخص الطلب", "Récapitulatif de commande", "Order summary", "Rendelés összegzése", "Podsumowanie zamówienia", "Besteloverzicht", "Ordreoversigt"), [arOrderSummary, frOrderSummary, enOrderSummary, huOrderSummary, plOrderSummary, nlOrderSummary, daOrderSummary]],
  ["coupon", label("أكواد التخفيض", "Codes promo", "Discount codes", "Kuponkódok", "Kody rabatowe", "Kortingscodes", "Rabatkoder"), [arCoupon, frCoupon, enCoupon, huCoupon, plCoupon, nlCoupon, daCoupon]],
  ["otp", label("تأكيد رقم الهاتف", "Vérification du téléphone", "Phone verification", "Telefonos megerősítés", "Weryfikacja telefonu", "Telefoonverificatie", "Telefonbekræftelse"), [arOtp, frOtp, enOtp, huOtp, plOtp, nlOtp, daOtp]],
  ["thank-you", label("صفحة الشكر", "Page de remerciement", "Thank-you page", "Köszönőoldal", "Strona podziękowania", "Bedankpagina", "Takkeside"), [arThankYou, frThankYou, enThankYou, huThankYou, plThankYou, nlThankYou, daThankYou]],
  ["payment", label("الدفع عبر الإنترنت", "Paiement en ligne", "Paying online", "Online fizetés", "Płatność online", "Online betalen", "Online betaling"), [arPayment, frPayment, enPayment, huPayment, plPayment, nlPayment, daPayment]],
  ["track-order", label("تتبّع الطلب", "Suivi de commande", "Order tracking", "Rendelés követése", "Śledzenie zamówienia", "Bestelling volgen", "Ordresporing"), [arTrackOrder, frTrackOrder, enTrackOrder, huTrackOrder, plTrackOrder, nlTrackOrder, daTrackOrder]],
  ["contact", label("اتصل بنا", "Contact", "Contact", "Kapcsolat", "Kontakt", "Contact", "Kontakt"), [arContact, frContact, enContact, huContact, plContact, nlContact, daContact]],
  ["whatsapp", label("واتساب", "WhatsApp", "WhatsApp", "WhatsApp", "WhatsApp", "WhatsApp", "WhatsApp"), [arWhatsappWidget, frWhatsappWidget, enWhatsappWidget, huWhatsappWidget, plWhatsappWidget, nlWhatsappWidget, daWhatsappWidget]],
  ["states", label("الصفحات الفارغة وصفحات الخطأ", "Pages vides et d’erreur", "Empty and error pages", "Üres és hibaoldalak", "Puste strony i błędy", "Lege en foutpagina’s", "Tomme sider og fejlsider"), [arStates, frStates, enStates, huStates, plStates, nlStates, daStates]],
  ["general", label("عام", "Général", "General", "Általános", "Ogólne", "Algemeen", "Generelt"), [arMisc, frMisc, enMisc, huMisc, plMisc, nlMisc, daMisc]],
];

const groups: ContentGroup[] = AREAS.map(([key, groupLabel, packs]) => ({
  key,
  label: groupLabel,
  prefixes: keysOf(packs).filter((name) => !SCREEN_READER.test(name)),
}));

groups.push({
  key: "screen-readers",
  label: label("قارئات الشاشة", "Lecteurs d’écran", "Screen readers", "Képernyőolvasók", "Czytniki ekranu", "Schermlezers", "Skærmlæsere"),
  prefixes: AREAS.flatMap(([, , packs]) => keysOf(packs)).filter((name) => SCREEN_READER.test(name)),
});

/** The theme's word groups, for `defineTheme({ contentGroups })`. */
export const CONTENT_GROUPS: readonly ContentGroup[] = groups.filter((group) => group.prefixes.length > 0);
