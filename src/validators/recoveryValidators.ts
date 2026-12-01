import { getNonEmptyLines, sanitizeTerminalOutput, type ValidationResult } from './types';

const STASH_DROPPED_REGEX = /Dropped\s+refs\/stash@\{\d+\}/i;
const ONELINE_REGEX = /^([0-9a-f]{7,40})\s+(?:\([^)]+\)\s+)?(.+)$/i;
const DELETED_BRANCH_REGEX = /Deleted\s+branch\s+(feature\/CU-[A-Za-z0-9]+-[a-z0-9çğıöşü-]+)\s+\(was\s+[0-9a-f]{7,40}\)/i;

export function validateGitStashPop(rawInput: string): ValidationResult {
  const cleaned = sanitizeTerminalOutput(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. `git stash pop` komutunun çıktısını yapıştır.',
    };
  }

  if (!STASH_DROPPED_REGEX.test(cleaned)) {
    return {
      ok: false,
      message:
        '`Dropped refs/stash@{0}` satırı bulunamadı. Önce bir dosyayı değiştirip `git stash`, ardından `git stash pop` çalıştır ve çıkan tüm metni yapıştır.',
    };
  }

  return {
    ok: true,
    message: '`git stash pop` ile değişikliklerin geri alındığı doğrulandı!',
  };
}

export function validateGitRevertLog(rawInput: string): ValidationResult {
  const lines = getNonEmptyLines(rawInput);
  if (lines.length === 0) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. `git revert` sonrası `git log --oneline` çıktısını yapıştır.',
    };
  }

  const messages: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const match = lines[i].match(ONELINE_REGEX);
    if (!match) {
      return {
        ok: false,
        message: `${i + 1}. satır \`git log --oneline\` biçiminde değil: "${lines[i]}".`,
      };
    }
    messages.push(match[2].trim());
  }

  if (messages.length < 2) {
    return {
      ok: false,
      message: 'Geçmişte hem eski commit hem de yeni revert commit’i görünmeli (en az 2 satır).',
    };
  }

  const hasRevertCommit = messages.some((msg) => /^revert\b/i.test(msg));
  if (!hasRevertCommit) {
    return {
      ok: false,
      message:
        'Commit listesinde `Revert "..."` veya `revert:` ile başlayan bir geri alma commit’i bulunamadı. `git revert HEAD --no-edit` çalıştırıp `git log --oneline` çıktısını yapıştır.',
    };
  }

  return {
    ok: true,
    message: 'Geçmişe yeni bir revert commit’i eklendiği doğrulandı!',
  };
}

export function validateBranchDeleted(rawInput: string): ValidationResult {
  const cleaned = sanitizeTerminalOutput(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. `git branch -d feature/CU-...` komutunun çıktısını yapıştır.',
    };
  }

  const match = cleaned.match(DELETED_BRANCH_REGEX);
  if (!match) {
    return {
      ok: false,
      message:
        '`Deleted branch feature/CU-<kimlik>-<kisa-ad> (was ...)` biçiminde bir çıktı bulunamadı. Önce ana dala geçip `git branch -d <dal-adi>` çalıştır.',
    };
  }

  return {
    ok: true,
    message: `\`${match[1]}\` dalının güvenle silindiği doğrulandı!`,
  };
}
