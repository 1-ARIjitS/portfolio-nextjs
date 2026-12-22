import { readFile } from "node:fs/promises";
import { join } from "node:path";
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

  // the image renderer reads .woff but not .woff2, so the site's serif is kept a second time for it
  const serif = await readFile(join(process.cwd(), "src/app/fonts/newsreader-share.woff"));

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "56px 64px",
          background: "#000000",
          color: "#f5f1e6",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
          <div style={{ display: "flex" }}>Arijit Samal</div>
          <div style={{ display: "flex", color: "#beb8ab" }}>{`${post.readingTime} min read`}</div>
        </div>
        <div style={{ display: "flex", fontSize: post.title.length > 70 ? 76 : 96, lineHeight: 1.02, letterSpacing: "-0.03em", textWrap: "balance" }}>
          {post.title}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Newsreader", data: serif, weight: 400 }] }
  );
}
