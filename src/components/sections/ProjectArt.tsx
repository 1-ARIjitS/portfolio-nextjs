import { useId } from "react";
import Image from "next/image";

/**
 * Project plates: one series, drawn like figures in a paper. Every plate shares
 * the same deep-ink ground, dot grid, hairline frame, measure ticks and serif
 * plate number; the drawing is fine paper-tone linework with the page's cobalt
 * as the one accent and a single warm point. Strokes marked `plate-draw` draw
 * themselves in when their slide becomes active (globals.css). Deterministic:
 * seeded, so the server and the client draw the same picture.
 */

const GROUND = "hsl(var(--plate-ground))";
const L = (o = 1) => `hsl(var(--plate-line) / ${o})`;
const A = (o = 1) => `hsl(var(--plate-accent) / ${o})`;
const WARM = "hsl(var(--plate-warm))";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;
const v = (i: number) => ({ "--i": i }) as React.CSSProperties;

function Plate({ n, label, children }: { n: number; label: string; children: React.ReactNode }) {
  const id = `plate${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full" role="img" aria-label={label}>
      <defs>
        <pattern id={`${id}-dots`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="0.9" fill={L(0.13)} />
        </pattern>
      </defs>
      <rect width="400" height="500" fill={GROUND} />
      <rect width="400" height="500" fill={`url(#${id}-dots)`} />
      <rect x="16" y="16" width="368" height="468" fill="none" stroke={L(0.14)} />
      {Array.from({ length: 17 }, (_, i) => (
        <line key={`b${i}`} x1={16 + i * 23} x2={16 + i * 23} y1="484" y2={i % 4 === 0 ? 476 : 480} stroke={L(0.3)} />
      ))}
      {Array.from({ length: 21 }, (_, i) => (
        <line key={`l${i}`} y1={16 + i * 23.4} y2={16 + i * 23.4} x1="16" x2={i % 4 === 0 ? 24 : 20} stroke={L(0.3)} />
      ))}
      {children}
      <text
        x="34"
        y="458"
        fill={L(0.55)}
        style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 34 }}
      >
        {String(n).padStart(2, "0")}
      </text>
    </svg>
  );
}

/* 01 · OASIS OS: a taught workflow, recorded as clicks over a calm horizon */
function OasisPlate() {
  const dunes = [326, 352, 380, 410, 440];
  return (
    <Plate n={1} label="OASIS OS plate">
      {[24, 44, 64, 84, 104].map((r, i) => (
        <circle
          key={r}
          className="plate-draw"
          pathLength={1}
          style={v(i)}
          cx="270"
          cy="168"
          r={r}
          fill="none"
          stroke={A(0.9 - i * 0.16)}
          strokeWidth={i === 0 ? 2 : 1.2}
        />
      ))}
      <line x1="16" x2="384" y1="300" y2="300" stroke={L(0.35)} />
      {dunes.map((y, i) => (
        <path
          key={y}
          className="plate-draw"
          pathLength={1}
          style={v(i + 3)}
          d={`M16 ${y} C 110 ${y - 24} 190 ${y + 18} 290 ${y - 8} S 370 ${y - 22} 384 ${y - 12}`}
          fill="none"
          stroke={L(0.12 + i * 0.06)}
          strokeWidth="1.2"
        />
      ))}
      <polyline
        className="plate-pop"
        style={v(1)}
        points="62,256 130,200 196,262 296,224"
        fill="none"
        stroke={L(0.85)}
        strokeWidth="1.6"
        strokeDasharray="1.5 6"
        strokeLinecap="round"
      />
      {[
        [62, 256],
        [130, 200],
        [196, 262],
      ].map(([x, y], i) => (
        <g key={`${x}${y}`} className="plate-pop" style={v(i + 2)}>
          <circle cx={x} cy={y} r="11" fill="none" stroke={L(0.3)} />
          <circle cx={x} cy={y} r="3.5" fill={L(0.95)} />
        </g>
      ))}
      <g className="plate-pop" style={v(6)}>
        <circle cx="296" cy="224" r="14" fill="none" stroke={WARM} strokeOpacity="0.5" />
        <circle cx="296" cy="224" r="5.5" fill={WARM} />
      </g>
    </Plate>
  );
}

/* 02 · RevPoints+: points spiralling into one redemption */
function RevPointsPlate() {
  const pts = Array.from({ length: 72 }, (_, k) => {
    const t = 71 - k;
    const ang = t * 0.3;
    const rad = 40 + t * 1.9;
    return { x: r1(200 + Math.cos(ang) * rad), y: r1(236 + Math.sin(ang) * rad * 0.94), r: r1(1.1 + k * 0.045), o: 0.32 + k / 80 };
  });
  const spiral = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join("");
  return (
    <Plate n={2} label="RevPoints+ plate">
      {[60, 110, 160].map((r, i) => (
        <circle key={r} cx="200" cy="236" r={r} fill="none" stroke={L(0.08)} strokeDasharray="2 6" style={v(i)} />
      ))}
      <path className="plate-draw" pathLength={1} style={v(0)} d={spiral} fill="none" stroke={A(0.35)} strokeWidth="1" />
      {pts.map((p, i) => (
        <circle key={i} className="plate-pop" style={v(Math.floor(i / 6))} cx={p.x} cy={p.y} r={p.r} fill={A(Math.min(1, p.o))} />
      ))}
      <circle className="plate-pop" style={v(6)} cx="200" cy="236" r="28" fill={A(1)} />
      <circle className="plate-draw" pathLength={1} style={v(5)} cx="200" cy="236" r="36" fill="none" stroke={WARM} strokeWidth="2" />
      <g className="plate-pop" style={v(8)} stroke="#ffffff" strokeWidth="5" strokeLinecap="round">
        <line x1="200" y1="222" x2="200" y2="250" />
        <line x1="186" y1="236" x2="214" y2="236" />
      </g>
    </Plate>
  );
}

/* 03 · Splat Space Diffusion: noise resolving into Gaussian splats */
function SplatPlate() {
  const id = `sp${useId().replace(/:/g, "")}`;
  const rand = rng(11);
  const splats = Array.from({ length: 34 }, () => {
    const x = 40 + rand() * 320;
    return {
      x: r1(x),
      y: r1(70 + rand() * 330),
      rx: r1(8 + (x / 400) * 40 * (0.5 + rand())),
      ry: r1(4 + (x / 400) * 16 * (0.5 + rand())),
      rot: r1(rand() * 180),
      t: x / 400,
    };
  });
  const noise = Array.from({ length: 140 }, () => ({
    x: r1(30 + rand() * 170),
    y: r1(60 + rand() * 350),
    o: r1(0.15 + rand() * 0.5),
  }));
  return (
    <Plate n={3} label="Splat Space Diffusion plate">
      <defs>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="hsl(var(--plate-accent))" stopOpacity="0.85" />
          <stop offset="0.6" stopColor="hsl(var(--plate-accent))" stopOpacity="0.25" />
          <stop offset="1" stopColor="hsl(var(--plate-accent))" stopOpacity="0" />
        </radialGradient>
      </defs>
      {noise.map((p, i) => (
        <rect key={i} className="plate-pop" style={v(0)} x={p.x} y={p.y} width="2" height="2" fill={L(p.o * (1 - p.x / 260))} />
      ))}
      {splats.map((s, i) => (
        <g key={i} className="plate-pop" style={v(1 + Math.floor(s.t * 6))} transform={`rotate(${s.rot} ${s.x} ${s.y})`}>
          <ellipse cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={`url(#${id}-g)`} opacity={Math.min(1, s.t * 1.4)} />
          {s.t > 0.55 && (
            <ellipse cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill="none" stroke={L(0.3)} strokeWidth="0.8" />
          )}
        </g>
      ))}
      <g className="plate-pop" style={v(7)} transform="rotate(32 300 190)">
        <ellipse cx="300" cy="190" rx="46" ry="15" fill="none" stroke={WARM} strokeWidth="1.6" />
      </g>
      <path className="plate-draw" pathLength={1} style={v(2)} d="M40 424 L352 424" stroke={L(0.4)} strokeWidth="1.2" />
      <path className="plate-pop" style={v(4)} d="M346 418 L356 424 L346 430" fill="none" stroke={L(0.5)} strokeWidth="1.2" />
    </Plate>
  );
}

/* 04 · MediReels: frames of a short, a heartbeat, a narrated waveform */
function MediReelsPlate() {
  const rand = rng(5);
  const bars = Array.from({ length: 44 }, (_, i) => r1(4 + Math.abs(Math.sin(i * 0.55)) * 26 * (0.5 + rand())));
  return (
    <Plate n={4} label="MediReels plate">
      {[40, 126, 212, 298].map((x, i) => (
        <g key={x}>
          <rect className="plate-draw" pathLength={1} style={v(i)} x={x} y="170" width="66" height="112" rx="3" fill="none" stroke={L(0.38)} />
          {[0, 1, 2, 3].map((k) => (
            <g key={k} fill={L(0.25)}>
              <rect x={x + 6 + k * 16} y="154" width="7" height="8" rx="1.5" />
              <rect x={x + 6 + k * 16} y="290" width="7" height="8" rx="1.5" />
            </g>
          ))}
        </g>
      ))}
      <path
        className="plate-draw"
        pathLength={1}
        style={v(3)}
        d="M24 226 L150 226 L162 226 L174 190 L188 268 L202 168 L216 246 L228 226 L384 226"
        fill="none"
        stroke={A(1)}
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle className="plate-pop" style={v(6)} cx="202" cy="168" r="6" fill={WARM} />
      {bars.map((h, i) => (
        <rect
          key={i}
          className="plate-pop"
          style={v(2 + Math.floor(i / 8))}
          x={40 + i * 7.3}
          y={392 - h / 2}
          width="3"
          height={h}
          rx="1.5"
          fill={i > 16 && i < 28 ? A(0.85) : L(0.28)}
        />
      ))}
    </Plate>
  );
}

/* 05 · SpicyBytes: stores across a city, and a forecast with its band */
function SpicyBytesPlate() {
  const rand = rng(31);
  const stores = Array.from({ length: 90 }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    return { x: r1(200 + Math.cos(a) * d * 150), y: r1(160 + Math.sin(a) * d * 92), big: rand() > 0.9 };
  });
  const hist = [[64, 380], [104, 372], [144, 386], [184, 356], [224, 362], [254, 338]];
  const fcst = [[254, 338], [294, 320], [330, 312], [358, 294]];
  const line = (pts: number[][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
  return (
    <Plate n={5} label="SpicyBytes plate">
      <ellipse className="plate-draw" pathLength={1} style={v(0)} cx="200" cy="160" rx="160" ry="100" fill="none" stroke={L(0.18)} strokeDasharray="0" />
      {stores.map((s, i) => (
        <circle key={i} className="plate-pop" style={v(Math.floor(i / 15))} cx={s.x} cy={s.y} r={s.big ? 3.6 : 1.8} fill={s.big ? A(0.95) : L(0.4)} />
      ))}
      <line x1="56" x2="364" y1="404" y2="404" stroke={L(0.3)} />
      <line x1="56" x2="56" y1="282" y2="404" stroke={L(0.3)} />
      <path
        className="plate-pop"
        style={v(5)}
        d="M254 328 L294 302 L330 288 L358 266 L358 322 L330 336 L294 338 L254 348 Z"
        fill={A(0.14)}
      />
      <path className="plate-draw" pathLength={1} style={v(4)} d={line(hist)} fill="none" stroke={A(1)} strokeWidth="2.2" strokeLinejoin="round" />
      <path className="plate-pop" style={v(6)} d={line(fcst)} fill="none" stroke={L(0.7)} strokeWidth="1.6" strokeDasharray="4 5" />
      <circle className="plate-pop" style={v(8)} cx="358" cy="294" r="5.5" fill={WARM} />
    </Plate>
  );
}

/* 06 · Klìnic: a knowledge graph that resolves into a cross */
const CROSS: [number, number][] = [
  [200, 190],
  [146, 244],
  [254, 244],
  [200, 298],
];

function KlinicPlate() {
  const rand = rng(23);
  const nodes: [number, number, number][] = [];
  while (nodes.length < 46) {
    const x = 36 + rand() * 328;
    const y = 40 + rand() * 380;
    if (Math.hypot(x - 200, y - 244) < 104) continue;
    nodes.push([r1(x), r1(y), r1(1.6 + rand() * 2.6)]);
  }
  const links: string[] = [];
  nodes.forEach(([x, y], i) => {
    nodes
      .map(([x2, y2], j) => ({ j, d: Math.hypot(x2 - x, y2 - y) }))
      .filter((n) => n.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        if (j > i) links.push(`M${x} ${y}L${nodes[j][0]} ${nodes[j][1]}`);
      });
  });
  const spokes = [0, 7, 14, 21].map((n, i) => `M${CROSS[i][0]} ${CROSS[i][1]}L${nodes[n][0]} ${nodes[n][1]}`);
  return (
    <Plate n={6} label="Klìnic plate">
      {[78, 118, 158].map((r, i) => (
        <circle key={r} cx="200" cy="244" r={r} fill="none" stroke={A(0.22 - i * 0.05)} strokeDasharray="2 6" style={v(i)} />
      ))}
      <path className="plate-draw" pathLength={1} style={v(0)} d={links.join("")} fill="none" stroke={L(0.26)} strokeWidth="1" />
      <path className="plate-draw" pathLength={1} style={v(2)} d={spokes.join("")} fill="none" stroke={A(0.45)} strokeWidth="1" strokeDasharray="0" />
      {nodes.map(([x, y, r], i) => (
        <circle key={i} className="plate-pop" style={v(Math.floor(i / 6))} cx={x} cy={y} r={r} fill={i % 4 === 0 ? A(0.95) : L(0.6)} />
      ))}
      <g className="plate-pop" style={v(5)} stroke={A(1)} strokeWidth="3" strokeLinecap="round">
        <line x1="200" y1="190" x2="200" y2="298" />
        <line x1="146" y1="244" x2="254" y2="244" />
      </g>
      {CROSS.map(([x, y], i) => (
        <circle key={i} className="plate-pop" style={v(6 + i)} cx={x} cy={y} r="11" fill={GROUND} stroke={A(1)} strokeWidth="2.5" />
      ))}
      <circle className="plate-pop" style={v(10)} cx="200" cy="244" r="13" fill={WARM} />
    </Plate>
  );
}

/* ── Marks: the same language, at 48px ── */
function Mark({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill={GROUND} />
      {children}
    </svg>
  );
}

const MARKS: Record<string, React.ReactNode> = {
  "oasis-os": (
    <>
      {[6, 11, 16].map((r, i) => (
        <circle key={r} cx="29" cy="20" r={r} fill="none" stroke={A(0.9 - i * 0.28)} strokeWidth="1.4" />
      ))}
      <line x1="6" x2="42" y1="32" y2="32" stroke={L(0.4)} />
      <circle cx="16" cy="25" r="2.6" fill={WARM} />
    </>
  ),
  "revpoints-plus": (
    <>
      <circle cx="24" cy="24" r="16.5" fill="none" stroke={L(0.28)} strokeDasharray="1.5 3.2" />
      {[
        [24, 7.5, 1.6],
        [38.3, 15.8, 2],
        [38.3, 32.2, 2.4],
        [9.7, 32.2, 1.6],
        [9.7, 15.8, 1.3],
      ].map(([x, y, r]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={A(0.95)} />
      ))}
      <circle cx="24" cy="40.5" r="2.6" fill={WARM} />
      <circle cx="24" cy="24" r="10.5" fill={A(1)} />
      <circle cx="24" cy="24" r="10.5" fill="none" stroke={WARM} strokeWidth="1.4" />
      <g stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round">
        <line x1="24" y1="18.5" x2="24" y2="29.5" />
        <line x1="18.5" y1="24" x2="29.5" y2="24" />
      </g>
    </>
  ),
  "splat-space-diffusion": (
    <>
      <ellipse cx="20" cy="21" rx="12" ry="5" transform="rotate(-25 20 21)" fill={A(0.55)} />
      <ellipse cx="28" cy="27" rx="11" ry="4.5" transform="rotate(35 28 27)" fill="none" stroke={WARM} strokeWidth="1.4" />
      <ellipse cx="22" cy="31" rx="9" ry="3.5" transform="rotate(8 22 31)" fill={L(0.35)} />
    </>
  ),
  medireels: (
    <>
      <rect x="9" y="12" width="30" height="24" rx="2" fill="none" stroke={L(0.4)} />
      <polyline points="6,25 17,25 20,18 24,32 27,22 30,25 42,25" fill="none" stroke={A(1)} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="20" cy="18" r="2.2" fill={WARM} />
    </>
  ),
  spicybytes: (
    <>
      <polyline points="9,34 16,30 22,32 28,24" fill="none" stroke={A(1)} strokeWidth="2" strokeLinejoin="round" />
      <polyline points="28,24 34,20 39,15" fill="none" stroke={L(0.7)} strokeWidth="1.6" strokeDasharray="2.5 3" />
      <circle cx="39" cy="15" r="2.6" fill={WARM} />
      <line x1="8" x2="40" y1="38" y2="38" stroke={L(0.3)} />
    </>
  ),
  klinic: (
    <>
      <g stroke={A(1)} strokeWidth="2.2" strokeLinecap="round">
        <line x1="24" y1="12" x2="24" y2="36" />
        <line x1="12" y1="24" x2="36" y2="24" />
      </g>
      {[[24, 12], [12, 24], [36, 24], [24, 36]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="3.6" fill={GROUND} stroke={A(1)} strokeWidth="1.8" />
      ))}
      <circle cx="24" cy="24" r="4.2" fill={WARM} />
    </>
  ),
};

const PLATES: Record<string, () => React.ReactElement> = {
  "oasis-os": OasisPlate,
  "revpoints-plus": RevPointsPlate,
  "splat-space-diffusion": SplatPlate,
  medireels: MediReelsPlate,
  spicybytes: SpicyBytesPlate,
  klinic: KlinicPlate,
};

export function ProjectPoster({ id }: { id: string; active?: boolean }) {
  const P = PLATES[id];
  const hide = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.display = "none";
  };
  return (
    <div className="relative h-full w-full overflow-hidden bg-[hsl(var(--plate-ground))]">
      {P && <div className="absolute inset-0" aria-hidden="true"><P /></div>}
      {/* Phones show the original 4:5 cover. On desktop the frame matches the text column
          (about 1:1.5 to 1:2.2), so it uses a tall 900×2000 version: the original, untouched in
          the middle, with the scene extended above and below. Both are lazy, so only one loads. */}
      <Image
        src={`/images/project-covers/${id}.jpg`}
        alt=""
        fill
        sizes="90vw"
        className="relative z-10 object-cover lg:hidden"
        onError={hide}
      />
      <Image
        src={`/images/project-covers/${id}-tall.jpg`}
        alt=""
        fill
        sizes="40vw"
        className="relative z-10 hidden object-cover lg:block"
        onError={hide}
      />
      {id === "revpoints-plus" && (
        <Image
          src="/logos/revolut.svg"
          alt="Revolut logo"
          width={24}
          height={30}
          className="absolute left-5 top-5 z-20 h-7 w-6 brightness-0 invert drop-shadow-md"
        />
      )}
    </div>
  );
}

export function ProjectMark({ id }: { id: string }) {
  const body = MARKS[id];
  return body ? <Mark>{body}</Mark> : null;
}
