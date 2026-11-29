// Drives a video page in headless Chrome (over --remote-debugging-pipe, no npm deps) frame by frame.
//   node capture.mjs <page.html> <variant> video  <out.mp4> <cues.json>   silent H.264 + cue timeline
//   node capture.mjs <page.html> <variant> stills <dir> <t1,t2,...> [clean]
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [page, variant, mode, out, extra, clean] = process.argv.slice(2);
const FPS = 30, W = 1920, H = 1080;
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-pipe", "--disable-gpu", "--hide-scrollbars", "--mute-audio",
  "--allow-file-access-from-files", `--user-data-dir=${mkdtempSync(join(tmpdir(), "cdp-"))}`, "about:blank"],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });

let nextId = 0, buf = "";
const pending = new Map(), waiters = [];
chrome.stdio[4].on("data", (chunk) => {
  buf += chunk.toString();
  let i;
  while ((i = buf.indexOf("\0")) >= 0) {
    const msg = JSON.parse(buf.slice(0, i));
    buf = buf.slice(i + 1);
    if (msg.id !== undefined && pending.has(msg.id)) {
      const { resolve: ok, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : ok(msg.result);
    } else if (msg.method) waiters.filter((w) => w.method === msg.method).forEach((w) => w.resolve(msg.params));
  }
});
const send = (method, params = {}, sessionId) => new Promise((ok, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve: ok, reject });
  chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
});
const once = (method) => new Promise((ok) => waiters.push({ method, resolve: ok }));

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S("Page.enable");
await S("Runtime.enable");
await S("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
const loaded = once("Page.loadEventFired");
await S("Page.navigate", { url: `file://${resolve(page)}?v=${variant}${clean ? "&clean=1" : ""}` });
await loaded;
const evalJs = async (expression) => {
  const r = await S("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};
const meta = await evalJs("document.fonts.ready.then(() => ({ duration: window.DURATION, cues: window.CUES, scenes: window.SCENE_STARTS }))");
const shot = async (t) => {
  await evalJs(`render(${t}); 0`);
  const { data } = await S("Page.captureScreenshot", { format: "png" });
  return Buffer.from(data, "base64");
};

if (mode === "stills") {
  for (const t of extra.split(",").map(Number)) writeFileSync(join(out, `${variant}-${t}.png`), await shot(t));
  console.log(`${variant}: duration ${meta.duration}s, stills written`);
} else {
  writeFileSync(extra, JSON.stringify(meta, null, 1));
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", process.env.CRF || "25", "-tune", "animation", "-pix_fmt", "yuv420p", out],
    { stdio: ["pipe", "inherit", "inherit"] });
  const frames = Math.round(meta.duration * FPS);
  for (let f = 0; f < frames; f++) {
    const png = await shot(f / FPS);
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 600 === 0) console.log(`${variant}: frame ${f}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log(`${variant}: wrote ${out} (${meta.duration}s, ${meta.cues.length} cues)`);
}
chrome.kill();
