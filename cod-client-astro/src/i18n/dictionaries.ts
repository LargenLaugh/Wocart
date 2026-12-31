import zhCnOrders from "../../locales/zh-CN/orders.json";
import zhCnAuth from "../../locales/zh-CN/auth.json";
import zhCnCommon from "../../locales/zh-CN/common.json";
import zhCnNavigation from "../../locales/zh-CN/navigation.json";
import zhCnDashboard from "../../locales/zh-CN/dashboard.json";
import zhCnCustomers from "../../locales/zh-CN/customers.json";
import zhCnCustomerGroups from "../../locales/zh-CN/customer-groups.json";
import zhCnCustomerTags from "../../locales/zh-CN/customer-tags.json";
import zhCnReviews from "../../locales/zh-CN/reviews.json";
import zhCnProducts from "../../locales/zh-CN/products.json";
import zhCnProductGroups from "../../locales/zh-CN/product-groups.json";
import zhCnOffers from "../../locales/zh-CN/offers.json";
import zhCnCoupons from "../../locales/zh-CN/coupons.json";
import zhCnLandingPages from "../../locales/zh-CN/landing-pages.json";
import zhCnDelivery from "../../locales/zh-CN/delivery.json";
import zhCnDeliveryCompanies from "../../locales/zh-CN/delivery_companies.json";
import zhCnDeliveryResults from "../../locales/zh-CN/delivery_results.json";
import zhCnSettings from "../../locales/zh-CN/settings.json";
import zhCnTeam from "../../locales/zh-CN/team.json";
import zhCnMcp from "../../locales/zh-CN/mcp.json";
import zhCnProfile from "../../locales/zh-CN/profile.json";
import zhCnStorePages from "../../locales/zh-CN/store-pages.json";
import zhCnMenus from "../../locales/zh-CN/menus.json";
import zhCnCollections from "../../locales/zh-CN/collections.json";
import zhCnCheckoutForm from "../../locales/zh-CN/checkout-form.json";
import zhCnWhatsapp from "../../locales/zh-CN/whatsapp.json";
import zhCnTranslations from "../../locales/zh-CN/translations.json";
import zhCnEvents from "../../locales/zh-CN/events.json";
import zhCnApps from "../../locales/zh-CN/apps.json";
import zhCnConfirmation from "../../locales/zh-CN/confirmation.json";
import zhCnFinance from "../../locales/zh-CN/finance.json";
import zhCnAds from "../../locales/zh-CN/ads.json";
import zhCnMedia from "../../locales/zh-CN/media.json";
import zhCnActivity from "../../locales/zh-CN/activity.json";
import zhCnExport from "../../locales/zh-CN/export.json";

import type { Locale } from "./config";

export const NAMESPACES = ["orders", "auth", "common", "navigation", "dashboard", "customers", "customer-groups", "customer-tags", "reviews", "products", "product-groups", "offers", "coupons", "landing-pages", "delivery", "delivery_companies", "delivery_results", "settings", "team", "mcp", "profile", "store-pages", "menus", "collections", "checkout-form", "whatsapp", "translations", "events", "apps", "confirmation", "finance", "ads", "media", "activity", "export"] as const;
export type Namespace = (typeof NAMESPACES)[number];
export type Dict = Record<string, unknown>;

const DICT: Record<Namespace, Dict> = { orders: zhCnOrders, auth: zhCnAuth, common: zhCnCommon, navigation: zhCnNavigation, dashboard: zhCnDashboard, customers: zhCnCustomers, "customer-groups": zhCnCustomerGroups, "customer-tags": zhCnCustomerTags, reviews: zhCnReviews, products: zhCnProducts, "product-groups": zhCnProductGroups, offers: zhCnOffers, coupons: zhCnCoupons, "landing-pages": zhCnLandingPages, delivery: zhCnDelivery, delivery_companies: zhCnDeliveryCompanies, delivery_results: zhCnDeliveryResults, settings: zhCnSettings, team: zhCnTeam, mcp: zhCnMcp, profile: zhCnProfile, "store-pages": zhCnStorePages, menus: zhCnMenus, collections: zhCnCollections, "checkout-form": zhCnCheckoutForm, whatsapp: zhCnWhatsapp, translations: zhCnTranslations, events: zhCnEvents, apps: zhCnApps, confirmation: zhCnConfirmation, finance: zhCnFinance, ads: zhCnAds, media: zhCnMedia, activity: zhCnActivity, export: zhCnExport };

export function getDict(_locale: Locale, ns: Namespace): Dict {
  return DICT[ns];
}
