/**
 * Writing to a customer on WhatsApp: the link that opens the chat, and a
 * first message in the store's language, never the dashboard's: the customer
 * reads it. The member can change it before sending.
 */
import { normalizeAlgerianPhone } from "../../../cod-shared/lib/phone";
import type { StoreLocale } from "../../../cod-shared/i18n/locales";
import type { OrderStage } from "../../../cod-shared/orders/stage";

/** Opens the chat with this phone, the message typed but not sent; null when it is no phone number. */
export function whatsAppUrl(phone: string, text?: string): string | null {
  const number = normalizeAlgerianPhone(phone)?.slice(1);
  if (!number) return null;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export interface MessageFacts {
  customer: string;
  store: string;
  /** What they were buying, in the store's words; none when it is not known. */
  products?: readonly string[];
}

const LIST_MARK: Record<StoreLocale, string> = { ar: "، ", fr: ", ", en: ", ", hu: ", ", pl: ", ", nl: ", ", da: ", " };

/** The lines as a member says them to the customer: "2 × Robe (Red / M)". */
export function productWords(lines: ReadonlyArray<{ quantity: number; productName: string; variantLabel: string | null }>): string[] {
  return lines.map((line) => `${line.quantity > 1 ? `${line.quantity} × ` : ""}${line.productName}${line.variantLabel ? ` (${line.variantLabel})` : ""}`);
}

/** "The store Maysa" in Arabic; a name that already says it is a store is not told twice. */
const shopName = (store: string) => (/^(ال)?متجر(\s|$)/.test(store.trim()) ? store.trim() : `متجر ${store.trim()}`);

/** To a shopper who left before ordering. */
const ABANDONED: Record<StoreLocale, (facts: { customer: string; store: string; products: string }) => string> = {
  ar: ({ customer, store, products }) =>
    products
      ? `السلام عليكم ${customer}، معك ${shopName(store)}. لاحظنا أنك بدأت طلب ${products} ولم تكمله. هل نؤكده لك؟ الدفع عند الاستلام.`
      : `السلام عليكم ${customer}، معك ${shopName(store)}. لاحظنا أنك بدأت طلباً ولم تكمله. هل يمكننا مساعدتك؟ الدفع عند الاستلام.`,
  fr: ({ customer, store, products }) =>
    products
      ? `Bonjour ${customer}, ici ${store}. Vous avez commencé une commande (${products}) sans la terminer. Voulez-vous que nous la confirmions ? Paiement à la livraison.`
      : `Bonjour ${customer}, ici ${store}. Vous avez commencé une commande sans la terminer. Pouvons-nous vous aider ? Paiement à la livraison.`,
  en: ({ customer, store, products }) =>
    products
      ? `Hello ${customer}, this is ${store}. You started an order (${products}) and did not finish it. Shall we confirm it for you? You pay on delivery.`
      : `Hello ${customer}, this is ${store}. You started an order and did not finish it. Can we help? You pay on delivery.`,
  hu: ({ customer, store, products }) =>
    products
      ? `Üdvözöljük ${customer}, ${store} csapata. Elkezdett egy rendelést (${products}), de nem fejezte be. Megerősítsük Önnek? Fizetés átvételkor.`
      : `Üdvözöljük ${customer}, ${store} csapata. Elkezdett egy rendelést, de nem fejezte be. Segíthetünk valamiben? Fizetés átvételkor.`,
  pl: ({ customer, store, products }) =>
    products
      ? `Dzień dobry ${customer}, tu ${store}. W naszym sklepie pozostało niedokończone zamówienie (${products}). Czy mamy je potwierdzić? Płatność przy odbiorze.`
      : `Dzień dobry ${customer}, tu ${store}. W naszym sklepie pozostało niedokończone zamówienie. Czy możemy w czymś pomóc? Płatność przy odbiorze.`,
  nl: ({ customer, store, products }) =>
    products
      ? `Hallo ${customer}, dit is ${store}. U bent een bestelling begonnen (${products}), maar heeft deze niet afgerond. Zullen we deze voor u bevestigen? Betaling bij levering.`
      : `Hallo ${customer}, dit is ${store}. U bent een bestelling begonnen, maar heeft deze niet afgerond. Kunnen we u helpen? Betaling bij levering.`,
  da: ({ customer, store, products }) =>
    products
      ? `Hej ${customer}, det er fra ${store}. Du startede en ordre (${products}), men gennemførte den ikke. Skal vi bekræfte den for dig? Betaling ved levering.`
      : `Hej ${customer}, det er fra ${store}. Du startede en ordre, men gennemførte den ikke. Kan vi hjælpe dig? Betaling ved levering.`,
};

export function abandonedMessage(lang: StoreLocale, { customer, store, products = [] }: MessageFacts): string {
  return ABANDONED[lang]({ customer: customer.trim(), store, products: products.join(LIST_MARK[lang]) });
}

/** To a customer, about nothing in particular yet. */
const GREETING: Record<StoreLocale, (facts: { customer: string; store: string }) => string> = {
  ar: ({ customer, store }) => `السلام عليكم ${customer}، معك ${shopName(store)}.`,
  fr: ({ customer, store }) => `Bonjour ${customer}, ici ${store}.`,
  en: ({ customer, store }) => `Hello ${customer}, this is ${store}.`,
  hu: ({ customer, store }) => `Üdvözöljük ${customer}, ${store} csapata.`,
  pl: ({ customer, store }) => `Dzień dobry ${customer}, tu ${store}.`,
  nl: ({ customer, store }) => `Hallo ${customer}, dit is ${store}.`,
  da: ({ customer, store }) => `Hej ${customer}, det er fra ${store}.`,
};

export function greetingMessage(lang: StoreLocale, { customer, store }: Pick<MessageFacts, "customer" | "store">): string {
  return GREETING[lang]({ customer: customer.trim(), store });
}

/** What the store has to say about an order: one subject for all the stages where it is the same. */
type OrderSubject = "confirm" | "missed_call" | "preparing" | "on_the_way" | "delivery_problem" | "delivered" | "other";

function subjectOf(stage: OrderStage, needsAttention: boolean): OrderSubject {
  switch (stage) {
    case "new":
      return "confirm";
    case "unreachable":
      return "missed_call";
    case "confirmed":
    case "preparing":
    case "ready_to_ship":
    case "handoff_pending":
      return "preparing";
    case "in_transit":
    case "out_for_delivery":
      return needsAttention ? "delivery_problem" : "on_the_way";
    case "delivered":
      return "delivered";
    default:
      return "other";
  }
}

interface OrderWords {
  order: string;
  products: string;
  /** What they pay when it arrives, delivery included, written out; null when there is nothing to pay. */
  total: string | null;
}

const ABOUT_ORDER: Record<StoreLocale, Record<OrderSubject, (words: OrderWords) => string>> = {
  ar: {
    confirm: ({ products, total }) => `وصلنا طلبك: ${products}${total ? `، المجموع ${total} مع التوصيل` : ""}. هل تؤكده؟${total ? " الدفع عند الاستلام." : ""}`,
    missed_call: ({ products, total }) => `اتصلنا بك بخصوص طلبك: ${products}${total ? `، المجموع ${total} مع التوصيل` : ""}، ولم نتمكن من الوصول إليك. هل تؤكده؟`,
    preparing: ({ order, total }) => `طلبك ${order} قيد التحضير.${total ? ` المبلغ عند الاستلام: ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `طلبك ${order} في الطريق إليك. يرجى إبقاء هاتفك مفتوحاً${total ? ` وتحضير ${total}` : ""}.`,
    delivery_problem: ({ order }) => `نتواصل معك بخصوص توصيل طلبك ${order}. متى يناسبك استلامه؟`,
    delivered: ({ order }) => `شكراً على طلبك ${order}. نتمنى أن يكون قد أعجبك. إن كان هناك أي مشكل فنحن هنا.`,
    other: ({ order }) => `نتواصل معك بخصوص طلبك ${order}.`,
  },
  fr: {
    confirm: ({ products, total }) => `Nous avons reçu votre commande : ${products}${total ? `, ${total} livraison comprise` : ""}. La confirmez-vous ?${total ? " Paiement à la livraison." : ""}`,
    missed_call: ({ products, total }) => `Nous vous avons appelé pour votre commande : ${products}${total ? `, ${total} livraison comprise` : ""}, sans réussir à vous joindre. La confirmez-vous ?`,
    preparing: ({ order, total }) => `Votre commande ${order} est en préparation.${total ? ` À payer à la livraison : ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `Votre commande ${order} est en route. Merci de garder votre téléphone allumé${total ? ` et de préparer ${total}` : ""}.`,
    delivery_problem: ({ order }) => `Nous vous écrivons au sujet de la livraison de votre commande ${order}. Quand pouvez-vous la recevoir ?`,
    delivered: ({ order }) => `Merci pour votre commande ${order}. Nous espérons qu'elle vous plaît. En cas de problème, écrivez-nous ici.`,
    other: ({ order }) => `Nous vous écrivons au sujet de votre commande ${order}.`,
  },
  en: {
    confirm: ({ products, total }) => `We received your order: ${products}${total ? `, ${total} with delivery` : ""}. Do you confirm it?${total ? " You pay on delivery." : ""}`,
    missed_call: ({ products, total }) => `We called you about your order: ${products}${total ? `, ${total} with delivery` : ""}, but could not reach you. Do you confirm it?`,
    preparing: ({ order, total }) => `Your order ${order} is being prepared.${total ? ` To pay on delivery: ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `Your order ${order} is on its way. Please keep your phone on${total ? ` and have ${total} ready` : ""}.`,
    delivery_problem: ({ order }) => `We are writing about the delivery of your order ${order}. When can you receive it?`,
    delivered: ({ order }) => `Thank you for your order ${order}. We hope you like it. If anything is wrong, write to us here.`,
    other: ({ order }) => `We are writing about your order ${order}.`,
  },
  hu: {
    confirm: ({ products, total }) => `Megkaptuk a rendelését: ${products}${total ? `, ${total} szállítással együtt` : ""}. Megerősíti?${total ? " Fizetés átvételkor." : ""}`,
    missed_call: ({ products, total }) => `Hívtuk a rendelése ügyében: ${products}${total ? `, ${total} szállítással együtt` : ""}, de nem értük el. Megerősíti?`,
    preparing: ({ order, total }) => `${order} számú rendelése előkészítés alatt áll.${total ? ` Fizetendő átvételkor: ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `${order} számú rendelése úton van. Kérjük, tartsa bekapcsolva a telefonját${total ? `, és készítsen elő ${total} összeget` : ""}.`,
    delivery_problem: ({ order }) => `${order} számú rendelése kiszállításával kapcsolatban írunk. Mikor tudja átvenni?`,
    delivered: ({ order }) => `Köszönjük a rendelését (${order}). Reméljük, elégedett vele. Ha bármilyen probléma adódik, írjon nekünk itt.`,
    other: ({ order }) => `${order} számú rendelésével kapcsolatban írunk.`,
  },
  pl: {
    confirm: ({ products, total }) => `Otrzymaliśmy zamówienie: ${products}${total ? `, ${total} z dostawą` : ""}. Czy mamy je potwierdzić?${total ? " Płatność przy odbiorze." : ""}`,
    missed_call: ({ products, total }) => `Próbowaliśmy się skontaktować telefonicznie w sprawie zamówienia: ${products}${total ? `, ${total} z dostawą` : ""}, ale nie udało się dodzwonić. Czy mamy je potwierdzić?`,
    preparing: ({ order, total }) => `Zamówienie ${order} jest w przygotowaniu.${total ? ` Do zapłaty przy odbiorze: ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `Zamówienie ${order} jest już w drodze. Prosimy o pozostawienie telefonu włączonego${total ? ` i przygotowanie kwoty ${total}` : ""}.`,
    delivery_problem: ({ order }) => `Piszemy w sprawie dostawy zamówienia ${order}. Kiedy będzie dogodny termin odbioru?`,
    delivered: ({ order }) => `Dziękujemy za zamówienie ${order}. Mamy nadzieję, że spełnia oczekiwania. W razie jakichkolwiek problemów prosimy o wiadomość.`,
    other: ({ order }) => `Piszemy w sprawie zamówienia ${order}.`,
  },
  nl: {
    confirm: ({ products, total }) => `We hebben uw bestelling ontvangen: ${products}${total ? `, ${total} inclusief levering` : ""}. Bevestigt u deze?${total ? " Betaling bij levering." : ""}`,
    missed_call: ({ products, total }) => `We hebben u gebeld over uw bestelling: ${products}${total ? `, ${total} inclusief levering` : ""}, maar konden u niet bereiken. Bevestigt u deze?`,
    preparing: ({ order, total }) => `Uw bestelling ${order} wordt voorbereid.${total ? ` Te betalen bij levering: ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `Uw bestelling ${order} is onderweg. Houd uw telefoon aan${total ? ` en houd ${total} gereed` : ""}.`,
    delivery_problem: ({ order }) => `We schrijven u over de levering van uw bestelling ${order}. Wanneer kunt u deze ontvangen?`,
    delivered: ({ order }) => `Bedankt voor uw bestelling ${order}. We hopen dat u er blij mee bent. Als er iets mis is, schrijf ons dan hier.`,
    other: ({ order }) => `We schrijven u over uw bestelling ${order}.`,
  },
  da: {
    confirm: ({ products, total }) => `Vi har modtaget din ordre: ${products}${total ? `, ${total} inkl. levering` : ""}. Bekræfter du den?${total ? " Betaling ved levering." : ""}`,
    missed_call: ({ products, total }) => `Vi ringede til dig angående din ordre: ${products}${total ? `, ${total} inkl. levering` : ""}, men kunne ikke få fat i dig. Bekræfter du den?`,
    preparing: ({ order, total }) => `Din ordre ${order} bliver gjort klar.${total ? ` Til betaling ved levering: ${total}.` : ""}`,
    on_the_way: ({ order, total }) => `Din ordre ${order} er på vej. Hold venligst din telefon tændt${total ? `, og hav ${total} klar` : ""}.`,
    delivery_problem: ({ order }) => `Vi skriver angående leveringen af din ordre ${order}. Hvornår kan du modtage den?`,
    delivered: ({ order }) => `Tak for din ordre ${order}. Vi håber, du bliver glad for den. Hvis noget er galt, så skriv til os her.`,
    other: ({ order }) => `Vi skriver angående din ordre ${order}.`,
  },
};

export interface OrderFacts extends Pick<MessageFacts, "customer" | "store"> {
  order: string;
  products: readonly string[];
  total: string | null;
  stage: OrderStage;
  /** The delivery is stuck: the message asks when to deliver instead of saying it is on its way. */
  needsAttention: boolean;
}

/** To a customer about their order, by where it stands. */
export function orderMessage(lang: StoreLocale, { order, products, total, stage, needsAttention, ...who }: OrderFacts): string {
  return `${greetingMessage(lang, who)} ${ABOUT_ORDER[lang][subjectOf(stage, needsAttention)]({ order, total, products: products.join(LIST_MARK[lang]) })}`;
}
