import { sanitizeTerminalOutput, type ValidationResult } from './types';

const GIT_VERSION_REGEX = /git\s+version\s+(\d+)\.(\d+)/i;

export function validateGitVersion(rawInput: string): ValidationResult {
  const cleaned = sanitizeTerminalOutput(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Terminalde `git --version` çalıştırıp sonucu yapıştır.',
    };
  }

  const match = cleaned.match(GIT_VERSION_REGEX);
  if (!match) {
    return {
      ok: false,
      message:
        '`git version X.Y` biçiminde bir sürüm satırı bulunamadı. Komutun kendisini değil, terminalin yazdırdığı çıktıyı yapıştırdığından emin ol.',
    };
  }

  return {
    ok: true,
    message: `Harika! Git ${match[1]}.${match[2]} sürümü doğrulandı.`,
  };
}
