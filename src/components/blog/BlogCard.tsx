import { categoryStyle } from "@/lib/category-colour";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BlogPostMeta } from "@/lib/blog";
import { getBlogPostHref } from "@/lib/blog-filters";

interface BlogCardProps {
  post: BlogPostMeta;
  currentSearch?: string;
  variant?: "default" | "lead";
}

function EditorialCoverPlate({
  category,
  title,
}: {
  category: string;
  title: string;
}) {
  if (category === "Technical") {
    return (
      <svg
        viewBox="0 0 480 270"
        className="w-full h-full block"
        role="img"
        aria-label={title}
      >
        <rect
          width="480"
          height="270"
          className="fill-secondary/60"
        />
        <g
          className="stroke-border"
          strokeWidth="1"
          fill="none"
        >
          <line x1="64" y1="36" x2="64" y2="234" />
          <line x1="152" y1="36" x2="152" y2="234" />
          <line x1="240" y1="36" x2="240" y2="234" />
          <line x1="328" y1="36" x2="328" y2="234" />
          <line x1="416" y1="36" x2="416" y2="234" />
          <line x1="40" y1="72" x2="440" y2="72" />
          <line x1="40" y1="135" x2="440" y2="135" />
          <line x1="40" y1="198" x2="440" y2="198" />
        </g>
        <g className="stroke-signal" strokeWidth="1.75" fill="none">
          <path d="M64 198 C 124 198, 148 72, 240 72 C 324 72, 352 135, 416 135" />
          <path
            d="M64 135 C 144 135, 172 198, 240 198 C 320 198, 344 72, 416 72"
            strokeDasharray="4 4"
            opacity="0.65"
          />
        </g>
        <circle cx="240" cy="72" r="5" className="fill-signal" />
        <circle cx="416" cy="135" r="4" className="fill-foreground" />
        <circle cx="64" cy="198" r="4" className="fill-foreground" />
      </svg>
    );
  }

  if (category === "Tutorial") {
    return (
      <svg
        viewBox="0 0 480 270"
        className="w-full h-full block"
        role="img"
        aria-label={title}
      >
        <rect
          width="480"
          height="270"
          className="fill-secondary/60"
        />
        <g
          className="stroke-border fill-card"
          strokeWidth="1.25"
        >
          <rect x="48" y="92" width="90" height="86" rx="8" />
          <rect x="195" y="58" width="90" height="154" rx="8" />
          <rect x="342" y="92" width="90" height="86" rx="8" />
        </g>
        <g className="stroke-signal" strokeWidth="1.5" fill="none">
          <line x1="138" y1="135" x2="195" y2="135" />
          <line x1="285" y1="135" x2="342" y2="135" />
          <rect x="210" y="82" width="60" height="22" rx="4" />
          <rect x="210" y="124" width="60" height="22" rx="4" />
          <rect x="210" y="166" width="60" height="22" rx="4" />
        </g>
        <circle cx="195" cy="135" r="4" className="fill-signal" />
        <circle cx="342" cy="135" r="4" className="fill-signal" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 480 270"
      className="w-full h-full block"
      role="img"
      aria-label={title}
    >
      <rect
        width="480"
        height="270"
        className="fill-secondary/60"
      />
      <g className="stroke-border" strokeWidth="1" fill="none">
        <circle cx="240" cy="135" r="102" />
        <circle cx="240" cy="135" r="68" />
        <circle cx="240" cy="135" r="34" />
        <line x1="40" y1="135" x2="440" y2="135" />
        <line x1="240" y1="20" x2="240" y2="250" />
      </g>
      <path
        d="M112 184 Q 202 74 240 135 T 378 84"
        fill="none"
        className="stroke-signal"
        strokeWidth="2"
      />
      <circle cx="112" cy="184" r="4.5" className="fill-foreground" />
      <circle cx="240" cy="135" r="5" className="fill-signal" />
      <circle cx="378" cy="84" r="4.5" className="fill-signal" />
    </svg>
  );
}

export default function BlogCard({
  post,
  currentSearch,
  variant = "default",
}: BlogCardProps) {
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(post.date));

  const href = getBlogPostHref(post.slug, currentSearch);

  if (variant === "lead") {
    return (
      <Link href={href} className="block group" prefetch>
        <article className="surface-card p-5 sm:p-6 lg:p-7 grid lg:grid-cols-12 gap-6 lg:gap-8 items-center transition-[border-color,transform] duration-200 ease-crisp group-hover:-translate-y-0.5">
          <div className="lg:col-span-6">
        <div className={`relative ${post.slug === "my-journey-into-data-science" ? "aspect-[3/2]" : "aspect-[16/9]"} w-full rounded-lg overflow-hidden border border-border`}>
              {post.coverImage ? (
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <EditorialCoverPlate
                  category={post.category}
                  title={post.title}
                />
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
                <Badge
                  variant="outline"
                  className="cat-chip font-normal rounded-md"
                  style={categoryStyle(post.category)}
                >
                  {post.category}
                </Badge>
                <span className="text-signal font-medium">Featured</span>
                <time dateTime={post.date}>{formattedDate}</time>
                <span>{post.readingTime} min read</span>
              </div>

              <h2 className="text-2xl sm:text-[1.75rem] font-medium font-heading text-signal leading-snug group-hover:text-foreground transition-colors duration-150">
                {post.title}
              </h2>

              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {post.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
              <div className="flex flex-wrap gap-1.5">
                {post.tags.slice(0, 4).map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="px-2 py-0.5 text-xs font-normal font-mono bg-secondary/45 text-muted-foreground border-border rounded-md"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground group-hover:text-signal transition-colors duration-150">
                Read article
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-150 ease-crisp group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={href} className="block h-full group" prefetch>
      <article className="surface-card h-full p-5 flex flex-col transition-[border-color,transform] duration-200 ease-crisp group-hover:-translate-y-0.5">
        <div className={`relative ${post.slug === "my-journey-into-data-science" ? "aspect-[3/2]" : "aspect-[16/9]"} w-full rounded-lg overflow-hidden border border-border mb-4 flex-shrink-0`}>
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : (
            <EditorialCoverPlate category={post.category} title={post.title} />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground tabular-nums mb-2.5">
          <Badge
            variant="outline"
            className="cat-chip font-normal rounded-md"
            style={categoryStyle(post.category)}
          >
            {post.category}
          </Badge>
          <time dateTime={post.date}>{formattedDate}</time>
          <span>{post.readingTime} min read</span>
        </div>

        <h3 className="text-lg sm:text-xl font-medium font-heading text-signal leading-snug mb-2 group-hover:text-foreground transition-colors duration-150">
          {post.title}
        </h3>

        <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1 line-clamp-3">
          {post.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {post.tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="px-2 py-0.5 text-xs font-normal font-mono bg-secondary/45 text-muted-foreground border-border rounded-md"
            >
              {tag}
            </Badge>
          ))}
        </div>

        <div className="mt-auto pt-3 border-t border-border/60 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground group-hover:text-signal transition-colors duration-150">
            Read article
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-150 ease-crisp group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </span>
        </div>
      </article>
    </Link>
  );
}
