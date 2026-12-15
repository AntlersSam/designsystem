/* Hey Lilie — calendrier mictionnel + jauge vessie (schéma propre à ce film).
 *
 * One drawing, many states. Coordinates are SVG units = screen pixels
 * (viewBox 0 0 1000 760, drawn 1:1 in #cam).
 *
 *   sheet    x 56–780, y 30–598 : header (Boissons · Volume · Urgenturie · Fuite),
 *            8 rows of 54 px, footer (count "8 mictions" + "Exemple")
 *   gauge    x 810–940, y 175–450 : simplified bladder, liquid level `lv`
 *
 * State (HL.state): lv 0 → 1 (filling; 1 = pleine), al 0 → 1 (urgenturie:
 * liquid and wall turn deep #290a5c). Row contents (drinks, bars, dots, drops)
 * are separate elements tweened on the timeline.
 *
 * QA notes: row separators are thin filled rects (not strokes) so the cell
 * texts do not read as "near a stroke"; texts are centred in their rows.
 */
window.HLC = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const C = { ink: "#000", grey: "#999", line: "#e5e7eb", violet: "#7a29ff", soft: "#d2baf7", tint: "#ede8f7", deep: "#290a5c", dot: "#ababab" };
  const mk = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };
  const txt = (parent, x, y, s, o = {}) => {
    const t = mk("text", { x, y, "dominant-baseline": "central", "font-size": o.size ?? 34, fill: o.fill ?? C.ink,
      "text-anchor": o.anchor ?? "start", ...(o.id ? { id: o.id } : {}) }, parent);
    t.textContent = s;
    return t;
  };

  const G = {
    sx0: 56, sx1: 780, sy0: 30, hy: 96, rowH: 54, rows: 8,
    col: { boissons: 84, volume: 262, urg: 486, fuite: 704 },
    barMax: 180,
    gx: 875, gTop: 175, gBot: 425,
  };
  G.rowY = (i) => G.hy + G.rowH / 2 + i * G.rowH;
  G.fy = G.hy + G.rows * G.rowH;          // footer top (528)
  G.sy1 = G.fy + 70;                       // sheet bottom (598)
  G.lvY = (lv) => G.gBot - lv * (G.gBot - G.gTop);

  function sheet(svg) {
    const root = mk("g", { id: "cal" }, svg);
    const P = {};

    /* ---------- the sheet ---------- */
    const S = mk("g", { id: "cal-sheet" }, root);
    P.paper = mk("rect", { id: "cal-paper", x: G.sx0, y: G.sy0, width: G.sx1 - G.sx0, height: G.sy1 - G.sy0, rx: 6,
      fill: "#fff", stroke: C.line, "stroke-width": 2 }, S);
    // band (repère 5 à 7) and column frames sit under the content
    P.band = mk("rect", { id: "cal-band", x: G.sx0 + 2, y: G.hy + 4 * G.rowH, width: G.sx1 - G.sx0 - 4, height: 3 * G.rowH, fill: C.tint }, S);
    P.frameB = mk("rect", { id: "cal-frame-b", x: 66, y: G.sy0 + 8, width: 176, height: 488, rx: 14,
      fill: "none", stroke: C.deep, "stroke-width": 5 }, S);
    // header + row separators (filled hairlines)
    P.heads = {
      boissons: txt(S, G.col.boissons, (G.sy0 + G.hy) / 2, "Boissons", { fill: "#262023", id: "cal-h-boissons" }),
      volume: txt(S, G.col.volume, (G.sy0 + G.hy) / 2, "Volume", { fill: "#262023", id: "cal-h-volume" }),
      urg: txt(S, G.col.urg - 14, (G.sy0 + G.hy) / 2, "Urgenturie", { fill: "#262023", id: "cal-h-urg" }),
      fuite: txt(S, G.col.fuite - 22, (G.sy0 + G.hy) / 2, "Fuite", { fill: "#262023", id: "cal-h-fuite" }),
    };
    P.seps = [];
    for (let i = 0; i <= G.rows; i++)
      P.seps.push(mk("rect", { class: "cal-sep", x: G.sx0 + 14, y: G.hy + i * G.rowH - 1, width: G.sx1 - G.sx0 - 28, height: i === 0 ? 3 : 2,
        fill: i === 0 ? "#d1d5db" : C.line }, S));

    /* ---------- rows ---------- */
    P.rows = [];
    for (let i = 0; i < G.rows; i++) {
      const cy = G.rowY(i);
      const g = mk("g", { class: "cal-row", id: `cal-row-${i}` }, S);
      const r = { g, cy };
      r.mark = mk("circle", { class: "cal-mark", cx: G.col.volume + 11, cy, r: 9, fill: C.grey }, g);
      r.bar = mk("rect", { class: "cal-bar", x: G.col.volume, y: cy - 11, width: 0, height: 22, rx: 11, fill: C.violet }, g);
      r.dots = [0, 1, 2].map((k) => mk("circle", { class: "cal-dot", cx: G.col.urg + k * 30, cy, r: 9, fill: "#fff", stroke: C.dot, "stroke-width": 3 }, g));
      // the drop sits in a positioned group so GSAP can move the path itself
      const dg = mk("g", { transform: `translate(${G.col.fuite + 10} ${cy})` }, g);
      r.drop = mk("path", { class: "cal-drop", d: "M0 -17 C 8 -5 13 1 13 7 A 13 13 0 0 1 -13 7 C -13 1 -8 -5 0 -17 Z", fill: C.deep }, dg);
      r.drinkA = txt(g, G.col.boissons, cy, "", { id: `cal-da-${i}` });
      r.drinkB = txt(g, G.col.boissons, cy, "", { id: `cal-db-${i}` });
      P.rows.push(r);
    }
    P.bandLabel = txt(S, G.col.urg - 14, G.rowY(5), "repère 5 à 7", { fill: C.violet, id: "cal-band-lb" });

    /* ---------- footer ---------- */
    const fcy = (G.fy + G.sy1) / 2;
    P.count = txt(S, G.col.boissons, fcy, "", { id: "cal-count" });
    P.count.innerHTML = '<tspan id="cal-n">8</tspan> mictions';
    P.ex = mk("g", { id: "cal-ex" }, S);
    // "Exemple" (fictional calendars) sits high, above the gauge, well inside the app's safe zone
    mk("rect", { x: 798, y: 38, width: 154, height: 54, rx: 27, fill: C.tint }, P.ex);
    txt(P.ex, 875, 65, "Exemple", { fill: C.violet, anchor: "middle", id: "cal-ex-t" });

    /* ---------- the gauge (simplified bladder) ---------- */
    const Gg = mk("g", { id: "cal-gauge" }, root);
    const body = `M 860 448 L 860 426 C 822 416 810 380 810 318 C 810 228 840 175 875 175 C 910 175 940 228 940 318 C 940 380 928 416 890 426 L 890 448`;
    const defs = mk("defs", {}, svg);
    const cp = mk("clipPath", { id: "cal-gclip" }, defs);
    mk("path", { d: body + " Z" }, cp);
    P.gFill = mk("path", { id: "cal-gwall", d: body + " Z", fill: "#fff" }, Gg);
    P.liquid = mk("rect", { id: "cal-liquid", x: 800, y: G.gBot, width: 150, height: 40, fill: C.soft, "clip-path": "url(#cal-gclip)" }, Gg);
    P.wall = mk("path", { id: "cal-gline", d: body, fill: "none", stroke: C.violet, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, Gg);
    P.gLabel = txt(Gg, G.gx, 500, "Vessie", { anchor: "middle", fill: C.ink, id: "cal-g-lb" });

    // gauge annotations (push-in): "Pleine" at lv 1, "Signal" at the urgenturie level
    const ann = (id, lv, s, color, dash) => {
      const g = mk("g", { id }, Gg);
      const y = G.lvY(lv);
      const ln = mk("line", { x1: 806, x2: 944, y1: y, y2: y, stroke: color, "stroke-width": 4, "stroke-dasharray": dash ? "10 8" : "none",
        "data-qa": "leader" }, g);
      const t = txt(g, 790, y, s, { anchor: "end", fill: color });
      return { g, ln, t };
    };
    P.full = ann("cal-full", 1, "Pleine", C.violet, true);
    P.signal = ann("cal-signal", 0.28, "Signal", C.deep, false);
    // the gap between signal and full: a violet bracket on the right
    const yS = G.lvY(0.28) - 10, yF = G.lvY(1) + 10;
    P.gap = mk("path", { id: "cal-gap", d: `M 958 ${yS} L 972 ${yS} L 972 ${yF} L 958 ${yF}`, fill: "none", stroke: C.violet, "stroke-width": 4,
      "stroke-linecap": "round", "stroke-linejoin": "round" }, Gg);

    /* ---------- state ---------- */
    const s = { lv: 0, al: 0 };
    const mixF = gsap.utils.interpolate(C.soft, C.deep);
    const mixW = gsap.utils.interpolate(C.violet, C.deep);
    function draw() {
      const y = G.lvY(Math.max(0, s.lv));
      P.liquid.setAttribute("y", y.toFixed(1));
      P.liquid.setAttribute("height", (460 - y).toFixed(1));
      P.liquid.setAttribute("fill", mixF(s.al));
      P.liquid.style.opacity = s.lv > 0.002 ? 1 : 0;
      P.wall.setAttribute("stroke", mixW(s.al));
    }
    draw();
    return { s, draw, P, G, C };
  }

  return { sheet };
})();
