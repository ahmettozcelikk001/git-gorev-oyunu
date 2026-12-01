import { getNonEmptyLines, type ValidationResult } from './types';

// Örnekler:
// origin  https://github.com/owner/repo.git (fetch)
// origin  git@github.com:owner/repo.git (push)
const ORIGIN_LINE_REGEX = /^origin\s+(\S+)(?:\s+\((fetch|push)\))?$/i;

export function validateGitRemote(rawInput: string): ValidationResult {
  const lines = getNonEmptyLines(rawInput);

  if (lines.length === 0) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Klonladığın klasörde `git remote -v` çalıştırıp çıktıyı yapıştır.',
    };
  }

  const originLines = lines
    .map((line) => line.match(ORIGIN_LINE_REGEX))
    .filter((match): match is RegExpMatchArray => match !== null);

  if (originLines.length === 0) {
    return {
      ok: false,
      message: '`origin` adında bir uzak depo satırı bulunamadı. Doğru klasörde `git remote -v` çalıştırdığından emin ol.',
    };
  }

  const hasGithubUrl = originLines.some((match) =>
    match[1].toLowerCase().includes('github.com'),
  );

  if (!hasGithubUrl) {
    return {
      ok: false,
      message: '`origin` adresinde `github.com` bulunamadı. Pratik repoyu GitHub üzerinden klonladığından emin ol.',
    };
  }

  return {
    ok: true,
    message: 'Uzak depo (`origin` → GitHub) bağlantısı doğrulandı!',
  };
}
