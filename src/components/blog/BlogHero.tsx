interface BlogHeroProps {
  totalPosts: number;
  filteredPosts: number;
  categoryCount: number;
  tagCount: number;
  hasActiveFilters: boolean;
}

export default function BlogHero({
  totalPosts,
  categoryCount,
  tagCount,
}: BlogHeroProps) {
  return (
    <header className="pb-8 border-b border-border">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-sm font-medium text-primary">
            Writing &amp; Engineering Notes
          </p>
          <h1 className="heading-xl text-foreground">Blogs</h1>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
            Deep dives on AI, machine learning, engineering, and career lessons
          </p>
        </div>

        <dl className="flex items-center gap-6 sm:gap-8 tabular-nums border-t lg:border-t-0 pt-4 lg:pt-0 border-border/70">
          <div>
            <dt className="text-xs text-muted-foreground">Articles</dt>
            <dd className="text-xl sm:text-2xl font-medium font-heading text-foreground mt-0.5">
              {totalPosts}
            </dd>
          </div>
          <div className="pl-6 sm:pl-8 border-l border-border">
            <dt className="text-xs text-muted-foreground">Categories</dt>
            <dd className="text-xl sm:text-2xl font-medium font-heading text-foreground mt-0.5">
              {categoryCount}
            </dd>
          </div>
          <div className="pl-6 sm:pl-8 border-l border-border">
            <dt className="text-xs text-muted-foreground">Topics</dt>
            <dd className="text-xl sm:text-2xl font-medium font-heading text-foreground mt-0.5">
              {tagCount}
            </dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
