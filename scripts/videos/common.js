// Shared engine for the explainer videos: SVG helpers, beat timeline and captions.
// A page calls startVideo({ label, scenes, persistent }) and capture.mjs drives window.render(t).
const NS = "http://www.w3.org/2000/svg";
const MONOGRAM = '<svg viewBox="-4.3 -73.9 139.0 85.4" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9.8 7.1Q9.4 7.2 8.9 7.2Q8.4 7.2 7.9 7.2Q4.5 7.2 1.4 6Q-1.7 4.8 -2.7 1.4Q-3 0.5 -3 -0.6Q-3 -3.3 -1.3 -5.5Q-0.9 -5.9 -0.55 -6.05Q-0.2 -6.2 -0.2 -5.6Q0.1 -0.7 3.25 1.45Q6.4 3.6 10.7 3.6Q14.8 3.6 19.15 1.9Q23.5 0.2 26.9 -2.7Q31.3 -6.6 35.05 -11.7Q38.8 -16.8 42.2 -22Q43.4 -24 44.7 -26Q46 -28 47.3 -29.9H22.4Q22.2 -29.9 22.2 -30.1Q22.2 -30.6 22.95 -31.35Q23.7 -32.1 24.2 -32.1H48.7Q53.1 -38.6 57.8 -44.85Q62.5 -51.1 67.3 -56.3Q73.2 -62.5 79.65 -66.25Q86.1 -70 91.3 -70.3Q94.1 -70.5 96.35 -70.05Q98.6 -69.6 100 -68.4Q101.3 -67.4 101.9 -65.9Q102.5 -64.4 102.5 -62.8Q102.5 -62.4 102.45 -62Q102.4 -61.6 102.3 -61.1Q102 -59.5 101.1 -58.5Q100.7 -58.1 100.3 -58.1Q99.6 -58.1 100.2 -59Q101.1 -60.2 101.1 -61.9Q101.1 -62.8 100.8 -63.5Q100.1 -65.4 98.15 -66.35Q96.2 -67.3 93.6 -67.3Q88 -67.3 81.8 -63.3Q77.3 -60.4 72.65 -55.55Q68 -50.7 63.35 -44.7Q58.7 -38.7 54.1 -32.1H68.8Q69.7 -33.9 70.65 -35.7Q71.6 -37.5 72.6 -39.3Q76.3 -46 80.25 -52.15Q84.2 -58.3 87.3 -63.3Q87.6 -63.8 87.9 -63.8Q88.3 -63.8 88.4 -63.4Q88.5 -63 88.2 -62.7Q83.6 -55.7 80.15 -47.9Q76.7 -40.1 73.9 -32.1H78.8Q79 -32.1 79 -31.9Q79 -31.5 78.25 -30.7Q77.5 -29.9 76.9 -29.9H73.1Q72.2 -27.3 70.95 -22.95Q69.7 -18.6 68.75 -13.9Q67.8 -9.2 67.8 -5.3Q67.8 -1.7 68.95 0.3Q70.1 2.3 72.6 2.3Q72.9 2.3 73.2 2.3Q73.5 2.3 73.8 2.2Q75.5 1.9 77.25 0.3Q79 -1.3 80.7 -3.5Q83.1 -6.6 85.1 -10.1Q87.1 -13.6 88.1 -15.5Q88.6 -16.3 88.9 -16.3Q89.3 -16.3 89.3 -15.6Q89.3 -15.2 89 -14.6Q87.6 -12.1 85.45 -8.35Q83.3 -4.6 80.7 -1.4Q78.8 0.8 76.7 2.4Q74.6 4 72.3 4.4Q71.7 4.5 71.15 4.55Q70.6 4.6 70 4.6Q67.1 4.6 64.9 2.95Q62.7 1.3 61.9 -2.6Q61.7 -3.7 61.6 -4.9Q61.5 -6.1 61.5 -7.2Q61.5 -13 63.55 -18.9Q65.6 -24.8 67.8 -29.9H52.4Q50.8 -27.7 49.3 -25.35Q47.8 -23 46.2 -20.7Q43.3 -16.5 39.25 -11.85Q35.2 -7.2 30.4 -3.05Q25.6 1.1 20.35 3.9Q15.1 6.7 9.8 7.1ZM85.6 10.2Q78.1 10.2 73.05 7.65Q68 5.1 65.45 0.85Q62.9 -3.4 62.9 -8.6Q62.9 -12.6 64.35 -16.8Q65.8 -21 68.7 -25.1Q71.7 -29.2 76.1 -32.6Q80.5 -36 85.7 -38.05Q90.9 -40.1 96 -40.1Q101.1 -40.1 103.55 -38.05Q106 -36 106 -32.8Q106 -30.9 105.1 -28.6Q104.2 -26.3 102.3 -24Q99.7 -20.7 95.9 -18.15Q92.1 -15.6 87.85 -14.15Q83.6 -12.7 79.4 -12.7Q78.7 -12.7 78.1 -12.75Q77.5 -12.8 76.8 -12.9Q76.4 -13 76.45 -13.45Q76.5 -13.9 76.9 -13.8Q81 -13.5 85.65 -15.1Q90.3 -16.7 94.5 -19.5Q98.7 -22.3 101.1 -25.6Q103.9 -29.5 103.9 -32.8Q103.9 -35.2 102.2 -36.85Q100.5 -38.5 96.8 -38.5Q91.9 -38.5 87.3 -36.45Q82.7 -34.4 78.75 -31.1Q74.8 -27.8 72 -23.9Q69.3 -20.2 67.9 -16.1Q66.5 -12 66.5 -8.2Q66.5 -3.8 68.5 -0.05Q70.5 3.7 74.6 5.95Q78.7 8.2 85.1 8.2Q92.2 8.2 98 5.75Q103.8 3.3 108 -0.95Q112.2 -5.2 114.45 -10.65Q116.7 -16.1 116.7 -22.2Q116.7 -24.8 116.55 -27.25Q116.4 -29.7 115.6 -32Q114.5 -35.5 112.8 -39.3Q111.1 -43.1 109.75 -47.1Q108.4 -51.1 108.4 -55.2Q108.4 -58.9 109.9 -62.6Q111.9 -67.1 115.75 -69.85Q119.6 -72.6 124.8 -72.6Q126.7 -72.6 128.65 -72.05Q130.6 -71.5 132 -70.2Q133.4 -68.9 133.4 -66.6Q133.4 -65 132.4 -64.3Q131.4 -63.6 130.3 -63.6Q129.7 -63.6 129.5 -63.7L129.8 -65.7Q129.8 -68.2 128.35 -69.45Q126.9 -70.7 124.6 -70.7Q121.8 -70.7 119.1 -69.15Q116.4 -67.6 115.1 -65.2Q113.1 -61.5 113.1 -57.6Q113.1 -54.2 114.25 -50.95Q115.4 -47.7 117.05 -44.65Q118.7 -41.6 120.1 -38.8Q124.1 -31.2 124.1 -22.9Q124.1 -15.7 121.1 -9.65Q118.1 -3.6 112.8 0.85Q107.5 5.3 100.55 7.75Q93.6 10.2 85.6 10.2Z"/></svg>'; // as in src/components/Monogram.tsx
const PARAMS = new URLSearchParams(location.search);
const CLEAN = PARAMS.has("clean"); // still frames: hide moving pulses
const DARK = PARAMS.get("theme") === "dark";
document.documentElement.classList.toggle("dark", DARK);
const INTRO = 2.2, OUTRO = 3.8; // seconds of the opening and closing cards
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, p) => a + (b - a) * p;
const at = (lt, t0, d = 0.5) => ease((lt - t0) / d); // 0→1 ramp starting at t0
const C = { ink: "var(--ink)", muted: "var(--muted)", faint: "var(--faint)", blue: "var(--ink)", att: "var(--att)", attS: "var(--att-s)", ffn: "var(--ffn)", ffnS: "var(--ffn-s)", line: "var(--line)", soft: "var(--soft)", grey: "var(--track)" };
const out = (x) => 1 - (1 - clamp(x)) ** 4; // quick start, soft landing: the site's own easing

function el(tag, attrs = {}, parent, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (k !== "rx" || tag === "ellipse") n.setAttribute(k, v); // corners are square, as on the site
  if (text !== undefined) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}
function arrowDefs(svg) {
  const d = el("defs", {}, svg);
  for (const [id, c] of [["va", C.ink], ["vb", C.blue], ["vg", C.faint]]) {
    const m = el("marker", { id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerUnits: "userSpaceOnUse", markerWidth: 12, markerHeight: 12, orient: "auto" }, d);
    el("path", { d: "M0 0L10 5L0 10Z", fill: c }, m);
  }
}
const arrow = (g, d, color = "ink", w = 2) => el("path", { d, fill: "none", stroke: C[color === "ink" ? "ink" : color === "blue" ? "blue" : "faint"], "stroke-width": w, "stroke-linejoin": "round", "marker-end": `url(#${color === "ink" ? "va" : color === "blue" ? "vb" : "vg"})` }, g);
const mix = (a, b, p) => `color-mix(in srgb, var(--${b}) ${(100 * clamp(p)).toFixed(1)}%, var(--${a}))`;
const heat = (w) => mix("heat0", "heat1", w);
const onHeat = (w) => (w > (DARK ? 0.42 : 0.64) ? "var(--on-ink)" : C.ink); // the text colour that reads on heat(w)
const show = (n, o) => n.setAttribute("opacity", o);
// progressive stroke reveal; the arrowhead appears only once the line is complete
function drawIn(path, p) {
  if (path.__L === undefined) { path.__L = path.getTotalLength(); path.__m = path.getAttribute("marker-end"); }
  path.style.strokeDasharray = path.__L;
  path.style.strokeDashoffset = path.__L * (1 - clamp(p));
  if (path.__m) path.setAttribute("marker-end", p >= 0.98 ? path.__m : "none");
  else path.style.markerEnd = p >= 0.98 ? "" : "none";
}
function pill(g, x, y, w, h, label, kind = "plain", size = 22) {
  const fills = { plain: ["var(--card)", C.soft], att: [C.att, C.attS], ffn: [C.ffn, C.ffnS], ink: [C.ink, C.ink], grey: ["var(--wash)", C.soft] };
  const [f, s] = fills[kind];
  const r = el("rect", { x, y, width: w, height: h, rx: Math.min(14, h / 3), fill: f, stroke: s, "stroke-width": 2 }, g);
  const t = el("text", { x: x + w / 2, y: y + h / 2 + size * 0.36, "text-anchor": "middle", class: "vlbl", style: `font-size:${size}px${kind === "ink" ? ";fill:var(--on-ink)" : ""}` }, g, label);
  return { r, t };
}
function tex(s) { return katex.renderToString(s, { throwOnError: true }); }

/** `label` names the article, `cover` is the title in lines, `music` the credit on the closing card. */
function startVideo({ label, cover, music, scenes, persistent }) {
  const top = document.querySelector(".top");
  top.insertAdjacentHTML("afterbegin", MONOGRAM);
  document.getElementById("toplabel").textContent = label;
  document.body.insertAdjacentHTML("beforeend", `<div id="cover"><div class="open">${MONOGRAM}<p>${label}</p><h2>${cover.join("<br>")}</h2></div>` +
    `<div class="end">${MONOGRAM}<p>${music}</p></div></div>`);
  const card = document.getElementById("cover"), [opening, ending] = card.children;
  const stage = document.getElementById("stage");
  let T = INTRO;
  scenes.forEach((s) => {
    s.start = T; s.B = []; let bt = 0;
    s.beats.forEach((b) => { s.B.push(bt); bt += b.d; });
    s.end = T + bt;
    T += bt;
    const div = document.createElement("div");
    div.className = "scene";
    div.innerHTML = `<div class="textcol"><div class="kicker">${s.kicker}</div><h1><span>${s.title}</span></h1>` +
      (s.beats.length > 1 ? `<div class="dots">${s.beats.map(() => "<span></span>").join("")}</div>` : "") +
      `<div class="caps">${s.beats.map((b) => `<div class="cap"><div class="captext">${b.cap}</div>${b.tex ? `<div class="formula">${tex(b.tex)}</div>` : ""}</div>`).join("")}</div></div>`;
    stage.appendChild(div);
    s.div = div;
    s.h1 = div.querySelector("h1 span");
    s.caps = [...div.querySelectorAll(".cap")];
    s.dots = [...div.querySelectorAll(".dots span")];
    if (s.vis) {
      const v = document.createElement("div");
      v.className = "visual";
      div.appendChild(v);
      const svg = el("svg", { viewBox: "0 0 930 820", width: 986, height: 869 }, v);
      arrowDefs(svg);
      s.update = s.vis(svg, s.B);
    }
  });
  const END = T;
  window.DURATION = END + OUTRO;
  window.END = END;
  const bar = document.querySelector(".progress");
  scenes.slice(1).forEach((s) => { const b = document.createElement("b"); b.style.left = `${(100 * (s.start - INTRO)) / (END - INTRO)}%`; bar.appendChild(b); });

  window.render = (t) => {
    const F = 0.4;
    let idx = scenes.findIndex((s) => t >= s.start && t < s.end);
    if (idx < 0) idx = t < INTRO ? 0 : scenes.length - 1;
    scenes.forEach((s, i) => {
      const fin = i === 0 ? 1 : clamp((t - s.start) / F), fout = i === scenes.length - 1 ? 1 : clamp((s.end - t) / F);
      const o = i === idx ? Math.min(fin, fout) : 0;
      s.div.style.opacity = o;
      s.div.style.transform = `translateY(${(1 - fin) * 12}px)`;
      if (i !== idx) return;
      const lt = Math.min(t, END) - s.start;
      s.h1.style.transform = `translateY(${105 * (1 - (i === 0 ? 1 : out(lt / 0.8)))}%)`;
      let bi = s.B.findIndex((b, k) => lt >= b && (k === s.B.length - 1 || lt < s.B[k + 1]));
      if (bi < 0) bi = 0;
      s.caps.forEach((c, k) => {
        const cin = k === 0 ? 1 : clamp((lt - s.B[k]) / 0.35), cout = k === s.B.length - 1 ? 1 : clamp((s.B[k + 1] - lt) / 0.35);
        c.style.opacity = k === bi ? Math.min(cin, cout) : 0;
        c.style.transform = `translateY(${(1 - cin) * 10}px)`;
      });
      s.dots.forEach((d, k) => d.classList.toggle("on", k <= bi));
      if (s.update) s.update(lt);
    });
    if (persistent) persistent(t, idx, Math.min(t, END) - scenes[idx].start, scenes[idx]);
    document.getElementById("chapter").textContent = `${idx + 1} of ${scenes.length}`;
    document.getElementById("bar").style.width = `${100 * clamp((t - INTRO) / (END - INTRO))}%`;
    // the opening card is the page's own cover (.film in globals.css), so pressing play changes nothing until it lifts;
    // it goes, and the closing card comes, from the foot up across a soft edge, as the site changes its theme
    const lift = ease((t - INTRO + 0.75) / 0.75), back = ease((t - END) / 0.75);
    const edge = 140 * (t < END ? lift : back) - 40, [below, above] = t < END ? ["transparent", "#000"] : ["#000", "transparent"];
    card.style.maskImage = `linear-gradient(to top, ${below} ${edge}%, ${above} ${edge + 40}%)`;
    opening.style.opacity = t < INTRO ? 1 : 0;
    top.style.opacity = ease((t - INTRO + 0.1) / 0.4); // after the card, so the two monograms never show through each other
    ending.style.opacity = ease((t - END - 0.45) / 0.6);
  };
  window.render(0);
}
