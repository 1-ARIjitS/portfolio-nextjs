"use client";

import { useEffect, useRef } from "react";

/* The hero as a field of dots floating on water. A 2D wave equation runs on a grid behind the dots; the
   pointer (or a dragging finger) pushes the surface along its path, so moving it leaves a wake that spreads,
   crosses itself and settles. Each dot rides the surface: it shifts with the slope, swells and brightens on
   crests, and the highest crests take the accent. Canvas 2D, started once the page is idle, paused off screen;
   under reduced motion it draws one still frame. */

const DOT = 19; // dot pitch, CSS px
const CELL = 9.5; // simulation cell, CSS px (two per dot)
const DAMP = 0.986; // how fast waves die out
const NAV = 120; // keep clear of the navigation bar (CSS px)

function cssColour(el: HTMLElement, value: string) {
  el.style.color = value;
  const c = getComputedStyle(el).color;
  el.style.color = "";
  return c;
}

function sprite(colour: string, size = 32) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = colour;
  g.beginPath();
  g.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
  g.fill();
  return c;
}

export default function HeroField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    const section = host?.parentElement;
    if (!host || !section) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 900ms ease";
    host.append(canvas);
    const ctx = canvas.getContext("2d")!;

    let W = 0, H = 0, dpr = 1, cols = 0, rows = 0;
    let cur = new Float32Array(0), prev = new Float32Array(0);
    let ink: HTMLCanvasElement, acc: HTMLCanvasElement;
    const paint = () => {
      ink = sprite(cssColour(host, "hsl(var(--foreground))"));
      acc = sprite(cssColour(host, "hsl(var(--primary))"));
    };

    const resize = () => {
      const r = section.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      cols = Math.ceil(W / CELL) + 2;
      rows = Math.ceil(H / CELL) + 2;
      cur = new Float32Array(cols * rows);
      prev = new Float32Array(cols * rows);
    };

    // push the water down around (x, y), CSS px
    const push = (x: number, y: number, amount: number) => {
      const cx = Math.round(x / CELL), cy = Math.round(y / CELL);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const gx = cx + dx, gy = cy + dy;
        if (gx < 1 || gy < 1 || gx >= cols - 1 || gy >= rows - 1) continue;
        const f = Math.exp(-(dx * dx + dy * dy) / 2.2);
        cur[gy * cols + gx] += amount * f;
      }
    };

    const step = () => {
      for (let y = 1; y < rows - 1; y++) {
        const o = y * cols;
        for (let x = 1; x < cols - 1; x++) {
          const i = o + x;
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - cols] + cur[i + cols]) * 0.5 - prev[i]) * DAMP;
        }
      }
      const t = cur; cur = prev; prev = t;
    };

    const draw = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const t = time / 1000;
      // the quiet zone under the words: left column on desktop, upper text block on phones
      const wide = W >= 1024;
      const qx = wide ? W * 0.3 : W * 0.5, qy = wide ? H * 0.42 : H * 0.28, qr = wide ? W * 0.3 : W * 0.55;
      for (let py = DOT / 2; py < H; py += DOT) {
        const top = Math.min(1, Math.max(0, (py - NAV) / 90));
        if (top <= 0) continue;
        for (let px = DOT / 2; px < W; px += DOT) {
          const gx = Math.min(cols - 2, Math.max(1, Math.round(px / CELL)));
          const gy = Math.min(rows - 2, Math.max(1, Math.round(py / CELL)));
          const i = gy * cols + gx;
          const h = Math.tanh(cur[i] * 1.6);
          const sx = cur[i + 1] - cur[i - 1], sy = cur[i + cols] - cur[i - cols];
          const swell = 0.5 * Math.sin(px * 0.0055 + t * 0.5) * Math.sin(py * 0.007 - t * 0.38);
          const lift = h + swell * 0.35;
          const dq = Math.hypot(px - qx, py - qy) / qr;
          const quiet = 1 - 0.55 * Math.max(0, 1 - dq * dq);
          const side = Math.min(1, px / 60, (W - px) / 60);
          const a = (0.17 + 0.85 * Math.abs(h) + 0.08 * swell) * quiet * top * side;
          if (a < 0.02) continue;
          const r = 1.15 * (1 + 1.1 * Math.max(lift, -0.5));
          const x = px + Math.max(-7, Math.min(7, sx * 9)), y = py + Math.max(-7, Math.min(7, sy * 9));
          ctx.globalAlpha = Math.min(1, a);
          ctx.drawImage(h > 0.32 ? acc : ink, x - r, y - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
    };

    // pointer and touch: push the water along the path, harder when moving faster
    let lx = -1, ly = -1;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.buttons === 0 && e.type === "pointermove") return;
      const r = section.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (lx < 0) { lx = x; ly = y; }
      const d = Math.hypot(x - lx, y - ly), n = Math.max(1, Math.ceil(d / CELL));
      const amount = Math.min(9, 1.6 + d * 0.13);
      for (let k = 1; k <= n; k++) push(lx + ((x - lx) * k) / n, ly + ((y - ly) * k) / n, -amount / Math.sqrt(n));
      lx = x; ly = y;
    };
    const leave = () => { lx = ly = -1; };

    let raf = 0, last = 0, acc_ = 0, visible = true, running = false;
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) { running = false; return; }
      acc_ += Math.min(64, now - (last || now));
      last = now;
      let steps = 0;
      while (acc_ >= 16.6 && steps < 3) { step(); acc_ -= 16.6; steps++; }
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!running && !reduced) { running = true; last = 0; raf = requestAnimationFrame(frame); } };

    let ro: ResizeObserver | null = null, io: IntersectionObserver | null = null, theme: MutationObserver | null = null;
    const init = () => {
      paint();
      resize();
      draw(0);
      canvas.style.opacity = "1";
      if (reduced) return;
      ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
      ro.observe(section);
      io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });
      io.observe(section);
      theme = new MutationObserver(paint);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      section.addEventListener("pointermove", move, { passive: true });
      section.addEventListener("pointerdown", move, { passive: true });
      section.addEventListener("pointerleave", leave, { passive: true });
      section.addEventListener("pointerup", leave, { passive: true });
      document.addEventListener("visibilitychange", start);
      start();
    };

    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const kick = () => (idle ? idle(init, { timeout: 2000 }) : setTimeout(init, 800));
    if (document.readyState === "complete") kick();
    else addEventListener("load", kick, { once: true });

    return () => {
      removeEventListener("load", kick);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      theme?.disconnect();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerdown", move);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointerup", leave);
      document.removeEventListener("visibilitychange", start);
      canvas.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="hero-field" />;
}
