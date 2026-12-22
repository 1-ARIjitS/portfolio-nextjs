import fs from "fs";
import path from "path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { toString } from "mdast-util-to-string";
import readingTime from "reading-time";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { z } from "zod";
import type {
  BlogHeading,
  BlogPost,
  BlogPostMeta,
} from "@/lib/blog-types";

export type {
  BlogHeading,
  BlogPost,
  BlogPostMeta,
} from "@/lib/blog-types";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

const frontmatterSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  date: z.string().trim().min(1, "Date is required"),
  updatedAt: z.string().trim().optional(),
  tags: z.array(z.string()).default([]),
  category: z.string().trim().default("Technical"),
  coverImage: z.string().trim().optional(),
  readingTime: z.number().int().positive().optional(),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
});

let cachedParsedPosts: BlogPost[] | null = null;
let cachedPublishedPosts: BlogPost[] | null = null;
let cachedPostsMeta: BlogPostMeta[] | null = null;
let cachedSlugMap: Map<string, BlogPost> | null = null;

function ensureValidDate(value: string, fieldName: string, slug: string) {
  if (Number.isNaN(new Date(value).getTime())) {
    throw new Error(`Invalid ${fieldName} "${value}" in blog post "${slug}".`);
  }
}

function normalizeLabel(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function uniqueLabels(values: string[]) {
  return Array.from(
    new Set(values.map(normalizeLabel).filter(Boolean))
  );
}

function stripMdx(content: string) {
  return content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, " $1 ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\!\[([^\]]*)\]\([^)]+\)/g, " $1 ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ")
    .replace(/[#>*_~\-]/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\$([^$]+)\$/g, " $1 ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractHeadings(content: string): BlogHeading[] {
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkMdx)
    .parse(content);
  const slugger = new GithubSlugger();
  const headings: BlogHeading[] = [];

  visit(tree, "heading", (node) => {
    if (node.depth !== 2 && node.depth !== 3) {
      return;
    }

    const text = toString(node).trim();

    if (!text) {
      return;
    }

    headings.push({
      id: slugger.slug(text),
      text,
      level: node.depth,
    });
  });

  return headings;
}

function toMeta(post: BlogPost): BlogPostMeta {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    updatedAt: post.updatedAt,
    tags: post.tags,
    category: post.category,
    coverImage: post.coverImage,
    readingTime: post.readingTime,
    published: post.published,
    headings: post.headings,
  };
}

function parseBlogPost(fileName: string): BlogPost {
  const slug = fileName.replace(/\.mdx$/, "");
  const filePath = path.join(BLOG_DIR, fileName);
  const fileContents = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContents);
  const frontmatter = frontmatterSchema.parse(data);

  ensureValidDate(frontmatter.date, "date", slug);

  if (frontmatter.updatedAt) {
    ensureValidDate(frontmatter.updatedAt, "updatedAt", slug);
  }

  const tags = uniqueLabels(frontmatter.tags);
  const category = normalizeLabel(frontmatter.category);
  const stats = readingTime(stripMdx(content));

  return {
    slug,
    title: frontmatter.title,
    description: frontmatter.description,
    date: frontmatter.date,
    updatedAt: frontmatter.updatedAt,
    tags,
    category,
    coverImage: frontmatter.coverImage,
    readingTime: frontmatter.readingTime ?? Math.max(1, Math.ceil(stats.minutes)),
    published: frontmatter.published,
    headings: extractHeadings(content),
    content,
  };
}

function getParsedPosts(): BlogPost[] {
  if (cachedParsedPosts) {
    return cachedParsedPosts;
  }

  if (!fs.existsSync(BLOG_DIR)) {
    cachedParsedPosts = [];
    cachedSlugMap = new Map();
    return cachedParsedPosts;
  }

  const files = fs.readdirSync(BLOG_DIR).filter((file) => file.endsWith(".mdx"));
  const parsedPosts = files
    .map(parseBlogPost)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  cachedParsedPosts = parsedPosts;
  cachedSlugMap = new Map(parsedPosts.map((post) => [post.slug, post]));

  return parsedPosts;
}

function getPublishedPosts() {
  if (cachedPublishedPosts) {
    return cachedPublishedPosts;
  }

  cachedPublishedPosts = getParsedPosts().filter((post) => post.published);
  return cachedPublishedPosts;
}

function getPostsMeta() {
  if (cachedPostsMeta) {
    return cachedPostsMeta;
  }

  cachedPostsMeta = getPublishedPosts().map(toMeta);
  return cachedPostsMeta;
}

export function getAllPosts() {
  return getPublishedPosts();
}

export function getAllPostsMeta() {
  return getPostsMeta();
}

export function getPostBySlug(slug: string) {
  if (!cachedSlugMap) {
    getParsedPosts();
  }

  return cachedSlugMap?.get(slug) ?? null;
}

/** The articles on either side of this one. The list goes round, so the first and the last have two neighbours as well. */
export function getAdjacentPosts(slug: string) {
  const posts = getPostsMeta();
  const index = posts.findIndex((post) => post.slug === slug);
  const prev = posts[(index + 1) % posts.length];
  const next = posts.at(index - 1)!;

  return {
    prev: prev.slug === slug ? null : prev,
    next: next.slug === slug || next === prev ? null : next,
  };
}
