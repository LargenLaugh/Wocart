import type { MessageLanguage } from "./language";
import { itemName } from "./text";
import { storeTime } from "./time";

const calls = (count: number) => (count === 1 ? "1 oproep" : `${count} oproepen`);

export const nl: MessageLanguage = {
  locale: "nl",
  numbers: "nl",
  currency: "DZD",
  headline: {
    "order.created": (e) => `🛒 Nieuwe bestelling #${e.data.order.number}`,
    "order.updated": (e) => `✏️ Bestelling #${e.data.order.number} is gewijzigd`,
    "order.confirmed": (e) => `✅ Bestelling #${e.data.order.number} bevestigd`,
    "order.unreachable": (e) =>
      e.data.order.unansweredCalls > 0
        ? `📵 Geen gehoor · Oproep ${e.data.order.unansweredCalls} — bestelling #${e.data.order.number}`
        : e.data.previousStatus === "unreachable"
          ? `📵 Nog steeds geen gehoor bij de klant van bestelling #${e.data.order.number}`
          : `📵 De klant van bestelling #${e.data.order.number} was niet bereikbaar`,
    "order.preparing": (e) => `📦 Bestelling #${e.data.order.number} wordt klaargemaakt`,
    "order.ready": (e) => `📦 Bestelling #${e.data.order.number} staat klaar voor verzending`,
    "order.cancelled": (e) =>
      e.data.previousStatus === "unreachable" && e.data.order.unansweredCalls > 0
        ? `❌ Bestelling #${e.data.order.number} geannuleerd na ${calls(e.data.order.unansweredCalls)} zonder gehoor`
        : `❌ Bestelling #${e.data.order.number} geannuleerd`,
    "order.paid": (e) => `💳 Bestelling #${e.data.order.number} is online betaald`,
    "order.refunded": (e) => `💸 Geld teruggestort voor bestelling #${e.data.order.number}`,
    "order.line_returned": (e) => `↩️ Artikelen van bestelling #${e.data.order.number} zijn aan de deur geweigerd`,
    "order.deleted": (e) => `🗑️ Bestelling #${e.data.order.number} verwijderd`,
    "order.assigned": (e) =>
      e.data.way === "take_back" && e.data.previousAssignee
        ? `⏱️ Bestelling #${e.data.order.number} verplaatst van ${e.data.previousAssignee.name} naar ${e.data.assignee.name}: niet op tijd afgehandeld`
        : `👤 Bestelling #${e.data.order.number} is toegewezen aan ${e.data.assignee.name}`,
    "order.unassigned": (e) => `👤 Bestelling #${e.data.order.number} is niet meer aan iemand toegewezen`,
    "order.callback_scheduled": (e, timezone) =>
      e.data.previousAt
        ? `⏰ Terugbelafspraak voor bestelling #${e.data.order.number} verplaatst naar ${storeTime("nl", e.data.at, timezone)}`
        : `⏰ Bel de klant van bestelling #${e.data.order.number} terug: ${storeTime("nl", e.data.at, timezone)}`,
    "order.callback_cleared": (e) => `🔕 Geen terugbelafspraak meer ingesteld voor bestelling #${e.data.order.number}`,
    "order.callback_due": (e) => `⏰ Tijd om de klant van bestelling #${e.data.order.number} terug te bellen`,
    "shipment.handed_off": (e) => `🚚 Bestelling #${e.data.order.number} overgedragen aan bezorging`,
    "shipment.out_for_delivery": (e) => `🛵 Bestelling #${e.data.order.number} is onderweg`,
    "shipment.delivery_failed": (e) => `⚠️ Bezorgpoging ${e.data.attempt} mislukt voor bestelling #${e.data.order.number}`,
    "shipment.delivered": (e) => `🎉 Bestelling #${e.data.order.number} bezorgd`,
    "shipment.return_started": (e) => `↩️ Bestelling #${e.data.order.number} is op de terugweg`,
    "shipment.returned": (e) => `📥 Bestelling #${e.data.order.number} is terug bij de winkel`,
    "shipment.cancelled": (e) => `❌ De zending van bestelling #${e.data.order.number} is geannuleerd`,
    "shipment.voided": (e) => `⏪ De overdracht van bestelling #${e.data.order.number} is ongedaan gemaakt`,
    "review.submitted": (e) => `⭐ Nieuwe beoordeling, ${e.data.review.rating}/5 — bestelling #${e.data.order.number}`,
    "stock.low": (e) => (e.data.stock.inventory > 0 ? `📉 Lage voorraad: ${itemName(e.data.stock)} — nog ${e.data.stock.inventory} over` : `🚫 Niet op voorraad: ${itemName(e.data.stock)}`),
    "checkout.abandoned": () => "🕗 Een shopper heeft het afrekenen verlaten zonder te bestellen",
  },
  words: {
    total: "Totaal",
    paidOnline: "Online betaald",
    testPayment: "Betaald met een testsleutel, geen geld ontvangen",
    refund: "Terugbetaling",
    toCollect: "Te innen",
    carrier: "Vervoerder",
    driver: "Bezorger",
    tracking: "Track & trace",
    reason: "Reden",
    by: "Door",
    changed: "Gewijzigd",
    refused: "Geweigerd",
    home: "thuisbezorging",
    stopDesk: "afhalen bij kantoor",
    assignee: "Toegewezen aan",
    callbackWas: "Stond gepland voor",
    voiceNote: "spraakbericht",
    reviewPublished: "Gepubliceerd in uw winkel",
    reviewPending: "Wacht op uw goedkeuring",
    takenBy: "Afgenomen door bestelling #",
  },
  fields: {
    customerName: "klantnaam",
    customerPhone: "telefoon",
    customerEmail: "e-mail",
    destination: "adres",
    notes: "notities",
    lines: "producten",
    deliveryFee: "bezorgkosten",
  },
  connected: "✅ Verbonden. Deze chat ontvangt nu meldingen van uw winkel.",
  test: "🔔 Testbericht: uw winkel kan deze chat bereiken.",
  pairingRefused: "Deze link kan geen chat meer verbinden. Open een nieuwe vanaf de Telegram App-pagina van uw winkel.",
};
