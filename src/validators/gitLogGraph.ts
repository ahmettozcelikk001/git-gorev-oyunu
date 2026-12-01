import { getNonEmptyLines, type ValidationResult } from './types';

// Örnek: "*   a1b2c3d (HEAD -> main) Merge branch 'origin/senaryo/cakisma-b'"
// veya   "| * 9f8e7d6 feat: degisiklik"
const GRAPH_COMMIT_REGEX = /^[*|\\/\s-]*\*\s+[*|\\/\s-]*([0-9a-f]{7,40})\s+(?:\([^)]+\)\s+)?(.+)$/i;
const GRAPH_CONNECTOR_ONLY_REGEX = /^[|\\/\s_-]+$/;

export function validateGitLogGraph(
  rawInput: string,
  params?: Record<string, unknown>,
): ValidationResult {
  const lines = getNonEmptyLines(rawInput);
  const minLines = typeof params?.minLines === 'number' ? params.minLines : 2;

  if (lines.length === 0) {
    return {
      ok: false,
      message: 'Çıktı boş görünüyor. Terminalde `git log --oneline --graph` çalıştırıp çıktıyı yapıştır.',
    };
  }

  let commitCount = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (GRAPH_COMMIT_REGEX.test(line)) {
      commitCount += 1;
      continue;
    }
    if (GRAPH_CONNECTOR_ONLY_REGEX.test(line)) {
      continue;
    }
    return {
      ok: false,
      message: `${i + 1}. satır \`git log --oneline --graph\` biçiminde değil: "${line}". \`--graph\` bayrağını eklediğinden emin ol.`,
    };
  }

  if (commitCount < minLines) {
    return {
      ok: false,
      message: `En az ${minLines} commit satırı bekleniyor, ancak ${commitCount} commit bulundu.`,
    };
  }

  return {
    ok: true,
    message: `Grafik log çıktısı doğrulandı (${commitCount} commit)!`,
  };
}
