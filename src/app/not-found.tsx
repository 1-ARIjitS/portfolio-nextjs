import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Arijit Samal" };

export default function NotFound() {
  return (
    <section className="section page-top">
      <h1 className="headline">This page could not be found.</h1>
      <p className="mt-8 flex gap-7 text-lg">
        <Link href="/" className="link">
          Home
        </Link>
        <Link href="/blog" className="link">
          Blogs
        </Link>
      </p>
    </section>
  );
}
