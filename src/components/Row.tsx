import type { ReactNode } from "react";

/** A logo in its own colours. Its tile is light in both themes, as the logo was drawn for. */
export function Logo({ src }: { src: string }) {
  return (
    <picture className="logo">
      <source type="image/avif" srcSet={`${src}-192.avif 192w, ${src}-352.avif 352w`} sizes="64px" />
      <img src={`${src}.webp`} alt="" width={352} height={352} loading="lazy" decoding="async" />
    </picture>
  );
}

/** Every entry on the site, from degree to article, is the same row: what and when in the first column, the story in the
    other three. */
export default function Row({ as: Tag = "article", logo, aside, children }: { as?: "article" | "div"; logo?: string; aside: ReactNode; children: ReactNode }) {
  return (
    <Tag className="row">
      <div className="row-aside">
        {logo && <Logo src={logo} />}
        <div>{aside}</div>
      </div>
      <div className="min-w-0">{children}</div>
    </Tag>
  );
}
