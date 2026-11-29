import type { Metadata } from "next";
import {
  filterBlogPosts,
  hasActiveBlogFilters,
  parseBlogFilters,
  type BlogRouteSearchParams,
} from "@/lib/blog-filters";
import { getBlogIndexData } from "@/lib/blog";
import BlogHero from "@/components/blog/BlogHero";
import BlogGrid from "@/components/blog/BlogGrid";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: "Blogs | Arijit Samal",
  description:
    "Deep dives on AI, machine learning, engineering, and career lessons by Arijit Samal.",
  openGraph: {
    title: "Blogs | Arijit Samal",
    description:
      "Deep dives on AI, machine learning, engineering, and career lessons by Arijit Samal.",
    type: "website",
    url: "https://arijitportfolio-sigma.vercel.app/blog",
  },
  alternates: {
    canonical: "/blog",
  },
};

interface BlogPageProps {
  searchParams: Promise<BlogRouteSearchParams>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { posts, allTags, allCategories } = getBlogIndexData();
  const initialFilters = parseBlogFilters(await searchParams);
  const filteredPosts = filterBlogPosts(posts, initialFilters);

  return (
    <div className="min-h-screen bg-background pt-24 pb-20 sm:pt-28 sm:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <BlogHero
          totalPosts={posts.length}
          filteredPosts={filteredPosts.length}
          categoryCount={allCategories.length}
          tagCount={allTags.length}
          hasActiveFilters={hasActiveBlogFilters(initialFilters)}
        />

        <BlogGrid
          posts={posts}
          allTags={allTags}
          allCategories={allCategories}
          initialFilters={initialFilters}
        />
      </div>
    </div>
  );
}
