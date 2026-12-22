/* Rendu image par image d'un film 3D (canvas WebGL), une seule recherche par image.
 *   node tools/capture3d.mjs videos/<slug> [--workers 3] [--fps 30] [--samples 6] [--max n]
 * Reprend où il s'était arrêté : les images déjà faites dans .frames/ sont gardées. */
import http from "http"; import fs from "fs"; import path from "path"; import { createRequire } from "module"; import { spawnSync } from "child_process";
const { chromium } = createRequire(import.meta.url)("playwright");
const a = process.argv.slice(2), root = path.resolve(a[0]), opt = (k, d) => (a.includes("--" + k) ? +a[a.indexOf("--" + k) + 1] : d);
const W = opt("workers", 3), FPS = opt("fps", 30), SAMPLES = opt("samples", 6), MAX = opt("max", Infinity), dir = path.join(root, ".frames");
fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(path.join(root, "out"), { recursive: true });
const mime = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css" };
const sv = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split("?")[0])), (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": mime[path.extname(q.url)] || "application/octet-stream" }); r.end(e ? "" : d); })).listen(0);
const name = (i) => path.join(dir, String(i).padStart(5, "0") + ".jpg");
let next = 0, total = Infinity, done = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: W }, async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio", "--force-color-profile=srgb"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => { console.error(e.message); process.exit(1); });
  await p.addInitScript(`window.__timelines={};window.HL_SAMPLES=${SAMPLES}`);
  await p.goto(`http://localhost:${sv.address().port}/index.html`);
  await p.waitForFunction(() => !!window.__timelines.main, null, { timeout: 120000, polling: 200 });
  total = Math.round((await p.evaluate(() => +document.querySelector("[data-composition-id=main]").dataset.duration)) * FPS);
  while (next < total && done < MAX) {
    const i = next++; if (fs.existsSync(name(i))) continue;
    await p.evaluate((t) => { window.__timelines.main.seek(t); }, i / FPS);
    await p.screenshot({ path: name(i) + ".tmp", type: "jpeg", quality: 98 }); fs.renameSync(name(i) + ".tmp", name(i));
    if (++done % 50 === 0) console.log(`${i}/${total} · ${((Date.now() - t0) / 1000 / done).toFixed(2)} s/image`);
  }
  await b.close();
}));
sv.close(); console.log(`${done} images en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (next >= total) { const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-framerate", FPS, "-i", path.join(dir, "%05d.jpg"), "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", path.join(root, "out/render.mp4")], { stdio: "inherit" }); process.exit(r.status); }
