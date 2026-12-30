/**
 * Shopper-facing text for a policy rejection, in the store's own language.
 *
 * These live in cod-shared rather than in the theme's content packs because the
 * server is what rejects: by the time the shopper sees this, the request has
 * left the storefront and the theme has no say in the outcome. A theme can
 * still restyle the banner; it cannot be asked to know why cod-server refused.
 *
 * `StoreLanguage` mirrors `stores.lang`. Every code must exist in all three —
 * `messages.test.ts` fails the build otherwise, the same discipline the
 * dashboard's i18n guard applies to its own locales.
 */
import type { StoreLocale } from "../i18n/locales";

import type { CheckoutPolicyRejection, CheckoutPolicyRejectionCode } from "./apply";

/** A store language (`i18n/locales.ts`). */
export type StoreLanguage = StoreLocale;

type MessageTemplate = string | ((label: string) => string);

const MESSAGES: Record<StoreLanguage, Record<CheckoutPolicyRejectionCode, MessageTemplate>> = {
  ar: {
    DELIVERY_OPTION_UNAVAILABLE:
      "طريقة التوصيل المختارة لم تعد متاحة — يرجى تحديث الصفحة واختيار طريقة أخرى",
    ADDRESS_REQUIRED: "العنوان مطلوب للتوصيل إلى المنزل",
    EMAIL_REQUIRED: "البريد الإلكتروني مطلوب",
    EMAIL_INVALID: "البريد الإلكتروني غير صحيح",
    CUSTOM_FIELD_REQUIRED: (label) => `${label} مطلوب`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `اختيار غير صحيح في ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `${label} يجب أن يكون رقماً`,
    CUSTOM_FIELD_TOO_LONG: (label) => `${label} طويل جداً`,
  },
  fr: {
    DELIVERY_OPTION_UNAVAILABLE:
      "Ce mode de livraison n'est plus disponible — actualisez la page et choisissez-en un autre",
    ADDRESS_REQUIRED: "L'adresse est obligatoire pour la livraison à domicile",
    EMAIL_REQUIRED: "L'e-mail est obligatoire",
    EMAIL_INVALID: "L'e-mail n'est pas valide",
    CUSTOM_FIELD_REQUIRED: (label) => `${label} est obligatoire`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `Choix non valide pour ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `${label} doit être un nombre`,
    CUSTOM_FIELD_TOO_LONG: (label) => `${label} est trop long`,
  },
  en: {
    DELIVERY_OPTION_UNAVAILABLE:
      "That delivery option is no longer available — refresh the page and pick another",
    ADDRESS_REQUIRED: "An address is required for home delivery",
    EMAIL_REQUIRED: "Email is required",
    EMAIL_INVALID: "That email address is not valid",
    CUSTOM_FIELD_REQUIRED: (label) => `${label} is required`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `Invalid choice for ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `${label} must be a number`,
    CUSTOM_FIELD_TOO_LONG: (label) => `${label} is too long`,
  },
  hu: {
    DELIVERY_OPTION_UNAVAILABLE:
      "A kiválasztott szállítási mód már nem elérhető — frissítse az oldalt, és válasszon másikat",
    ADDRESS_REQUIRED: "A házhoz szállításhoz cím megadása kötelező",
    EMAIL_REQUIRED: "Az e-mail-cím megadása kötelező",
    EMAIL_INVALID: "Ez az e-mail-cím nem érvényes",
    CUSTOM_FIELD_REQUIRED: (label) => `${label} megadása kötelező`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `Érvénytelen választás: ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `${label} mezőnek számnak kell lennie`,
    CUSTOM_FIELD_TOO_LONG: (label) => `${label} túl hosszú`,
  },
  pl: {
    DELIVERY_OPTION_UNAVAILABLE:
      "Wybrana metoda dostawy nie jest już dostępna — odśwież stronę i wybierz inną",
    ADDRESS_REQUIRED: "Adres jest wymagany przy dostawie do domu",
    EMAIL_REQUIRED: "Adres e-mail jest wymagany",
    EMAIL_INVALID: "Podany adres e-mail jest nieprawidłowy",
    CUSTOM_FIELD_REQUIRED: (label) => `Pole ${label} jest wymagane`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `Nieprawidłowy wybór dla pola ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `Pole ${label} musi być liczbą`,
    CUSTOM_FIELD_TOO_LONG: (label) => `Pole ${label} jest za długie`,
  },
  nl: {
    DELIVERY_OPTION_UNAVAILABLE:
      "Die bezorgoptie is niet meer beschikbaar — vernieuw de pagina en kies een andere",
    ADDRESS_REQUIRED: "Een adres is verplicht voor thuisbezorging",
    EMAIL_REQUIRED: "E-mailadres is verplicht",
    EMAIL_INVALID: "Dat e-mailadres is niet geldig",
    CUSTOM_FIELD_REQUIRED: (label) => `${label} is verplicht`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `Ongeldige keuze voor ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `${label} moet een getal zijn`,
    CUSTOM_FIELD_TOO_LONG: (label) => `${label} is te lang`,
  },
  da: {
    DELIVERY_OPTION_UNAVAILABLE:
      "Den valgte leveringsmetode er ikke længere tilgængelig — opdater siden, og vælg en anden",
    ADDRESS_REQUIRED: "Adresse er påkrævet ved hjemmelevering",
    EMAIL_REQUIRED: "E-mail er påkrævet",
    EMAIL_INVALID: "Denne e-mailadresse er ikke gyldig",
    CUSTOM_FIELD_REQUIRED: (label) => `${label} er påkrævet`,
    CUSTOM_FIELD_INVALID_CHOICE: (label) => `Ugyldigt valg for ${label}`,
    CUSTOM_FIELD_NOT_A_NUMBER: (label) => `${label} skal være et tal`,
    CUSTOM_FIELD_TOO_LONG: (label) => `${label} er for langt`,
  },
};

/**
 * Resolve the message for a rejection.
 *
 * An unknown language falls back to Arabic, which is the column default and the
 * language of nearly every store on the platform — an English string in an
 * Arabic checkout is worse than a fallback nobody notices.
 */
export function checkoutPolicyMessage(
  lang: string | null | undefined,
  rejection: CheckoutPolicyRejection,
): string {
  const table = MESSAGES[(lang ?? "ar") as StoreLanguage] ?? MESSAGES.ar;
  const template = table[rejection.code];
  return typeof template === "function" ? template(rejection.label ?? "") : template;
}

/** Exported for the parity test — not part of the runtime surface. */
export const CHECKOUT_POLICY_MESSAGES = MESSAGES;
