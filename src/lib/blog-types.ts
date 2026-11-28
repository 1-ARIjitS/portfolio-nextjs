export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogTaxonomyOption {
  label: string;
  slug: string;
  count: number;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  searchText: string;
  date: string;
  updatedAt?: string;
  tags: string[];
  tagSlugs: string[];
  category: string;
  categorySlug: string;
  coverImage?: string;
  readingTime: number;
  wordCount: number;
  published: boolean;
  featured: boolean;
  headings: BlogHeading[];
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

export interface BlogIndexData {
  posts: BlogPostMeta[];
  allTags: BlogTaxonomyOption[];
  allCategories: BlogTaxonomyOption[];
}

export interface BlogFilters {
  query: string;
  category: string | null;
  tags: string[];
}
