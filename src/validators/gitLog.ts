import { getNonEmptyLines, type ValidationResult } from './types';

// Örnek: "a1b2c3d (HEAD -> main) feat: ilk dosya eklendi" veya "a1b2c3d ilk commit"
const ONELINE_REGEX = /^([0-9a-f]{7,40})\s+(?:\([^)]+\)\s+)?(.+)$/i;
const CONVENTION_PREFIX_REGEX = /^(feat|fix|chore|docs|test|refactor|ci):\s+(.+)$/;
const TURKISH_UPPERCASE_START = /^[A-ZÇĞİIÖŞÜ]/;
const TURKISH_LOWERCASE_START = /^[a-zçğıöşü]/;

export function validateCommitMessageConvention(message: string): ValidationResult {
  const trimmed = message.trim();
  const match = trimmed.match(CONVENTION_PREFIX_REGEX);

  if (!match) {
    return {
      ok: false,
      message: `Commit mesajı \`feat|fix|chore|docs|test|refactor|ci: \` ile başlamıyor: "${trimmed}"`,
    };
  }

  const description = match[2].trim();
  if (!description) {
    return {
      ok: false,
      message: `Commit türünden sonra açıklama eksik: "${trimmed}"`,
    };
  }

  if (TURKISH_UPPERCASE_START.test(description) || !TURKISH_LOWERCASE_START.test(description)) {
    return {
      ok: false,
      message: `Commit açıklaması küçük harfle başlamalı: "${trimmed}"`,
    };
  }

  if (description.endsWith('.')) {
    return {
      ok: false,
      message: `Commit mesajının sonunda nokta (\`.\`) olmamalı: "${trimmed}"`,
    };
  }

  return {
    ok: true,
    message: 'Commit mesajı ekip kuralına uygun.',
  };
}

export function validateGitLogOneline(
  rawInput: string,
  params?: Record<string, unknown>,
): ValidationResult {
  const lines = getNonEmptyLines(rawInput);
  const minLines = typeof params?.minLines === 'number' ? params.minLines : 2;
  const enforceConvention = Boolean(params?.enforceConvention);

  if (lines.length === 0) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Terminalde `git log --oneline` çalıştırıp çıktıyı yapıştır.',
    };
  }

  const parsedMessages: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = line.match(ONELINE_REGEX);
    if (!match) {
      return {
        ok: false,
        message: `${i + 1}. satır \`<7+ hex> <mesaj>\` biçiminde değil: "${line}". \`git log --oneline\` komutunu kullandığından emin ol.`,
      };
    }
    parsedMessages.push(match[2].trim());
  }

  if (lines.length < minLines) {
    return {
      ok: false,
      message: `En az ${minLines} commit satırı bekleniyor, ancak ${lines.length} satır bulundu.`,
    };
  }

  if (enforceConvention) {
    for (const msg of parsedMessages) {
      const check = validateCommitMessageConvention(msg);
      if (!check.ok) {
        return check;
      }
    }
  }

  return {
    ok: true,
    message: `${lines.length} commit doğrulandı.`,
  };
}
