import { categoryStyle } from "@/lib/category-colour";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BlogPostMeta } from "@/lib/blog";
import { getBackToBlogHref } from "@/lib/blog-filters";

interface PostHeaderProps {
  post: BlogPostMeta;
  from?: string | null;
}

export default function PostHeader({ post, from }: PostHeaderProps) {
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(post.date));

  return (
    <header className="pb-8 mb-10 border-b border-border space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={getBackToBlogHref(from)}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-secondary/70 transition-[background-color,border-color] duration-150"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          Back to blogs
        </Link>

        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          <Link
            href={getBackToBlogHref(from)}
            className="hover:text-foreground transition-colors"
          >
            Blogs
          </Link>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span className="text-foreground font-medium">{post.category}</span>
        </nav>
      </div>

      <div className="space-y-4 max-w-3xl">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-muted-foreground tabular-nums">
          <Badge
            variant="outline"
            className="cat-chip font-normal rounded-md"
            style={categoryStyle(post.category)}
          >
            {post.category}
          </Badge>
          <time dateTime={post.date}>{formattedDate}</time>
          <span className="font-mono text-xs">{post.readingTime} min read</span>
          <span className="font-mono text-xs">
            {post.wordCount.toLocaleString()} words
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-medium font-heading text-foreground tracking-[-0.03em] leading-[1.1]">
          {post.title}
        </h1>

        <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
          {post.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border flex-shrink-0">
            <Image
              src="/images/avatar.jpg"
                unoptimized
              alt="Arijit Samal"
              fill
              sizes="40px"
              className="object-cover object-top"
            />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Arijit Samal</p>
            <p className="text-xs text-muted-foreground">
              Data Scientist
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag, index) => (
            <Link
              key={tag}
              href={`/blog?tag=${encodeURIComponent(post.tagSlugs[index])}`}
              className="inline-flex items-center px-2.5 h-7 rounded-md border border-border bg-secondary/45 text-xs font-mono text-muted-foreground hover:text-foreground hover:border-foreground/25 transition-[color,border-color] duration-150"
            >
              {tag}
            </Link>
          ))}
        </div>
      </div>

      {post.coverImage && (
        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-border bg-secondary/40">
          <Image
            src={post.coverImage}
            alt={post.slug === "my-journey-into-data-science"
              ? "Route map from Bhubaneswar, India to Fredericton, Brussels, Barcelona, Paris, and Dubai"
              : post.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
      )}
    </header>
  );
}
