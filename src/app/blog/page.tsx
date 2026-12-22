import type { Metadata } from "next";
import PostCard from "@/components/blog/PostCard";
import { getAllPostsMeta } from "@/lib/blog";
import { breadcrumbs, JsonLd, person, SITE_URL } from "@/lib/seo";

const title = "Blogs | Arijit Samal";
const description = "Deep dives on AI and career lessons by Arijit Samal.";
const images = ["/images/og.jpg"];

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images, type: "website", url: "/blog" },
  twitter: { card: "summary_large_image", title, description, images },
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const posts = getAllPostsMeta();
  return (
    <>
      <JsonLd
        graph={[
          {
            "@type": "Blog",
            name: title,
            description,
            url: `${SITE_URL}/blog`,
            author: person,
            blogPost: posts.map((post) => ({
              "@type": "BlogPosting",
              headline: post.title,
              datePublished: post.date,
              url: `${SITE_URL}/blog/${post.slug}`,
            })),
          },
          breadcrumbs(["Blogs", "/blog"]),
        ]}
      />
      <section aria-labelledby="blogs-title" className="section page-top">
        <h1 id="blogs-title" className="title">
          Blogs
        </h1>
        <div className="cards posts">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
