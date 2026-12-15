/* Hey Lilie — schemas of the "Vessie hyperactive" film (16:9).
 *
 * window.OAB.bladder(svg)  the living bladder: filling, detrusor contractions,
 *                          sphincter, pelvic floor, "need" gauge, leak.
 * window.OAB.chart(svg)    the bladder-diary curve: the bladder's filling level
 *                          over 24 h (one tooth per void), morphable between
 *                          voiding patterns (pollakiuria → 2 h → 3 h).
 * window.OAB.leg(svg)      medial view of the ankle for transcutaneous tibial
 *                          nerve stimulation.
 *
 * Same contract as kit/anatomy: geometry is a function of the state object `s`,
 * draw() rewrites the SVG from it, HL.state(s, draw) tweens it on the timeline.
 * Coordinates: the schema svg is 1600 × 720 user units = #cam pixels.
 */
window.OAB = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const C = {
    // Hey Lilie Design System palette: violet, deep, soft, tint, ink, greys. No other hue —
    // "alarm" (urgency, involuntary contraction) is carried by the deep purple.
    ink: "#000000", ink3: "#999999", violet: "#7a29ff", v500: "#a46dff", v300: "#d2baf7", vSoft: "#ede8f7",
    urine: "#d2baf7", organ: "#ffffff", organLine: "#ababab", line: "#ababab", amber: "#290a5c", amberSoft: "#ede8f7",
  };
  const mk = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
  const mix = (a, b, k) => gsap.utils.interpolate(a, b, Math.max(0, Math.min(1, k)));
  const spline = (P, closed) => HLA.spline(P, closed);
  const label = (g, x, y, text, o = {}) => {
    const t = mk(g, "text", { x, y, "text-anchor": o.anchor || "middle", "font-size": o.size || 34, fill: o.color || C.ink,
      "font-family": "HL Display, sans-serif", "font-weight": o.weight || 500 });
    String(text).split("\n").forEach((r, i) => { const ts = mk(t, "tspan", { x, dy: i ? (o.size || 34) * 1.12 : 0 }); ts.textContent = r; });
    return t;
  };
  const leaderG = (g, x0, y0, x1, y1, id) => {
    const lg = mk(g, "g", { id });
    mk(lg, "path", { d: `M${x0} ${y0} L${x1} ${y1}`, stroke: C.ink3, "stroke-width": 2.5, "stroke-linecap": "round", fill: "none", "data-qa": "leader" });
    mk(lg, "circle", { cx: x1, cy: y1, r: 5, fill: C.ink3 });
    return lg;
  };

  /* ====================================================================
   * Bladder — front view, simplified. Neck at (800, 520).
   * state: fill 0–1 · wave involuntary contraction 0–1 · ph its phase
   *        need 0–1 gauge · urge 0–1 (gauge & wall turn amber)
   *        pf pelvic-floor contraction 0–1 · inh inhibition arrow 0–1
   *        drop leak 0–1 · focus 0–1 detrusor in violet
   * ==================================================================== */
  function bladder(svg) {
    const g = mk(svg, "g", { id: "vs" });
    const defs = mk(svg, "defs");
    const clip = mk(defs, "clipPath", { id: "vs-clip" });
    const clipP = mk(clip, "path");
    const parts = {};
    parts.floor = mk(g, "path", { id: "vs-floor", fill: "none", stroke: C.v300, "stroke-width": 16, "stroke-linecap": "round" });
    parts.urethra = mk(g, "path", { id: "vs-urethra", fill: "none", stroke: C.organLine, "stroke-width": 22, "stroke-linecap": "round" });
    parts.lumen = mk(g, "path", { id: "vs-lumen", fill: "none", stroke: "#ababab", "stroke-width": 3, "stroke-linecap": "round" });
    parts.sph = mk(g, "path", { id: "vs-sph", fill: "none", stroke: C.violet, "stroke-width": 10, "stroke-linecap": "round" });
    parts.wallFill = mk(g, "path", { id: "vs-body", fill: C.organ, stroke: "none" });
    parts.urine = mk(g, "rect", { id: "vs-urine", x: 500, width: 600, fill: C.urine, "clip-path": "url(#vs-clip)" });
    parts.wall = mk(g, "path", { id: "vs-wall", fill: "none", stroke: C.organLine, "stroke-width": 16, "stroke-linejoin": "round" });
    parts.squeeze = mk(g, "g", { id: "vs-squeeze", stroke: C.amber, "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const sq = [0, 1, 2, 3].map(() => [mk(parts.squeeze, "path"), mk(parts.squeeze, "path")]);
    parts.up = mk(g, "g", { id: "vs-up", stroke: C.violet, "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const ups = [0, 1].map(() => [mk(parts.up, "path"), mk(parts.up, "path")]);
    parts.inh = mk(g, "g", { id: "vs-inh", fill: "none", stroke: C.violet, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const inhP = mk(parts.inh, "path"), inhH = mk(parts.inh, "path");
    parts.drop = mk(g, "path", { id: "vs-drop", fill: C.amber });
    // need gauge
    parts.gauge = mk(g, "g", { id: "vs-gauge" });
    const gx = 1160, gy0 = 150, gy1 = 500;
    mk(parts.gauge, "rect", { x: gx - 22, y: gy0, width: 44, height: gy1 - gy0, rx: 22, fill: "#fff", stroke: C.line, "stroke-width": 4 });
    const gFill = mk(parts.gauge, "rect", { x: gx - 14, width: 28, rx: 14, fill: C.violet });
    const gLab = label(parts.gauge, gx, gy0 - 36, "Besoin", { size: 34, color: C.ink3 });
    gLab.id = "vs-gauge-lb";

    const s = { fill: 0.25, wave: 0, ph: 0, need: 0.1, urge: 0, pf: 0, inh: 0, drop: 0, focus: 0 };
    const geom = {};
    function shape() {
      const neckY = 490, cx = 800;
      const ry = 112 + 78 * s.fill, rx = 150 + 78 * s.fill;
      const sqz = s.wave * 0.06;
      const cy = neckY - ry * 1.02;
      const P = [];
      const n = 36;
      for (let i = 0; i < n; i++) {
        const th = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const k = (1 - sqz) * (1 + 0.035 * s.wave * Math.sin(5 * th + s.ph));
        let x = cx + rx * k * Math.cos(th), y = cy + ry * k * Math.sin(th);
        const low = Math.sin(th);
        if (low > 0.55) { const f = (low - 0.55) / 0.45; x = cx + (x - cx) * (1 - 0.82 * f); y = y + (neckY - y) * f * 0.9; }
        P.push([x, y]);
      }
      geom.top = cy - ry; geom.left = cx - rx; geom.right = cx + rx; geom.cy = cy; geom.neck = neckY;
      geom.wallL = [cx - rx * (1 - sqz) * 0.97, cy - ry * 0.25];
      return P;
    }
    function draw() {
      const P = shape(), d = spline(P, true);
      parts.wall.setAttribute("d", d); parts.wallFill.setAttribute("d", d); clipP.setAttribute("d", d);
      const lvl = geom.neck - (geom.neck - geom.top) * (0.12 + 0.78 * s.fill);
      parts.urine.setAttribute("y", lvl); parts.urine.setAttribute("height", Math.max(0, geom.neck + 20 - lvl));
      const wallCol = s.wave > 0.02 ? mix(s.focus > 0.5 ? C.violet : C.organLine, C.amber, s.wave * 1.4) : mix(C.organLine, C.violet, s.focus);
      parts.wall.setAttribute("stroke", wallCol);
      // floor & urethra
      const fy = 600 - 34 * s.pf;
      parts.floor.setAttribute("d", `M560 ${fy - 26} Q800 ${fy + 34} 1040 ${fy - 26}`);
      parts.floor.setAttribute("stroke", mix(C.v300, C.violet, s.pf));
      parts.urethra.setAttribute("d", `M800 ${geom.neck - 6} L800 650`);
      parts.lumen.setAttribute("d", `M800 ${geom.neck + 4} L800 644`);
      const gap = 3 + 8 * s.drop;
      parts.sph.setAttribute("d", `M${776 - gap} 536 L${786 - gap} 536 M${814 + gap} 536 L${824 + gap} 536`);
      // squeeze arrows (involuntary contraction)
      const sa = [[-1, -0.2], [1, -0.2], [-0.72, -0.85], [0.72, -0.85]];
      sa.forEach(([ux, uy], i) => {
        const L = Math.hypot(ux, uy), nx = ux / L, ny = uy / L;
        const bx = 800 + nx * ((geom.right - 800) + 70), by = geom.cy + ny * ((geom.neck - geom.top) / 2 + 60);
        const tx = bx - nx * 52, ty = by - ny * 52;
        sq[i][0].setAttribute("d", `M${bx} ${by} L${tx} ${ty}`);
        const px = -ny, py = nx;
        sq[i][1].setAttribute("d", `M${tx + nx * 16 + px * 14} ${ty + ny * 16 + py * 14} L${tx} ${ty} L${tx + nx * 16 - px * 14} ${ty + ny * 16 - py * 14}`);
      });
      parts.squeeze.setAttribute("opacity", Math.min(1, s.wave * 1.6));
      // floor push-up arrows
      [660, 940].forEach((x, i) => {
        const y0 = fy + 40, y1 = fy - 40;
        ups[i][0].setAttribute("d", `M${x} ${y0} L${x} ${y1}`);
        ups[i][1].setAttribute("d", `M${x - 16} ${y1 + 18} L${x} ${y1} L${x + 16} ${y1 + 18}`);
      });
      parts.up.setAttribute("opacity", s.pf);
      // inhibition: floor → detrusor, a curved arrow on the right
      const ax = geom.right + 40, ay = geom.cy + 40;
      inhP.setAttribute("d", `M1000 ${fy - 40} Q${ax + 60} ${(fy + ay) / 2} ${ax} ${ay}`);
      inhH.setAttribute("d", `M${ax + 2} ${ay + 24} L${ax} ${ay} L${ax + 22} ${ay + 10}`);
      parts.inh.setAttribute("opacity", s.inh);
      // leak
      const dy = 656 + s.drop * 12;
      parts.drop.setAttribute("d", `M800 ${dy} C784 ${dy + 24} 782 ${dy + 42} 800 ${dy + 46} C818 ${dy + 42} 816 ${dy + 24} 800 ${dy} Z`);
      parts.drop.style.display = s.drop > 0.02 ? "" : "none";
      // gauge
      const h = (gy1 - gy0 - 16) * Math.max(0.04, s.need);
      gFill.setAttribute("y", gy1 - 8 - h); gFill.setAttribute("height", h);
      gFill.setAttribute("fill", mix(C.violet, C.amber, s.urge));
    }
    draw();
    // labels (hidden; shown with H.enter)
    const lbs = mk(svg, "g", { id: "vs-labels" });
    const L = {};
    L.det = mk(lbs, "g", { id: "vs-lb-det" });
    label(L.det, 470, 250, "Détrusor", { anchor: "end", size: 38 });
    leaderG(L.det, 484, 238, 600, 290, "vs-ld-det");
    L.sph = mk(lbs, "g", { id: "vs-lb-sph" });
    label(L.sph, 590, 546, "Sphincter", { anchor: "end", size: 38, color: C.violet });
    leaderG(L.sph, 606, 534, 764, 536, "vs-ld-sph");
    L.floor = mk(lbs, "g", { id: "vs-lb-floor" });
    label(L.floor, 530, 660, "Plancher pelvien", { anchor: "end", size: 38, color: C.violet });
    L.urine = mk(lbs, "g", { id: "vs-lb-urine" });
    label(L.urine, 800, 440, "Urine", { size: 36, color: C.ink3 });
    L.inh = mk(lbs, "g", { id: "vs-lb-inh" });
    label(L.inh, 1070, 640, "freine le\ndétrusor", { anchor: "start", size: 36, color: C.violet });
    Object.values(L).forEach((e) => gsap.set(e, { autoAlpha: 0 }));
    return { s, draw, parts, L, geom, group: g, labels: lbs };
  }

  /* ====================================================================
   * Bladder-diary curve. x: 24 h from 7 h (x0 → x1). y: filling level.
   * patterns: arrays of void times (hours after 7 h). state m morphs
   * between patterns, p draws the curve left → right.
   * ==================================================================== */
  function chart(svg, o = {}) {
    const x0 = o.x0 ?? 360, x1 = o.x1 ?? 1500, yb = o.yb ?? 600, yt = o.yt ?? 230;
    const N = 289; // one sample every 5 min
    const g = mk(svg, "g", { id: "ch" });
    const night = mk(g, "rect", { id: "ch-night", x: x0 + (16 / 24) * (x1 - x0), y: yt - 30, width: (8 / 24) * (x1 - x0), height: yb - yt + 30, fill: "#ede8f7" });
    const nightLb = label(g, x0 + (20 / 24) * (x1 - x0), yt - 44, "Nuit", { size: 30, color: C.ink3 });
    nightLb.id = "ch-night-lb";
    const axis = mk(g, "path", { id: "ch-axis", d: `M${x0} ${yb} L${x1} ${yb}`, stroke: C.ink, "stroke-width": 4, fill: "none", "stroke-linecap": "round" });
    const ticks = mk(g, "g", { id: "ch-ticks" });
    [[0, "7 h"], [6, "13 h"], [12, "19 h"], [18, "1 h"], [24, "7 h"]].forEach(([h, t]) => {
      const x = x0 + (h / 24) * (x1 - x0);
      mk(ticks, "path", { d: `M${x} ${yb} L${x} ${yb + 14}`, stroke: C.ink, "stroke-width": 3 });
      label(ticks, x, yb + 54, t, { size: 30, color: C.ink3 });
    });
    const curve = mk(g, "path", { id: "ch-curve", fill: "none", stroke: C.violet, "stroke-width": 6, "stroke-linejoin": "round", "stroke-linecap": "round" });
    const area = mk(g, "path", { id: "ch-area", fill: C.violet, "fill-opacity": 0.07, stroke: "none" });
    const pen = mk(g, "circle", { id: "ch-pen", r: 9, fill: C.violet });
    const marks = mk(g, "g", { id: "ch-marks" });
    const bracket = mk(g, "g", { id: "ch-br" });
    const brP = mk(bracket, "path", { fill: "none", stroke: C.ink, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const brT = label(bracket, 0, 0, "2 h", { size: 40, weight: 500 });

    const day = 0.2, nightRate = 0.11;
    const rate = (h) => (h >= 16 ? nightRate : day);
    function pattern(voids) {
      const V = [...voids].sort((a, b) => a - b);
      const out = [];
      for (let i = 0; i < N; i++) {
        const h = (i / (N - 1)) * 24;
        let last = 0; for (const v of V) if (v <= h + 1e-6) last = v;
        // integrate the filling rate since the last void
        let lv = 0; const step = 1 / 12;
        for (let t = last; t < h - 1e-6; t += step) lv += rate(t) * Math.min(step, h - t);
        out.push(Math.min(1, 0.04 + lv));
      }
      return { voids: V, lv: out };
    }
    const night3 = [17, 19, 21];   // 0 h, 2 h, 4 h
    const P = {
      A: pattern([1, 2, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 10.5, 11, 12, 13, 14, 15, 16, ...night3, 24]),
      h2: pattern([2, 4, 6, 8, 10, 12, 14, 16, ...night3, 24]),
      h225: pattern([2.25, 4.5, 6.75, 9, 11.25, 13.5, 15.75, ...night3, 24]),
      h25: pattern([2.5, 5, 7.5, 10, 12.5, 15, ...night3, 24]),
      h3: pattern([3, 6, 9, 12, 15, ...night3, 24]),
    };
    const seq = o.seq || ["A", "h2", "h225", "h25", "h3"];
    const X = (i) => x0 + (i / (N - 1)) * (x1 - x0);
    const Y = (v) => yb - Math.min(1, v / 0.72) * (yb - yt);
    const s = { p: 0, m: 0, br: 0 };
    const brText = ["1 h", "2 h", "2 h 15", "2 h 30", "3 h"];
    const brAt = [[6, 7], [6, 8], [6.75, 9], [7.5, 10], [6, 9]];
    function cur() {
      const i = Math.min(seq.length - 2, Math.floor(s.m)), k = s.m - i;
      const a = P[seq[i]].lv, b = P[seq[i + 1]].lv;
      return a.map((v, j) => v + (b[j] - v) * k);
    }
    function draw() {
      const lv = cur();
      const last = Math.max(1, Math.round(s.p * (N - 1)));
      let d = "";
      for (let i = 0; i <= last; i++) d += `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(lv[i]).toFixed(1)}`;
      curve.setAttribute("d", d);
      area.setAttribute("d", d + `L${X(last).toFixed(1)} ${yb} L${x0} ${yb} Z`);
      pen.setAttribute("cx", X(last)); pen.setAttribute("cy", Y(lv[last]));
      pen.style.display = s.p > 0.005 && s.p < 0.995 ? "" : "none";
      // interval bracket between two voids, follows the pattern being shown
      const j = Math.min(seq.length - 1, Math.round(s.m));
      const [ha, hb] = brAt[Math.max(0, Math.min(brAt.length - 1, Math.round(s.m)))];
      const xa = x0 + (ha / 24) * (x1 - x0), xb = x0 + (hb / 24) * (x1 - x0), y = yt - 10;
      brP.setAttribute("d", `M${xa} ${y + 16} L${xa} ${y} L${xb} ${y} L${xb} ${y + 16}`);
      const t = brT; t.setAttribute("x", (xa + xb) / 2); t.setAttribute("y", y - 28);
      t.firstChild.setAttribute("x", (xa + xb) / 2); t.firstChild.textContent = brText[Math.max(0, Math.min(brText.length - 1, Math.round(s.m)))];
      bracket.setAttribute("opacity", s.br);
      return j;
    }
    draw();
    return { s, draw, g, curve, area, axis, ticks, night, nightLb, marks, bracket, P, X, Y, yb, yt, x0, x1, pattern: P, valueAt: (h) => { const lv = cur(); return lv[Math.round((h / 24) * (N - 1))]; } };
  }

  /* ====================================================================
   * Leg — medial view of the right ankle, anterior on the left.
   * state: pulse 0–1 (impulses travel up the nerve), on 0–1 electrodes lit
   * ==================================================================== */
  function leg(svg) {
    const g = mk(svg, "g", { id: "lg" });
    const parts = {};
    parts.skin = mk(g, "path", { id: "lg-skin", fill: C.organ, stroke: C.organLine, "stroke-width": 6, "stroke-linejoin": "round",
      d: "M640 20 C650 200 640 330 655 440 C665 520 640 560 600 590 C540 630 420 640 330 650 C270 656 262 700 330 704 L980 704 C1040 704 1050 670 1010 640 C960 600 900 560 880 470 C860 360 840 200 860 20 Z" });
    parts.tibia = mk(g, "path", { id: "lg-tibia", fill: "none", stroke: C.line, "stroke-width": 26, "stroke-linecap": "round", d: "M720 20 C722 200 716 360 724 470" });
    parts.mall = mk(g, "ellipse", { id: "lg-mall", cx: 740, cy: 540, rx: 48, ry: 40, fill: "#fff", stroke: C.line, "stroke-width": 6 });
    parts.nerve = mk(g, "path", { id: "lg-nerve", fill: "none", stroke: C.violet, "stroke-width": 8, "stroke-linecap": "round",
      d: "M610 660 C700 650 790 612 812 540 C830 470 800 360 790 220 C784 140 790 70 792 -40" });
    parts.pulse = mk(g, "path", { id: "lg-pulse", fill: "none", stroke: C.v300, "stroke-width": 16, "stroke-linecap": "round",
      d: "M610 660 C700 650 790 612 812 540 C830 470 800 360 790 220 C784 140 790 70 792 -40", "stroke-dasharray": "24 120" });
    parts.el1 = mk(g, "rect", { id: "lg-el1", x: 786, y: 500, width: 74, height: 96, rx: 18, fill: C.vSoft, stroke: C.violet, "stroke-width": 5 });
    parts.el2 = mk(g, "rect", { id: "lg-el2", x: 754, y: 240, width: 74, height: 96, rx: 18, fill: C.vSoft, stroke: C.violet, "stroke-width": 5 });
    const s = { pulse: 0, on: 0 };
    const L = parts.nerve.getTotalLength();
    function draw() {
      parts.pulse.setAttribute("stroke-dashoffset", (-s.pulse * 144 * 6).toFixed(1));
      parts.pulse.setAttribute("opacity", s.on * 0.9);
      parts.el1.setAttribute("fill", mix(C.vSoft, "#d2baf7", s.on));
      parts.el2.setAttribute("fill", mix(C.vSoft, "#d2baf7", s.on));
    }
    draw();
    const lbs = mk(svg, "g", { id: "lg-labels" });
    const Lb = {};
    Lb.mall = mk(lbs, "g", { id: "lg-lb-mall" });
    label(Lb.mall, 560, 470, "Malléole\ninterne", { anchor: "end", size: 38 });
    leaderG(Lb.mall, 574, 468, 700, 528, "lg-ld-mall");
    Lb.nerve = mk(lbs, "g", { id: "lg-lb-nerve" });
    label(Lb.nerve, 1000, 380, "Nerf tibial\npostérieur", { anchor: "start", size: 38, color: C.violet });
    leaderG(Lb.nerve, 974, 368, 806, 400, "lg-ld-nerve");
    Lb.el = mk(lbs, "g", { id: "lg-lb-el" });
    label(Lb.el, 1000, 560, "Électrodes", { anchor: "start", size: 38 });
    leaderG(Lb.el, 986, 548, 864, 548, "lg-ld-el");
    Lb.up = mk(lbs, "g", { id: "lg-lb-up" });
    label(Lb.up, 1000, 130, "vers le plexus sacré", { anchor: "start", size: 34, color: C.ink3 });
    Object.values(Lb).forEach((e) => gsap.set(e, { autoAlpha: 0 }));
    return { s, draw, parts, L: Lb, len: L };
  }

  return { C, bladder, chart, leg, mk, label };
})();
