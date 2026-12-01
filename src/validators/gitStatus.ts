import { sanitizeTerminalOutput, type ValidationResult } from './types';

type StatusExpectation = 'clean' | 'unstaged' | 'staged';

export function validateGitStatus(
  rawInput: string,
  params?: Record<string, unknown>,
): ValidationResult {
  const cleaned = sanitizeTerminalOutput(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Terminalde `git status` çalıştırıp çıktıyı yapıştır.',
    };
  }

  const expected =
    (typeof params?.expectedState === 'string' ? params.expectedState : 'clean') as StatusExpectation;

  const lower = cleaned.toLowerCase();
  const looksLikeStatus =
    lower.includes('on branch') ||
    lower.includes('head detached') ||
    lower.includes('nothing to commit') ||
    lower.includes('changes not staged') ||
    lower.includes('changes to be committed') ||
    lower.includes('untracked files');

  if (!looksLikeStatus) {
    return {
      ok: false,
      message: 'Bu metin `git status` çıktısına benzemiyor. Terminalde `git status` çalıştırıp tüm çıktıyı yapıştır.',
    };
  }

  if (expected === 'clean') {
    if (
      lower.includes('nothing to commit, working tree clean') ||
      lower.includes('nothing to commit (working directory clean)')
    ) {
      return {
        ok: true,
        message: 'Çalışma dizini temiz (`working tree clean`) doğrulandı!',
      };
    }

    return {
      ok: false,
      message:
        'Çalışma dizini henüz temiz görünmüyor (`nothing to commit, working tree clean` bulunamadı). Değişikliği `git restore <dosya>` ile geri aldığından emin ol.',
    };
  }

  if (expected === 'unstaged') {
    const hasStaged = lower.includes('changes to be committed');
    const hasUnstaged =
      lower.includes('changes not staged for commit') || lower.includes('untracked files');

    if (hasStaged) {
      return {
        ok: false,
        message:
          'Staging alanında hâlâ bekleyen değişiklik var (`Changes to be committed`). Dosyayı `git restore --staged <dosya>` ile staging’den çıkar.',
      };
    }

    if (!hasUnstaged) {
      return {
        ok: false,
        message:
          'Çalışma dizininde unstaged (`Changes not staged for commit` veya `Untracked files`) bir dosya görünmüyor. Önce bir dosyayı değiştirip `git add` yap, sonra `git restore --staged` ile geri çek.',
      };
    }

    return {
      ok: true,
      message: 'Dosyanın staging alanından çıkarıldığı doğrulandı!',
    };
  }

  if (expected === 'staged') {
    if (!lower.includes('changes to be committed')) {
      return {
        ok: false,
        message:
          'Staging alanında bekleyen değişiklik (`Changes to be committed`) bulunamadı. `git reset --soft HEAD~1` çalıştırdıktan sonra `git status` çıktısını yapıştır.',
      };
    }

    return {
      ok: true,
      message: 'Değişikliklerin staging alanında korunduğu (`Changes to be committed`) doğrulandı!',
    };
  }

  return {
    ok: true,
    message: '`git status` çıktısı doğrulandı.',
  };
}
