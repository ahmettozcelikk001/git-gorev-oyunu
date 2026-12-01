import { sanitizeTerminalOutput, type ValidationResult } from './types';

const REJECTED_PATTERNS = [
  /\bGH013\b/i,
  /\bGH006\b/i,
  /protected\s+branch/i,
  /rule\s+violations/i,
];

export function validateRejectedPush(rawInput: string): ValidationResult {
  const cleaned = sanitizeTerminalOutput(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Korumalı ana dala push denemesinin reddedilen terminal çıktısını yapıştır.',
    };
  }

  const matched = REJECTED_PATTERNS.some((pattern) => pattern.test(cleaned));
  if (!matched) {
    return {
      ok: false,
      message:
        'Korumalı dal reddi bulunamadı (`GH013`, `GH006`, `protected branch` veya `rule violations` ifadelerinden biri bekleniyor). Pratik repoda korumalı ana dala doğrudan push deneyip hata çıktısını yapıştır.',
    };
  }

  return {
    ok: true,
    message: 'Korumalı dal kuralının doğrudan push’u reddettiği doğrulandı!',
  };
}
