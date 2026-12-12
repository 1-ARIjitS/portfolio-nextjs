"use client";

import { useEffect, useRef } from "react";

const FX = "/fx/fx.js";

// The effect reads the site's theme through these (fx.js readPalette).
const colours = {
  "--fx-bg": "hsl(var(--background))",
  "--fx-surface": "hsl(var(--card))",
  "--fx-ink": "hsl(var(--foreground))",
  "--fx-muted": "hsl(var(--muted-foreground))",
  "--fx-accent": "hsl(var(--primary))",
} as React.CSSProperties;

/* A laser-scan point-cloud landscape heaving in slow waves under the hero (tasteskill's dot-terrain). It mounts
   once the page is idle, so it never delays the first paint; fx.js gives it a still frame under reduced motion
   and a CSS stand-in without WebGL. */
export default function HeroTerrain() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let api: { destroy(): void; setPalette(p: unknown): void } | null = null;
    let dead = false;

    const start = async () => {
      const fx = await import(/* webpackIgnore: true */ FX);
      if (dead) return;
      api = await fx.mount(el, "dot-terrain", {
        palette: fx.readPalette(el),
        params: { horizon: 0.5, spacing: 15, dot: 2.6, amplitude: 0.16, speed: 0.06, opacity: 0.8, fog: 0.5, haze: 0.25, calm: 0.85, calmX: 0.26, calmY: 0.5 },
        seed: 11,
      });
      if (dead) api?.destroy();
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const kick = () => (idle ? idle(start, { timeout: 2500 }) : setTimeout(start, 1200));
    if (document.readyState === "complete") kick();
    else addEventListener("load", kick, { once: true });

    // the layer stays click-through, so the hero hands it the pointer: the land ripples under it
    const host = el.parentElement;
    // a non-bubbling copy, so it never climbs back to the host and loops
    const relay = (e: PointerEvent) => {
      if (e.target === el) return;
      el.dispatchEvent(new PointerEvent(e.type, { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType }));
    };
    // touch: a tap sends rings out from the finger, which fade after a moment
    let fade = 0;
    const tap = (e: PointerEvent) => {
      el.dispatchEvent(new PointerEvent("pointermove", { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType }));
      clearTimeout(fade);
      fade = window.setTimeout(() => el.dispatchEvent(new PointerEvent("pointerleave")), 1800);
    };
    const fine = matchMedia("(pointer: fine)").matches;
    if (host && fine) {
      host.addEventListener("pointermove", relay, { passive: true });
      host.addEventListener("pointerleave", relay, { passive: true });
    } else if (host) host.addEventListener("pointerdown", tap, { passive: true });

    const theme = new MutationObserver(async () => {
      if (!api) return;
      const fx = await import(/* webpackIgnore: true */ FX);
      api.setPalette(fx.readPalette(el));
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      dead = true;
      removeEventListener("load", kick);
      host?.removeEventListener("pointermove", relay);
      host?.removeEventListener("pointerleave", relay);
      host?.removeEventListener("pointerdown", tap);
      clearTimeout(fade);
      theme.disconnect();
      api?.destroy();
    };
  }, []);

  return <div ref={ref} aria-hidden="true" style={colours} className="hero-terrain" />;
}
