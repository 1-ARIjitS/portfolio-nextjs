import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import BlogCard from "@/components/blog/BlogCard";
import ReadingProgress from "@/components/blog/ReadingProgress";
import PostHeader from "@/components/blog/PostHeader";
import PostBody from "@/components/blog/PostBody";
import TableOfContents from "@/components/blog/TableOfContents";
import PostNavigation from "@/components/blog/PostNavigation";
import ShareButtons from "@/components/blog/ShareButtons";
import {
  getAdjacentPosts,
  getAllPosts,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/blog";
import type { BlogRouteSearchParams } from "@/lib/blog-filters";

const BASE_URL = "https://arijitportfolio-sigma.vercel.app";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<BlogRouteSearchParams>;
}

export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = false;

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Post Not Found" };
  }

  // Social sites don't render SVG previews; fall back to the generated card.
  const socialImage = post.coverImage && !post.coverImage.endsWith(".svg")
    ? post.coverImage
    : `/blog/${slug}/opengraph-image`;

  return {
    title: `${post.title} | Arijit Samal`,
    description: post.description,
    keywords: post.tags,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updatedAt ?? post.date,
      authors: ["Arijit Samal"],
      tags: post.tags,
      url: `${BASE_URL}/blog/${slug}`,
      images: [
        {
          url: socialImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [socialImage],
    },
  };
}

export default async function BlogPostPage({
  params,
  searchParams,
}: BlogPostPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const from = Array.isArray(resolvedSearchParams.from)
    ? resolvedSearchParams.from[0]
    : resolvedSearchParams.from ?? null;
  const post = getPostBySlug(slug);

  if (!post || !post.published) {
    notFound();
  }

  const { prev, next } = getAdjacentPosts(slug);
  const relatedPosts = getRelatedPosts(slug, 2);
  const canonicalUrl = `${BASE_URL}/blog/${slug}`;
  const socialImage = post.coverImage && !post.coverImage.endsWith(".svg")
    ? post.coverImage.startsWith("http")
      ? post.coverImage
      : `${BASE_URL}${post.coverImage}`
    : `${canonicalUrl}/opengraph-image`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updatedAt ?? post.date,
    author: {
      "@type": "Person",
      name: "Arijit Samal",
      url: BASE_URL,
    },
    image: socialImage,
    keywords: post.tags.join(", "),
    url: canonicalUrl,
  };

  return (
    <>
      <ReadingProgress />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-background pt-24 pb-20 sm:pt-28 sm:pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <PostHeader post={post} from={from} />

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8 order-2 lg:order-1 min-w-0">
              <PostBody content={post.content} />

              <div className="mt-12 pt-8 border-t border-border space-y-6">
                <div className="surface-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-border flex-shrink-0">
                      <Image
                        src="/images/avatar.jpg"
                unoptimized
                        alt="Arijit Samal"
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm sm:text-base">
                        Written by Arijit Samal
                      </p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Data Scientist
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/"
                    className="text-sm font-medium text-signal hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    View portfolio
                  </Link>
                </div>

                <ShareButtons title={post.title} url={canonicalUrl} />

                <PostNavigation prev={prev} next={next} from={from} />
              </div>
            </div>

            <aside className="lg:col-span-4 order-1 lg:order-2 min-w-0">
              <div className="lg:sticky lg:top-24 space-y-4">
                <TableOfContents headings={post.headings} />

                <div className="surface-card p-5 hidden lg:block">
                  <h3 className="text-sm font-medium text-foreground pb-3 border-b border-border/70">
                    Article metadata
                  </h3>
                  <dl className="divide-y divide-border/60 text-sm tabular-nums">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-muted-foreground">Category</dt>
                      <dd className="text-foreground font-medium">
                        {post.category}
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-muted-foreground">Reading time</dt>
                      <dd className="text-foreground font-medium font-mono text-xs">
                        {post.readingTime} min
                      </dd>
                    </div>
                    <div className="pt-2.5 flex items-center justify-between gap-4">
                      <dt className="text-muted-foreground">Words</dt>
                      <dd className="text-foreground font-medium font-mono text-xs">
                        {post.wordCount.toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </aside>
          </div>

          {relatedPosts.length > 0 && (
            <section className="mt-16 pt-10 border-t border-border space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-medium font-heading text-foreground">
                  Related reading
                </h2>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {relatedPosts.map((related) => (
                  <BlogCard
                    key={related.slug}
                    post={related}
                    currentSearch={from ?? undefined}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
