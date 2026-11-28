export default function BlogLoading() {
  return (
    <div className="min-h-screen bg-background pt-24 pb-20 sm:pt-28 sm:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="pb-8 border-b border-border space-y-4">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="h-11 w-full max-w-md animate-pulse rounded-lg bg-muted" />
          <div className="h-5 w-full max-w-xl animate-pulse rounded bg-muted" />
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-8 w-20 animate-pulse rounded-md bg-muted"
              />
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-card p-5 space-y-4"
            >
              <div className="aspect-[16/9] w-full animate-pulse rounded-lg bg-muted" />
              <div className="h-6 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
