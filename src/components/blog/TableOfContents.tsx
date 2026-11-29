"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlogHeading } from "@/lib/blog";

interface TableOfContentsProps {
  headings: BlogHeading[];
}

/* The article skips off-screen layout on first paint (globals.css); lay it all out
   before any anchor scroll so jumps use real block heights, not placeholders. */
const settleArticle = () =>
  document.querySelector("article.prose-katex")?.setAttribute("data-settled", "");

export default function TableOfContents({ headings }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (window.location.hash) {
      settleArticle();
      document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
      return;
    }
    const timer = setTimeout(settleArticle, 300);
    return () => clearTimeout(timer);
  }, []);

  const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActiveId(entry.target.id);
      }
    });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      rootMargin: "-90px 0px -75% 0px",
      threshold: 0,
    });

    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings, handleObserver]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      settleArticle();
      el.scrollIntoView({ behavior: "smooth" });
      setMobileOpen(false);
    }
  };

  if (headings.length === 0) return null;

  return (
    <nav className="surface-card p-5" aria-label="Table of contents">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/70">
        <div className="flex items-center gap-2">
          <List
            className="h-4 w-4 text-primary"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-foreground">Contents</span>
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            ({headings.length})
          </span>
        </div>

        <button
          type="button"
          className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground min-h-[36px] px-2"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? "Hide" : "Show"}
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-150",
              mobileOpen && "rotate-180"
            )}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        className={cn(
          "pt-3 space-y-1",
          mobileOpen ? "block" : "hidden lg:block"
        )}
      >
        {headings.map((heading) => {
          const isActive = activeId === heading.id;
          return (
            <button
              key={heading.id}
              type="button"
              onClick={() => scrollToHeading(heading.id)}
              className={cn(
                "block w-full text-left py-1.5 border-l-2 transition-[color,border-color] duration-150 text-sm",
                heading.level === 3 ? "pl-5" : "pl-3",
                isActive
                  ? "border-primary text-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
              )}
            >
              {heading.text}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
