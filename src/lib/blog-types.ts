export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  updatedAt?: string;
  tags: string[];
  category: string;
  coverImage?: string;
  readingTime: number;
  published: boolean;
  headings: BlogHeading[];
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}
