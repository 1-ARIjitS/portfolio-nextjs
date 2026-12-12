"use client";

import { useEffect, useRef } from "react";

/* A soft light that follows the pointer across its parent and reveals a fine dot grid (styles: .spotlight in
   globals.css). It rests at its spot on touch screens and under reduced motion. */
export default function CursorSpotlight({ rest = [0.72, 0.3] }: { rest?: [number, number] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    const host = light?.parentElement;
    if (!light || !host) return;
    const set = (x: number, y: number) => {
      light.style.setProperty("--sx", `${(x * 100).toFixed(2)}%`);
      light.style.setProperty("--sy", `${(y * 100).toFixed(2)}%`);
    };
    set(rest[0], rest[1]);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;

    let tx = rest[0], ty = rest[1], cx = tx, cy = ty, raf = 0;
    const tick = () => {
      raf = 0;
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      set(cx, cy);
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      go();
    };
    const leave = () => { tx = rest[0]; ty = rest[1]; go(); };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [rest]);

  return <div ref={ref} className="spotlight" aria-hidden="true" />;
}
