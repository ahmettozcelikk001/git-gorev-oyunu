export interface ValidationResult {
  ok: boolean;
  message: string;
}

export type PasteValidator = (
  rawInput: string,
  params?: Record<string, unknown>,
) => ValidationResult;

// Terminal ANSI renk/biçim kodlarını ve Windows (\r\n) satır sonlarını temizler.
export function sanitizeTerminalOutput(raw: string): string {
  // eslint-disable-next-line no-control-regex
  const withoutAnsi = raw.replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '');
  return withoutAnsi.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
}

export function getNonEmptyLines(raw: string): string[] {
  const cleaned = sanitizeTerminalOutput(raw);
  if (!cleaned) return [];
  return cleaned
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}
