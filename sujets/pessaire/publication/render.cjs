// Rend les miniatures YouTube « Lilie Décrypte » de la série Le pessaire (1280×720, 2 variantes par épisode).
// Usage, depuis la racine du dépôt : node sujets/pessaire/publication/render.cjs
// Écrit sujets/pessaire-<sujet>/publication/miniature-a.png et miniature-b.png.
// Sert le dépôt en local (polices, logo et schémas lus dans videos/pessaire-*-youtube/),
// Playwright Chromium, deviceScaleFactor 1, capture après document.fonts.ready.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../../..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".otf": "font/otf",
  ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".css": "text/css" };
const EPS = { 1: "pessaire-mecanisme", 2: "pessaire-choix", 3: "pessaire-essai", 4: "pessaire-suivi", 5: "pessaire-reeducation" };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0].split("#")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});

server.listen(0, "127.0.0.1", async () => {
  const port = server.address().port;
  const browser = await chromium.launch();
  try {
    for (const [ep, slug] of Object.entries(EPS)) {
      for (const v of ["a", "b"]) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
        page.on("pageerror", (e) => console.warn(slug, v, e.message));
        await page.goto(`http://127.0.0.1:${port}/sujets/pessaire/publication/miniature.html?ep=${ep}&v=${v}`, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(() => document.body.dataset.ready === "1");
        const bad = await page.evaluate(() => [...document.fonts].filter((f) => f.status !== "loaded").map((f) => f.family));
        if (bad.length) console.warn("polices non chargées :", bad);
        const out = path.join(ROOT, "sujets", slug, "publication", `miniature-${v}.png`);
        fs.mkdirSync(path.dirname(out), { recursive: true });
        await page.screenshot({ path: out });
        console.log(path.relative(ROOT, out), fs.statSync(out).size, "octets");
        await page.close();
      }
    }
  } finally { await browser.close(); server.close(); }
});
