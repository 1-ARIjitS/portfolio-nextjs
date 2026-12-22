import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import Row from "@/components/Row";
import PostBody from "@/components/blog/PostBody";
import PostCard, { PostFacts } from "@/components/blog/PostCard";
import { getAdjacentPosts, getAllPosts, getPostBySlug } from "@/lib/blog";
import { breadcrumbs, JsonLd, person, SITE_URL } from "@/lib/seo";

/* STIX Two Math (OFL), only the signs the articles use; fetched only by an article that has formulas.
   Next.js names a font after its constant, and `math` is a word CSS keeps for itself. */
const stix = localFont({ src: "../../fonts/math.woff2", variable: "--font-math", display: "swap", preload: false, adjustFontFallback: false });

/* For code, so only articles carry it */
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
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
      url: `/blog/${slug}`,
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

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post || !post.published) {
    notFound();
  }

  const { prev, next } = getAdjacentPosts(slug);
  const canonicalUrl = `${SITE_URL}/blog/${slug}`;
  const socialImage = post.coverImage && !post.coverImage.endsWith(".svg")
    ? post.coverImage.startsWith("http")
      ? post.coverImage
      : `${SITE_URL}${post.coverImage}`
    : `${canonicalUrl}/opengraph-image`;

  const contents = (
    <ol className="space-y-2.5 text-[0.9375rem] leading-snug">
      {post.headings
        .filter(({ level }) => level === 2)
        .map(({ id, text }) => (
          <li key={id}>
            <a href={`#${id}`} className="text-muted-foreground hover:text-signal">
              {text}
            </a>
          </li>
        ))}
    </ol>
  );

  return (
    <>
      <JsonLd
        graph={[
          {
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            dateModified: post.updatedAt ?? post.date,
            author: person,
            image: socialImage,
            keywords: post.tags.join(", "),
            articleSection: post.category,
            inLanguage: "en",
            url: canonicalUrl,
            mainEntityOfPage: canonicalUrl,
          },
          breadcrumbs(["Blogs", "/blog"], [post.title, `/blog/${slug}`]),
        ]}
      />

      <header className="section page-top">
        <Row as="div" aside={<PostFacts post={post} />}>
          <h1 className="headline">{post.title}</h1>
          <p className="mt-6 max-w-[44rem] text-lg leading-relaxed text-muted-foreground">{post.description}</p>
        </Row>
      </header>

      <div className={`section article ${plexMono.variable} ${stix.variable}`}>
        <aside>
          <nav aria-label="Contents" className="max-lg:hidden">
            {contents}
          </nav>
          <details className="fold">
            <summary>
              Contents
              <Plus className="plus" strokeWidth={1.25} aria-hidden="true" />
            </summary>
            <nav aria-label="Contents">{contents}</nav>
          </details>
        </aside>
        <PostBody content={post.content} />
      </div>

      <nav aria-label="More articles" className="section">
        <div className="cards">
          {next && <PostCard post={next} label="Next article" />}
          {prev && <PostCard post={prev} label="Previous article" />}
        </div>
      </nav>
    </>
  );
}
