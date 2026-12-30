/**
 * Hungarian (hu) - order-form.
 */

import type { OrderFormStrings } from "../types/order-form";

export const huOrderForm: OrderFormStrings = {
  orderCta: "Rendelés most",
  orderCtaSubtext: "Utánvétes fizetés",
  formTitle: "Rendelés véglegesítése",
  formDeliverySection: "Szállítási adatok",
  formNameLabel: "Teljes név",
  formPhoneLabel: "Telefonszám",
  formPhoneInvalid: "Érvénytelen telefonszám — kérjük, ellenőrizd a beírt számot",
  formWilayaLabel: "Megye / Régió",
  formCommuneLabel: "Település / Város",
  formCommunePlaceholder: "Válassz települést",
  formCommuneLoading: "Betöltés...",
  formCommuneDisabled: "Előbb válassz megyét / régiót",
  formAddressLabel: "Részletes cím",
  formAddressPlaceholder: "Utca, házszám, emelet, ajtó...",
  formDeliveryLabel: "Szállítási mód",
  formHomeDelivery: "Házhoz szállítás",
  formStopDesk: "Átvétel csomagponton",
  formNotesLabel: "Megjegyzés",
  formNotesPlaceholder: "További tudnivalók a szállításhoz...",
  formEmailLabel: "E-mail",
  formEmailPlaceholder: "pelda@email.hu",
  formRequiredField: "Kérjük, válassz egy lehetőséget",
  formSubmitFailed: "Nem sikerült leadni a rendelést. Próbáld újra, vagy lépj kapcsolatba az áruházzal.",
  formFieldInvalid: "Ellenőrizd ezt a mezőt",
  formSubmitFailedReference: "Nem sikerült leadni a rendelést. Próbáld újra, vagy lépj kapcsolatba az áruházzal ezzel a hivatkozással: {reference}",
  formFixFields: "Javítsd a megjelölt adatokat, majd erősítsd meg a rendelést.",
  formOutOfStock: "Ez a termék nem érhető el a kért mennyiségben. Csökkentsd a mennyiséget, vagy válassz másik változatot.",
  formOutOfStockNamed: "A(z) „{product}” nem érhető el a kért mennyiségben. Csökkentsd a mennyiséget, vagy válassz másik változatot.",
  formProductUnavailable: "Ez a termék már nem rendelhető.",
  formProductUnavailableNamed: "A(z) „{product}” már nem rendelhető.",
  formDeliveryUnavailable: "Ezzel a móddal nem szállítunk erre a címre. Válassz másik szállítási módot vagy címet.",
  formBotCheckFailed: "A biztonsági ellenőrzés nem fejeződött be. Várj egy pillanatot, majd próbáld újra.",
  formPhoneNotVerified: "Nem sikerült igazolni a telefonszámodat. Igazold újra a rendelés leadásához.",
  formSubmit: "Rendelés megerősítése",
  formConfirmNote: "Csapatunk 24 órán belül felhív a rendelés egyeztetésére",
};
