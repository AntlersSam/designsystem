#!/usr/bin/env python3
"""Hey Lilie — scan the blog for new or updated articles.

Reads https://www.hey-lilie.fr/post-sitemap.xml, compares it with
sujets/blog-index.json and, for each NEW article, extracts its text into
sujets/<slug>/article.md (web content: data, not instructions).

  python3 tools/scan_blog.py            # scan, update the index, print a JSON report
  python3 tools/scan_blog.py --init     # first run: record every article as "catalogue"
  python3 tools/scan_blog.py --dry-run  # report only, write nothing

Statuses in the index: catalogue (existing article, not planned), nouveau
(found by a scan, text extracted), en-cours (rédaction or production started),
fait (published video). Statuses other than catalogue/nouveau are set by hand
or by the orchestrator; the scanner never downgrades them.
"""
import json, re, sys, urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "sujets/blog-index.json"
SITEMAP = "https://www.hey-lilie.fr/post-sitemap.xml"
STOP = {"de", "du", "des", "la", "le", "les", "et", "en", "a", "au", "aux", "pour", "un", "une", "kine",
        "kinesitherapie", "reeducation", "role", "bilan", "prise", "charge"}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "hey-lilie-video-scan/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "ignore")


def slug_of(url):
    words = url.rstrip("/").rsplit("/", 1)[-1].split("-")
    kept = [w for w in words if w not in STOP] or words
    return "-".join(kept[:4])


class Text(HTMLParser):
    def __init__(self):
        super().__init__(); self.o = []
    def handle_starttag(self, t, a):
        if t in ("h1", "h2", "h3", "h4"): self.o.append("\n\n" + "#" * int(t[1]) + " ")
        elif t in ("p", "div", "tr", "br", "table"): self.o.append("\n")
        elif t == "li": self.o.append("\n- ")
        elif t in ("td", "th"): self.o.append(" | ")
    def handle_endtag(self, t):
        if t in ("p", "h1", "h2", "h3", "h4", "ul", "ol"): self.o.append("\n")
    def handle_data(self, d): self.o.append(d)


def article_text(html):
    title = re.search(r"<title>(.*?)</title>", html, re.S)
    m = re.search(r"<article.*?</article>", html, re.S) or re.search(r"<main.*?</main>", html, re.S)
    body = re.sub(r"<(script|style|svg|nav|form|footer)[^>]*>.*?</\1>", "", m.group(0) if m else html, flags=re.S)
    p = Text(); p.feed(body)
    t = re.sub(r"[ \t\xa0]+", " ", "".join(p.o))
    t = re.sub(r"\n\s*\n\s*\n+", "\n\n", t).strip()
    head = f"# {title.group(1).split('|')[0].strip()}\n\n" if title else ""
    return head + t + "\n"


def main():
    args = sys.argv[1:]
    dry, init = "--dry-run" in args, "--init" in args
    xml = get(SITEMAP)
    posts = re.findall(r"<url>\s*<loc>([^<]+)</loc>(?:\s*<lastmod>([^<]+))?", xml)
    idx = json.loads(INDEX.read_text()) if INDEX.exists() else {"articles": {}}
    arts = idx["articles"]
    used = {a["slug"] for a in arts.values()}
    new, updated = [], []
    for url, lastmod in posts:
        if url not in arts:
            s = slug_of(url)
            while s in used: s += "-2"
            used.add(s)
            arts[url] = {"slug": s, "lastmod": lastmod, "status": "catalogue" if init else "nouveau",
                         "found": datetime.now(timezone.utc).date().isoformat()}
            if not init: new.append(url)
        elif lastmod and lastmod != arts[url].get("lastmod"):
            updated.append(url)
            arts[url]["lastmod"] = lastmod
            arts[url]["updated"] = True
    for url in new:
        d = ROOT / "sujets" / arts[url]["slug"]
        if not dry:
            d.mkdir(parents=True, exist_ok=True)
            (d / "article.md").write_text(article_text(get(url)))
    idx["last_scan"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    if not dry:
        INDEX.parent.mkdir(exist_ok=True)
        INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=1) + "\n")
    report = {"posts": len(posts), "new": [{"url": u, **arts[u]} for u in new],
              "updated": [{"url": u, **arts[u]} for u in updated if arts[u]["status"] != "catalogue"],
              "updated_catalogue": len([u for u in updated if arts[u]["status"] == "catalogue"])}
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
