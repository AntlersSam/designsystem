// Rend les miniatures photo « Lilie Décrypte » (1280×720) des six films.
// Usage, depuis la racine du dépôt : node sujets/_miniatures-photo/render.cjs
// Écrit sujets/<slug>/publication/miniature-photo.png. Titres sobres, référence principale citée.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".otf": "font/otf",
  ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".css": "text/css" };
const NB = "\u00a0";
const FILMS = [
  { slug: "calendrier-mictionnel", n: "N°01", k: "Calendrier mictionnel", t: `Que lire en${NB}premier${NB}?`,
    c: "Jimenez-Cidre 2015 · Bright 2014, ICIQ-BD" },
  { slug: "douleurs-pelviennes-chroniques", n: "N°02", k: "Douleur pelvienne chronique", t: `Par quoi commencer le${NB}bilan${NB}?`,
    c: "Labat 2008 · Nabi 2022 · Abril-Coello 2023" },
  { slug: "coccygodynie", n: "N°03", k: "Coccygodynie", t: `Ce que montrent les${NB}essais`,
    c: "Maigne 2006, essai randomisé · Spine" },
  { slug: "nevralgie-pudendale", n: "N°04", k: "Névralgie pudendale", t: `Les critères de${NB}Nantes au${NB}cabinet`,
    c: "Labat 2008 · Neurourol Urodyn" },
  { slug: "diastasis-grands-droits", n: "N°05", k: "Diastasis des grands droits", t: `Les abdominaux, ce${NB}que dit l’essai`,
    c: "Gluppe 2023, essai randomisé (n = 70) · J Physiother" },
  { slug: "prolapsus-genital-feminin-guide", n: "N°06", k: "Prolapsus génital", t: `Rééducation ou pessaire en${NB}premier${NB}?`,
    c: "Recommandation HAS 2021" },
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
    for (const f of FILMS) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const qs = new URLSearchParams({ slug: f.slug, n: f.n, k: f.k, t: f.t, c: f.c }).toString();
      await page.goto(`http://127.0.0.1:${port}/sujets/_miniatures-photo/miniature.html?${qs}`, { waitUntil: "load" });
      await page.waitForFunction(() => document.body.dataset.ready === "1");
      const out = path.join(ROOT, "sujets", f.slug, "publication", "miniature-photo.png");
      await page.screenshot({ path: out });
      console.log(path.relative(ROOT, out), fs.statSync(out).size, "octets");
      await page.close();
    }
  } finally { await browser.close(); server.close(); }
});
