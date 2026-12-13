"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface Role {
  word: string;
  /** "a" or "an", as the role is spoken ("an AI Engineer", "an ML Engineer") */
  article: "a" | "an";
}

interface RoleHeadlineProps {
  roles: Role[];
  /** ms each role stays */
  hold?: number;
  /** entrance delay (ms) for each of the two lines */
  delays?: [number, number];
}

/** Height of one reel line, in em. Tall enough for descenders (g, p). */
const LINE = 1.16;

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/**
 * "I'm a / Data Scientist" as one piece, so the article always agrees with the
 * role on screen. The roles sit in one vertical strip that slides a full line at
 * a time inside a clipped window (never two words at once); the article fades
 * between "a" and "an" in step. Plays through once, settles on the first role,
 * replays on hover. Server render and reduced motion show the first role only.
 */
export default function RoleHeadline({ roles, hold = 1700, delays = [40, 90] }: RoleHeadlineProps) {
  const reel = [...roles, roles[0]];
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const timer = useRef<number | null>(null);
  const running = useRef(false);

  const play = useCallback(() => {
    if (running.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    running.current = true;
    let i = 0;
    const step = () => {
      i += 1;
      setAnimate(true);
      setIndex(i);
      if (i === roles.length) {
        // landed on the clone of the first role: snap back without motion
        timer.current = window.setTimeout(() => {
          setAnimate(false);
          setIndex(0);
          running.current = false;
        }, 720);
        return;
      }
      timer.current = window.setTimeout(step, hold);
    };
    timer.current = window.setTimeout(step, hold);
  }, [hold, roles.length]);

  useEffect(() => {
    const start = window.setTimeout(play, 600);
    return () => {
      window.clearTimeout(start);
      if (timer.current !== null) window.clearTimeout(timer.current);
      running.current = false;
    };
  }, [play]);

  const article = roles[index % roles.length].article;

  return (
    <span onPointerEnter={play}>
      {/* what assistive tech reads: the settled sentence */}
      <span className="sr-only">
        I&apos;m {roles[0].article} {roles[0].word}
      </span>

      <span className="line-mask" aria-hidden="true">
        <span className="enter-line" style={delay(delays[0])}>
          I&apos;m{" "}
          <span className="relative inline-grid align-baseline">
            {(["a", "an"] as const).map((a) => (
              <span
                key={a}
                className={cn(
                  "[grid-area:1/1] transition-opacity duration-200",
                  a === article ? "opacity-100" : "opacity-0"
                )}
              >
                {a}
              </span>
            ))}
          </span>
        </span>
      </span>

      <span className="line-mask" aria-hidden="true">
        <span className="enter-line" style={delay(delays[1])}>
          <span className="relative inline-block overflow-hidden align-top" style={{ height: `${LINE}em` }}>
            <span
              className={cn(
                "block text-signal will-change-transform",
                animate && "transition-transform [transition-duration:700ms] ease-crisp"
              )}
              style={{ transform: `translateY(${-index * LINE}em)` }}
            >
              {reel.map((r, i) => (
                <span
                  key={`${r.word}-${i}`}
                  className="block whitespace-nowrap"
                  style={{ height: `${LINE}em`, lineHeight: `${LINE}em` }}
                >
                  {r.word}
                </span>
              ))}
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
