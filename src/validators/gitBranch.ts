import { getNonEmptyLines, type ValidationResult } from './types';

// Ekip kuralı: feature/CU-<kimlik>-<kisa-ad>
export const FEATURE_BRANCH_REGEX = /^feature\/CU-[A-Za-z0-9]+-[a-z0-9çğıöşü]+(?:-[a-z0-9çğıöşü]+)*$/;

export function extractBranchNames(rawInput: string): string[] {
  return getNonEmptyLines(rawInput)
    .map((line) => line.replace(/^\*\s*/, '').trim())
    .map((line) => line.replace(/^remotes\/origin\//, ''))
    .filter((line) => !line.includes('->') && line.length > 0);
}

export function validateGitBranch(
  rawInput: string,
  params?: Record<string, unknown>,
): ValidationResult {
  const branches = extractBranchNames(rawInput);

  if (branches.length === 0) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Terminalde `git branch` çalıştırıp çıktıyı yapıştır.',
    };
  }

  const requiredBranch =
    typeof params?.exactBranch === 'string' ? params.exactBranch : undefined;

  if (requiredBranch) {
    if (!branches.includes(requiredBranch)) {
      return {
        ok: false,
        message: `\`${requiredBranch}\` dalı çıktıda bulunamadı. Önce \`git switch -c ${requiredBranch}\` ile dalı oluştur.`,
      };
    }
    return {
      ok: true,
      message: `Harika! \`${requiredBranch}\` dalı doğrulandı.`,
    };
  }

  const matchingBranch = branches.find((branch) => FEATURE_BRANCH_REGEX.test(branch));
  if (!matchingBranch) {
    return {
      ok: false,
      message:
        '`feature/CU-<kimlik>-<kisa-ad>` kuralına uyan bir dal bulunamadı. Örnek: `feature/CU-000-deneme` (küçük harf ve tire kullan).',
    };
  }

  return {
    ok: true,
    message: `Harika! \`${matchingBranch}\` dalı kurala uygun görünüyor.`,
  };
}
