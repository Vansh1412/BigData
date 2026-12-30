import React, { useMemo } from 'react';
import katex from 'katex';
import { renderHighlightedText } from './HighlightLayer';

interface MathBlockProps {
  latex: string;
  inline?: boolean;
  label?: string;
  explanation?: string;
}

export const MathBlock: React.FC<MathBlockProps> = ({
  latex,
  inline = false,
  label,
  explanation,
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: !inline,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, inline]);

  if (inline) {
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: '0.95rem 1.15rem',
        margin: '0.9rem 0',
        overflowWrap: 'break-word',
      }}
    >
      {label && (
        <div
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            color: 'var(--accent-strong)',
            marginBottom: '0.35rem',
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{ textAlign: 'center', padding: '0.2rem 0' }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {explanation && (
        <div
          style={{
            marginTop: '0.45rem',
            fontSize: 13.5,
            color: 'var(--text-secondary)',
            lineHeight: 1.55,
          }}
        >
          {renderHighlightedText(explanation, [], 'math-exp', () => {})}
        </div>
      )}
    </div>
  );
};
