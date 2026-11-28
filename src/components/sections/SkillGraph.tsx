"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { TechLogo } from "@/lib/tech-icons";
import { cn } from "@/lib/utils";
import {
  SKILL_CATEGORIES,
  SKILL_NODES,
  TOTAL_SKILLS,
  type CategoryId,
  type SkillNode,
} from "@/lib/skills";

/* ───────────────────────── Model ───────────────────────── */

const W = 1200;
const H = 780;
const TILE_W = 88; // button width (tile + label)
const TILE_TOP = 26; // tile centre from the button's top edge

const CAT_COLOR: Record<CategoryId, string> = {
  Programming: "var(--poster-cobalt)",
  "ML & AI": "var(--poster-coral)",
  "Data & Analytics": "var(--poster-ochre)",
  "Tools & Platforms": "var(--poster-sage)",
};

const ANCHOR: Record<CategoryId, [number, number]> = {
  Programming: [290, 205],
  "ML & AI": [890, 225],
  "Data & Analytics": [300, 580],
  "Tools & Platforms": [895, 585],
};

interface SimNode {
  id: string;
  cat: CategoryId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fixed: boolean;
}

interface Link {
  key: string;
  s: number;
  t: number;
  same: boolean;
}

const NODE_IDS = SKILL_CATEGORIES.flatMap((c) => c.skills);
const META: SkillNode[] = NODE_IDS.map((id) => SKILL_NODES.find((n) => n.id === id)!);
const INDEX = new Map(NODE_IDS.map((id, i) => [id, i]));

const LINKS: Link[] = (() => {
  const seen = new Set<string>();
  const out: Link[] = [];
  META.forEach((n, s) => {
    for (const id of n.connections) {
      const t = INDEX.get(id);
      if (t === undefined) continue;
      const key = [n.id, id].sort().join("--");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ key, s, t, same: META[t].category === n.category });
    }
  });
  return out;
})();

function seed(spread: number): SimNode[] {
  return SKILL_CATEGORIES.flatMap((cat) => {
    const [ax, ay] = ANCHOR[cat.id];
    const n = cat.skills.length;
    const cols = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    return cat.skills.map((id, i) => ({
      id,
      cat: cat.id,
      x: ax + ((i % cols) - (cols - 1) / 2) * spread,
      y: ay + (Math.floor(i / cols) - (rows - 1) / 2) * spread,
      vx: 0,
      vy: 0,
      fixed: false,
    }));
  });
}

/** One step: pull to the domain anchor, push apart, spring along links, no overlaps. */
function tick(nodes: SimNode[], alpha: number) {
  const N = nodes.length;
  for (const n of nodes) {
    if (n.fixed) continue;
    const [ax, ay] = ANCHOR[n.cat];
    n.vx += (ax - n.x) * 0.045 * alpha;
    n.vy += (ay - n.y) * 0.045 * alpha;
  }
  for (let i = 0; i < N; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < N; j++) {
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d2 = Math.max(dx * dx + dy * dy, 64);
      if (d2 > 90000) continue;
      const d = Math.sqrt(d2);
      const f = ((a.cat === b.cat ? 3600 : 2400) * alpha) / d2;
      const fx = (dx / d) * f;
      const fy = (dy / d) * f;
      if (!a.fixed) {
        a.vx -= fx;
        a.vy -= fy;
      }
      if (!b.fixed) {
        b.vx += fx;
        b.vy += fy;
      }
    }
  }
  for (const l of LINKS) {
    const a = nodes[l.s];
    const b = nodes[l.t];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    const rest = l.same ? 104 : 320;
    const k = l.same ? 0.05 : 0.0022;
    const f = (d - rest) * k * alpha;
    const fx = (dx / d) * f;
    const fy = (dy / d) * f;
    if (!a.fixed) {
      a.vx += fx;
      a.vy += fy;
    }
    if (!b.fixed) {
      b.vx -= fx;
      b.vy -= fy;
    }
  }
  for (const n of nodes) {
    if (n.fixed) {
      n.vx = 0;
      n.vy = 0;
      continue;
    }
    n.vx *= 0.6;
    n.vy *= 0.6;
    n.x += n.vx;
    n.y += n.vy;
  }
  /* tile + label are a box, not a circle: keep boxes apart on the cheaper axis */
  const GAP_X = 96;
  const GAP_Y = 88;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const ox = GAP_X - Math.abs(dx);
        const oy = GAP_Y - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const wa = a.fixed ? 0 : b.fixed ? 1 : 0.5;
        const wb = b.fixed ? 0 : a.fixed ? 1 : 0.5;
        if (ox / GAP_X < oy / GAP_Y) {
          const sx = dx >= 0 ? 1 : -1;
          a.x -= sx * ox * wa;
          b.x += sx * ox * wb;
        } else {
          const sy = dy >= 0 ? 1 : -1;
          a.y -= sy * oy * wa;
          b.y += sy * oy * wb;
        }
      }
    }
  }
  for (const n of nodes) {
    n.x = Math.min(W - 60, Math.max(60, n.x));
    n.y = Math.min(H - 56, Math.max(70, n.y));
  }
}

/** The resting layout, computed once with deterministic maths (same on server and client). */
const SETTLED: { x: number; y: number }[] = (() => {
  const ns = seed(100);
  let a = 1;
  for (let k = 0; k < 480; k++) {
    tick(ns, a);
    a = Math.max(a * 0.988, 0.02);
  }
  return ns.map((n) => ({ x: Math.round(n.x * 10) / 10, y: Math.round(n.y * 10) / 10 }));
})();

/** A soft territory: the rounded convex hull around a domain's tiles and labels. */
function territory(points: { x: number; y: number }[], pad = 58) {
  const ring: [number, number][] = [];
  for (const p of points) {
    for (let a = 0; a < 24; a++) {
      const t = (a / 24) * Math.PI * 2;
      ring.push([p.x + Math.cos(t) * pad, p.y + 12 + Math.sin(t) * pad * 0.9]);
    }
  }
  ring.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  const upper: [number, number][] = [];
  for (const pt of ring) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pt) <= 0) lower.pop();
    lower.push(pt);
  }
  for (let i = ring.length - 1; i >= 0; i--) {
    const pt = ring[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pt) <= 0) upper.pop();
    upper.push(pt);
  }
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  return {
    d: "M" + hull.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z",
    top: Math.min(...hull.map((h) => h[1])),
  };
}

const INITIAL_TERRITORY = Object.fromEntries(
  SKILL_CATEGORIES.map((cat) => [
    cat.id,
    territory(META.map((n, i) => ({ n, p: SETTLED[i] })).filter(({ n }) => n.category === cat.id).map(({ p }) => p)),
  ])
) as Record<CategoryId, { d: string; top: number }>;

/** A soft arc between two tiles, so links read as a woven graph rather than a hairball. */
function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const k = 0.12;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${(mx - (b.y - a.y) * k).toFixed(1)} ${(my + (b.x - a.x) * k).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

const freshNodes = () => seed(100).map((n, i) => ({ ...n, x: SETTLED[i].x, y: SETTLED[i].y }));

/* ───────────────────────── View ───────────────────────── */

type Drag =
  | { kind: "node"; i: number; ox: number; oy: number; moved: boolean; sx: number; sy: number }
  | { kind: "link"; l: number; lx: number; ly: number; moved: boolean; sx: number; sy: number }
  | { kind: "pan"; lx: number; ly: number }
  | null;

export default function SkillGraph() {
  const [selectedId, setSelectedId] = useState("Python");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId | "All">("All");
  const [grabbing, setGrabbing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const nodeEls = useRef<(HTMLButtonElement | null)[]>([]);
  const lineEls = useRef<(SVGPathElement | null)[]>([]);
  const hitEls = useRef<(SVGPathElement | null)[]>([]);
  const hullEls = useRef<Record<string, SVGPathElement | null>>({});
  const hullLabelEls = useRef<Record<string, HTMLDivElement | null>>({});

  const nodes = useRef<SimNode[]>(freshNodes());
  const alpha = useRef(0);
  const decay = useRef(0.965);
  const raf = useRef<number | null>(null);
  const view = useRef({ tx: 0, ty: 0, k: 1, s: 1 });
  const drag = useRef<Drag>(null);
  const suppressClick = useRef(false);

  /* write positions straight to the DOM */
  const paint = useCallback(() => {
    const ns = nodes.current;
    ns.forEach((n, i) => {
      const el = nodeEls.current[i];
      if (el) el.style.transform = `translate(${n.x - SETTLED[i].x}px, ${n.y - SETTLED[i].y}px)`;
    });
    LINKS.forEach((l, i) => {
      const a = ns[l.s];
      const b = ns[l.t];
      const d = curve(a, b);
      lineEls.current[i]?.setAttribute("d", d);
      hitEls.current[i]?.setAttribute("d", d);
    });
    for (const cat of SKILL_CATEGORIES) {
      const members = ns.filter((n) => n.cat === cat.id);
      const cx = members.reduce((s, n) => s + n.x, 0) / members.length;
      const cy = members.reduce((s, n) => s + n.y, 0) / members.length;
      const t = territory(members);
      const hull = hullEls.current[cat.id];
      if (hull) hull.setAttribute("d", t.d);
      const label = hullLabelEls.current[cat.id];
      if (label) label.style.transform = `translate(${cx}px, ${Math.max(t.top, 30)}px) translate(-50%, -50%)`;
    }
  }, []);

  const applyView = useCallback(() => {
    const v = view.current;
    if (viewRef.current) {
      viewRef.current.style.transform = `translate(${v.tx}px, ${v.ty}px) scale(${v.s * v.k})`;
    }
  }, []);

  const step = useCallback(() => {
    tick(nodes.current, alpha.current);
    alpha.current *= decay.current;
    paint();
    if (alpha.current > 0.004 || drag.current) {
      raf.current = requestAnimationFrame(step);
    } else {
      raf.current = null;
    }
  }, [paint]);

  const kick = useCallback(
    (a: number, d = 0.965) => {
      alpha.current = Math.max(alpha.current, a);
      decay.current = d;
      if (raf.current === null) raf.current = requestAnimationFrame(step);
    },
    [step]
  );

  /* fit the 1200 x 720 board to the container */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      view.current.s = el.clientWidth / W;
      applyView();
    });
    ro.observe(el);
    paint();
    return () => ro.disconnect();
  }, [applyView, paint]);

  /* the one entrance: bloom out of each domain's centre the first time it is seen */
  useEffect(() => {
    const el = containerRef.current;
    if (!el || el.offsetParent === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    const collapsed = seed(16);
    nodes.current.forEach((n, i) => {
      n.x = collapsed[i].x;
      n.y = collapsed[i].y;
    });
    paint();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          kick(1, 0.95);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [kick, paint]);

  useEffect(() => () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
  }, []);

  /* scrolling slides tiles under a resting cursor: never let that count as a hover */
  useEffect(() => {
    const clear = () => setHoveredId(null);
    window.addEventListener("scroll", clear, { passive: true });
    return () => window.removeEventListener("scroll", clear);
  }, []);

  /* ctrl / cmd + wheel zooms; plain wheel scrolls the page */
  const zoomAt = useCallback(
    (factor: number, px?: number, py?: number) => {
      const el = containerRef.current;
      if (!el) return;
      const v = view.current;
      const k2 = Math.min(2.2, Math.max(0.6, v.k * factor));
      const cx = px ?? el.clientWidth / 2;
      const cy = py ?? el.clientHeight / 2;
      const ratio = k2 / v.k;
      v.tx = cx - (cx - v.tx) * ratio;
      v.ty = cy - (cy - v.ty) * ratio;
      v.k = k2;
      applyView();
    },
    [applyView]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const toBoard = (clientX: number, clientY: number) => {
    const r = containerRef.current!.getBoundingClientRect();
    const v = view.current;
    return { x: (clientX - r.left - v.tx) / (v.s * v.k), y: (clientY - r.top - v.ty) / (v.s * v.k) };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Element;
    if (target.closest("[data-graph-ui]")) return;
    const nodeEl = target.closest<HTMLElement>("[data-node-index]");
    const linkEl = target.closest<SVGElement>("[data-link-index]");
    const p = toBoard(e.clientX, e.clientY);
    if (nodeEl) {
      const i = Number(nodeEl.dataset.nodeIndex);
      const n = nodes.current[i];
      n.fixed = true;
      drag.current = { kind: "node", i, ox: p.x - n.x, oy: p.y - n.y, moved: false, sx: e.clientX, sy: e.clientY };
    } else if (linkEl) {
      const l = Number(linkEl.dataset.linkIndex);
      const link = LINKS[l];
      nodes.current[link.s].fixed = true;
      nodes.current[link.t].fixed = true;
      drag.current = { kind: "link", l, lx: p.x, ly: p.y, moved: false, sx: e.clientX, sy: e.clientY };
    } else if (e.pointerType === "mouse" || e.pointerType === "pen") {
      drag.current = { kind: "pan", lx: e.clientX, ly: e.clientY };
    } else {
      return;
    }
    pointerId.current = e.pointerId;
    setGrabbing(true);
  };

  /* capture only once the pointer really moves, so plain clicks reach their buttons */
  const pointerId = useRef<number | null>(null);
  const capture = () => {
    if (pointerId.current === null) return;
    try {
      containerRef.current?.setPointerCapture(pointerId.current);
    } catch {
      /* synthetic or already-released pointer: dragging still works without capture */
    }
    pointerId.current = null;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === "pan") {
      capture();
      if (viewAnim.current !== null) {
        cancelAnimationFrame(viewAnim.current);
        viewAnim.current = null;
      }
      view.current.tx += e.clientX - d.lx;
      view.current.ty += e.clientY - d.ly;
      d.lx = e.clientX;
      d.ly = e.clientY;
      applyView();
      return;
    }
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) {
      d.moved = true;
      capture();
    }
    const p = toBoard(e.clientX, e.clientY);
    if (d.kind === "node") {
      const n = nodes.current[d.i];
      n.x = p.x - d.ox;
      n.y = p.y - d.oy;
    } else {
      const link = LINKS[d.l];
      const dx = p.x - d.lx;
      const dy = p.y - d.ly;
      for (const idx of [link.s, link.t]) {
        nodes.current[idx].x += dx;
        nodes.current[idx].y += dy;
      }
      d.lx = p.x;
      d.ly = p.y;
    }
    kick(0.32);
  };

  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === "node") {
      nodes.current[d.i].fixed = false;
      suppressClick.current = d.moved;
    } else if (d.kind === "link") {
      const link = LINKS[d.l];
      nodes.current[link.s].fixed = false;
      nodes.current[link.t].fixed = false;
    }
    drag.current = null;
    pointerId.current = null;
    setGrabbing(false);
    setHoveredId(null);
    kick(0.25);
  };

  /* glide the view to a target: used by domain focus, node focus and reset */
  const viewAnim = useRef<number | null>(null);
  const animateTo = useCallback(
    (t: { tx: number; ty: number; k: number }) => {
      if (viewAnim.current !== null) cancelAnimationFrame(viewAnim.current);
      const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stepView = () => {
        const v = view.current;
        v.tx += (t.tx - v.tx) * 0.14;
        v.ty += (t.ty - v.ty) * 0.14;
        v.k += (t.k - v.k) * 0.14;
        const done = Math.abs(t.tx - v.tx) + Math.abs(t.ty - v.ty) < 0.6 && Math.abs(t.k - v.k) < 0.002;
        if (instant || done) {
          v.tx = t.tx;
          v.ty = t.ty;
          v.k = t.k;
          applyView();
          viewAnim.current = null;
          return;
        }
        applyView();
        viewAnim.current = requestAnimationFrame(stepView);
      };
      viewAnim.current = requestAnimationFrame(stepView);
    },
    [applyView]
  );

  const focusBox = useCallback(
    (minX: number, maxX: number, minY: number, maxY: number, maxK = 2) => {
      const el = containerRef.current;
      if (!el) return;
      const s = view.current.s;
      const k = Math.min(maxK, 0.9 * Math.min(W / (maxX - minX), H / (maxY - minY)));
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      animateTo({ tx: el.clientWidth / 2 - cx * s * k, ty: el.clientHeight / 2 - cy * s * k, k });
    },
    [animateTo]
  );

  const focusCategory = useCallback(
    (id: CategoryId | "All") => {
      if (id === "All") {
        animateTo({ tx: 0, ty: 0, k: 1 });
        return;
      }
      const ms = nodes.current.filter((n) => n.cat === id);
      focusBox(
        Math.min(...ms.map((n) => n.x)) - 90,
        Math.max(...ms.map((n) => n.x)) + 90,
        Math.min(...ms.map((n) => n.y)) - 90,
        Math.max(...ms.map((n) => n.y)) + 90
      );
    },
    [animateTo, focusBox]
  );

  const chooseCategory = (id: CategoryId | "All") => {
    const next = activeCategory === id && id !== "All" ? "All" : id;
    setActiveCategory(next);
    focusCategory(next);
  };

  const reset = () => {
    setActiveCategory("All");
    animateTo({ tx: 0, ty: 0, k: 1 });
    nodes.current.forEach((n, i) => {
      n.x = SETTLED[i].x;
      n.y = SETTLED[i].y;
      n.vx = 0;
      n.vy = 0;
    });
    paint();
  };

  /* ── derived state for styling ── */
  const focusedId = hoveredId ?? selectedId;
  const focused = META[INDEX.get(focusedId) ?? 0];
  const neighbours = new Set<string>(focused.connections);
  for (const n of META) if (n.connections.includes(focused.id)) neighbours.add(n.id);
  const isHovering = hoveredId !== null && !grabbing;

  const selectSkill = (id: string) => {
    setSelectedId(id);
    const node = META[INDEX.get(id) ?? 0];
    if (activeCategory !== "All" && activeCategory !== node.category) setActiveCategory("All");
  };

  return (
    <div className="surface-card overflow-hidden">
      {/* Head */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border px-5 py-5 sm:px-8 sm:py-6">
        <h3 className="display-sm text-foreground">Skills &amp; Technologies</h3>
        <div
          className="-mx-1 flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar"
          role="group"
          aria-label="Filter skills by domain"
        >
          {(["All", ...SKILL_CATEGORIES.map((c) => c.id)] as const).map((id) => {
            const active = activeCategory === id;
            const count =
              id === "All" ? TOTAL_SKILLS : SKILL_CATEGORIES.find((c) => c.id === id)?.skills.length ?? 0;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => chooseCategory(id)}
                className={cn(
                  "inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[0.8125rem] transition-colors duration-150",
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {id !== "All" && (
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: `hsl(${CAT_COLOR[id]})` }}
                  />
                )}
                {id} <span className="figure opacity-60">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive board (lg and up) */}
      <div className="hidden p-3 lg:block xl:p-4">
        <div
          ref={containerRef}
          className={cn(
            "relative w-full select-none overflow-hidden rounded-[var(--radius)] bg-background",
            grabbing ? "cursor-grabbing" : "cursor-grab"
          )}
          style={{
            aspectRatio: `${W} / ${H}`,
            backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.07) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => setHoveredId(null)}
        >
          <div
            ref={viewRef}
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: W, height: H }}
          >
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="absolute inset-0 overflow-visible">
              {/* domain territories: soft shapes that hug each cluster */}
              {SKILL_CATEGORIES.map((cat) => {
                const dimmed = activeCategory !== "All" && activeCategory !== cat.id;
                const lit = !dimmed && (activeCategory === cat.id || focused.category === cat.id);
                return (
                  <path
                    key={cat.id}
                    ref={(el) => {
                      hullEls.current[cat.id] = el;
                    }}
                    d={INITIAL_TERRITORY[cat.id].d}
                    style={{
                      fill: `hsl(${CAT_COLOR[cat.id]} / ${dimmed ? 0.015 : lit ? 0.11 : 0.055})`,
                      stroke: `hsl(${CAT_COLOR[cat.id]} / ${dimmed ? 0.08 : lit ? 0.55 : 0.22})`,
                    }}
                    strokeWidth={1.25}
                    strokeLinejoin="round"
                    className="pointer-events-none transition-[fill,stroke] duration-300"
                  />
                );
              })}

              {/* links: a domain's own links in its colour; links across domains
                  appear only for the node in focus, so the graph never turns to a hairball */}
              {LINKS.map((l, i) => {
                const a = META[l.s];
                const b = META[l.t];
                const touches = a.id === focusedId || b.id === focusedId;
                const visible =
                  activeCategory === "All" || a.category === activeCategory || b.category === activeCategory;
                const shown = touches || l.same;
                const d = curve(SETTLED[l.s], SETTLED[l.t]);
                return (
                  <g key={l.key}>
                    <path
                      ref={(el) => {
                        lineEls.current[i] = el;
                      }}
                      d={d}
                      fill="none"
                      stroke={touches ? "hsl(var(--primary))" : `hsl(${CAT_COLOR[a.category]})`}
                      strokeWidth={touches ? 2.2 : 1.5}
                      strokeLinecap="round"
                      className={cn(
                        "pointer-events-none transition-[stroke-opacity] duration-200",
                        touches && isHovering && "edge-flow"
                      )}
                      strokeOpacity={
                        touches ? 0.95 : !l.same ? 0 : isHovering ? 0.12 : !visible ? 0.06 : 0.45
                      }
                    />
                    <path
                      ref={(el) => {
                        hitEls.current[i] = el;
                      }}
                      data-link-index={i}
                      d={d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={14}
                      className={shown ? "cursor-move" : "pointer-events-none"}
                      style={{ touchAction: "none" }}
                    />
                  </g>
                );
              })}
            </svg>

            {/* domain names ride the top of each territory; click to focus */}
            {SKILL_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              const dimmed = activeCategory !== "All" && !active;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-graph-ui
                  ref={(el) => {
                    hullLabelEls.current[cat.id] = el as unknown as HTMLDivElement;
                  }}
                  onClick={() => chooseCategory(cat.id)}
                  aria-pressed={active}
                  aria-label={`Focus ${cat.id}`}
                  className={cn(
                    "absolute left-0 top-0 z-30 inline-flex items-center gap-2 whitespace-nowrap rounded-full border bg-card px-3.5 py-1 shadow-subtle transition-[opacity,background-color] duration-200 hover:bg-secondary",
                    dimmed ? "opacity-30" : "opacity-100"
                  )}
                  style={{
                    borderColor: `hsl(${CAT_COLOR[cat.id]} / ${active ? 1 : 0.55})`,
                    transform: `translate(${ANCHOR[cat.id][0]}px, ${Math.max(INITIAL_TERRITORY[cat.id].top, 30)}px) translate(-50%, -50%)`,
                  }}
                >
                  <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: `hsl(${CAT_COLOR[cat.id]})` }} />
                  <span className="font-[family-name:var(--font-display)] text-[1.125rem] text-foreground">
                    {cat.id}
                  </span>
                </button>
              );
            })}

            {/* nodes */}
            {META.map((node, i) => {
              const isFocused = focusedId === node.id;
              const isNeighbour = neighbours.has(node.id);
              const inCat = activeCategory === "All" || node.category === activeCategory;
              const dimmed = !inCat || (isHovering && !isFocused && !isNeighbour);
              return (
                <button
                  key={node.id}
                  ref={(el) => {
                    nodeEls.current[i] = el;
                  }}
                  type="button"
                  data-node-index={i}
                  data-skill-node={node.id}
                  aria-pressed={selectedId === node.id}
                  aria-label={`${node.label}, ${node.category}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse" && !drag.current) setHoveredId(node.id);
                  }}
                  onPointerLeave={() => {
                    if (!drag.current) setHoveredId(null);
                  }}
                  onFocus={() => setSelectedId(node.id)}
                  onDoubleClick={() => {
                    const n = nodes.current[i];
                    focusBox(n.x - 240, n.x + 240, n.y - 170, n.y + 170, 1.8);
                  }}
                  onClick={() => {
                    if (suppressClick.current) {
                      suppressClick.current = false;
                      return;
                    }
                    selectSkill(node.id);
                  }}
                  style={
                    {
                      left: SETTLED[i].x - TILE_W / 2,
                      top: SETTLED[i].y - TILE_TOP,
                      width: TILE_W,
                      touchAction: "none",
                      "--c": CAT_COLOR[node.category],
                    } as React.CSSProperties
                  }
                  className={cn(
                    "group absolute flex cursor-grab flex-col items-center gap-1.5 transition-opacity duration-200 active:cursor-grabbing",
                    isFocused ? "z-20" : "z-10",
                    dimmed ? "opacity-25" : "opacity-100"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-[52px] w-[52px] items-center justify-center rounded-[16px] border-[1.5px] bg-card transition-[box-shadow,border-color,transform] duration-200 ease-crisp group-hover:scale-105",
                      isFocused
                        ? "border-[hsl(var(--c))] shadow-[0_0_0_6px_hsl(var(--c)/0.18),0_16px_30px_-16px_hsl(var(--shadow)/0.6)]"
                        : isNeighbour
                          ? "border-[hsl(var(--c)/0.8)] shadow-[0_10px_24px_-16px_hsl(var(--shadow)/0.5)]"
                          : "border-[hsl(var(--c)/0.4)] shadow-[0_6px_16px_-12px_hsl(var(--shadow)/0.4)]"
                    )}
                  >
                    <TechLogo name={node.label} size={26} />
                  </span>
                  <span
                    className={cn(
                      "max-w-full truncate rounded-full bg-card px-2 py-0.5 text-[0.75rem] leading-tight",
                      isFocused ? "font-semibold text-foreground" : isNeighbour ? "font-medium text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* controls */}
          <div data-graph-ui className="absolute bottom-4 right-4 flex gap-1.5">
            <button type="button" onClick={() => zoomAt(1.2)} className="btn-icon h-10 w-10 bg-card" aria-label="Zoom in">
              <Plus strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => zoomAt(1 / 1.2)} className="btn-icon h-10 w-10 bg-card" aria-label="Zoom out">
              <Minus strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button type="button" onClick={reset} className="btn-icon h-10 w-10 bg-card" aria-label="Reset layout">
              <RotateCcw strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Below lg: grouped logo list */}
      <div className="space-y-7 px-5 pb-2 pt-6 sm:px-8 lg:hidden">
        {SKILL_CATEGORIES.filter((c) => activeCategory === "All" || c.id === activeCategory).map((category) => (
          <div key={category.id}>
            <h4 className="flex items-center gap-2.5 font-[family-name:var(--font-display)] text-[1.25rem] text-foreground">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: `hsl(${CAT_COLOR[category.id]})` }}
              />
              {category.id}
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-2 xs:grid-cols-3 md:grid-cols-4">
              {category.skills.map((skill) => {
                const active = focusedId === skill;
                const related = neighbours.has(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => selectSkill(skill)}
                    aria-pressed={active}
                    className={cn(
                      "flex min-h-[48px] items-center gap-2.5 rounded-[12px] border px-3 text-left text-[0.8125rem] transition-colors duration-150",
                      active
                        ? "border-primary bg-primary/[0.07] font-medium text-foreground"
                        : related
                          ? "border-primary/40 text-foreground"
                          : "border-border text-muted-foreground"
                    )}
                  >
                    <TechLogo name={skill} size={20} />
                    <span className="truncate">{skill}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Detail */}
      <div
        className="mt-3 grid gap-4 border-t border-border bg-secondary/50 px-5 py-5 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-8"
        aria-live="polite"
      >
        <div className="flex items-start gap-4">
          <span
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-[14px] border-[1.5px] bg-card"
            style={{ borderColor: `hsl(${CAT_COLOR[focused.category]} / 0.7)` }}
          >
            <TechLogo name={focused.label} size={26} />
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="font-[family-name:var(--font-display)] text-[1.5rem] leading-tight text-foreground">
                {focused.label}
              </span>
              <span className="text-[0.8125rem] text-muted-foreground">{focused.category}</span>
            </p>
            <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted-foreground">{focused.summary}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[0.8125rem] text-muted-foreground">Links</span>
          {focused.connections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => selectSkill(id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[0.8125rem] text-foreground/85 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-primary/60"
            >
              <TechLogo name={id} size={15} />
              <span>{id}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
