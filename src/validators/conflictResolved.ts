import { sanitizeTerminalOutput, type ValidationResult } from './types';

const CONFLICT_MARKERS = ['<<<<<<<', '=======', '>>>>>>>'] as const;

export function validateConflictResolved(rawInput: string): ValidationResult {
  const cleaned = sanitizeTerminalOutput(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Çakışma işaretlerini temizlediğin dosyanın içeriğini yapıştır.',
    };
  }

  for (const marker of CONFLICT_MARKERS) {
    if (cleaned.includes(marker)) {
      return {
        ok: false,
        message: `Dosyada hâlâ çakışma işareti (\`${marker}\`) kalmış. Tüm \`<<<<<<<\`, \`=======\` ve \`>>>>>>>\` satırlarını silip yalnızca istediğin kodu bırak.`,
      };
    }
  }

  if (/^CONFLICT\s*\([^)]+\):/im.test(cleaned) || /Automatic merge failed/i.test(cleaned)) {
    return {
      ok: false,
      message:
        'Terminaldeki çakışma hata mesajını yapıştırmış görünüyorsun. Dosyayı düzenleyip işaretleri temizledikten sonra çözülmüş dosya içeriğini yapıştır.',
    };
  }

  return {
    ok: true,
    message: 'Dosyada çakışma işareti kalmamış! Çözüm doğrulandı.',
  };
}
