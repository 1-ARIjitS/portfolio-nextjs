import React from "react";

/**
 * Sets measured results inside a sentence (97%, 30K+, 60 min, 100Hz, 2026 ...)
 * in tabular figures and full ink, leaving the words untouched.
 */
const FIGURE =
  /(\d+(?:[.,]\d+)?(?:K\+|%|\+)|\d+(?:[.,]\d+)?\s?(?:min|ms|Hz)\b|\b\d{2,}(?:[.,]\d+)?\b)/g;

export function withFigures(text: string): React.ReactNode[] {
  const parts = text.split(FIGURE);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="figure font-medium text-foreground">
        {part}
      </span>
    ) : (
      part
    )
  );
}

/** Leading medal emoji become an icon slot; the words stay as written. */
const MEDAL = /^\s*(🥇|🥈|🥉|🏆)\s*/u;

export function splitMedal(text: string): { medal: boolean; rest: string } {
  const match = text.match(MEDAL);
  return match ? { medal: true, rest: text.slice(match[0].length) } : { medal: false, rest: text };
}
