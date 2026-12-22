import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { JsonLd, person, SITE_URL } from "@/lib/seo";
import VideoPlayer, { type VideoPlayerProps } from "./VideoPlayer";

/** A file in public/videos/, with a mark of its contents in the address: browsers keep videos for long, but fetch a changed one */
const address = (file: string) => {
  const mark = createHash("md5").update(readFileSync(`public/videos/${file}`)).digest("hex").slice(0, 8);
  return `/videos/${file}?v=${mark}`;
};

/** The player with its caption, and what search engines need to list it as a video. */
export default function VideoFigure({ uploaded, caption, ...video }: Omit<VideoPlayerProps, "light" | "dark"> & { uploaded: string; caption: string }) {
  const light = address(`${video.name}.mp4`);

  return (
    <figure className="film-figure">
      <JsonLd
        graph={[
          {
            "@type": "VideoObject",
            name: video.title.replace("|", " "),
            description: video.label,
            duration: `PT${video.length.replace(":", "M")}S`,
            uploadDate: `${uploaded}T00:00:00Z`,
            thumbnailUrl: SITE_URL + address(`${video.name}.jpg`),
            contentUrl: SITE_URL + light,
            author: person,
          },
        ]}
      />
      <VideoPlayer {...video} light={light} dark={address(`${video.name}-dark.mp4`)} />
      <figcaption className="small mt-3">{caption}</figcaption>
    </figure>
  );
}
