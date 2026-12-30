/**
 * Hungarian (hu) - paying online.
 */

import type { PaymentStrings } from "../types/payment";

export const huPayment: PaymentStrings = {
  payLabel: "Hogyan szeretnél fizetni?",
  payCash: "Utánvétes fizetés",
  payCashHint: "Akkor fizetsz, amikor átveszed a rendelésed.",
  payOnline: "Online fizetés",
  payOnlineHint: "Most fizeted ki a teljes összeget a(z) {provider} biztonságos fizetési oldalán.",
  payFeeShopper: "A(z) {provider} a díját hozzáadja a végösszeghez.",
  payFeeShared: "A(z) {provider} a díjának egy részét hozzáadja a végösszeghez.",
  payTest: "Teszt mód: nem történik valós terhelés",
  payUnavailable: "Ez a rendelés nem fizethető ki online. Válaszd az utánvétes fizetést.",
  payNoAnswer: "Az online fizetés nem válaszol. Próbáld újra, vagy válaszd az utánvétes fizetést.",
  payPageTitle: "Fizetés",
  payWaitingTitle: "A rendelésed még nincs kifizetve",
  payWaitingText: "Eddig tartjuk fenn neked: {time}. Fizess online, vagy válaszd az utánvétes fizetést.",
  payFailedTitle: "A fizetés nem sikerült",
  payFailedText: "A rendelésed nem veszett el: eddig tartjuk fenn neked: {time}. Próbáld újra, vagy válaszd az utánvétes fizetést.",
  payEndedTitle: "Ez a rendelés nem lett megerősítve",
  payEndedText: "Nem érkezett meg időben a fizetés, ezért nem tartottuk fenn. Újra leadhatod a rendelést.",
  payNotFoundTitle: "Nem találjuk ezt a fizetést",
  payNotFoundText: "Ellenőrizd a hivatkozást, vagy térj vissza az áruházba.",
  payUnknownTitle: "Jelenleg nem tudjuk ellenőrizni a fizetésed",
  payUnknownText: "Ha már fizettél, semmi nem veszett el. Ellenőrizd újra egy pillanat múlva.",
  payRefused: "Ez nem sikerült. Próbáld újra egy pillanat múlva, vagy válassz másik fizetési módot.",
  payTotalLabel: "Fizetendő összeg",
  payNow: "Online fizetés most",
  payAgain: "Fizetés újrapróbálása",
  payCashInstead: "Átvételkor fizetek",
  payCheckAgain: "Már fizettem: ellenőrzés újra",
};
