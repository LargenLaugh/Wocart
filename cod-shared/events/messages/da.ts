import type { MessageLanguage } from "./language";
import { itemName } from "./text";
import { storeTime } from "./time";

const calls = (count: number) => (count === 1 ? "1 opkald" : `${count} opkald`);

export const da: MessageLanguage = {
  locale: "da",
  numbers: "da",
  currency: "DZD",
  headline: {
    "order.created": (e) => `🛒 Ny ordre #${e.data.order.number}`,
    "order.updated": (e) => `✏️ Ordre #${e.data.order.number} blev redigeret`,
    "order.confirmed": (e) => `✅ Ordre #${e.data.order.number} bekræftet`,
    "order.unreachable": (e) =>
      e.data.order.unansweredCalls > 0
        ? `📵 Intet svar · Opkald ${e.data.order.unansweredCalls} — ordre #${e.data.order.number}`
        : e.data.previousStatus === "unreachable"
          ? `📵 Stadig intet svar fra kunden på ordre #${e.data.order.number}`
          : `📵 Kunden på ordre #${e.data.order.number} kunne ikke træffes`,
    "order.preparing": (e) => `📦 Ordre #${e.data.order.number} bliver klargjort`,
    "order.ready": (e) => `📦 Ordre #${e.data.order.number} er klar til forsendelse`,
    "order.cancelled": (e) =>
      e.data.previousStatus === "unreachable" && e.data.order.unansweredCalls > 0
        ? `❌ Ordre #${e.data.order.number} annulleret efter ${calls(e.data.order.unansweredCalls)} uden svar`
        : `❌ Ordre #${e.data.order.number} annulleret`,
    "order.paid": (e) => `💳 Ordre #${e.data.order.number} blev betalt online`,
    "order.refunded": (e) => `💸 Beløb refunderet for ordre #${e.data.order.number}`,
    "order.line_returned": (e) => `↩️ Varer fra ordre #${e.data.order.number} blev afvist ved døren`,
    "order.deleted": (e) => `🗑️ Ordre #${e.data.order.number} slettet`,
    "order.assigned": (e) =>
      e.data.way === "take_back" && e.data.previousAssignee
        ? `⏱️ Ordre #${e.data.order.number} flyttet fra ${e.data.previousAssignee.name} til ${e.data.assignee.name}: ikke håndteret i tide`
        : `👤 Ordre #${e.data.order.number} er tildelt ${e.data.assignee.name}`,
    "order.unassigned": (e) => `👤 Ordre #${e.data.order.number} er ikke tildelt nogen nu`,
    "order.callback_scheduled": (e, timezone) =>
      e.data.previousAt
        ? `⏰ Tilbagekald for ordre #${e.data.order.number} flyttet til ${storeTime("da", e.data.at, timezone)}`
        : `⏰ Ring tilbage til kunden på ordre #${e.data.order.number}: ${storeTime("da", e.data.at, timezone)}`,
    "order.callback_cleared": (e) => `🔕 Intet tilbagekald sat længere for ordre #${e.data.order.number}`,
    "order.callback_due": (e) => `⏰ Tid til at ringe tilbage til kunden på ordre #${e.data.order.number}`,
    "shipment.handed_off": (e) => `🚚 Ordre #${e.data.order.number} overdraget til levering`,
    "shipment.out_for_delivery": (e) => `🛵 Ordre #${e.data.order.number} er ude til levering`,
    "shipment.delivery_failed": (e) => `⚠️ Leveringsforsøg ${e.data.attempt} mislykkedes for ordre #${e.data.order.number}`,
    "shipment.delivered": (e) => `🎉 Ordre #${e.data.order.number} leveret`,
    "shipment.return_started": (e) => `↩️ Ordre #${e.data.order.number} er på vej tilbage`,
    "shipment.returned": (e) => `📥 Ordre #${e.data.order.number} er tilbage i butikken`,
    "shipment.cancelled": (e) => `❌ Forsendelsen for ordre #${e.data.order.number} blev annulleret`,
    "shipment.voided": (e) => `⏪ Overdragelsen af ordre #${e.data.order.number} blev fortrudt`,
    "review.submitted": (e) => `⭐ Ny anmeldelse, ${e.data.review.rating}/5 — ordre #${e.data.order.number}`,
    "stock.low": (e) => (e.data.stock.inventory > 0 ? `📉 Lavt lager: ${itemName(e.data.stock)} — ${e.data.stock.inventory} tilbage` : `🚫 Udsolgt: ${itemName(e.data.stock)}`),
    "checkout.abandoned": () => "🕗 En kunde forlod kassen uden at bestille",
  },
  words: {
    total: "I alt",
    paidOnline: "Betalt online",
    testPayment: "Betalt med en testnøgle, ingen penge modtaget",
    refund: "Refusion",
    toCollect: "Til opkrævning",
    carrier: "Fragtfirma",
    driver: "Chauffør",
    tracking: "Sporing",
    reason: "Årsag",
    by: "Af",
    changed: "Ændret",
    refused: "Afvist",
    home: "hjemmelevering",
    stopDesk: "afhentning på kontor",
    assignee: "Hos",
    callbackWas: "Den var sat til",
    voiceNote: "talebesked",
    reviewPublished: "Offentliggjort i din butik",
    reviewPending: "Afventer din godkendelse",
    takenBy: "Taget af ordre #",
  },
  fields: {
    customerName: "kundenavn",
    customerPhone: "telefon",
    customerEmail: "e-mail",
    destination: "adresse",
    notes: "noter",
    lines: "produkter",
    deliveryFee: "leveringsgebyr",
  },
  connected: "✅ Forbundet. Denne chat modtager nu notifikationer fra din butik.",
  test: "🔔 Testbesked: din butik kan nå denne chat.",
  pairingRefused: "Dette link kan ikke længere forbinde en chat. Åbn et nyt fra din butiks Telegram App-side.",
};
