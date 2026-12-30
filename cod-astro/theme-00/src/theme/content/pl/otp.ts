/**
 * Polish (pl) - otp.
 */

import type { OtpStrings } from "../types/otp";

export const plOtp: OtpStrings = {
  otpTitle: "Zweryfikuj numer telefonu",
  otpSubtitle: "Wysłaliśmy 6-cyfrowy kod na Twojego WhatsAppa",
  otpInputLabel: "Kod weryfikacyjny",
  otpInputPlaceholder: "••••••",
  otpVerifyBtn: "Potwierdź kod",
  otpVerifying: "Weryfikacja...",
  otpResendIn: "Wyślij ponownie za",
  otpResend: "Wyślij kod ponownie",
  otpChangePhone: "Zmień numer telefonu",
  otpErrorWrong: "Nieprawidłowy kod — sprawdź WhatsAppa i spróbuj ponownie",
  otpErrorAttempts: "Pozostało prób:",
  otpErrorExpired: "Ten kod wygasł — poproś o nowy",
  otpErrorRate: "Zbyt wiele próśb — poczekaj chwilę i spróbuj ponownie",
  otpErrorGeneric: "Nie udało się wysłać kodu — spróbuj ponownie",
  turnstileErrorFailed: "Weryfikacja bezpieczeństwa nie powiodła się — wyślij zamówienie ponownie",
  turnstileVerifying: "Trwa weryfikacja bezpieczeństwa — poczekaj chwilę…",
};
