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
  BlogIndexData,
  BlogPost,
  BlogPostMeta,
  BlogTaxonomyOption,
} from "@/lib/blog-types";

export type {
  BlogFilters,
  BlogHeading,
  BlogIndexData,
  BlogPost,
  BlogPostMeta,
  BlogTaxonomyOption,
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
let cachedIndexData: BlogIndexData | null = null;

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

function slugify(value: string) {
  return new GithubSlugger().slug(normalizeLabel(value).toLowerCase());
}

function stripMdxForSearch(content: string) {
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

function buildExcerpt(content: string) {
  const text = stripMdxForSearch(content);
  const words = text.split(/\s+/).filter(Boolean);

  if (words.length <= 34) {
    return text;
  }

  return `${words.slice(0, 34).join(" ")}...`;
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
    excerpt: post.excerpt,
    searchText: post.searchText,
    date: post.date,
    updatedAt: post.updatedAt,
    tags: post.tags,
    tagSlugs: post.tagSlugs,
    category: post.category,
    categorySlug: post.categorySlug,
    coverImage: post.coverImage,
    readingTime: post.readingTime,
    wordCount: post.wordCount,
    published: post.published,
    featured: post.featured,
    headings: post.headings,
  };
}

function buildTaxonomyOptions(
  values: { label: string; slug: string }[]
): BlogTaxonomyOption[] {
  const counts = new Map<string, BlogTaxonomyOption>();

  values.forEach(({ label, slug }) => {
    const existing = counts.get(slug);

    if (existing) {
      existing.count += 1;
      return;
    }

    counts.set(slug, {
      label,
      slug,
      count: 1,
    });
  });

  return Array.from(counts.values()).sort((a, b) =>
    a.label.localeCompare(b.label)
  );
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
  const searchableBody = stripMdxForSearch(content);
  const stats = readingTime(searchableBody);

  return {
    slug,
    title: frontmatter.title,
    description: frontmatter.description,
    excerpt: buildExcerpt(content),
    searchText: [
      frontmatter.title,
      frontmatter.description,
      category,
      ...tags,
      searchableBody.slice(0, 1800),
    ]
      .join(" ")
      .toLowerCase(),
    date: frontmatter.date,
    updatedAt: frontmatter.updatedAt,
    tags,
    tagSlugs: tags.map(slugify),
    category,
    categorySlug: slugify(category),
    coverImage: frontmatter.coverImage,
    readingTime: frontmatter.readingTime ?? Math.max(1, Math.ceil(stats.minutes)),
    wordCount: stats.words,
    published: frontmatter.published,
    featured: frontmatter.featured,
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

export function getPostsByTag(tag: string) {
  const normalizedTag = slugify(tag);
  return getPostsMeta().filter((post) => post.tagSlugs.includes(normalizedTag));
}

export function getPostsByCategory(category: string) {
  const normalizedCategory = slugify(category);
  return getPostsMeta().filter(
    (post) => post.categorySlug === normalizedCategory
  );
}

export function getAllTags() {
  return buildTaxonomyOptions(
    getPostsMeta().flatMap((post) =>
      post.tags.map((tag, index) => ({
        label: tag,
        slug: post.tagSlugs[index],
      }))
    )
  );
}

export function getAllCategories() {
  return buildTaxonomyOptions(
    getPostsMeta().map((post) => ({
      label: post.category,
      slug: post.categorySlug,
    }))
  );
}

export function getBlogIndexData(): BlogIndexData {
  if (cachedIndexData) {
    return cachedIndexData;
  }

  const posts = getPostsMeta();

  cachedIndexData = {
    posts,
    allTags: getAllTags(),
    allCategories: getAllCategories(),
  };

  return cachedIndexData;
}

export function getAdjacentPosts(slug: string) {
  const posts = getPostsMeta();
  const index = posts.findIndex((post) => post.slug === slug);

  return {
    prev: index < posts.length - 1 ? posts[index + 1] : null,
    next: index > 0 ? posts[index - 1] : null,
  };
}

export function getRelatedPosts(slug: string, limit = 3) {
  const currentPost = getPostBySlug(slug);

  if (!currentPost) {
    return [];
  }

  return getPostsMeta()
    .filter((post) => post.slug !== slug)
    .map((post) => {
      const sharedTags = post.tagSlugs.filter((tag) =>
        currentPost.tagSlugs.includes(tag)
      ).length;
      const sameCategory = post.categorySlug === currentPost.categorySlug ? 1 : 0;
      const featuredBonus = post.featured ? 0.25 : 0;

      return {
        post,
        score: sharedTags * 2 + sameCategory + featuredBonus,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return new Date(b.post.date).getTime() - new Date(a.post.date).getTime();
    })
    .slice(0, limit)
    .map(({ post }) => post);
}
