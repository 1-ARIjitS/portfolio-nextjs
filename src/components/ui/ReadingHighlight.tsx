"use client";

import { useEffect, useRef } from "react";

/* The text inside lights from grey to ink word by word as it crosses the screen (styles: .rh-on in globals.css).
   The server HTML is the plain text, so it reads fully without script; reduced motion leaves it untouched.
   Words are wrapped in the browser after mount, so only pass static children. */
export default function ReadingHighlight({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words: HTMLSpanElement[] = [];
    const wrap = (node: Node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType !== Node.TEXT_NODE) { wrap(child); continue; }
        const frag = document.createDocumentFragment();
        for (const part of (child.textContent ?? "").split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          const w = document.createElement("span");
          w.className = "rh-w";
          w.textContent = part;
          frag.append(w);
          words.push(w);
        }
        child.replaceWith(frag);
      }
    };
    // effects can run twice (React dev): wrap once, then reuse the spans
    if (root.classList.contains("rh-on")) words.push(...root.querySelectorAll<HTMLSpanElement>(".rh-w"));
    else wrap(root);
    root.classList.add("rh-on");

    let lit = -1, raf = 0;
    const update = () => {
      raf = 0;
      const r = root.getBoundingClientRect(), start = innerHeight * 0.85, end = innerHeight * 0.4;
      const t = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end + r.height)));
      const k = Math.round(t * words.length);
      if (k === lit) return;
      lit = k;
      words.forEach((w, i) => w.classList.toggle("is-on", i < k));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
