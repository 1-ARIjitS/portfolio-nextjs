import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(date)
  );

/** Category, date and reading time, the same everywhere an article is named: below each other, or in a line on a card. */
export function PostFacts({ post }: { post: BlogPostMeta }) {
  return (
    <p className="small facts">
      <span>{post.category}</span> <time dateTime={post.date}>{formatDate(post.date)}</time>{" "}
      <span>{post.readingTime} min read</span>
    </p>
  );
}

/** One article in a grid; the link covers the whole card. */
export default function PostCard({ post, label }: { post: BlogPostMeta; label?: string }) {
  return (
    <article className="card">
      <div className={`flex items-start justify-between gap-4 ${label ? "mb-8" : ""}`}>
        {label ? <p className="small">{label}</p> : <PostFacts post={post} />}
        <ArrowRight className="nudge h-6 w-6 shrink-0" strokeWidth={1.25} aria-hidden="true" />
      </div>
      <h2 className={label ? "heading" : "heading-xl"}>
        <Link href={`/blog/${post.slug}`} className="cover-link">
          {post.title}
        </Link>
      </h2>
      {!label && <p className="max-w-[40rem] text-muted-foreground">{post.description}</p>}
    </article>
  );
}
