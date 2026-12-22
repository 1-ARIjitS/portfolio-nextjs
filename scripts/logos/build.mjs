// Turns assets/logos/* into one matching set in public/logos: every logo in its own colours, without its white paper, drawn
// to the same optical size on the same square. Two sizes: 192 pixels fills the tile of any phone or laptop exactly, 352 is for
// larger screens and zooming in.
// Usage: node scripts/logos/build.mjs
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const TILE = 352;

/** `size` is the longest side as a share of the tile: solid shapes get less, line work and wide words more.
    `crop` (left, top, width, height) and `clear` are shares of the source image. */
const logos = {
  "bdma.svg": { size: 0.7 },
  "ulb.svg": { size: 0.62 },
  "upc.png": { size: 0.62, crop: [0.028, 0.05, 0.156, 0.9] },
  "centralesupelec.jpg": { size: 0.64, crop: [0.15, 0.13, 0.175, 0.54] },
  "iiserb.png": { size: 0.82, crop: [0, 0, 0.212, 1] },
  "revolut.svg": { size: 0.56 },
  "cfm.svg": { size: 0.76 },
  "mobilitydb.svg": { size: 0.76, crop: [0, 0, 1, 0.812] },
  "unb.svg": { size: 0.78, crop: [0, 0, 1, 0.76], clear: [0.05, 0.86, 0.23, 0.14] },
};

mkdirSync("public/logos", { recursive: true });
for (const file of readdirSync("public/logos")) rmSync(`public/logos/${file}`);
const manifest = {};

for (const [file, { size, crop = [0, 0, 1, 1], clear }] of Object.entries(logos)) {
  const source = sharp(`assets/logos/${file}`, { density: 900 });
  const { width, height } = await source.metadata();
  const [left, top, w, h] = [crop[0] * width, crop[1] * height, crop[2] * width, crop[3] * height].map(Math.round);
  const { data, info } = await source
    .flatten({ background: "#ffffff" })
    .extract({ left, top, width: Math.min(w, width - left), height: Math.min(h, height - top) })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // white paper becomes transparent and every other colour keeps exactly its look on white
  const pixels = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const x = (i % info.width) / info.width;
    const y = Math.floor(i / info.width) / info.height;
    if (clear && x > clear[0] && x < clear[0] + clear[2] && y > clear[1] && y < clear[1] + clear[3]) continue;
    const rgb = data.subarray(i * info.channels, i * info.channels + 3);
    const alpha = 1 - Math.min(...rgb) / 255;
    if (alpha < 0.03) continue;
    rgb.forEach((c, k) => (pixels[i * 4 + k] = Math.round(255 - (255 - c) / alpha)));
    pixels[i * 4 + 3] = Math.round(alpha * 255);
  }

  const side = Math.round(TILE * size);
  const mark = await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ background: "#ffffff00" }).png().toBuffer();
  const logo = await sharp(mark).resize({ width: side, height: side, fit: "inside" }).png().toBuffer();
  const tile = await sharp({ create: { width: TILE, height: TILE, channels: 4, background: "#ffffff00" } })
    .composite([{ input: logo, gravity: "centre" }])
    .png()
    .toBuffer();
  const name = file.replace(/\.\w+$/, "");
  manifest[name] = `/logos/${name}.${createHash("sha1").update(tile).digest("hex").slice(0, 8)}`;
  for (const width of [192, TILE])
    await sharp(tile).resize(width).avif({ quality: 62, effort: 9, tune: "iq" }).toFile(`public${manifest[name]}-${width}.avif`);
  await sharp(tile).webp({ quality: 90, effort: 6 }).toFile(`public${manifest[name]}.webp`);
}
writeFileSync("src/lib/logos.json", `${JSON.stringify(manifest, null, 2)}\n`);
