import Photo from "@/components/Photo";
import PhotoViewer, { type Shot } from "@/components/PhotoViewer";

const PRIVACY = "Privacy-Preserving AI Hackathon";

/** `ratio` is the file's width over its height, so no photo is ever cropped */
const photos: Shot[] = [
  { name: "graduation", ratio: 1.2, event: "Graduation", alt: "Arijit holding a certificate on stage at the graduation" },
  { name: "hackupc-2025-stage", ratio: 1.612, event: "HackUPC 2025", alt: "Winners and the Revolut team on stage" },
  { name: "hackupc-2025-team", ratio: 1.438, event: "HackUPC 2025", alt: "The RevPoints+ team on stage" },
  { name: "hackupc-2024-award", ratio: 0.983, event: "HackUPC 2024", alt: "Receiving the InterSystems certificate" },
  { name: "hackupc-2024-team", ratio: 1.333, event: "HackUPC 2024", alt: "The Klìnic team holding painted planets" },
  { name: "privacy-ai-talk", ratio: 1.5, event: PRIVACY, alt: "Presenting NeuroCrypt to the room with two teammates" },
  { name: "privacy-ai-solution", ratio: 0.901, event: PRIVACY, alt: "Arijit explaining the NeuroCrypt model on screen" },
  { name: "privacy-ai-desk", ratio: 1.5, event: PRIVACY, alt: "Working at the team's table" },
  { name: "privacy-ai-celebrate", ratio: 0.749, event: PRIVACY, alt: "The NeuroCrypt team celebrating" },
];
const [graduation, stage, team, award, planets, talk, solution, desk, celebrate] = photos.map(({ ratio }, i) => ({ i, ratio }));
const title = { i: -1, ratio: 1.3 };

/** The wall is rows and columns of photos, nested */
type Part = { i: number; ratio: number } | { row: Part[] } | { column: Part[] };

/** A part's height is always `slope * width + extra`, however photos and gaps are nested inside it.
    All lengths are per cent of the wall's width. */
function height(part: Part, gap: number): { slope: number; extra: number } {
  if ("ratio" in part) return { slope: 1 / part.ratio, extra: 0 };
  const parts = ("row" in part ? part.row : part.column).map((p) => height(p, gap));
  const sum = (value: (p: (typeof parts)[number]) => number) => parts.reduce((total, p) => total + value(p), 0);
  const gaps = gap * (parts.length - 1);
  if ("column" in part) return { slope: sum((p) => p.slope), extra: sum((p) => p.extra) + gaps };
  const slope = 1 / sum((p) => 1 / p.slope);
  return { slope, extra: slope * (sum((p) => p.extra / p.slope) - gaps) };
}

type Box = { i: number; x: number; y: number; w: number; h: number };

function place(part: Part, gap: number, x = 0, y = 0, w = 100): Box[] {
  const { slope, extra } = height(part, gap);
  const h = slope * w + extra;
  if ("ratio" in part) return [{ i: part.i, x, y, w, h }];
  return ("row" in part ? part.row : part.column).flatMap((child) => {
    const size = height(child, gap);
    const width = "row" in part ? (h - size.extra) / size.slope : w;
    const boxes = place(child, gap, x, y, width);
    if ("row" in part) x += width + gap;
    else y += size.slope * width + size.extra + gap;
    return boxes;
  });
}

const walls = [
  {
    from: 0,
    boxes: place(
      { column: [graduation, { row: [award, solution] }, stage, { row: [celebrate, planets] }, talk, desk, team] },
      2.4
    ),
  },
  {
    from: 768,
    boxes: place(
      {
        column: [
          { row: [graduation, { column: [talk, team] }] },
          { row: [award, planets, celebrate, solution] },
          { row: [stage, desk] },
        ],
      },
      1.6
    ),
  },
  {
    from: 1024,
    boxes: place(
      {
        row: [
          { column: [{ row: [title, award, planets] }, { row: [{ column: [talk, team] }, graduation] }] },
          { column: [stage, desk, { row: [celebrate, solution] }] },
        ],
      },
      1.1
    ),
  },
];

/** Every photo's place as CSS */
const css = walls
  .map(({ from, boxes }) => {
    const total = Math.max(...boxes.map(({ y, h }) => y + h));
    const n = (value: number) => value.toFixed(3);
    const rules = boxes.map(({ i, x, y, w, h }) => {
      const top = (y / total) * 100;
      const tall = (h / total) * 100;
      return `.shot-${i}{left:${n(x)}%;top:${n(top)}%;width:${n(w)}%;height:${n(tall)}%}`;
    });
    return `@media(min-width:${from}px){.wall{aspect-ratio:100/${n(total)}}${rules.join("")}}`;
  })
  .join("");

/** How wide a photo is drawn at each window width, so the browser fetches the size it needs */
const sizes = (photo: number) =>
  [...walls]
    .reverse()
    .map(({ from, boxes }) => `${from ? `(min-width: ${from}px) ` : ""}${Math.ceil(boxes.find(({ i }) => i === photo)!.w * 0.94)}vw`)
    .join(", ");

export default function Moments() {
  return (
    <section id="moments" aria-labelledby="moments-title" className="section moments">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <h2 id="moments-title" className="title">
        Moments
      </h2>
      <PhotoViewer photos={photos}>
        {photos.map(({ name, event, alt }, i) => (
          <figure key={name} className={`photo shot shot-${i}`}>
            <button type="button" aria-label={`Enlarge: ${alt}`}>
              <Photo name={name} alt={alt} sizes={sizes(i)} />
            </button>
            <figcaption>{event}</figcaption>
          </figure>
        ))}
      </PhotoViewer>
    </section>
  );
}
