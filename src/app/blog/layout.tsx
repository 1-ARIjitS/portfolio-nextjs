import type { ReactNode } from "react";
import "katex/dist/katex.min.css";

interface BlogLayoutProps {
  children: ReactNode;
}

export default function BlogLayout({ children }: BlogLayoutProps) {
  return children;
}
