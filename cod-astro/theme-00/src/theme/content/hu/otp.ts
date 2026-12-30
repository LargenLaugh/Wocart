/**
 * Hungarian (hu) - otp.
 */

import type { OtpStrings } from "../types/otp";

export const huOtp: OtpStrings = {
  otpTitle: "Telefonszám igazolása",
  otpSubtitle: "Elküldtünk egy 6 számjegyű kódot a WhatsAppodra",
  otpInputLabel: "Ellenőrző kód",
  otpInputPlaceholder: "••••••",
  otpVerifyBtn: "Kód megerősítése",
  otpVerifying: "Ellenőrzés...",
  otpResendIn: "Újraküldés ennyi idő múlva:",
  otpResend: "Kód újraküldése",
  otpChangePhone: "Telefonszám módosítása",
  otpErrorWrong: "Hibás kód — ellenőrizd a WhatsAppot, és próbáld újra",
  otpErrorAttempts: "Hátralévő próbálkozások:",
  otpErrorExpired: "Ez a kód lejárt — kérj újat",
  otpErrorRate: "Túl sok kérés — várj egy kicsit, majd próbáld újra",
  otpErrorGeneric: "Nem sikerült elküldeni a kódot — próbáld újra",
  turnstileErrorFailed: "A biztonsági ellenőrzés nem sikerült — küldd el újra a rendelést",
  turnstileVerifying: "Biztonsági ellenőrzés — kérjük, várj…",
};
