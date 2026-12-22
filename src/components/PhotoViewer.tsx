"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Photo, { type PhotoName } from "@/components/Photo";

export interface Shot {
  name: PhotoName;
  ratio: number;
  event: string;
  alt: string;
}

/** The wall of prints. Pressing one grows it to fill the window; arrows move on, Escape or a click puts it back. */
export default function PhotoViewer({ photos, children }: { photos: Shot[]; children: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const isOpen = open !== null;

  /** Moves the enlarged photo between its print on the wall and its place in the window. */
  const fly = (i: number, direction: PlaybackDirection) => {
    const from = wall.current!.children[i].getBoundingClientRect();
    const to = frame.current!.getBoundingClientRect();
    return frame.current!.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: "none" }],
      {
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        direction,
        fill: "both",
      }
    ).finished;
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    dialog.current!.showModal();
    fly(open, "normal");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- flies once on opening, not on every next photo
  }, [isOpen]);

  const close = async () => {
    const { dataset } = dialog.current!;
    if ("closing" in dataset) return;
    dataset.closing = "";
    await fly(open!, "reverse");
    delete dataset.closing;
    dialog.current!.close();
    setOpen(null);
  };

  const onWallClick = (e: MouseEvent) => {
    const shot = (e.target as Element).closest(".shot");
    if (shot) setOpen([...wall.current!.children].indexOf(shot));
  };
  const step = (by: number) => {
    frame.current!.getAnimations().forEach((animation) => animation.cancel());
    setOpen((open! + by + photos.length) % photos.length);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const photo = isOpen ? photos[open] : null;

  return (
    <>
      <div ref={wall} className="wall" onClick={onWallClick}>
        {children}
      </div>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label={photo?.event}
        onClick={close}
        onKeyDown={onKeyDown}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {photo && (
          <>
            <div
              ref={frame}
              className="viewer-photo"
              style={
                {
                  "--ratio": photo.ratio,
                  // the print already on the page stands in until the large file arrives
                  backgroundImage: `url(${wall.current?.children[open!].querySelector("img")?.currentSrc})`,
                } as CSSProperties
              }
            >
              <Photo key={photo.name} name={photo.name} alt={photo.alt} sizes="100vw" priority />
            </div>
            <div className="viewer-bar" onClick={(e) => e.stopPropagation()}>
              <p>{photo.event}</p>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="icon-link">
                <ChevronLeft className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="icon-link">
                <ChevronRight className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button type="button" onClick={close} aria-label="Close" className="icon-link">
                <X className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
