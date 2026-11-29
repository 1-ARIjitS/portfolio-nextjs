import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

// Without this, Next.js builds no per-post image and every /blog/<slug>/opengraph-image is a 404.
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export const runtime = "nodejs";
export const dynamic = "force-static";
export const alt = "Blog article cover image";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface BlogOpengraphImageProps {
  params: Promise<{ slug: string }>;
}

export default async function BlogOpengraphImage({
  params,
}: BlogOpengraphImageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post || !post.published) {
    notFound();
  }

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          background: "#0d1016",
          color: "#eef1f6",
          padding: "56px",
          border: "1px solid #232a36",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            border: "1px solid #262e3d",
            borderRadius: "20px",
            padding: "48px",
            background: "#131720",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 22,
                fontWeight: 600,
                color: "#eef1f6",
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: "#5696f7",
                }}
              />
              ARIJIT. Blogs
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                borderRadius: 8,
                border: "1px solid #2c3547",
                background: "#1b212d",
                color: "#a9b0be",
                padding: "8px 16px",
                fontSize: 18,
                fontWeight: 500,
              }}
            >
              {post.category}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              maxWidth: 960,
            }}
          >
            <div
              style={{
                display: "flex",
                marginBottom: 18,
                fontSize: 52,
                lineHeight: 1.08,
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: "#eef1f6",
              }}
            >
              {post.title}
            </div>

            <div
              style={{
                display: "flex",
                maxWidth: 820,
                fontSize: 24,
                lineHeight: 1.4,
                color: "#9aa3b4",
              }}
            >
              {post.description}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 20,
              color: "#8e97a8",
              borderTop: "1px solid #262e3d",
              paddingTop: 24,
            }}
          >
            <div style={{ display: "flex", gap: 12 }}>
              {post.tags.slice(0, 3).map((tag) => (
                <div
                  key={tag}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 6,
                    border: "1px solid #2c3547",
                    background: "#1b212d",
                    color: "#cbd2de",
                    padding: "6px 14px",
                  }}
                >
                  {tag}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 20 }}>
              <div style={{ display: "flex" }}>{`${post.readingTime} min read`}</div>
              <div style={{ display: "flex" }}>{String(new Date(post.date).getFullYear())}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
