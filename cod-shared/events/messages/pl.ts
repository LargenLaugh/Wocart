import type { MessageLanguage } from "./language";
import { itemName } from "./text";
import { storeTime } from "./time";

const calls = (count: number) => {
  if (count === 1) return "1 połączeniu";
  return `${count} połączeniach`;
};

export const pl: MessageLanguage = {
  locale: "pl",
  numbers: "pl",
  currency: "DZD",
  headline: {
    "order.created": (e) => `🛒 Nowe zamówienie #${e.data.order.number}`,
    "order.updated": (e) => `✏️ Zamówienie #${e.data.order.number} zostało zmienione`,
    "order.confirmed": (e) => `✅ Zamówienie #${e.data.order.number} potwierdzone`,
    "order.unreachable": (e) =>
      e.data.order.unansweredCalls > 0
        ? `📵 Brak odpowiedzi · Próba ${e.data.order.unansweredCalls} — zamówienie #${e.data.order.number}`
        : e.data.previousStatus === "unreachable"
          ? `📵 Nadal brak odpowiedzi od klienta zamówienia #${e.data.order.number}`
          : `📵 Nie udało się skontaktować z klientem zamówienia #${e.data.order.number}`,
    "order.preparing": (e) => `📦 Zamówienie #${e.data.order.number} jest przygotowywane`,
    "order.ready": (e) => `📦 Zamówienie #${e.data.order.number} jest gotowe do wysyłki`,
    "order.cancelled": (e) =>
      e.data.previousStatus === "unreachable" && e.data.order.unansweredCalls > 0
        ? `❌ Zamówienie #${e.data.order.number} anulowane po ${calls(e.data.order.unansweredCalls)} bez odpowiedzi`
        : `❌ Zamówienie #${e.data.order.number} anulowane`,
    "order.paid": (e) => `💳 Zamówienie #${e.data.order.number} opłacone online`,
    "order.refunded": (e) => `💸 Zwrot środków za zamówienie #${e.data.order.number}`,
    "order.line_returned": (e) => `↩️ Część produktów z zamówienia #${e.data.order.number} została odrzucona przy odbiorze`,
    "order.deleted": (e) => `🗑️ Zamówienie #${e.data.order.number} usunięte`,
    "order.assigned": (e) =>
      e.data.way === "take_back" && e.data.previousAssignee
        ? `⏱️ Zamówienie #${e.data.order.number} przekazane od ${e.data.previousAssignee.name} do ${e.data.assignee.name}: nieobsłużone na czas`
        : `👤 Zamówienie #${e.data.order.number} przypisane do: ${e.data.assignee.name}`,
    "order.unassigned": (e) => `👤 Zamówienie #${e.data.order.number} nie ma już przypisanej osoby`,
    "order.callback_scheduled": (e, timezone) =>
      e.data.previousAt
        ? `⏰ Oddzwonienie dla zamówienia #${e.data.order.number} przeniesione na ${storeTime("pl", e.data.at, timezone)}`
        : `⏰ Oddzwonić do klienta zamówienia #${e.data.order.number}: ${storeTime("pl", e.data.at, timezone)}`,
    "order.callback_cleared": (e) => `🔕 Anulowano zaplanowane oddzwonienie dla zamówienia #${e.data.order.number}`,
    "order.callback_due": (e) => `⏰ Czas oddzwonić do klienta zamówienia #${e.data.order.number}`,
    "shipment.handed_off": (e) => `🚚 Zamówienie #${e.data.order.number} przekazane do dostawy`,
    "shipment.out_for_delivery": (e) => `🛵 Zamówienie #${e.data.order.number} jest w doręczeniu`,
    "shipment.delivery_failed": (e) => `⚠️ Nieudana próba doręczenia (${e.data.attempt}) dla zamówienia #${e.data.order.number}`,
    "shipment.delivered": (e) => `🎉 Zamówienie #${e.data.order.number} dostarczone`,
    "shipment.return_started": (e) => `↩️ Zamówienie #${e.data.order.number} wraca do nadawcy`,
    "shipment.returned": (e) => `📥 Zamówienie #${e.data.order.number} wróciło do sklepu`,
    "shipment.cancelled": (e) => `❌ Przesyłka zamówienia #${e.data.order.number} została anulowana`,
    "shipment.voided": (e) => `⏪ Przekazanie zamówienia #${e.data.order.number} do dostawy zostało cofnięte`,
    "review.submitted": (e) => `⭐ Nowa opinia, ${e.data.review.rating}/5 — zamówienie #${e.data.order.number}`,
    "stock.low": (e) => (e.data.stock.inventory > 0 ? `📉 Niski stan magazynowy: ${itemName(e.data.stock)} — zostało ${e.data.stock.inventory}` : `🚫 Brak w magazynie: ${itemName(e.data.stock)}`),
    "checkout.abandoned": () => "🕗 Klient opuścił formularz bez złożenia zamówienia",
  },
  words: {
    total: "Razem",
    paidOnline: "Opłacone online",
    testPayment: "Opłacone kluczem testowym, brak wpływu środków",
    refund: "Zwrot",
    toCollect: "Do pobrania",
    carrier: "Przewoźnik",
    driver: "Kurier",
    tracking: "Śledzenie",
    reason: "Powód",
    by: "Przez",
    changed: "Zmieniono",
    refused: "Odrzucono",
    home: "dostawa do domu",
    stopDesk: "odbiór w punkcie",
    assignee: "Przypisane do",
    callbackWas: "Było ustawione na",
    voiceNote: "notatka głosowa",
    reviewPublished: "Opublikowano w sklepie",
    reviewPending: "Czeka na akceptację",
    takenBy: "Zajęte przez zamówienie #",
  },
  fields: {
    customerName: "imię i nazwisko klienta",
    customerPhone: "telefon",
    customerEmail: "e-mail",
    destination: "adres",
    notes: "uwagi",
    lines: "produkty",
    deliveryFee: "koszt dostawy",
  },
  connected: "✅ Połączono. Ten czat będzie teraz otrzymywać powiadomienia z Twojego sklepu.",
  test: "🔔 Wiadomość testowa: Twój sklep może dotrzeć do tego czatu.",
  pairingRefused: "Ten link nie może już połączyć czatu. Otwórz nowy ze strony aplikacji Telegram w swoim sklepie.",
};
