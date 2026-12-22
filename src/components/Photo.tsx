import photos from "@/lib/photos.json";

export type PhotoName = keyof typeof photos;

interface PhotoProps {
  /** A file in assets/photos, without its extension; sizes come from scripts/photos/build.mjs */
  name: PhotoName;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export default function Photo({ name, alt, sizes, priority, className = "" }: PhotoProps) {
  const { file, ratio } = photos[name];
  const srcSet = (widths: number[]) => widths.map((width) => `/images/photos/${file}-${width}.avif ${width}w`).join(", ");
  return (
    <picture>
      {/* phones have very dense screens; past this the extra weight is not visible, and the first photo has to be quick */}
      <source type="image/avif" media="(max-width: 639px)" srcSet={srcSet(priority ? [480, 640] : [480, 640, 800])} sizes={sizes} />
      <source type="image/avif" srcSet={srcSet([480, 640, 800, 1200, 1600])} sizes={sizes} />
      <img
        src={`/images/photos/${file}.webp`}
        alt={alt}
        width={1200}
        height={Math.round(1200 / ratio)}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
    </picture>
  );
}
