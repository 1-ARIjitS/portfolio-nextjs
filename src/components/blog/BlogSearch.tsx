"use client";

import { categoryStyle } from "@/lib/category-colour";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlogFilters, BlogTaxonomyOption } from "@/lib/blog-types";

interface BlogSearchProps {
  filters: BlogFilters;
  resultCount: number;
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string | null) => void;
  onTagToggle: (tag: string) => void;
  onClearFilters: () => void;
  allTags: BlogTaxonomyOption[];
  allCategories: BlogTaxonomyOption[];
}

export default function BlogSearch({
  filters,
  resultCount,
  onQueryChange,
  onCategoryChange,
  onTagToggle,
  onClearFilters,
  allTags,
  allCategories,
}: BlogSearchProps) {
  const [showTags, setShowTags] = useState(filters.tags.length > 0);
  const activeFilterCount =
    (filters.query ? 1 : 0) +
    (filters.category ? 1 : 0) +
    filters.tags.length;

  return (
    <div className="surface-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search
            className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles, concepts, or tags"
            value={filters.query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="w-full h-11 pl-10 pr-10 rounded-lg border border-input bg-secondary/40 text-foreground placeholder-muted-foreground text-base sm:text-sm transition-[border-color,background-color] duration-150 focus:bg-background"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs sm:text-sm text-muted-foreground tabular-nums px-1">
            {resultCount} {resultCount === 1 ? "article" : "articles"}
          </span>

          {allTags.length > 0 && (
            <button
              type="button"
              onClick={() => setShowTags((prev) => !prev)}
              aria-expanded={showTags}
              className={cn(
                "inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs sm:text-sm font-medium transition-[background-color,border-color,color] duration-150",
                showTags || filters.tags.length > 0
                  ? "bg-secondary text-foreground border-foreground/25"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>Topics</span>
              {filters.tags.length > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-signal text-signal-foreground text-[11px] font-mono tabular-nums">
                  {filters.tags.length}
                </span>
              )}
            </button>
          )}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="h-9 px-3 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary/60 text-xs sm:text-sm font-medium transition-[background-color,color] duration-150"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Row */}
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/70">
        <span className="text-xs font-medium text-muted-foreground mr-1">
          Category
        </span>
        <button
          type="button"
          onClick={() => onCategoryChange(null)}
          aria-pressed={!filters.category}
          className={cn(
            "px-3 h-8 rounded-md text-xs sm:text-sm font-medium transition-[background-color,border-color,color] duration-150",
            !filters.category
              ? "bg-foreground text-background"
              : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
          )}
        >
          All
        </button>
        {allCategories.map((cat) => {
          const active = filters.category === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onCategoryChange(cat.slug)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 h-8 rounded-md text-xs sm:text-sm font-medium tabular-nums transition-[background-color,border-color,color] duration-150",
                active
                  ? "bg-foreground text-background"
                  : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              <span aria-hidden="true" className="cat-dot" style={categoryStyle(cat.label)} />
              {cat.label} ({cat.count})
            </button>
          );
        })}
      </div>

      {/* Expandable Topic Tags */}
      {showTags && allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-border/70">
          <span className="text-xs font-medium text-muted-foreground mr-1.5">
            Topics
          </span>
          {allTags.map((tag) => {
            const active = filters.tags.includes(tag.slug);
            return (
              <button
                key={tag.slug}
                type="button"
                onClick={() => onTagToggle(tag.slug)}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 h-7 rounded-md border text-xs font-mono transition-[background-color,border-color,color] duration-150",
                  active
                    ? "bg-signal text-signal-foreground border-signal"
                    : "bg-secondary/45 text-muted-foreground border-border hover:text-foreground hover:border-foreground/25"
                )}
              >
                <span>{tag.label}</span>
                <span className={active ? "opacity-85" : "opacity-60 tabular-nums"}>
                  {tag.count}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
