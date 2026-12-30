/**
 * What the theme says in a store that takes no cash on delivery (the
 * merchant's choice, `config.cashOnDelivery`): every order is paid online,
 * so nothing here may promise to pay on delivery. `words` stand in for the
 * theme's own words of the same key; `texts` for a text a section or a
 * preset ships. A merchant's own words are never changed.
 */
import { textSwapper, type TextSwap, type ThemeDefinition } from "@wocart/theme";
import { ar } from "./ar";
import { da } from "./da";
import { en } from "./en";
import { fr } from "./fr";
import { hu } from "./hu";
import { nl } from "./nl";
import { pl } from "./pl";
import type { StoreFrontContent } from "./types";

type Language = "ar" | "fr" | "en" | "hu" | "pl" | "nl" | "da";
type Text = Readonly<Record<Language, string>>;

const ONLINE: Text = {
  ar: "الدفع عبر الإنترنت",
  fr: "Paiement en ligne",
  en: "Online payment",
  hu: "Online fizetés",
  pl: "Płatność online",
  nl: "Online betalen",
  da: "Online betaling",
};

const words: Partial<Record<keyof StoreFrontContent, Text>> = {
  announcementText: {
    ar: "التوصيل متاح لجميع الولايات، والدفع عبر الإنترنت",
    fr: "Livraison dans toutes les wilayas, paiement en ligne",
    en: "Delivery Across Algeria, Online Payment",
    hu: "Országos kiszállítás, online fizetés",
    pl: "Dostawa w całej Polsce, płatność online",
    nl: "Landelijke bezorging, online betalen",
    da: "Levering i hele landet, online betaling",
  },
  footerAbout: {
    ar: "متجرك الموثوق عبر الإنترنت في الجزائر",
    fr: "Votre boutique en ligne de confiance en Algérie",
    en: "Your trusted online store in Algeria",
    hu: "Megbízható webáruházad",
    pl: "Twój zaufany sklep internetowy",
    nl: "Jouw vertrouwde webwinkel",
    da: "Din troværdige webshop",
  },
  heroTitle: {
    ar: "تسوّق براحة، ونوصل إلى بابك",
    fr: "Achetez sereinement, on vous livre",
    en: "Shop with ease, we deliver to you",
    hu: "Vásárolj könnyedén, házhoz szállítjuk",
    pl: "Kupuj wygodnie, dostarczymy prosto do Ciebie",
    nl: "Shop eenvoudig, wij bezorgen bij je thuis",
    da: "Shop nemt, vi leverer til dig",
  },
  heroSubtitle: {
    ar: "منتجات مختارة بعناية تصلك إلى أي ولاية. تطلب وتدفع عبر الإنترنت.",
    fr: "Des produits choisis avec soin, livrés dans toutes les wilayas. Vous commandez et payez en ligne.",
    en: "Carefully chosen products delivered to every wilaya. You order and pay online.",
    hu: "Gondosan válogatott termékek, országos kiszállítással. Megrendeled és online fizeted.",
    pl: "Starannie wybrane produkty z dostawą w całej Polsce. Zamawiasz i płacisz online.",
    nl: "Zorgvuldig gekozen producten, landelijk bezorgd. Je bestelt en betaalt online.",
    da: "Nøje udvalgte produkter leveret i hele landet. Du bestiller og betaler online.",
  },
  trust1Title: ONLINE,
  howItWorksSub: {
    ar: "ثلاث خطوات، من الطلب إلى باب بيتك",
    fr: "Trois étapes, de la commande à votre porte",
    en: "Three steps, from your order to your door",
    hu: "Három egyszerű lépés a rendeléstől az átvételig",
    pl: "Trzy kroki od zamówienia pod Twoje drzwi",
    nl: "Drie stappen van je bestelling tot aan je deur",
    da: "Tre trin fra din ordre til din dør",
  },
  howStep1Sub: {
    ar: "اسمك ورقم هاتفك وولايتك فقط، ثم تدفع عبر الإنترنت.",
    fr: "Votre nom, votre téléphone et votre wilaya, puis vous payez en ligne.",
    en: "Your name, phone and wilaya, and you pay online.",
    hu: "Add meg a neved, telefonszámod és címed, majd fizess online.",
    pl: "Podaj imię, telefon i adres, a potem zapłać online.",
    nl: "Je naam, telefoonnummer en adres, en je betaalt online.",
    da: "Dit navn, telefonnummer og adresse, og du betaler online.",
  },
  howStep3Title: {
    ar: "استلم طلبك",
    fr: "Recevez votre commande",
    en: "Receive your order",
    hu: "Vedd át a rendelésed",
    pl: "Odbierz zamówienie",
    nl: "Ontvang je bestelling",
    da: "Modtag din ordre",
  },
  howStep3Sub: {
    ar: "يصلك الطرد، وقد دفعته عند الطلب.",
    fr: "Le colis arrive, déjà payé.",
    en: "Your parcel arrives, already paid for.",
    hu: "A csomagod megérkezik, már előre rendezve.",
    pl: "Paczka dociera już opłacona.",
    nl: "Je pakket komt aan, al betaald.",
    da: "Din pakke ankommer, allerede betalt.",
  },
  feature1Title: ONLINE,
  feature1Sub: {
    ar: "في صفحة دفع آمنة",
    fr: "Sur une page sécurisée",
    en: "On a secure page",
    hu: "Biztonságos fizetési oldalon",
    pl: "Na bezpiecznej stronie płatności",
    nl: "Op een beveiligde betaalpagina",
    da: "På en sikker betalingsside",
  },
  orderCtaSubtext: ONLINE,
  payLabel: {
    ar: "الدفع",
    fr: "Paiement",
    en: "Payment",
    hu: "Fizetés",
    pl: "Płatność",
    nl: "Betaling",
    da: "Betaling",
  },
  payUnavailable: {
    ar: "الطلبات في هذا المتجر تُدفع عبر الإنترنت. أرسل طلبك من جديد، وتواصل معنا إن لم ينجح ذلك.",
    fr: "Ici, les commandes se paient en ligne. Renvoyez votre commande, et contactez-nous si cela ne passe toujours pas.",
    en: "Orders are paid online here. Send your order again, and contact us if it still doesn’t go through.",
    hu: "Ebben az áruházban online lehet fizetni. Küldd el újra a rendelést, és lépj kapcsolatba velünk, ha továbbra sem sikerül.",
    pl: "W tym sklepie zamówienia opłaca się online. Wyślij zamówienie ponownie i skontaktuj się z nami, jeśli problem się powtórzy.",
    nl: "Bestellingen worden hier online betaald. Verstuur je bestelling opnieuw en neem contact op als het nog steeds niet lukt.",
    da: "Ordrer betales online her. Send din ordre igen, og kontakt os, hvis det stadig ikke lykkes.",
  },
  payNoAnswer: {
    ar: "خدمة الدفع لا تستجيب. أعد المحاولة بعد لحظات.",
    fr: "Le paiement en ligne ne répond pas. Réessayez dans un instant.",
    en: "Online payment isn’t answering. Try again in a moment.",
    hu: "Az online fizetés nem válaszol. Próbáld újra egy pillanat múlva.",
    pl: "Płatność online nie odpowiada. Spróbuj ponownie za chwilę.",
    nl: "Online betalen reageert niet. Probeer het zo opnieuw.",
    da: "Online betaling svarer ikke. Prøv igen om et øjeblik.",
  },
  payWaitingText: {
    ar: "نحتفظ به لك حتى {time}. ادفع عبر الإنترنت لتأكيده.",
    fr: "Nous vous la gardons jusqu’à {time}. Payez en ligne pour la confirmer.",
    en: "We’re keeping it for you until {time}. Pay online to confirm it.",
    hu: "{time}-ig félretesszük neked. A megerősítéshez fizess online.",
    pl: "Rezerwujemy ją dla Ciebie do {time}. Zapłać online, aby potwierdzić.",
    nl: "We houden je bestelling vast tot {time}. Betaal online om te bevestigen.",
    da: "Vi holder den til dig indtil {time}. Betal online for at bekræfte.",
  },
  payFailedText: {
    ar: "طلبك لم يضِع: نحتفظ به حتى {time}. أعد المحاولة.",
    fr: "Votre commande n’est pas perdue : nous la gardons jusqu’à {time}. Réessayez.",
    en: "Your order isn’t lost: we’re keeping it until {time}. Try again.",
    hu: "A rendelésed nem veszett el: {time}-ig félretesszük. Próbáld újra.",
    pl: "Twoje zamówienie nie przepadło: trzymamy je do {time}. Spróbuj ponownie.",
    nl: "Je bestelling is niet verloren: we bewaren haar tot {time}. Probeer het opnieuw.",
    da: "Din ordre er ikke tabt: vi holder den indtil {time}. Prøv igen.",
  },
  payRefused: {
    ar: "لم ينجح ذلك. أعد المحاولة بعد لحظات.",
    fr: "Cela n’a pas fonctionné. Réessayez dans un instant.",
    en: "That didn’t work. Try again in a moment.",
    hu: "Ez nem sikerült. Próbáld újra egy pillanat múlva.",
    pl: "Nie udało się. Spróbuj ponownie za chwilę.",
    nl: "Dat is niet gelukt. Probeer het zo opnieuw.",
    da: "Det lykkedes ikke. Prøv igen om et øjeblik.",
  },
};

const texts: TextSwap[] = [
  {
    from: {
      ar: "نقدًا عند استلام طلبك. لا شيء تدفعه الآن.",
      fr: "En espèces, à la livraison. Rien à payer maintenant.",
      en: "In cash, when your order arrives. Nothing to pay now.",
      hu: "Készpénzben, a rendelés átvételekor. Most semmit nem kell fizetned.",
      pl: "Gotówką przy odbiorze zamówienia. Teraz nic nie płacisz.",
      nl: "Contant bij levering van je bestelling. Je betaalt nu niets.",
      da: "Kontant ved levering af din ordre. Du betaler intet nu.",
    },
    to: {
      ar: "عبر الإنترنت، عند الطلب، في صفحة آمنة.",
      fr: "En ligne, à la commande, sur une page sécurisée.",
      en: "Online, when you order, on a secure page.",
      hu: "Online, rendeléskor, biztonságos oldalon.",
      pl: "Online, przy zamówieniu, na bezpiecznej stronie.",
      nl: "Online, tijdens het bestellen, op een beveiligde pagina.",
      da: "Online, når du bestiller, på en sikker side.",
    },
  },
];

const said = (language: Language) => Object.fromEntries(Object.entries(words).map(([key, text]) => [key, text[language]]));

/** The theme's packs when every order is paid online. */
export const onlineOnlyPacks: Record<Language, StoreFrontContent> = {
  ar: { ...ar, ...said("ar") },
  fr: { ...fr, ...said("fr") },
  en: { ...en, ...said("en") },
  hu: { ...hu, ...said("hu") },
  pl: { ...pl, ...said("pl") },
  nl: { ...nl, ...said("nl") },
  da: { ...da, ...said("da") },
};

/** Any page or section, with the texts the theme ships about cash said for online payment. */
export const payOnline = textSwapper(texts);

const catalogs = new WeakMap<ThemeDefinition, ThemeDefinition>();

/** A route's catalog for a store that takes no cash on delivery: the same sections, their default texts and presets said for online payment. */
export function onlineOnly(theme: ThemeDefinition): ThemeDefinition {
  let catalog = catalogs.get(theme);
  if (catalog === undefined) {
    catalog = { ...payOnline(theme), ...(theme.content === undefined ? {} : { content: onlineOnlyPacks as unknown as NonNullable<ThemeDefinition["content"]> }) };
    catalogs.set(theme, catalog);
  }
  return catalog;
}
