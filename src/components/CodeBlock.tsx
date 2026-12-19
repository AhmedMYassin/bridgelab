import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { CodeSample } from '../types';
import { languageLabel } from '../lib/ui';

export function CodeBlock({ code }: { code: CodeSample }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be unavailable on insecure origins; the code remains selectable.
    }
  };

  return (
    <figure className="code-block">
      <figcaption className="code-head">
        <span className="code-lang">{languageLabel(code.language)}</span>
        {code.caption && <span className="code-caption">{code.caption}</span>}
        <button type="button" className="copy-btn" onClick={copy} aria-label="Copy code">
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre tabIndex={0}>
        <code className={`language-${code.language}`}>{code.content}</code>
      </pre>
    </figure>
  );
}
