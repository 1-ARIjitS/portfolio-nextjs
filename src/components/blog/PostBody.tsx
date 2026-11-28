import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeKatex from "rehype-katex";
import { mdxComponents } from "./MDXComponents";

interface PostBodyProps {
  content: string;
}

export default async function PostBody({ content }: PostBodyProps) {
  return (
    <article className="prose-katex max-w-[68ch] text-[1.0625rem] leading-[1.75]">
      <MDXRemote
        source={content}
        components={mdxComponents}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm, remarkMath],
            rehypePlugins: [
              rehypeSlug,
              [
                rehypeAutolinkHeadings,
                {
                  behavior: "wrap",
                  properties: {
                    className: ["anchor-link"],
                  },
                },
              ],
              rehypeKatex,
              [
                rehypePrettyCode,
                {
                  theme: {
                    dark: "one-dark-pro",
                    light: "github-light",
                  },
                  keepBackground: false,
                  defaultLang: {
                    block: "plaintext",
                  },
                },
              ],
            ],
          },
        }}
      />
    </article>
  );
}
