/* Hey Lilie — schemas of the "Calendrier mictionnel" film (16:9).
 *
 * CAL.sheet(host)        the bladder-diary sheet (DOM): 6 columns from the Hey Lilie model
 *                        (Heure, Miction, Urgenturie, Fuite, Boissons, Remarques), 7 example
 *                        rows + a total row. Every cell holds variants (index 0 = correct
 *                        entry, then the filling errors of chapter 5) swapped on the timeline.
 * CAL.glass(svg, x, y)   a measuring glass, graduated 100–400 mL, its level a state.
 * CAL.bars(svg, o)       one diary day as a row of bars: one bar per void, height = volume,
 *                        urgency dots above, leak drops with their letter below, night shaded.
 *                        Not a time curve (that is the vessie-hyperactive film): a tally of volumes.
 * CAL.mini(svg, x, y, o) a small sheet drawing (folded or complete) for the hook and the return.
 *
 * Coordinates: each board svg is 1600 × 720 user units = #cam pixels.
 */
window.CAL = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const C = { ink: "#000000", ink2: "#262023", ink3: "#999999", line: "#ababab", hair: "#e5e7eb",
    violet: "#7a29ff", v500: "#a46dff", v300: "#d2baf7", tint: "#ede8f7", deep: "#290a5c", paper: "#ffffff" };
  const mk = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
  const el = (p, tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; p.appendChild(e); return e; };

  /* ================= the sheet ================= */
  const COLS = [
    { k: "heure", h: "Heure", s: "", x: 28, w: 140 },
    { k: "miction", h: "Miction", s: "mL", x: 168, w: 160 },
    { k: "urg", h: "Urgenturie", s: "0 à 3", x: 328, w: 190 },
    { k: "fuite", h: "Fuite (0 à 3)", s: "et circonstance", x: 518, w: 270 },
    { k: "boissons", h: "Boissons", s: "mL", x: 788, w: 210 },
    { k: "rem", h: "Remarques", s: "", x: 998, w: 192 },
  ];
  // [heure, miction, urgenturie, fuite, boissons, remarques] — each cell: variants
  // v0 = the entry as it should be; the next ones are chapter 5's filling errors.
  const ROWS = [
    [["7 h 10", "7 h"], ["350", "≈ 300"], ["1", "—"], ["0"], ["250 thé", "100 thé", "250"], ["Lever"]],
    [["9 h 30", "9 h"], ["150", "≈ 200"], ["3", "—"], ["2 · I"], ["—", "—", "250"], ["Au travail"]],
    [["12 h 15", "12 h"], ["200", "≈ 200"], ["1", "—"], ["0"], ["300 eau", "150 eau", "250"], [""]],
    [["14 h 40", "15 h"], ["250", "≈ 300"], ["0", "—"], ["1 · T"], ["250 café", "100 café", "250"], [""]],
    [["17 h 50", "18 h"], ["250", "≈ 300"], ["1", "—"], ["0"], ["350 eau", "150 eau", "250"], [""]],
    [["21 h 30", "21 h"], ["220", "≈ 200"], ["0", "—"], ["0"], ["350 eau", "150 eau", "250"], [""]],
    [["3 h 20"], ["230"], ["1"], ["0"], ["—"], ["Nuit"]],
  ];
  const TOTAL = [["Total"], ["1 650", "?"], [""], [""], ["1 500", "650", "1 500"], [""]];
  const ROW_H = 58, HEAD_Y = 84, ROW0 = 170;

  function sheet(host) {
    const sh = el(host, "div", "sheet");
    sh.id = "sheet";
    const title = el(sh, "div", "sh-title");
    title.id = "sh-title";
    title.innerHTML = '<span class="ml"><span>Jour 1 · du lever au lever du lendemain</span></span>';
    const ex = el(sh, "div", "sh-ex", '<span class="ml"><span>Exemple</span></span>');
    ex.id = "sh-ex";
    const head = COLS.map((c, i) => {
      const h = el(sh, "div", `sh-h col${i}`, `<b>${c.h}</b>${c.s ? `<i>${c.s}</i>` : ""}`);
      h.style.left = c.x + "px"; h.style.width = c.w + "px"; h.style.top = HEAD_Y + "px";
      return h;
    });
    const rule = el(sh, "div", "sh-rule"); rule.style.top = ROW0 - 6 + "px";
    const night = el(sh, "div", "sh-night"); night.style.top = ROW0 + 6 * ROW_H + "px"; night.style.height = ROW_H + "px";
    const hiRow = el(sh, "div", "sh-hirow"); hiRow.style.top = ROW0 + "px"; hiRow.style.height = ROW_H + "px";
    const lost = el(sh, "div", "sh-lost"); lost.style.top = ROW0 + 6 * ROW_H + 4 + "px"; lost.style.height = ROW_H - 8 + "px";
    const mkRow = (data, r, cls) => {
      const y = ROW0 + r * ROW_H;
      const line = el(sh, "div", "sh-line " + (cls || "")); line.style.top = y + ROW_H + "px";
      const cells = data.map((vars, i) => {
        const c = el(sh, "div", `sh-c col${i} r${r}`);
        c.style.left = COLS[i].x + "px"; c.style.width = COLS[i].w + "px"; c.style.top = y + "px"; c.style.height = ROW_H + "px";
        c.vars = vars.map((v) => el(c, "span", "sv", v));
        c.cur = 0;
        return c;
      });
      return { cells, line, y };
    };
    const rows = ROWS.map((d, r) => mkRow(d, r));
    const total = mkRow(TOTAL, 7, "tot");
    total.line.classList.add("tot-line");
    return { el: sh, title, ex, head, rule, night, hiRow, lost, rows, total, COLS, ROW_H, ROW0, HEAD_Y };
  }

  /* ================= measuring glass ================= */
  function glass(svg, x, y) {
    const g = mk(svg, "g", { id: "glass" });
    const H = 300, W = 150, top = y, bot = y + H;
    const body = `M${x} ${top} L${x + 12} ${bot} Q${x + 14} ${bot + 14} ${x + 28} ${bot + 14} L${x + W - 28} ${bot + 14} Q${x + W - 14} ${bot + 14} ${x + W - 12} ${bot} L${x + W} ${top}`;
    const defs = mk(svg, "defs");
    const cp = mk(defs, "clipPath", { id: "glass-clip" });
    mk(cp, "path", { d: body + " Z" });
    const water = mk(g, "rect", { x: x - 4, y: bot + 14, width: W + 8, height: 0, fill: C.v300, "clip-path": "url(#glass-clip)" });
    mk(g, "path", { d: body, fill: "none", stroke: C.ink, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    // graduations every 100 mL (400 mL = full height) on the left wall, inside
    const yOf = (ml) => bot + 14 - (ml / 400) * (H + 14);
    for (let ml = 100; ml <= 400; ml += 100) mk(g, "rect", { x: x + 24, y: yOf(ml) - 2, width: 34, height: 4, rx: 2, fill: C.ink3 });
    const s = { ml: 0 };
    const draw = () => { const yy = yOf(s.ml); water.setAttribute("y", yy); water.setAttribute("height", Math.max(0, bot + 14 - yy)); };
    draw();
    return { g, s, draw, yOf };
  }

  /* ================= one day as bars ================= */
  /* o: { x, y, w, h, vols:[mL], max, night: index of first night void, urg:[i], leak:{i:"T"}, prec:[i],
   *      leakBetween: true → drops between bars } */
  function bars(svg, o) {
    const g = mk(svg, "g", { class: "bars" });
    const n = o.vols.length, gap = o.gap ?? 14;
    const bw = Math.min(o.bw ?? 64, (o.w - gap * (n - 1)) / n);
    const span = n * bw + (n - 1) * gap, x0 = o.x + (o.w - span) / 2;
    const base = o.y + o.h, max = o.max ?? 400;
    const X = (i) => x0 + i * (bw + gap);
    const nightG = mk(g, "g", { class: "nightband" });
    let nightRect = null;
    if (o.night != null && o.night < n) {
      nightRect = mk(nightG, "rect", { x: X(o.night) - gap / 2, y: o.y - 40, width: span - (X(o.night) - x0) + gap / 2, height: o.h + 40, rx: 14, fill: C.tint });
    }
    const baseL = mk(g, "rect", { x: x0 - 16, y: base, width: span + 32, height: 4, rx: 2, fill: C.line });
    const rects = o.vols.map((v, i) => mk(g, "rect", { x: X(i), y: base - (v / max) * o.h, width: bw, height: (v / max) * o.h, rx: Math.min(10, bw / 3),
      fill: (o.prec || []).includes(i) ? C.paper : (o.color || C.v300), stroke: (o.prec || []).includes(i) ? C.v500 : "none", "stroke-width": (o.prec || []).includes(i) ? 4 : 0,
      "stroke-dasharray": (o.prec || []).includes(i) ? "8 7" : "none" }));
    const urg = (o.urg || []).map((i) => mk(g, "circle", { cx: X(i) + bw / 2, cy: base - (o.vols[i] / max) * o.h - 22, r: Math.min(11, bw / 3), fill: C.deep }));
    const leaks = Object.entries(o.leak || {}).map(([i, letter]) => {
      const cx = X(+i) + bw / 2, cy = base + 44;
      const lg = mk(g, "g", { class: "leak" });
      mk(lg, "path", { d: `M${cx} ${cy - 22} C${cx + 6} ${cy - 10} ${cx + 15} ${cy - 2} ${cx + 15} ${cy + 8} A15 15 0 0 1 ${cx - 15} ${cy + 8} C${cx - 15} ${cy - 2} ${cx - 6} ${cy - 10} ${cx} ${cy - 22} Z`, fill: C.deep });
      const t = mk(lg, "text", { x: cx, y: cy + 68, "text-anchor": "middle", "font-size": 32, fill: C.deep, "font-family": "HL Display, sans-serif", "font-weight": 500 });
      t.textContent = letter;
      return lg;
    });
    return { g, rects, urg, leaks, nightRect, baseL, X, bw, base, x0, span, max, h: o.h };
  }

  /* ================= a small sheet drawing ================= */
  /* o: { w, h, rows, folded, filled (0-1 per row array), title } */
  function mini(svg, x, y, o = {}) {
    const g = mk(svg, "g", { class: "mini" });
    const w = o.w ?? 300, h = o.h ?? 400, rows = o.rows ?? 8;
    mk(g, "rect", { x, y, width: w, height: h, rx: 6, fill: C.paper, stroke: C.line, "stroke-width": 3 });
    const top = y + 54, rh = (h - 74) / rows;
    // header band
    mk(g, "rect", { x: x + 18, y: y + 22, width: w - 36, height: 12, rx: 6, fill: o.head ?? C.v300 });
    const cells = [];
    const colX = [0.06, 0.26, 0.44, 0.6, 0.78].map((f) => x + f * w), colW = [0.16, 0.14, 0.12, 0.14, 0.16].map((f) => f * w);
    for (let r = 0; r < rows; r++) {
      const yy = top + r * rh;
      mk(g, "rect", { x: x + 12, y: yy + rh - 1.5, width: w - 24, height: 2, fill: C.hair });
      const row = [];
      colX.forEach((cx, k) => {
        const filled = o.cells ? o.cells(r, k) : true;
        if (!filled) return;
        row.push(mk(g, "rect", { x: cx, y: yy + rh * 0.32, width: colW[k] * (0.6 + 0.4 * (((r * 7 + k * 3) % 5) / 5)), height: Math.max(6, rh * 0.3), rx: 3, fill: k === 1 ? C.v500 : C.ink3, class: `mc mc${k}` }));
      });
      cells.push(row);
    }
    let crease = null;
    if (o.folded) crease = mk(g, "rect", { x, y: y + h / 2 - 2, width: w, height: 4, fill: C.hair });
    return { g, cells, crease, x, y, w, h, top, rh };
  }

  return { C, mk, el, sheet, glass, bars, mini, COLS, ROWS };
})();
