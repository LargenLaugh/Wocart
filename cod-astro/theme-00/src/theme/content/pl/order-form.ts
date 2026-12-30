/**
 * Polish (pl) - order-form.
 */

import type { OrderFormStrings } from "../types/order-form";

export const plOrderForm: OrderFormStrings = {
  orderCta: "Zamów teraz",
  orderCtaSubtext: "Płatność za pobraniem",
  formTitle: "Dokończ zamówienie",
  formDeliverySection: "Dane do dostawy",
  formNameLabel: "Imię i nazwisko",
  formPhoneLabel: "Numer telefonu",
  formPhoneInvalid: "Nieprawidłowy numer telefonu — sprawdź wpisany numer",
  formWilayaLabel: "Województwo / Region",
  formCommuneLabel: "Miasto / Miejscowość",
  formCommunePlaceholder: "Wybierz miejscowość",
  formCommuneLoading: "Ładowanie...",
  formCommuneDisabled: "Najpierw wybierz województwo / region",
  formAddressLabel: "Dokładny adres",
  formAddressPlaceholder: "Ulica, numer budynku, mieszkania...",
  formDeliveryLabel: "Sposób dostawy",
  formHomeDelivery: "Dostawa do domu",
  formStopDesk: "Odbiór w punkcie",
  formNotesLabel: "Uwagi",
  formNotesPlaceholder: "Dodatkowe informacje dla kuriera...",
  formEmailLabel: "E-mail",
  formEmailPlaceholder: "jan@przyklad.pl",
  formRequiredField: "Wybierz jedną z opcji",
  formSubmitFailed: "Nie udało się złożyć zamówienia. Spróbuj ponownie lub skontaktuj się ze sklepem.",
  formFieldInvalid: "Sprawdź to pole",
  formSubmitFailedReference: "Nie udało się złożyć zamówienia. Spróbuj ponownie lub skontaktuj się ze sklepem, podając ten numer zgłoszenia: {reference}",
  formFixFields: "Popraw zaznaczone pola i potwierdź ponownie.",
  formOutOfStock: "Ten produkt nie jest dostępny w wybranej liczbie sztuk. Zmniejsz ilość lub wybierz inny wariant.",
  formOutOfStockNamed: "Produkt „{product}” nie jest dostępny w wybranej liczbie sztuk. Zmniejsz ilość lub wybierz inny wariant.",
  formProductUnavailable: "Tego produktu nie można już zamówić.",
  formProductUnavailableNamed: "Produkt „{product}” nie jest już dostępny w sprzedaży.",
  formDeliveryUnavailable: "Ta metoda dostawy nie jest dostępna pod tym adresem. Wybierz inną metodę lub inny adres.",
  formBotCheckFailed: "Weryfikacja bezpieczeństwa nie została ukończona. Poczekaj chwilę i potwierdź ponownie.",
  formPhoneNotVerified: "Nie udało się zweryfikować numeru telefonu. Zweryfikuj go ponownie, aby złożyć zamówienie.",
  formSubmit: "Potwierdź zamówienie",
  formConfirmNote: "Nasz zespół zadzwoni w ciągu 24 godzin, aby potwierdzić zamówienie",
};
