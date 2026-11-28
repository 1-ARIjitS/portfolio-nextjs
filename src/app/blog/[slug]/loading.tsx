export default function BlogPostLoading() {
  return (
    <div className="min-h-screen bg-background pt-24 pb-20 sm:pt-28 sm:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-9 w-32 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-48 animate-pulse rounded bg-muted" />
        </div>

        <div className="pb-8 mb-10 border-b border-border space-y-4">
          <div className="flex gap-3">
            <div className="h-6 w-20 animate-pulse rounded-md bg-muted" />
            <div className="h-6 w-28 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-12 w-full max-w-2xl animate-pulse rounded-lg bg-muted" />
          <div className="h-5 w-full max-w-xl animate-pulse rounded bg-muted" />
          <div className="flex items-center gap-3 pt-2">
            <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
            <div className="space-y-1.5">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="h-3 w-36 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-8 space-y-4 order-2 lg:order-1">
            {[...Array(8)].map((_, index) => (
              <div
                key={index}
                className="h-4 animate-pulse rounded bg-muted"
                style={{ width: `${65 + ((index * 7) % 30)}%` }}
              />
            ))}
            <div className="my-6 h-48 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="lg:col-span-4 order-1 lg:order-2">
            <div className="h-56 animate-pulse rounded-xl border border-border bg-card" />
          </div>
        </div>
      </div>
    </div>
  );
}
