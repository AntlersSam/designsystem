/* Hey Lilie — schemas of the "Douleur pelvienne chronique" film (16:9).
 *
 * Local extension: the shared kit (kit/anatomy/hl-anatomy.js) is NOT modified.
 *
 * window.DPC.caisson(svg)  HLA.caisson + a breathing state:
 *     B      0 expiration (dome up) → 1 inspiration (dome down and flatter,
 *            abdominal wall slightly forward)
 *     guard  0 floor violet → 1 floor "en garde" (deep purple, thicker)
 *     ghost  0 → 1 dashed line where the floor should go at inspiration
 *     gC     height of that ghost line (C units, 806 = descended)
 *   C stays the kit's floor height: 780 rest · 806 descends while relaxing
 *   (kept far from 880 = failing) · 712 contracted / guarded.
 *   Bladder, urethra, sphincter, pressure arrows are hidden: the film is
 *   about the diaphragm–pelvic floor coupling, not continence.
 * window.DPC.seuil(svg)    threshold chart (chapters 3 and 5):
 *     T      threshold height above the baseline (px)
 *     gain   central amplification of every bump
 *     w      width of the painful zones (spread)
 *     touch  the light-touch bump (allodynia): 0 absent → 1 small → 2 painful
 *     m      0 bumps → 1 staircase (gradation), the same line morphed
 * window.DPC.organs(svg)   bladder, uterus, bowel converging on a spinal segment.
 *
 * Colours: Hey Lilie DS only. The "problem" is the deep purple #290a5c.
 */
window.DPC = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const C = { ink: "#000000", ink2: "#262023", ink3: "#999999", line: "#ababab", hair: "#e5e7eb",
    violet: "#7a29ff", v500: "#a46dff", v300: "#d2baf7", tint: "#ede8f7", deep: "#290a5c", paper: "#f6f8fb" };
  const mk = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
  const mix = (a, b, k) => gsap.utils.interpolate(a, b, Math.max(0, Math.min(1, k)));
  const label = (g, x, y, text, o = {}) => {
    const t = mk(g, "text", { x, y, "text-anchor": o.anchor || "middle", "font-size": o.size || 40, fill: o.color || C.ink,
      "font-family": "HL Display, sans-serif", "font-weight": o.weight || 500 });
    if (o.id) t.id = o.id;
    String(text).split("\n").forEach((r, i) => { const ts = mk(t, "tspan", { x, dy: i ? (o.size || 40) * 1.12 : 0 }); ts.textContent = r; });
    return t;
  };

  /* ====================================================================
   * CAISSON + breathing (extension of HLA.caisson, same contract)
   * ==================================================================== */
  function caisson(svg) {
    const K = HLA.caisson(svg, { prefix: "cs" });
    const s = K.s;
    Object.assign(s, { B: 0, guard: 0, ghost: 0, gC: 806 });
    for (const n of ["bladder", "urethra", "sph", "drop", "arrows", "up"]) K.part(n).style.display = "none";
    const g = svg.querySelector("#cs");
    // rest positions, dashed, so a movement reads against where it started
    const ghostDia = mk(g, "path", { id: "cs-gdia", d: "M170 250 Q400 110 630 250", fill: "none", stroke: C.line, "stroke-width": 4,
      "stroke-dasharray": "12 12", "stroke-linecap": "round" });
    const ghostFloor = mk(g, "path", { id: "cs-gfloor", fill: "none", stroke: C.violet, "stroke-width": 6,
      "stroke-dasharray": "14 14", "stroke-linecap": "round" });
    K.part("dia").before(ghostDia);
    K.part("floor").before(ghostFloor);
    const base = K.draw;
    function draw() {
      base();
      const B = s.B;
      const cy = 110 + 110 * B;                    // dome: peak y 180 → 235
      const ax = 705 + 18 * B;                     // abdominal wall moves forward a little
      const dia = `M170 250 Q400 ${cy} 630 250`;
      K.part("dia").setAttribute("d", dia);
      K.part("abdo").setAttribute("d", `M630 250 C${ax} 370 ${ax} 560 630 660`);
      K.part("region").setAttribute("d", `M170 250 Q400 ${cy} 630 250 C${ax} 370 ${ax} 560 630 660 Q400 ${s.C} 170 660 Z`);
      const fl = K.part("floor");
      fl.setAttribute("stroke", mix(C.violet, C.deep, s.guard));
      fl.setAttribute("stroke-width", 14 + 6 * s.guard);
      ghostFloor.setAttribute("d", `M170 660 Q400 ${s.gC} 630 660`);
      ghostFloor.setAttribute("opacity", s.ghost);
      ghostFloor.style.display = s.ghost > 0.01 ? "" : "none";
      ghostDia.setAttribute("opacity", Math.min(1, B * 3) * (s.ghostDia ?? 1));
      ghostDia.style.display = B > 0.01 && (s.ghostDia ?? 1) > 0.01 ? "" : "none";
    }
    s.ghostDia = 1;
    draw();
    return { ...K, s, draw, ghostFloor, ghostDia };
  }

  /* ====================================================================
   * SEUIL — a signal line under a pain threshold (board 1600 × 720)
   * ==================================================================== */
  function seuil(svg) {
    const g = mk(svg, "g", { id: "sl" });
    const X0 = 80, X1 = 1240, YB = 610;
    const BUMPS = [[200, 150], [330, 250], [460, 120], [590, 300], [720, 180], [850, 0], [980, 260], [1110, 140]];
    const TOUCH = 5;                               // index of the light touch (allodynia)
    const s = { T: 360, gain: 1, w: 1, touch: 0, m: 0, sig: 1 };
    const defs = mk(svg, "defs");
    const cp = mk(defs, "clipPath", { id: "sl-above" });
    const cpr = mk(cp, "rect", { x: 0, y: 0, width: 1600, height: 0 });
    const parts = {};
    parts.axis = mk(g, "path", { id: "sl-axis", d: `M${X0} 60 L${X0} ${YB} L${X1 + 20} ${YB}`, fill: "none", stroke: C.ink, "stroke-width": 4,
      "stroke-linecap": "round", "stroke-linejoin": "round" });
    parts.pain = mk(g, "path", { id: "sl-pain", fill: C.deep, "clip-path": "url(#sl-above)" });
    parts.curve = mk(g, "path", { id: "sl-curve", fill: "none", stroke: C.violet, "stroke-width": 6, "stroke-linejoin": "round", "stroke-linecap": "round" });
    parts.thr = mk(g, "path", { id: "sl-thr", fill: "none", stroke: C.ink2, "stroke-width": 5, "stroke-dasharray": "18 12", "stroke-linecap": "round" });
    parts.thrLb = label(g, X1 + 50, 0, "Seuil de\ndouleur", { anchor: "start", size: 40, color: C.ink2, id: "sl-thr-lb" });
    parts.yLb = label(g, X0 + 24, 70, "Signal", { anchor: "start", size: 34, color: C.ink3, id: "sl-y-lb" });
    parts.xLb = label(g, X1 + 20, YB + 56, "temps", { anchor: "end", size: 32, color: C.ink3, id: "sl-x-lb" });
    parts.touchLb = label(g, 850, 0, "effleurement", { size: 34, color: C.ink2, id: "sl-touch-lb" });
    const N = 240;
    const xs = Array.from({ length: N }, (_, i) => X0 + 10 + ((X1 - X0 - 10) * i) / (N - 1));
    // staircase (gradation): 6 steps rising toward, never reaching, the threshold
    const STEPS = 6, stepX = (X1 - X0 - 60) / STEPS;
    const stairY = (x) => {
      const k = Math.max(0, Math.min(STEPS - 1, Math.floor((x - X0 - 30) / stepX)));
      return 24 + k * 24;                          // 24 … 144 px above the baseline
    };
    const bumpY = (x) => {
      let y = 0;
      BUMPS.forEach(([cx, a], i) => {
        const amp = i === TOUCH ? (s.touch <= 1 ? 60 * s.touch : 60 + 150 * (s.touch - 1)) : a * s.gain;
        const sg = (i === TOUCH ? 30 : 34) * s.w;
        y = Math.max(y, amp * Math.exp(-((x - cx) ** 2) / (2 * sg * sg)));
      });
      return y;
    };
    const geom = {};
    function draw() {
      const P = xs.map((x) => [x, YB - s.sig * ((1 - s.m) * bumpY(x) + s.m * stairY(x))]);
      const d = P.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
      parts.curve.setAttribute("d", d);
      parts.pain.setAttribute("d", `${d} L${xs[N - 1]} ${YB} L${xs[0]} ${YB} Z`);
      const yT = YB - s.T;
      cpr.setAttribute("height", Math.max(0, yT));
      parts.thr.setAttribute("d", `M${X0} ${yT} L${X1 + 20} ${yT}`);
      const t = parts.thrLb; t.setAttribute("y", yT - 6); t.querySelectorAll("tspan").forEach((ts, i) => ts.setAttribute("x", X1 + 50));
      const ty = YB - (s.touch <= 1 ? 60 * s.touch : 60 + 150 * (s.touch - 1)) - 28;
      parts.touchLb.setAttribute("y", Math.min(YB - 60, ty));
      parts.touchLb.querySelector("tspan").setAttribute("y", Math.min(YB - 60, ty));
      geom.yT = yT;
    }
    draw();
    return { s, draw, parts, geom, X0, X1, YB, stepX, STEPS };
  }

  /* ====================================================================
   * ORGANS → spinal cord (cross-sensitisation, simplified)
   * ==================================================================== */
  function organs(svg) {
    const g = mk(svg, "g", { id: "og" });
    const parts = {};
    const node = [1150, 360];
    const ys = { vessie: 120, uterus: 360, intestin: 600 };
    const lines = mk(g, "g", { id: "og-lines" });
    const hot = mk(g, "g", { id: "og-hot" });
    for (const [k, y] of Object.entries(ys)) {
      parts["ln-" + k] = mk(lines, "path", { id: `og-ln-${k}`, d: `M470 ${y} C800 ${y} 820 ${node[1]} ${node[0]} ${node[1]}`, fill: "none",
        stroke: C.line, "stroke-width": 5, "stroke-linecap": "round" });
      // the same path, deep: the signal travelling (drawn with drawSVG)
      parts["hot-" + k] = mk(hot, "path", { id: `og-hot-${k}`, d: k === "uterus" ? `M470 ${y} C800 ${y} 820 ${node[1]} ${node[0]} ${node[1]}`
        : `M${node[0]} ${node[1]} C820 ${node[1]} 800 ${y} 470 ${y}`, fill: "none", stroke: C.deep, "stroke-width": 7, "stroke-linecap": "round" });
    }
    const org = mk(g, "g", { id: "og-org", "stroke-width": 5, "stroke-linejoin": "round" });
    parts.vessie = mk(org, "ellipse", { id: "og-vessie", cx: 360, cy: ys.vessie, rx: 96, ry: 74, fill: "#fff", stroke: C.line });
    parts.uterus = mk(org, "path", { id: "og-uterus", fill: "#fff", stroke: C.line,
      d: HLA.spline([[360, 450], [330, 420], [300, 360], [270, 300], [300, 272], [360, 282], [420, 272], [450, 300], [420, 360], [390, 420]], true) });
    parts.intestin = mk(org, "rect", { id: "og-intestin", x: 250, y: ys.intestin - 62, width: 220, height: 124, rx: 56, fill: "#fff", stroke: C.line });
    parts.gut = mk(org, "path", { id: "og-gut", d: "M290 600 C320 570 340 630 370 600 C400 570 420 630 440 600", fill: "none", stroke: C.line, "stroke-width": 4, "stroke-linecap": "round" });
    // spinal segment: a rounded column with its central canal
    parts.cord = mk(g, "rect", { id: "og-cord", x: 1150, y: 70, width: 110, height: 580, rx: 55, fill: "#fff", stroke: C.line, "stroke-width": 5 });
    parts.canal = mk(g, "path", { id: "og-canal", d: "M1205 120 L1205 600", stroke: C.hair, "stroke-width": 6, "stroke-linecap": "round", fill: "none" });
    parts.node = mk(g, "circle", { id: "og-node", cx: node[0] + 55, cy: node[1], r: 16, fill: C.violet });
    const lb = mk(g, "g", { id: "og-labels" });
    parts.lbVessie = label(lb, 210, ys.vessie + 14, "Vessie", { anchor: "end", size: 44, id: "og-lb-vessie" });
    parts.lbUterus = label(lb, 210, ys.uterus + 14, "Utérus", { anchor: "end", size: 44, id: "og-lb-uterus" });
    parts.lbIntestin = label(lb, 210, ys.intestin + 14, "Intestin", { anchor: "end", size: 44, id: "og-lb-intestin" });
    parts.lbCord = label(lb, 1300, 350, "Moelle\népinière", { anchor: "start", size: 44, id: "og-lb-cord" });
    return { parts, node, ys };
  }

  return { C, mk, mix, label, caisson, seuil, organs };
})();
