import type { BlogFilters, BlogPostMeta } from "@/lib/blog-types";

export interface BlogRouteSearchParams {
  q?: string | string[];
  category?: string | string[];
  tag?: string | string[];
  from?: string | string[];
}

interface SearchParamsLike {
  get(name: string): string | null;
  getAll(name: string): string[];
}

function isSearchParamsLike(
  value: BlogRouteSearchParams | URLSearchParams | SearchParamsLike
): value is URLSearchParams | SearchParamsLike {
  return "get" in value && "getAll" in value;
}

function getSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getMultiValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value;
  }

  return value ? [value] : [];
}

export function normalizeFilterValue(value: string) {
  return value.trim().toLowerCase();
}

export function parseBlogFilters(
  searchParams: BlogRouteSearchParams | URLSearchParams | SearchParamsLike
): BlogFilters {
  const query = isSearchParamsLike(searchParams)
    ? searchParams.get("q") ?? ""
    : getSingleValue(searchParams.q) ?? "";

  const category = isSearchParamsLike(searchParams)
    ? searchParams.get("category")
    : getSingleValue(searchParams.category) ?? null;

  const tags = isSearchParamsLike(searchParams)
    ? searchParams.getAll("tag")
    : getMultiValue(searchParams.tag);

  return {
    query: query.trim(),
    category: category?.trim() || null,
    tags: Array.from(
      new Set(tags.map((tag) => tag.trim()).filter(Boolean))
    ),
  };
}

export function hasActiveBlogFilters(filters: BlogFilters) {
  return Boolean(filters.query || filters.category || filters.tags.length);
}

export function buildBlogQueryString(filters: BlogFilters) {
  const params = new URLSearchParams();

  if (filters.query.trim()) {
    params.set("q", filters.query.trim());
  }

  if (filters.category) {
    params.set("category", filters.category);
  }

  filters.tags.forEach((tag) => {
    params.append("tag", tag);
  });

  return params.toString();
}

export function getBackToBlogHref(from?: string | null) {
  if (!from) {
    return "/blog";
  }

  return from ? `/blog?${from}` : "/blog";
}

export function getBlogPostHref(slug: string, from?: string | null) {
  if (!from) {
    return `/blog/${slug}`;
  }

  const params = new URLSearchParams();
  params.set("from", from);
  return `/blog/${slug}?${params.toString()}`;
}

export function filterBlogPosts(posts: BlogPostMeta[], filters: BlogFilters) {
  const normalizedQuery = normalizeFilterValue(filters.query);
  const normalizedTags = filters.tags.map(normalizeFilterValue);
  const normalizedCategory = filters.category
    ? normalizeFilterValue(filters.category)
    : null;

  return posts.filter((post) => {
    if (
      normalizedCategory &&
      normalizeFilterValue(post.categorySlug) !== normalizedCategory
    ) {
      return false;
    }

    if (
      normalizedTags.length > 0 &&
      !normalizedTags.every((tag) => post.tagSlugs.includes(tag))
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return normalizeFilterValue(post.searchText).includes(normalizedQuery);
  });
}

export function getSearchParamsFromString(value?: string | null) {
  return new URLSearchParams(value ?? "");
}
