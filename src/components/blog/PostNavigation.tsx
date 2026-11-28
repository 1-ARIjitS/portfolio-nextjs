import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { getBackToBlogHref, getBlogPostHref } from "@/lib/blog-filters";

interface PostNavigationProps {
  prev: BlogPostMeta | null;
  next: BlogPostMeta | null;
  from?: string | null;
}

export default function PostNavigation({
  prev,
  next,
  from,
}: PostNavigationProps) {
  return (
    <div className="space-y-4">
      <div>
        <Link
          href={getBackToBlogHref(from)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to all articles
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {prev ? (
          <Link
            href={getBlogPostHref(prev.slug, from)}
            className="block group"
            prefetch
          >
            <div className="surface-card h-full p-5 transition-[border-color,transform] duration-150 ease-crisp group-hover:-translate-y-0.5">
              <span className="text-xs text-muted-foreground block mb-1.5">
                Previous article
              </span>
              <div className="flex items-start gap-2">
                <ArrowLeft
                  className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1 transition-colors"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="text-sm sm:text-base font-medium text-foreground group-hover:text-primary transition-colors leading-snug">
                  {prev.title}
                </span>
              </div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={getBlogPostHref(next.slug, from)}
            className="block group"
            prefetch
          >
            <div className="surface-card h-full p-5 text-right transition-[border-color,transform] duration-150 ease-crisp group-hover:-translate-y-0.5">
              <span className="text-xs text-muted-foreground block mb-1.5">
                Next article
              </span>
              <div className="flex items-start justify-end gap-2">
                <span className="text-sm sm:text-base font-medium text-foreground group-hover:text-primary transition-colors leading-snug">
                  {next.title}
                </span>
                <ArrowRight
                  className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1 transition-colors"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
