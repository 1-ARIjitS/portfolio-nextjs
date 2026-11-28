"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import BlogCard from "./BlogCard";
import BlogSearch from "./BlogSearch";
import {
  buildBlogQueryString,
  filterBlogPosts,
  parseBlogFilters,
} from "@/lib/blog-filters";
import type { BlogFilters, BlogPostMeta, BlogTaxonomyOption } from "@/lib/blog";

interface BlogGridProps {
  posts: BlogPostMeta[];
  allTags: BlogTaxonomyOption[];
  allCategories: BlogTaxonomyOption[];
  initialFilters: BlogFilters;
}

const POSTS_PER_PAGE = 6;

export default function BlogGrid({
  posts,
  allTags,
  allCategories,
  initialFilters,
}: BlogGridProps) {
  const [filters, setFilters] = useState(initialFilters);
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);
  const isFirstRenderRef = useRef(true);
  const skipHistorySyncRef = useRef(false);
  const historyModeRef = useRef<"replace" | "push">("replace");

  useEffect(() => {
    skipHistorySyncRef.current = true;
    setFilters(initialFilters);
    setVisibleCount(POSTS_PER_PAGE);
  }, [initialFilters]);

  useEffect(() => {
    const syncFromHistory = () => {
      skipHistorySyncRef.current = true;
      setFilters(parseBlogFilters(new URLSearchParams(window.location.search)));
      setVisibleCount(POSTS_PER_PAGE);
    };

    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, []);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (skipHistorySyncRef.current) {
      skipHistorySyncRef.current = false;
      return;
    }

    const nextSearch = buildBlogQueryString(filters);
    const nextUrl = nextSearch
      ? `${window.location.pathname}?${nextSearch}`
      : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    if (currentUrl === nextUrl) return;

    if (historyModeRef.current === "push") {
      window.history.pushState({}, "", nextUrl);
    } else {
      window.history.replaceState({}, "", nextUrl);
    }
  }, [filters]);

  const updateFilters = (
    updater: (current: BlogFilters) => BlogFilters,
    historyMode: "replace" | "push" = "replace"
  ) => {
    historyModeRef.current = historyMode;
    setFilters((current) => updater(current));
    setVisibleCount(POSTS_PER_PAGE);
  };

  const filteredPosts = useMemo(
    () => filterBlogPosts(posts, filters),
    [filters, posts]
  );

  const hasFilters =
    filters.query.length > 0 ||
    Boolean(filters.category) ||
    filters.tags.length > 0;

  const leadPost = useMemo(() => {
    if (hasFilters) return null;
    return filteredPosts.find((p) => p.featured) ?? null;
  }, [filteredPosts, hasFilters]);

  const remainingPosts = useMemo(() => {
    if (!leadPost) return filteredPosts;
    return filteredPosts.filter((p) => p.slug !== leadPost.slug);
  }, [filteredPosts, leadPost]);

  const visiblePosts = remainingPosts.slice(0, visibleCount);
  const hasMore = visibleCount < remainingPosts.length;
  const currentSearch = buildBlogQueryString(filters);

  const handleQueryChange = (query: string) => {
    updateFilters((current) => ({ ...current, query }));
  };

  const handleCategoryChange = (category: string | null) => {
    updateFilters((current) => ({ ...current, category }), "push");
  };

  const handleTagToggle = (tag: string) => {
    updateFilters((current) => {
      const tags = current.tags.includes(tag)
        ? current.tags.filter((t) => t !== tag)
        : [...current.tags, tag];
      return { ...current, tags };
    }, "push");
  };

  const clearFilters = () => {
    updateFilters(
      () => ({
        query: "",
        category: null,
        tags: [],
      }),
      "push"
    );
  };

  return (
    <div className="space-y-8">
      <BlogSearch
        filters={filters}
        resultCount={filteredPosts.length}
        onQueryChange={handleQueryChange}
        onCategoryChange={handleCategoryChange}
        onTagToggle={handleTagToggle}
        onClearFilters={clearFilters}
        allTags={allTags}
        allCategories={allCategories}
      />

      {filteredPosts.length === 0 ? (
        <div className="surface-card border-dashed p-12 text-center flex flex-col items-center">
          <BookOpen
            className="h-7 w-7 text-muted-foreground mb-3"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h3 className="text-lg font-medium text-foreground mb-1">
            No matching articles
          </h3>
          <p className="text-sm text-muted-foreground mb-5 max-w-md">
            Adjust your search query, category, or topic filters to view other
            articles.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="btn-outline h-10"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {leadPost && (
            <BlogCard
              post={leadPost}
              currentSearch={currentSearch}
              variant="lead"
            />
          )}

          {visiblePosts.length > 0 && (
            <div className="grid md:grid-cols-2 gap-6">
              {visiblePosts.map((post) => (
                <BlogCard
                  key={post.slug}
                  post={post}
                  currentSearch={currentSearch}
                />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((prev) => prev + POSTS_PER_PAGE)
                }
                className="btn-outline"
              >
                Load more articles
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
