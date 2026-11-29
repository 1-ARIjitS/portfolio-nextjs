import React from "react";
import Link from "next/link";
import { Info, AlertTriangle, Lightbulb } from "lucide-react";
import CopyButton from "./CopyButton";
import {
  ChunkingFigure,
  EncoderDecoderFigure,
  MultiHeadFigure,
  PositionalEncodingFigure,
  TransformerBlockFigure,
} from "./BlogFigures";
import { AttentionWalkthrough, RagWalkthrough } from "./InteractiveWalkthroughs";

export function Callout({
  type = "info",
  children,
}: {
  type?: "info" | "warning" | "tip";
  children: React.ReactNode;
}) {
  const icons = {
    info: (
      <Info
        className="h-5 w-5 flex-shrink-0 text-primary mt-0.5"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    ),
    warning: (
      <AlertTriangle
        className="h-5 w-5 flex-shrink-0 text-amber-500 mt-0.5"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    ),
    tip: (
      <Lightbulb
        className="h-5 w-5 flex-shrink-0 text-primary mt-0.5"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    ),
  };

  return (
    <aside className="my-6 p-4 sm:p-5 rounded-xl bg-secondary/45 border border-border">
      <div className="flex gap-3 items-start">
        {icons[type]}
        <div className="text-sm sm:text-base leading-relaxed text-foreground [&>p]:mb-0">
          {children}
        </div>
      </div>
    </aside>
  );
}

export const mdxComponents = {
  h1: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1
      className="mt-10 mb-5 text-2xl sm:text-3xl font-medium font-heading text-foreground leading-tight"
      {...props}
    >
      {children}
    </h1>
  ),
  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mt-12 mb-4 scroll-mt-24 pt-6 border-t border-border text-xl sm:text-2xl font-medium font-heading text-foreground leading-snug"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="mt-8 mb-3 scroll-mt-24 text-lg sm:text-xl font-medium font-heading text-foreground leading-snug"
      {...props}
    >
      {children}
    </h3>
  ),
  h4: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h4
      className="mt-6 mb-2 scroll-mt-24 text-base sm:text-lg font-medium font-heading text-foreground"
      {...props}
    >
      {children}
    </h4>
  ),
  p: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-5 leading-relaxed text-foreground/90" {...props}>
      {children}
    </p>
  ),
  a: ({
    href,
    children,
    className,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    if (className?.includes("anchor-link")) {
      return (
        <a
          href={href}
          className={`no-underline text-inherit hover:underline underline-offset-4 decoration-border ${className}`}
          {...props}
        >
          {children}
        </a>
      );
    }
    const isExternal = href?.startsWith("http");
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary transition-colors ${className ?? ""}`}
          {...props}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        href={href ?? "#"}
        className={`text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary transition-colors ${className ?? ""}`}
      >
        {children}
      </Link>
    );
  },
  ul: ({ children, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className="mb-6 pl-6 space-y-2 list-disc text-foreground/90"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol
      className="mb-6 pl-6 space-y-2 list-decimal text-foreground/90"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed" {...props}>
      {children}
    </li>
  ),
  blockquote: ({
    children,
    ...props
  }: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="my-6 pl-5 py-1 border-l-2 border-primary text-muted-foreground [&>p]:mb-0"
      {...props}
    >
      {children}
    </blockquote>
  ),
  code: ({ children, className, ...props }: React.HTMLAttributes<HTMLElement>) => {
    const dataProps = props as Record<string, unknown>;
    if (className || dataProps["data-language"] || dataProps["data-theme"]) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="font-mono text-[0.875em] px-1.5 py-0.5 rounded-md bg-secondary border border-border text-foreground break-words"
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) => (
    <pre {...props}>{children}</pre>
  ),
  figure: ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => {
    const dataProps = props as Record<string, unknown>;
    if (dataProps["data-rehype-pretty-code-figure"] !== undefined) {
      const extractText = (node: React.ReactNode): string => {
        if (typeof node === "string") return node;
        if (typeof node === "number") return String(node);
        if (!node) return "";
        if (Array.isArray(node)) return node.map(extractText).join("");
        if (typeof node === "object" && "props" in node) {
          return extractText(
            (node as React.ReactElement<{ children?: React.ReactNode }>).props
              .children
          );
        }
        return "";
      };

      const codeText = extractText(children);

      return (
        <figure className="group relative" {...props}>
          <CopyButton text={codeText} />
          {children}
        </figure>
      );
    }
    return (
      <figure className="my-8" {...props}>
        {children}
      </figure>
    );
  },
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <figure className="my-8">
      <div className="rounded-xl overflow-hidden border border-border">
        {src && typeof src === "string" && (
          <img
            src={src}
            alt={alt ?? ""}
            className="w-full h-auto"
            loading="lazy"
          />
        )}
      </div>
    </figure>
  ),
  table: ({ children, ...props }: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm sm:text-base" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({
    children,
    ...props
  }: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-secondary/60 border-b border-border" {...props}>
      {children}
    </thead>
  ),
  th: ({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="px-4 py-3 text-left font-medium text-foreground"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="px-4 py-3 text-foreground/90 border-t border-border/70"
      {...props}
    >
      {children}
    </td>
  ),
  hr: () => <hr className="my-10 border-0 h-px bg-border" />,
  strong: ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-foreground" {...props}>
      {children}
    </strong>
  ),
  em: ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => (
    <em className="italic" {...props}>
      {children}
    </em>
  ),
  RagWalkthrough,
  ChunkingFigure,
  AttentionWalkthrough,
  MultiHeadFigure,
  PositionalEncodingFigure,
  TransformerBlockFigure,
  EncoderDecoderFigure,
  Callout,
};
