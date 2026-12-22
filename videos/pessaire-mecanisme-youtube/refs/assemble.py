#!/usr/bin/env python3
"""Rebuild index.html from the prolapsus film's head (kit CSS block, rewritten by build.py),
refs/body.html (layout) and refs/film.js (timeline). Run before build.py."""
from pathlib import Path
here = Path(__file__).resolve().parent.parent
src = (here.parent / "prolapsus-genital-youtube/index.html").read_text().splitlines(True)
cut = next(i for i, l in enumerate(src) if l.strip().startswith("/* /@hl:css */"))
head = "".join(src[:cut + 1])
head = head.replace("Prolapsus génital : rééducation ou pessaire ? — Hey Lilie", "Comment un pessaire tient-il un prolapsus ? — Hey Lilie")
head = head.replace('<!-- local extension of the kit\'s pelvis (pessary, hold, press, support, hymen): replaces assets/vendor/hl-anatomy.js -->\n    <script src="assets/hl-anatomy-pr.js"></script>',
                    '<!-- local extension of the kit\'s pelvis (devices, ligaments, hiatus, axis, kink, leak): replaces assets/vendor/hl-anatomy.js -->\n    <script src="assets/hl-anatomy-pm.js"></script>')
body = (here / "refs/body.html").read_text()
body = body.replace("{{MARK}}", (here / "refs/mark.svg").read_text().strip()).replace("{{LOGO}}", (here / "refs/logo.svg").read_text().strip())
body = body.replace('    <script src="assets/film.js"></script>\n', "    <script>\n" + (here / "refs/film.js").read_text() + "    </script>\n")
(here / "index.html").write_text(head + body)
print("index.html assembled")
