// Shared engine for the explainer videos: SVG helpers, beat timeline, captions, and cue export.
// A page calls startVideo({ label, scenes, persistent }) and capture.mjs drives window.render(t).
const NS = "http://www.w3.org/2000/svg";
const PARAMS = new URLSearchParams(location.search);
const CLEAN = PARAMS.has("clean"); // poster frames: hide moving pulses
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, p) => a + (b - a) * p;
const at = (lt, t0, d = 0.5) => ease((lt - t0) / d); // 0→1 ramp starting at t0
const C = { ink: "#1b2133", muted: "#5d6270", faint: "#8b909c", blue: "#2446c5", att: "#e6ebfc", attS: "#93a6e6", ffn: "#f4ecda", ffnS: "#cfb98a", line: "#d3d4ce", soft: "#c7c9c3", grey: "#e2e2dc" };

function el(tag, attrs = {}, parent, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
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
const heat = (w) => { w = clamp(w); return `rgb(${Math.round(lerp(255, 36, w))},${Math.round(lerp(255, 70, w))},${Math.round(lerp(255, 197, w))})`; };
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
  const fills = { plain: ["#fff", C.soft], att: [C.att, C.attS], ffn: [C.ffn, C.ffnS], ink: [C.ink, C.ink], grey: ["#efefea", C.soft] };
  const [f, s] = fills[kind];
  const r = el("rect", { x, y, width: w, height: h, rx: Math.min(14, h / 3), fill: f, stroke: s, "stroke-width": 2 }, g);
  const t = el("text", { x: x + w / 2, y: y + h / 2 + size * 0.36, "text-anchor": "middle", class: "vlbl", style: `font-size:${size}px${kind === "ink" ? ";fill:#fff" : ""}` }, g, label);
  return { r, t };
}
function tex(s) { return katex.renderToString(s, { throwOnError: true }); }

function startVideo({ label, scenes, persistent }) {
  document.getElementById("toplabel").textContent = label;
  const stage = document.getElementById("stage");
  const cues = [];
  let T = 0;
  scenes.forEach((s, si) => {
    s.start = T; s.B = []; let bt = 0;
    s.beats.forEach((b, bi) => { s.B.push(bt); if (bi > 0) cues.push({ t: T + bt, kind: "beat" }); bt += b.d; });
    s.end = T + bt;
    if (si > 0) cues.push({ t: T, kind: "scene" });
    (s.pops ? s.pops(s.B) : []).forEach((p) => cues.push({ t: T + p, kind: "pop" }));
    T += bt;
    const div = document.createElement("div");
    div.className = "scene";
    div.innerHTML = `<div class="textcol"><div class="kicker">${s.kicker}</div><h1>${s.title}</h1>` +
      (s.beats.length > 1 ? `<div class="dots">${s.beats.map(() => "<span></span>").join("")}</div>` : "") +
      `<div class="caps">${s.beats.map((b) => `<div class="cap"><div class="captext">${b.cap}</div>${b.tex ? `<div class="formula">${tex(b.tex)}</div>` : ""}</div>`).join("")}</div></div>`;
    stage.appendChild(div);
    s.div = div;
    s.caps = [...div.querySelectorAll(".cap")];
    s.dots = [...div.querySelectorAll(".dots span")];
    if (s.vis) {
      const v = document.createElement("div");
      v.className = "visual";
      div.appendChild(v);
      const svg = el("svg", { viewBox: "0 0 930 820", width: 930, height: 820 }, v);
      arrowDefs(svg);
      s.update = s.vis(svg, s.B);
    }
  });
  cues.sort((a, b) => a.t - b.t);
  window.DURATION = T;
  window.CUES = cues;
  window.SCENE_STARTS = scenes.map((s) => s.start);
  const bar = document.querySelector(".progress");
  scenes.slice(1).forEach((s) => { const b = document.createElement("b"); b.style.left = `${(100 * s.start) / T}%`; bar.appendChild(b); });

  window.render = (t) => {
    const F = 0.4;
    let idx = scenes.findIndex((s) => t >= s.start && t < s.end);
    if (idx < 0) idx = scenes.length - 1;
    scenes.forEach((s, i) => {
      const fin = i === 0 ? 1 : clamp((t - s.start) / F), fout = i === scenes.length - 1 ? 1 : clamp((s.end - t) / F);
      const o = t >= s.start && t < s.end ? Math.min(fin, fout) : 0;
      s.div.style.opacity = o;
      s.div.style.transform = `translateY(${(1 - fin) * 12}px)`;
      if (i !== idx) return;
      const lt = t - s.start;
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
    if (persistent) persistent(t, idx, t - scenes[idx].start, scenes[idx]);
    document.getElementById("chapter").textContent = `${String(idx + 1).padStart(2, "0")} / ${scenes.length}`;
    document.getElementById("bar").style.width = `${100 * clamp(t / T)}%`;
  };
  window.render(0);
}
