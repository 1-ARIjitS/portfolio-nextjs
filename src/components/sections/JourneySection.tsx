"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// In route order; must match CITIES in public/fx/journey-globe/effect.js.
const stops = [
  { city: "Bhubaneswar", country: "India", what: "Home" },
  { city: "Fredericton", country: "Canada", what: "Deep Learning Researcher, University of New Brunswick" },
  { city: "Brussels", country: "Belgium", what: "MS in Computer Science, ULB · Open source at MobilityDB" },
  { city: "Barcelona", country: "Spain", what: "MS in BDMA, Universitat Politècnica de Catalunya" },
  { city: "Paris", country: "France", what: "MS in Data Science and AI, CentraleSupélec · Data Scientist, CFM" },
  { city: "Dubai", country: "UAE", what: "Data Scientist, Revolut" },
];

// The globe reads the site's theme through these (fx.js readPalette).
const globeColours = {
  "--fx-bg": "hsl(var(--background))",
  "--fx-surface": "hsl(var(--card))",
  "--fx-ink": "hsl(var(--foreground))",
  "--fx-muted": "hsl(var(--muted-foreground))",
  "--fx-accent": "hsl(var(--primary))",
} as React.CSSProperties;

const FX = "/fx/fx.js";

export default function JourneySection() {
  const globe = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = globe.current;
    if (!el) return;
    let api: { destroy(): void; setPalette(p: unknown): void } | null = null;
    let dead = false;

    // WebGL only once the section is near the screen; fx.js pauses it again off screen
    const io = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || api) return;
      io.disconnect();
      const fx = await import(/* webpackIgnore: true */ FX);
      if (dead) return;
      api = await fx.mount(el, "journey-globe", {
        palette: fx.readPalette(el),
        params: { arcs: 6.2, size: 0.74, spacing: 5.5, dot: 1.1, speed: 3.5, calm: 0, glow: 0.6 },
        seed: 7,
      });
    }, { rootMargin: "300px 0px" });
    io.observe(el);

    const onStop = (e: Event) => setActive((e as CustomEvent<number>).detail);
    el.addEventListener("journeystop", onStop);

    // follow the light/dark switch
    const theme = new MutationObserver(async () => {
      if (!api) return;
      const fx = await import(/* webpackIgnore: true */ FX);
      api.setPalette(fx.readPalette(el));
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      dead = true;
      io.disconnect();
      theme.disconnect();
      el.removeEventListener("journeystop", onStop);
      api?.destroy();
    };
  }, []);

  return (
    <section id="journey" aria-labelledby="journey-title" className="section">
      <div className="wrap">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="label">The route</p>
            <h2 id="journey-title" className="display-lg mt-4 text-foreground">
              Six cities, six countries
            </h2>
            <p className="mt-5 max-w-[34rem] text-[1.0625rem] leading-[1.7] text-foreground/75">
              From deep learning research in Canada, through a master&apos;s across three European
              universities, to data science at Revolut in Dubai.
            </p>

            <ol className="mt-9 border-t border-border">
              {stops.map((s, i) => (
                <li
                  key={s.city}
                  aria-current={active === i ? "step" : undefined}
                  className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 border-b border-border py-3.5"
                >
                  <span
                    className={cn(
                      "figure pt-[0.2em] text-[0.8125rem] transition-colors duration-300",
                      active === i ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span
                      className={cn(
                        "block text-[1.0625rem] transition-colors duration-300",
                        active === -1 || active === i ? "text-foreground" : "text-foreground/55"
                      )}
                    >
                      {s.city}
                      <span className="text-muted-foreground">, {s.country}</span>
                    </span>
                    <span className="mt-0.5 block text-[0.875rem] leading-relaxed text-muted-foreground">
                      {s.what}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7">
            {/* Decorative: the list beside it carries the same route as text */}
            <div
              ref={globe}
              aria-hidden="true"
              style={globeColours}
              className="relative mx-auto aspect-square w-full max-w-[640px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
