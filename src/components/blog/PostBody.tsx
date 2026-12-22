import type { ComponentType, ReactNode } from "react";
import type { Element, Root, RootContent } from "hast";
import { toHtml } from "hast-util-to-html";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkRehype, { type Options } from "remark-rehype";
import temml from "temml";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import {
  ChunkingFigure,
  EncoderDecoderFigure,
  MultiHeadFigure,
  PositionalEncodingFigure,
  TransformerBlockFigure,
} from "./BlogFigures";
import CopyCode from "./CopyCode";
import { AttentionWalkthrough, RagWalkthrough } from "./InteractiveWalkthroughs";
import VideoFigure from "./VideoFigure";

/** What an article can place between its paragraphs, by the name it uses in the MDX */
const figures = {
  AttentionWalkthrough,
  ChunkingFigure,
  EncoderDecoderFigure,
  MultiHeadFigure,
  PositionalEncodingFigure,
  RagWalkthrough,
  TransformerBlockFigure,
  VideoPlayer: VideoFigure,
} as unknown as Record<string, ComponentType<Record<string, unknown>> | undefined>;

/** Formulas as MathML, which the browser sets itself; with a thin space between a function's name and a tall bracket */
const formula = (tex: string, displayMode: boolean) => {
  const value = temml.renderToString(tex.replace(/(\\text\{\w+\})\\left/g, "$1\\,\\left"), { displayMode, throwOnError: true });
  return { type: "raw", value } as unknown as Element;
};

const handlers: Options["handlers"] = {
  math: (_, node) => formula(node.value, true),
  inlineMath: (_, node) => formula(node.value, false),
  mdxJsxFlowElement: (state, node) =>
    node.name === "Callout"
      ? { type: "element", tagName: "div", properties: { role: "note", className: ["callout"] }, children: state.all(node) }
      : node,
};

/** What every article gets: links out that open beside the site, tables that scroll, a copy button on code, and each code
    colour as a short class instead of two colours written on every word. */
function rehypeFinish() {
  return (tree: Root) => {
    const colours = new Map<string, string>();
    visit(tree, "element", (node, index, parent) => {
      const { tagName, properties } = node;
      if (tagName === "a" && String(properties.href).startsWith("http")) {
        Object.assign(properties, { target: "_blank", rel: "noopener noreferrer" });
      }
      if (tagName === "table") {
        parent!.children[index!] = { type: "element", tagName: "div", properties: { className: ["table"] }, children: [node] };
      }
      if ("data-rehype-pretty-code-figure" in properties) {
        const copy: Element = { type: "element", tagName: "button", properties: { type: "button", className: ["copy"] }, children: [{ type: "text", value: "Copy" }] };
        node.children.unshift(copy);
      }
      const [light, dark] = ["light", "dark"].map((theme) => String(properties.style).split(`--shiki-${theme}:`)[1]?.slice(0, 7));
      if (light && dark) {
        const name = colours.get(light + dark) ?? `c${colours.size}`;
        colours.set(light + dark, name);
        properties.className = [name];
        delete properties.style;
      }
    });
    const rules = [...colours].map(([both, name]) => `.${name}{color:${both.slice(0, 7)}}.dark .${name}{color:${both.slice(7)}}`);
    if (rules.length) tree.children.push({ type: "element", tagName: "style", properties: {}, children: [{ type: "text", value: rules.join("") }] });
  };
}

const article = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype, { handlers })
  .use(rehypeSlug)
  .use(rehypeAutolinkHeadings, { behavior: "wrap" })
  .use(rehypePrettyCode, {
    theme: { dark: "one-dark-pro", light: "github-light-default" },
    keepBackground: false,
    defaultLang: { block: "plaintext" },
  })
  .use(rehypeFinish);

/** An article as plain HTML, made once when the site is built. Only its figures are components, so React has next to nothing
    to rebuild when the article opens. */
export default async function PostBody({ content }: { content: string }) {
  const tree = await article.run(article.parse(content));
  const parts: ReactNode[] = [];
  let text: RootContent[] = [];
  const flush = () => {
    if (text.length) {
      const __html = toHtml(text, { allowDangerousHtml: true });
      parts.push(<div key={parts.length} dangerouslySetInnerHTML={{ __html }} />);
    }
    text = [];
  };

  for (const node of tree.children) {
    if (node.type !== "mdxJsxFlowElement") {
      text.push(node);
      continue;
    }
    const Figure = figures[node.name!];
    if (!Figure) throw new Error(`An article uses <${node.name}>, which PostBody does not know.`);
    flush();
    const props = Object.fromEntries(node.attributes.map((a) => ("name" in a ? [a.name, a.value] : [])));
    parts.push(<Figure key={parts.length} {...props} />);
  }
  flush();

  return (
    <article className="prose">
      {parts}
      <CopyCode />
    </article>
  );
}
