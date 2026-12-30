/**
 * Danish (da) - paying online.
 */

import type { PaymentStrings } from "../types/payment";

export const daPayment: PaymentStrings = {
  payLabel: "Hvordan vil du betale?",
  payCash: "Betaling ved levering",
  payCashHint: "Betal, når du modtager din bestilling.",
  payOnline: "Betal online",
  payOnlineHint: "Du betaler hele bestillingen nu på {provider}s sikre side.",
  payFeeShopper: "{provider} lægger sit gebyr oven i totalen.",
  payFeeShared: "{provider} lægger en del af sit gebyr oven i totalen.",
  payTest: "Test: der trækkes ingen penge",
  payUnavailable: "Denne bestilling kan ikke betales online. Vælg betaling ved levering.",
  payNoAnswer: "Online betaling svarer ikke. Prøv igen, eller vælg betaling ved levering.",
  payPageTitle: "Betaling",
  payWaitingTitle: "Din bestilling er ikke betalt endnu",
  payWaitingText: "Vi gemmer den til dig indtil {time}. Betal online, eller vælg at betale, når du modtager den.",
  payFailedTitle: "Betalingen gik ikke igennem",
  payFailedText: "Din bestilling er ikke tabt: vi gemmer den indtil {time}. Prøv igen, eller vælg at betale, når du modtager den.",
  payEndedTitle: "Denne bestilling blev ikke bekræftet",
  payEndedText: "Den blev ikke betalt i tide, så vi gemte den ikke. Du kan bestille igen.",
  payNotFoundTitle: "Vi kan ikke finde denne betaling",
  payNotFoundText: "Tjek linket, eller gå tilbage til butikken.",
  payUnknownTitle: "Vi kan ikke tjekke din betaling lige nu",
  payUnknownText: "Hvis du har betalt, er intet tabt. Tjek igen om et øjeblik.",
  payRefused: "Det virkede ikke. Prøv igen om et øjeblik, eller vælg en anden betalingsmetode.",
  payTotalLabel: "I alt at betale",
  payNow: "Betal online nu",
  payAgain: "Prøv at betale igen",
  payCashInstead: "Betal, når jeg modtager den",
  payCheckAgain: "Jeg har betalt: tjek igen",
};
