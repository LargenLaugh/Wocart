import type { MessageLanguage } from "./language";
import { itemName } from "./text";
import { storeTime } from "./time";

const calls = (count: number) => `${count} hívás`;

export const hu: MessageLanguage = {
  locale: "hu",
  numbers: "hu",
  currency: "DZD",
  headline: {
    "order.created": (e) => `🛒 Új rendelés #${e.data.order.number}`,
    "order.updated": (e) => `✏️ A(z) #${e.data.order.number} rendelés módosult`,
    "order.confirmed": (e) => `✅ A(z) #${e.data.order.number} rendelés megerősítve`,
    "order.unreachable": (e) =>
      e.data.order.unansweredCalls > 0
        ? `📵 Nem elérhető · ${e.data.order.unansweredCalls}. hívás — #${e.data.order.number} rendelés`
        : e.data.previousStatus === "unreachable"
          ? `📵 Továbbra sincs válasz a(z) #${e.data.order.number} rendelés vásárlójától`
          : `📵 A(z) #${e.data.order.number} rendelés vásárlója nem elérhető`,
    "order.preparing": (e) => `📦 A(z) #${e.data.order.number} rendelés előkészítés alatt`,
    "order.ready": (e) => `📦 A(z) #${e.data.order.number} rendelés készen áll a feladásra`,
    "order.cancelled": (e) =>
      e.data.previousStatus === "unreachable" && e.data.order.unansweredCalls > 0
        ? `❌ A(z) #${e.data.order.number} rendelés törölve ${calls(e.data.order.unansweredCalls)} után válasz nélkül`
        : `❌ A(z) #${e.data.order.number} rendelés törölve`,
    "order.paid": (e) => `💳 A(z) #${e.data.order.number} rendelés online kifizetve`,
    "order.refunded": (e) => `💸 Visszatérítés a(z) #${e.data.order.number} rendeléshez`,
    "order.line_returned": (e) => `↩️ A(z) #${e.data.order.number} rendelés egyes tételeit átvételkor visszautasították`,
    "order.deleted": (e) => `🗑️ A(z) #${e.data.order.number} rendelés törölve lett`,
    "order.assigned": (e) =>
      e.data.way === "take_back" && e.data.previousAssignee
        ? `⏱️ A(z) #${e.data.order.number} rendelés átkerült ${e.data.previousAssignee.name} munkatárstól ${e.data.assignee.name} munkatárshoz: nem dolgozták fel időben`
        : `👤 A(z) #${e.data.order.number} rendelés felelőse: ${e.data.assignee.name}`,
    "order.unassigned": (e) => `👤 A(z) #${e.data.order.number} rendelésnek jelenleg nincs felelőse`,
    "order.callback_scheduled": (e, timezone) =>
      e.data.previousAt
        ? `⏰ A(z) #${e.data.order.number} rendelés visszahívása áthelyezve: ${storeTime("hu", e.data.at, timezone)}`
        : `⏰ Vásárló visszahívása (#${e.data.order.number} rendelés): ${storeTime("hu", e.data.at, timezone)}`,
    "order.callback_cleared": (e) => `🔕 Nincs többé visszahívás beállítva a(z) #${e.data.order.number} rendeléshez`,
    "order.callback_due": (e) => `⏰ Ideje visszahívni a(z) #${e.data.order.number} rendelés vásárlóját`,
    "shipment.handed_off": (e) => `🚚 A(z) #${e.data.order.number} rendelés átadva a kézbesítésnek`,
    "shipment.out_for_delivery": (e) => `🛵 A(z) #${e.data.order.number} rendelés kiszállítás alatt van`,
    "shipment.delivery_failed": (e) => `⚠️ A(z) #${e.data.order.number} rendelés ${e.data.attempt}. kézbesítési kísérlete sikertelen`,
    "shipment.delivered": (e) => `🎉 A(z) #${e.data.order.number} rendelés kézbesítve`,
    "shipment.return_started": (e) => `↩️ A(z) #${e.data.order.number} rendelés visszafelé tart`,
    "shipment.returned": (e) => `📥 A(z) #${e.data.order.number} rendelés visszaérkezett az üzletbe`,
    "shipment.cancelled": (e) => `❌ A(z) #${e.data.order.number} rendelés küldeményét törölték`,
    "shipment.voided": (e) => `⏪ A(z) #${e.data.order.number} rendelés kézbesítésnek való átadását visszavonták`,
    "review.submitted": (e) => `⭐ Új értékelés, ${e.data.review.rating}/5 — #${e.data.order.number} rendelés`,
    "stock.low": (e) => (e.data.stock.inventory > 0 ? `📉 Alacsony készlet: ${itemName(e.data.stock)} — ${e.data.stock.inventory} maradt` : `🚫 Elfogyott: ${itemName(e.data.stock)}`),
    "checkout.abandoned": () => "🕗 Egy vásárló rendelés nélkül elhagyta a pénztároldalt",
  },
  words: {
    total: "Összesen",
    paidOnline: "Online fizetve",
    testPayment: "Tesztkulccsal fizetve, nem érkezett pénz",
    refund: "Visszatérítés",
    toCollect: "Beszedendő összeg",
    carrier: "Futárszolgálat",
    driver: "Futár",
    tracking: "Követési szám",
    reason: "Indok",
    by: "Kezelte",
    changed: "Módosult",
    refused: "Visszautasítva",
    home: "házhoz szállítás",
    stopDesk: "átvétel fiókban",
    assignee: "Felelős",
    callbackWas: "Korábbi időpont:",
    voiceNote: "hangüzenet",
    reviewPublished: "Közzétéve az áruházban",
    reviewPending: "Jóváhagyásra vár",
    takenBy: "Lefoglalta a rendelés #",
  },
  fields: {
    customerName: "vásárló neve",
    customerPhone: "telefonszám",
    customerEmail: "e-mail",
    destination: "cím",
    notes: "megjegyzés",
    lines: "termékek",
    deliveryFee: "szállítási díj",
  },
  connected: "✅ Csatlakoztatva. Ez a csevegés mostantól megkapja az áruház értesítéseit.",
  test: "🔔 Tesztüzenet: az áruház eléri ezt a csevegést.",
  pairingRefused: "Ez a hivatkozás már nem használható csevegés csatlakoztatásához. Nyisson egy újat az áruház Telegram App oldaláról.",
};
