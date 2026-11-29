// Usage: node scripts/covers/journey-map.mjs scripts/covers/data/land-110m.json public/images/blog-covers/my-journey-track.svg
// Builds the "my journey" route cover from Natural Earth 110m land (world-atlas topojson).
import fs from "node:fs";

const [, , topoPath, outPath] = process.argv;
const topo = JSON.parse(fs.readFileSync(topoPath, "utf8"));

const W = 1600, H = 900;
const PAPER = "#f6f6f3", LAND = "#e8e8e2", INK = "#151922", MUTED = "#6b6f78", ACCENT = "#2341c7";

// Mercator, centred so the route sits inside the 3:2 crop (x 125..1475) the blog card uses.
const K = 6.6; // px per degree of longitude
const LON0 = 9, LAT_C = 40;
const merc = (lat) => (Math.log(Math.tan(Math.PI / 4 + (Math.max(-80, Math.min(84, lat)) * Math.PI) / 360)) * 180) / Math.PI;
const proj = ([lon, lat]) => [W / 2 + K * (lon - LON0), H / 2 + 20 - K * (merc(lat) - merc(LAT_C))];

// Decode topojson arcs (quantized + delta encoded).
const { scale, translate } = topo.transform;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; });
});
const arcPts = (i) => (i >= 0 ? arcs[i] : arcs[~i].slice().reverse());
const ringPts = (ring) => ring.flatMap((i, n) => (n ? arcPts(i).slice(1) : arcPts(i)));

const rings = [];
for (const g of topo.objects.land.geometries) {
  const polys = g.type === "Polygon" ? [g.arcs] : g.arcs;
  for (const poly of polys) for (const ring of poly) rings.push(ringPts(ring));
}

let d = "";
for (const raw of rings) {
  if (Math.max(...raw.map((p) => p[1])) < -55) continue; // Antarctica
  // unwrap antimeridian jumps so rings stay continuous
  let shift = 0;
  let ring = raw.map((p, i) => {
    if (i && Math.abs(p[0] - raw[i - 1][0]) > 180) shift += p[0] < raw[i - 1][0] ? 360 : -360;
    return [p[0] + shift, p[1]];
  });
  if (Math.min(...ring.map((p) => p[0])) < -180) ring = ring.map(([x, y]) => [x + 360, y]);
  const pts = ring.map(proj);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  if (Math.max(...xs) < -20 || Math.min(...xs) > W + 20 || Math.max(...ys) < -20 || Math.min(...ys) > H + 20) continue;
  // drop points within 2.5px of the last kept one
  const kept = [];
  for (const p of pts) {
    const q = kept[kept.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) kept.push(p);
  }
  if (kept.length < 4) continue;
  const area = kept.reduce((a, p, i) => { const q = kept[(i + 1) % kept.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  if (Math.abs(area) < 40) continue; // skip specks
  d += "M" + kept.map((p) => `${Math.round(p[0])} ${Math.round(p[1])}`).join("L") + "Z";
}

// Stops in the order the post tells them.
const stops = [
  { name: "Bhubaneswar", country: "Odisha, India", ll: [85.82, 20.3], label: "above" },
  { name: "Fredericton", country: "Canada", ll: [-66.64, 45.96], label: "aboveleft" },
  { name: "Brussels", country: "Belgium", ll: [4.35, 50.85], label: "right" },
  { name: "Barcelona", country: "Spain", ll: [2.17, 41.39], label: "below" },
  { name: "Paris", country: "France", ll: [2.35, 48.86], label: "left" },
  { name: "Dubai", country: "UAE", ll: [55.27, 25.2], label: "below" },
].map((s) => ({ ...s, p: proj(s.ll) }));

// Quadratic legs; bend > 0 bows to the left of travel direction (north for westward legs).
const bends = [-0.38, -0.16, -0.45, 0.22, 0.1];
const r1 = (n) => Math.round(n * 10) / 10;
let route = `M${r1(stops[0].p[0])} ${r1(stops[0].p[1])}`;
for (let i = 0; i < stops.length - 1; i++) {
  const [a, b] = [stops[i].p, stops[i + 1].p];
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const c = [mx - dy * bends[i], my + dx * bends[i]];
  route += `Q${r1(c[0])} ${r1(c[1])} ${r1(b[0])} ${r1(b[1])}`;
}

const SERIF = "Georgia, 'Times New Roman', Times, serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const labels = stops.map((s, i) => {
  const [x, y] = s.p;
  const off = { below: [0, 44, "middle"], above: [0, -46, "middle"], right: [30, 6, "start"], left: [-26, 9, "end"], aboveleft: [-12, -42, "end"] }[s.label];
  const lx = x + off[0], ly = y + off[1];
  return `<text x="${r1(lx)}" y="${r1(ly)}" text-anchor="${off[2]}"><tspan font-family="${SERIF}" font-size="30" fill="${INK}">${s.name}</tspan><tspan x="${r1(lx)}" dy="26" font-family="${SANS}" font-size="16" letter-spacing="2.2" fill="${MUTED}">${String(i + 1).padStart(2, "0")} · ${s.country.toUpperCase()}</tspan></text>`;
}).join("\n  ");
const dots = stops.map(({ p: [x, y] }, i) =>
  i === 0 || i === stops.length - 1
    ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="9" fill="${i ? ACCENT : PAPER}" stroke="${ACCENT}" stroke-width="3.5"/>`
    : `<circle cx="${r1(x)}" cy="${r1(y)}" r="6.5" fill="${INK}" stroke="${PAPER}" stroke-width="3"/>`
).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">Route from Bhubaneswar, India to Fredericton, Canada, then Brussels, Barcelona, Paris and Dubai, UAE</title>
<rect width="${W}" height="${H}" fill="${PAPER}"/>
<path d="${d}" fill="${LAND}"/>
<path d="${route}" fill="none" stroke="${PAPER}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${route}" fill="none" stroke="${ACCENT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
${dots}
<g>
  ${labels}
</g>
</svg>
`;
fs.writeFileSync(outPath, svg);
console.log(`wrote ${outPath} ${(svg.length / 1024).toFixed(1)} KB`);
