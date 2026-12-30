import { defineComponent } from "@wocart/theme";
import { FIELD, GROUP, SECTION } from "../labels";
import Faq from "@/theme/components/home/Faq.astro";
import { copyOverrides, schemeField, styleField } from "../shared";

/** Enough for a real FAQ; past this a page is a help center, not a section. */
const MAX_QUESTIONS = 20;

const paragraph = (text: string) => ({ type: "doc", version: 1, content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const paragraphs = (ar: string, fr: string, en: string, hu: string, pl: string, nl: string, da: string) => ({
  ar: paragraph(ar),
  fr: paragraph(fr),
  en: paragraph(en),
  hu: paragraph(hu),
  pl: paragraph(pl),
  nl: paragraph(nl),
  da: paragraph(da),
});


export const faq = defineComponent({
  type: "faq",
  ai: { purpose: "Questions and answers about ordering, delivery and returns, each opening on its own.", instructions: "Three to eight questions. Every answer must be true for this store: never promise delivery times, free delivery, exchanges or returns the merchant has not stated." },
  capabilities: { insertable: true, surfaces: ["home", "page", "landing", "thank-you", "track-order", "contact"] },
  component: Faq,
  label: SECTION.faq,
  group: GROUP.home,
  placement: "section",
  fields: [
    { key: "faqTitle", kind: "text", label: FIELD.title, contentKey: "faqTitle" },
    {
      key: "questions",
      kind: "list",
      label: FIELD.questions,
      max: MAX_QUESTIONS,
      itemLabel: "question",
      fields: [
        { key: "question", kind: "text", label: FIELD.question },
        { key: "answer", kind: "richtext", label: FIELD.answer, formats: ["bold", "italic", "link", "list"] },
      ],
    },
    schemeField(),
    styleField({ spacing: { paddingBlockStart: { base: "s6", lg: "s8" }, paddingBlockEnd: { base: "s6", lg: "s8" } }, size: { width: { base: "content" } } }),
  ],
  load: async ({ context, props }) => ({
    content: copyOverrides(context.content, props),
  }),
  presets: [
    {
      key: "cash-on-delivery",
      label: {
        ar: "أسئلة الدفع عند الاستلام",
        fr: "Questions sur le paiement à la livraison",
        en: "Cash-on-delivery questions",
        hu: "Utánvétes kérdések",
        pl: "Pytania o płatność przy odbiorze",
        nl: "Vragen over betalen bij levering",
        da: "Spørgsmål om betaling ved levering",
      },
      props: {
        questions: [
          {
            id: "pay",
            props: {
              question: {
                ar: "كيف أدفع؟",
                fr: "Comment je paie ?",
                en: "How do I pay?",
                hu: "Hogyan fizethetek?",
                pl: "Jak mogę zapłacić?",
                nl: "Hoe betaal ik?",
                da: "Hvordan betaler jeg?",
              },
              answer: paragraphs(
                "نقدًا عند استلام طلبك. لا شيء تدفعه الآن.",
                "En espèces, à la livraison. Rien à payer maintenant.",
                "In cash, when your order arrives. Nothing to pay now.",
                "Készpénzben, a rendelés átvételekor. Most semmit nem kell fizetned.",
                "Gotówką przy odbiorze zamówienia. Teraz nic nie płacisz.",
                "Contant bij levering van je bestelling. Je betaalt nu niets.",
                "Kontant ved levering af din ordre. Du betaler intet nu.",
              ),
            },
          },
          {
            id: "when",
            props: {
              question: {
                ar: "متى يصلني الطلب؟",
                fr: "Quand serai-je livré ?",
                en: "When will it arrive?",
                hu: "Mikor érkezik meg a rendelés?",
                pl: "Kiedy dotrze zamówienie?",
                nl: "Wanneer wordt mijn bestelling bezorgd?",
                da: "Hvornår ankommer min ordre?",
              },
              answer: paragraphs(
                "نتصل بك لتأكيد الطلب ثم نرسله إلى ولايتك، عادةً خلال 2 إلى 5 أيام حسب الولاية.",
                "Nous vous appelons pour confirmer, puis nous expédions vers votre wilaya : en général 2 à 5 jours selon la wilaya.",
                "We call you to confirm, then ship to your wilaya: usually 2 to 5 days, depending on the wilaya.",
                "Felhívunk a megerősítéshez, majd feladjuk a csomagot; általában 2–5 napon belül megérkezik a régiótól függően.",
                "Dzwonimy, aby potwierdzić zamówienie, a potem wysyłamy paczkę — zwykle dociera w ciągu 2–5 dni.",
                "We bellen om te bevestigen en verzenden daarna je pakket, meestal binnen 2 tot 5 dagen afhankelijk van je regio.",
                "Vi ringer for at bekræfte og sender derefter din pakke, som normalt ankommer inden for 2–5 dage.",
              ),
            },
          },
          {
            id: "where",
            props: {
              question: {
                ar: "هل توصلون إلى ولايتي؟",
                fr: "Livrez-vous dans ma wilaya ?",
                en: "Do you deliver to my wilaya?",
                hu: "Szállítanak az én településemre is?",
                pl: "Czy dostarczacie do mojej miejscowości?",
                nl: "Bezorgen jullie in mijn regio?",
                da: "Leverer I til mit område?",
              },
              answer: paragraphs(
                "نوصل عبر كامل الجزائر، إلى باب المنزل أو إلى مكتب شركة التوصيل.",
                "Nous livrons partout en Algérie, à domicile ou au bureau du transporteur.",
                "We deliver across Algeria, to your door or to the carrier's office.",
                "Országszerte szállítunk házhoz vagy a futárszolgálat átvevőpontjára.",
                "Dostarczamy w całej Polsce, pod drzwi lub do punktu odbioru przewoźnika.",
                "We bezorgen landelijk, bij je thuis of op een afhaalpunt van de vervoerder.",
                "Vi leverer i hele landet, til din dør eller til transportørens udleveringssted.",
              ),
            },
          },
          {
            id: "exchange",
            props: {
              question: {
                ar: "وإذا لم يناسبني؟",
                fr: "Et si ça ne convient pas ?",
                en: "What if it does not suit me?",
                hu: "És ha nem megfelelő a termék?",
                pl: "Co jeśli produkt mi nie odpowiada?",
                nl: "En als het niet bevalt?",
                da: "Hvad hvis det ikke passer?",
              },
              answer: paragraphs(
                "تواصل معنا بعد الاستلام ونجد معك الحل المناسب.",
                "Contactez-nous après réception et nous trouvons ensemble une solution.",
                "Contact us after it arrives and we will find a solution together.",
                "Lépj kapcsolatba velünk átvétel után, és közösen megtaláljuk a megoldást.",
                "Skontaktuj się z nami po otrzymaniu paczki, a wspólnie znajdziemy rozwiązanie.",
                "Neem contact met ons op na ontvangst en we zoeken samen een oplossing.",
                "Kontakt os efter modtagelsen, så finder vi sammen en løsning.",
              ),
            },
          },
        ],
      },
    },
  ],
});
