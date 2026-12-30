/**
 * Dutch (nl) - paying online.
 */

import type { PaymentStrings } from "../types/payment";

export const nlPayment: PaymentStrings = {
  payLabel: "Hoe wil je betalen?",
  payCash: "Betalen bij levering",
  payCashHint: "Betaal wanneer je je bestelling ontvangt.",
  payOnline: "Online betalen",
  payOnlineHint: "Je betaalt de volledige bestelling nu, op de beveiligde pagina van {provider}.",
  payFeeShopper: "{provider} voegt de kosten toe aan het totaal.",
  payFeeShared: "{provider} voegt een deel van de kosten toe aan het totaal.",
  payTest: "Test: er wordt geen geld afgeschreven",
  payUnavailable: "Deze bestelling kan niet online worden betaald. Kies betalen bij levering.",
  payNoAnswer: "Online betalen reageert niet. Probeer het opnieuw of kies betalen bij levering.",
  payPageTitle: "Betaling",
  payWaitingTitle: "Je bestelling is nog niet betaald",
  payWaitingText: "We bewaren je bestelling tot {time}. Betaal online of kies ervoor om te betalen wanneer je deze ontvangt.",
  payFailedTitle: "De betaling is niet gelukt",
  payFailedText: "Je bestelling is niet verloren: we bewaren deze tot {time}. Probeer het opnieuw of kies ervoor om te betalen wanneer je deze ontvangt.",
  payEndedTitle: "Deze bestelling is niet bevestigd",
  payEndedText: "Deze is niet op tijd betaald, dus we hebben de bestelling niet bewaard. Je kunt opnieuw bestellen.",
  payNotFoundTitle: "We kunnen deze betaling niet vinden",
  payNotFoundText: "Controleer de link of ga terug naar de winkel.",
  payUnknownTitle: "We kunnen je betaling nu niet controleren",
  payUnknownText: "Als je hebt betaald, is er niets verloren. Controleer het over een ogenblik opnieuw.",
  payRefused: "Dat is niet gelukt. Probeer het over een ogenblik opnieuw of kies een andere betaalmethode.",
  payTotalLabel: "Totaal te betalen",
  payNow: "Nu online betalen",
  payAgain: "Opnieuw proberen te betalen",
  payCashInstead: "Betalen wanneer ik het ontvang",
  payCheckAgain: "Ik heb betaald: opnieuw controleren",
};
