import { useState } from 'react';
import { resolveCommandTemplate } from '../game/template';

interface CodeBlockProps {
  code: string;
  label?: string;
}

export function CodeBlock({ code, label }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const resolvedCode = resolveCommandTemplate(code);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(resolvedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = resolvedCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }

  return (
    <div className="code-block">
      {label ? <div className="code-block-label">{label}</div> : null}
      <div className="code-block-row">
        <pre className="code-block-pre">
          <code>{resolvedCode}</code>
        </pre>
        <button
          type="button"
          className="btn-copy"
          onClick={handleCopy}
          aria-label="Komutu kopyala"
        >
          {copied ? 'Kopyalandı' : 'Kopyala'}
        </button>
      </div>
    </div>
  );
}
