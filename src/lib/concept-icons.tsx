import React from "react";

/**
 * Drawn icons for skills that are concepts, not brands (ML, NLP, DSA ...).
 * One 24px grid, two-tone from the poster palette; ink parts use currentColor
 * so they follow the theme.
 */
const P = {
  cobalt: "hsl(var(--poster-cobalt))",
  coral: "hsl(var(--poster-coral))",
  ochre: "hsl(var(--poster-ochre))",
  sage: "hsl(var(--poster-sage))",
};

const icons: Record<string, React.ReactNode> = {
  /* LangGraph: a cyclic agent graph on LangChain's dark teal tile */
  LangGraph: (
    <>
      <rect x="1" y="1" width="22" height="22" rx="6" fill="#1C3C3C" />
      <g stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.5" fill="none" strokeLinecap="round">
        <path d="M7.5 7.5 L16.5 7.5" />
        <path d="M16.5 7.5 L12 16.5" />
        <path d="M12 16.5 L7.5 7.5" />
        <path d="M16.5 7.5 C 20.5 5 21 10.5 17.5 10" />
      </g>
      <circle cx="7.5" cy="7.5" r="2.4" fill="#ffffff" />
      <circle cx="16.5" cy="7.5" r="2.4" fill="#7FC8FF" />
      <circle cx="12" cy="16.5" r="2.4" fill="#ffffff" />
    </>
  ),
  ML: (
    <>
      <path d="M3 20 L21 4" stroke={P.cobalt} strokeWidth="2" strokeLinecap="round" />
      {[
        [5, 15],
        [8, 17],
        [9, 11],
        [13, 13],
        [15, 7],
        [18, 10],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.7" fill="currentColor" fillOpacity="0.75" />
      ))}
    </>
  ),
  DL: (
    <>
      <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="1">
        {[7, 17].flatMap((y1) => [5, 12, 19].map((y2) => <line key={`a${y1}${y2}`} x1="4" y1={y1} x2="12" y2={y2} />))}
        {[5, 12, 19].flatMap((y1) => [9, 15].map((y2) => <line key={`b${y1}${y2}`} x1="12" y1={y1} x2="20" y2={y2} />))}
      </g>
      <circle cx="4" cy="7" r="2.2" fill={P.cobalt} />
      <circle cx="4" cy="17" r="2.2" fill={P.cobalt} />
      <circle cx="12" cy="5" r="2.2" fill={P.coral} />
      <circle cx="12" cy="12" r="2.2" fill={P.coral} />
      <circle cx="12" cy="19" r="2.2" fill={P.coral} />
      <circle cx="20" cy="9" r="2.2" fill={P.ochre} />
      <circle cx="20" cy="15" r="2.2" fill={P.ochre} />
    </>
  ),
  NLP: (
    <>
      <path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-9l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5Z" fill={P.cobalt} />
      <rect x="6" y="8.5" width="11" height="1.8" rx="0.9" fill="#fff" />
      <rect x="6" y="12" width="7" height="1.8" rx="0.9" fill={P.ochre} />
    </>
  ),
  CV: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="3.4" fill={P.cobalt} />
      <circle cx="12" cy="12" r="1.2" fill="#fff" />
      <path d="M2 6V3h3M19 3h3v3M22 18v3h-3M5 21H2v-3" fill="none" stroke={P.coral} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  LLM: (
    <>
      <rect x="3" y="4" width="11" height="4" rx="2" fill={P.cobalt} />
      <rect x="15.5" y="4" width="5.5" height="4" rx="2" fill={P.coral} />
      <rect x="3" y="10" width="6" height="4" rx="2" fill={P.ochre} />
      <rect x="10.5" y="10" width="10.5" height="4" rx="2" fill={P.cobalt} />
      <rect x="3" y="16" width="13" height="4" rx="2" fill={P.coral} />
      <rect x="17.5" y="16" width="3.5" height="4" rx="1.75" fill="currentColor" fillOpacity="0.3" />
    </>
  ),
  Agents: (
    <>
      <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4">
        <line x1="12" y1="12" x2="5" y2="5" />
        <line x1="12" y1="12" x2="19" y2="6" />
        <line x1="12" y1="12" x2="12" y2="20" />
      </g>
      <circle cx="12" cy="12" r="4" fill={P.cobalt} />
      <circle cx="5" cy="5" r="2.6" fill={P.coral} />
      <circle cx="19" cy="6" r="2.6" fill={P.ochre} />
      <circle cx="12" cy="20" r="2.6" fill={P.sage} />
    </>
  ),
  OOPs: (
    <>
      <path d="M12 3 20 7.5 12 12 4 7.5Z" fill={P.cobalt} />
      <path d="M4 7.5 12 12v9l-8-4.5Z" fill={P.cobalt} fillOpacity="0.65" />
      <path d="M20 7.5 12 12v9l8-4.5Z" fill={P.coral} />
    </>
  ),
  DSA: (
    <>
      <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4">
        <line x1="12" y1="5" x2="6" y2="12" />
        <line x1="12" y1="5" x2="18" y2="12" />
        <line x1="6" y1="12" x2="3.5" y2="19" />
        <line x1="6" y1="12" x2="8.5" y2="19" />
        <line x1="18" y1="12" x2="18" y2="19" />
      </g>
      <circle cx="12" cy="5" r="2.6" fill={P.coral} />
      <circle cx="6" cy="12" r="2.4" fill={P.cobalt} />
      <circle cx="18" cy="12" r="2.4" fill={P.cobalt} />
      <circle cx="3.5" cy="19" r="2" fill={P.ochre} />
      <circle cx="8.5" cy="19" r="2" fill={P.ochre} />
      <circle cx="18" cy="19" r="2" fill={P.ochre} />
    </>
  ),
  SQL: (
    <>
      <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" fill={P.cobalt} />
      <ellipse cx="12" cy="6" rx="8" ry="3" fill={P.cobalt} fillOpacity="0.7" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke={P.ochre} strokeWidth="1.8" />
      <ellipse cx="12" cy="6" rx="5" ry="1.4" fill="#fff" fillOpacity="0.55" />
    </>
  ),
  GraphDB: (
    <>
      <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4">
        <line x1="6" y1="6" x2="18" y2="8" />
        <line x1="6" y1="6" x2="9" y2="18" />
        <line x1="18" y1="8" x2="9" y2="18" />
        <line x1="18" y1="8" x2="19" y2="19" />
      </g>
      <circle cx="6" cy="6" r="3" fill={P.sage} />
      <circle cx="18" cy="8" r="3" fill={P.cobalt} />
      <circle cx="9" cy="18" r="3" fill={P.coral} />
      <circle cx="19" cy="19" r="2.2" fill={P.ochre} />
    </>
  ),
  "Big Data": (
    <>
      {[
        [8, 9, P.cobalt],
        [16, 9, P.coral],
        [12, 15, P.ochre],
      ].map(([x, y, c]) => (
        <g key={`${x}${y}`}>
          <path d={`M${Number(x) - 5} ${y}v5c0 1.1 2.2 2 5 2s5-.9 5-2v-5`} fill={c as string} />
          <ellipse cx={x} cy={y} rx="5" ry="2" fill={c as string} fillOpacity="0.7" />
        </g>
      ))}
    </>
  ),
  RAG: (
    <>
      <path d="M5 3h9l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill={P.cobalt} fillOpacity="0.85" />
      <rect x="7" y="9" width="7" height="1.6" rx="0.8" fill="#fff" />
      <rect x="7" y="12.5" width="5" height="1.6" rx="0.8" fill="#fff" />
      <circle cx="16" cy="16" r="3.6" fill="none" stroke={P.coral} strokeWidth="2" />
      <line x1="18.6" y1="18.6" x2="21.5" y2="21.5" stroke={P.coral} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  IoT: (
    <>
      <rect x="7" y="9" width="10" height="10" rx="2" fill={P.cobalt} />
      <rect x="10" y="12" width="4" height="4" rx="1" fill={P.ochre} />
      <path d="M8 6.5a6 6 0 0 1 8 0M5.5 4a9.5 9.5 0 0 1 13 0" fill="none" stroke={P.coral} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  "CI/CD": (
    <path
      d="M12 12c-2-3-4-4.5-6-4.5a4.5 4.5 0 0 0 0 9c2 0 4-1.5 6-4.5s4-4.5 6-4.5a4.5 4.5 0 0 1 0 9c-2 0-4-1.5-6-4.5Z"
      fill="none"
      stroke={P.cobalt}
      strokeWidth="2.2"
    />
  ),
  FFI: (
    <>
      <path d="M8 5 3 12l5 7" fill="none" stroke={P.cobalt} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m16 5 5 7-5 7" fill="none" stroke={P.coral} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="9" y1="12" x2="15" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
};

/** Aliases used in project and experience lists. */
const aliases: Record<string, string> = { "Big data": "Big Data" };

export function hasConceptIcon(name: string) {
  return Boolean(icons[aliases[name] ?? name]);
}

export function ConceptIcon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  const body = icons[aliases[name] ?? name];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0, color: "hsl(var(--foreground))" }}
    >
      {body}
    </svg>
  );
}
