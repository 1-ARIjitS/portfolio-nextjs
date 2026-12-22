// Draws the picture shown when the site is shared (og.jpg) and the initials as the site's icon, for browser tabs, search results
// and phone home screens, from the site's own portrait, typeface and monogram. Next.js links the icons in src/app by itself, under
// names that change with their contents, so browsers never keep an old one. Needs Google Chrome (override the path with CHROME=).
// Usage: node scripts/share/build.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const work = mkdtempSync(join(tmpdir(), "share-"));
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const [, box, path] = readFileSync("src/components/Monogram.tsx", "utf8").match(/viewBox="([^"]+)".* d="([^"]+)"/s);

/** A page, photographed */
function shoot(css, body, width, height) {
  const page = join(work, "page.html");
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:${width}px;height:${height}px;overflow:hidden;background:#000;color:#f5f1e6}${css}</style>${body}`);
  execFileSync(CHROME, ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", `--window-size=${width},${height}`,
    "--virtual-time-budget=3000", `--screenshot=${join(work, "shot.png")}`, `file://${page}`], { stdio: "ignore" });
  return sharp(readFileSync(join(work, "shot.png"))).extract({ left: 0, top: 0, width, height });
}

const card = shoot(
  `@font-face{font-family:N;src:url(${data("src/app/fonts/newsreader.woff2", "font/woff2")})}
  body{font-family:N;display:grid;grid-template:auto 1fr/1fr 459px;padding:28px}
  h1{font-weight:400;font-size:168px;line-height:.9;letter-spacing:-.04em;padding:10px 0 0 22px}
  p{align-self:end;padding:0 0 10px 27px;font-size:34px;letter-spacing:-.005em}
  div{grid-area:1/2/span 2;height:574px;overflow:hidden;position:relative}
  img{position:absolute;bottom:0;width:100%;height:108%;object-fit:cover}`,
  `<h1>Arijit<br>Samal</h1><p>Data Scientist &amp; AI Engineer</p><div><img src="${data("assets/photos/portrait.jpg", "image/jpeg")}"></div>`,
  1200,
  630
);
await card.jpeg({ quality: 84, mozjpeg: true }).toFile("public/images/og.jpg");

// heavier strokes than on the page, so the letters hold at 16 pixels
for (const [file, size, weight] of [["icon", 192, 5], ["apple-icon", 180, 3]]) {
  const mark = `<svg viewBox="${box}" fill="currentColor" stroke="currentColor" stroke-width="${weight}" stroke-linejoin="round" overflow="visible"><path d="${path}"/></svg>`;
  // Chrome's window is never smaller than 500 pixels, so the icon is drawn large and scaled down
  const icon = shoot("body{display:grid;place-items:center}svg{width:525px}", mark, 600, 600);
  await sharp(await icon.toBuffer()).resize(size).png({ palette: true, colours: 32 }).toFile(`src/app/${file}.png`);
}

// the old address some programs still ask for: an .ico is a 22-byte label around a small picture
const small = await sharp("src/app/icon.png").resize(48).png().toBuffer();
const label = Buffer.from([0, 0, 1, 0, 1, 0, 48, 48, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0]);
label.writeUInt32LE(small.length, 14);
writeFileSync("src/app/favicon.ico", Buffer.concat([label, small]));
