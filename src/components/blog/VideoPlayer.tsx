"use client";

import { useEffect, useRef, useState } from "react";
import Monogram from "@/components/Monogram";
import { track } from "@/lib/track";

export interface VideoPlayerProps {
  name: string;
  /** the video for the light page, and the one for the dark page */
  light: string;
  dark: string;
  /** the words of the video's own opening card, with "|" where it breaks the line */
  title: string;
  length: string;
  label: string;
}

/** A video explainer behind its title card. The card is also the video's first frame, so pressing play changes nothing
    until it lifts. When the page changes theme the video changes with it and carries on from the same moment. */
export default function VideoPlayer({ name, light, dark, title, length, label }: VideoPlayerProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "on">("idle");

  /** Points the video at the file for the current theme; true if that was a change. */
  const load = () => {
    const file = document.documentElement.classList.contains("dark") ? dark : light;
    if (video.current!.src.endsWith(file)) return false;
    video.current!.src = file;
    return true;
  };

  const play = () => {
    setState("loading");
    track("video_start", { video_title: name });
    load();
    video.current!.play().catch(() => setState("idle"));
  };

  useEffect(() => {
    const follow = new MutationObserver(() => {
      const el = video.current!;
      const { currentTime, paused, src } = el;
      if (!src || !load()) return;
      el.currentTime = currentTime;
      if (!paused) el.play().catch(() => {});
    });
    follow.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => follow.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load() reads only the ref and the two addresses, which never change
  }, []);

  // whoever pressed play with the keyboard goes on with the video's own controls
  useEffect(() => {
    if (state === "on" && document.activeElement?.matches(".film-cover")) video.current!.focus({ preventScroll: true });
  }, [state]);

  return (
    <div className="film" data-state={state}>
      <video
        ref={video}
        controls={state === "on"}
        playsInline
        preload="metadata"
        aria-label={label}
        onPlay={() => document.querySelectorAll("video").forEach((other) => other !== video.current && other.pause())}
        onPlaying={() => setState("on")}
        onEnded={() => {
          setState("idle");
          track("video_complete", { video_title: name });
        }}
      />
      {/* pointing at the card already fetches the opening frames */}
      <button type="button" className="film-cover" onClick={play} onPointerEnter={load} onFocus={load}>
        <Monogram />
        <span className="film-title">
          {title.split("|").map((line) => (
            <span key={line} className="block">
              {line}{" "}
            </span>
          ))}
        </span>
        <span className="film-length">{length}</span>
        <svg viewBox="0 0 24 24" className="film-play" role="img" aria-label="Play">
          <path d="M7.5 4.2v15.6L19.8 12 7.5 4.2Z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
