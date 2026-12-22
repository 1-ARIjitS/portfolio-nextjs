// Turns assets/photos/*.jpg into the sizes the site serves, so no visitor ever waits for an image to be resized.
// Each name carries a stamp of its contents: browsers keep a photo for a year, and a changed one still shows at once.
// Usage: node scripts/photos/build.mjs
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const manifest = {};
const recipe = readFileSync(new URL(import.meta.url));

rmSync("public/images/photos", { recursive: true, force: true });
mkdirSync("public/images/photos", { recursive: true });
for (const file of readdirSync("assets/photos").sort()) {
  const source = readFileSync(`assets/photos/${file}`);
  const name = file.replace(/\.jpg$/, "");
  const stamp = createHash("sha1").update(source).update(recipe).digest("hex").slice(0, 8);
  const { width: w, height: h } = await sharp(source).metadata();
  manifest[name] = { file: `${name}.${stamp}`, ratio: Number((w / h).toFixed(4)) };
  for (const width of [480, 640, 800, 1200, 1600]) {
    const image = sharp(source).resize({ width, withoutEnlargement: true });
    const out = `public/images/photos/${name}.${stamp}`;
    // the portrait is the one photo every visitor waits for; phone screens are dense enough to hide a little more compression
    const quality = name === "portrait" && width <= 640 ? 44 : 48;
    await image.clone().avif({ quality, effort: 9, tune: "iq", chromaSubsampling: "4:2:0" }).toFile(`${out}-${width}.avif`);
    if (width === 1200) await image.clone().webp({ quality: 80 }).toFile(`${out}.webp`);
  }
}
writeFileSync("src/lib/photos.json", `${JSON.stringify(manifest, null, 2)}\n`);
