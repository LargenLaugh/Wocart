/**
 * Polish (pl) - paying online.
 */

import type { PaymentStrings } from "../types/payment";

export const plPayment: PaymentStrings = {
  payLabel: "Jak chcesz zapłacić?",
  payCash: "Płatność za pobraniem",
  payCashHint: "Płacisz przy odbiorze zamówienia.",
  payOnline: "Płatność online",
  payOnlineHint: "Opłacasz całe zamówienie teraz na bezpiecznej stronie {provider}.",
  payFeeShopper: "{provider} dolicza swoją opłatę do sumy zamówienia.",
  payFeeShared: "{provider} dolicza część swojej opłaty do sumy zamówienia.",
  payTest: "Test: żadne pieniądze nie zostaną pobrane",
  payUnavailable: "Tego zamówienia nie można opłacić online. Wybierz płatność za pobraniem.",
  payNoAnswer: "Płatność online nie odpowiada. Spróbuj ponownie lub wybierz płatność za pobraniem.",
  payPageTitle: "Płatność",
  payWaitingTitle: "Twoje zamówienie nie jest jeszcze opłacone",
  payWaitingText: "Trzymamy je dla Ciebie do {time}. Zapłać online lub wybierz płatność przy odbiorze.",
  payFailedTitle: "Płatność nie powiodła się",
  payFailedText: "Zamówienie nie przepadło: trzymamy je dla Ciebie do {time}. Spróbuj ponownie lub wybierz płatność przy odbiorze.",
  payEndedTitle: "To zamówienie nie zostało potwierdzone",
  payEndedText: "Nie zostało opłacone na czas, więc go nie zachowaliśmy. Możesz zamówić ponownie.",
  payNotFoundTitle: "Nie możemy znaleźć tej płatności",
  payNotFoundText: "Sprawdź link lub wróć do sklepu.",
  payUnknownTitle: "Nie możemy teraz sprawdzić Twojej płatności",
  payUnknownText: "Jeśli płatność została wykonana, nic nie przepadnie. Sprawdź ponownie za chwilę.",
  payRefused: "To się nie udało. Spróbuj ponownie za chwilę lub wybierz inną metodę płatności.",
  payTotalLabel: "Kwota do zapłaty",
  payNow: "Zapłać online teraz",
  payAgain: "Spróbuj zapłacić ponownie",
  payCashInstead: "Zapłacę przy odbiorze",
  payCheckAgain: "Zapłacone: sprawdź ponownie",
};
