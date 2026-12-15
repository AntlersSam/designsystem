// Rend les visuels de publication (miniatures YouTube, couverture du réel).
// Usage, depuis la racine du dépôt : node sujets/prolapsus-genital-feminin-guide/publication/render.cjs
// Sert le dépôt en local (les polices et le schéma sont lus dans videos/…),
// Playwright Chromium, deviceScaleFactor 1, capture après document.fonts.ready.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../../..");
const REL = path.relative(ROOT, __dirname).split(path.sep).join("/");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".otf": "font/otf", ".woff2": "font/woff2", ".png": "image/png", ".css": "text/css" };

const JOBS = [
  { page: "miniature.html#a", out: "miniature-a.png", w: 1280, h: 720 },
  { page: "miniature.html#b", out: "miniature-b.png", w: 1280, h: 720 },
  { page: "couverture-reel.html", out: "couverture-reel.png", w: 1080, h: 1920 },
];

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
    for (const j of JOBS) {
      const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 });
      await page.goto(`http://127.0.0.1:${port}/${REL}/${j.page}`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => document.body.dataset.ready === "1");
      const bad = await page.evaluate(() => [...document.fonts].filter((f) => f.status !== "loaded").map((f) => f.family + " " + f.weight));
      if (bad.length) console.warn("polices non chargées :", bad);
      await page.screenshot({ path: path.join(__dirname, j.out) });
      console.log(j.out, fs.statSync(path.join(__dirname, j.out)).size, "octets");
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});
