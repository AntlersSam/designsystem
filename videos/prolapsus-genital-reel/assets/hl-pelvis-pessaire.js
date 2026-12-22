/* Hey Lilie — local extension of HLA.pelvis for the "prolapsus génital" reel.
 *
 * Loaded AFTER assets/vendor/hl-anatomy.js. It wraps HLA.pelvis, in this
 * project only (the shared kit is untouched): same drawing, same parts, labels,
 * focus and states (lift / cysto / hystero / recto / open), plus:
 *
 *   pessary  0 → 1  a ring pessary seen in the midsagittal cut: an oval in the
 *                   middle and upper vagina, under the bladder base (violet =
 *                   what supports). It follows the floor (`lift`).
 *   press    0 → 1  abdominal pressure: three deep (#290a5c) arrows pushing the
 *                   viscera down from above (grow from their origin)
 *   up       0 → 1  counter-support: a violet arrow rising from the pelvic floor
 *                   under the bladder
 *   hymen    0 → 1  the hymenal plane: a dashed line through the introitus
 *   gauge    0 → 1  the distance bulge → hymen: a small vertical bracket
 *                   (the POP-Q reference, in centimetres)
 *   sag      0 → 1  the anterior vaginal wall that gives way: the lower bladder
 *                   contour drawn in deep
 *
 * Extra live points for labels: "pessary", "hymen", "gauge", "bulge".
 * Simplified schema: no drawing of the insertion, no endocavitary gesture.
 * Not merged into the shared kit (films made in parallel); a candidate for
 * kit/anatomy once validated (schemas.md § 5).
 */
(() => {
  const base = window.HLA.pelvis;
  const { COL, spline, smooth } = window.HLA;
  const NS = "http://www.w3.org/2000/svg";
  const DEEP = "#290a5c";
  const lerp = (a, b, k) => a + (b - a) * k;
  const mk = (parent, tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
  };

  function pelvis(svg, o = {}) {
    const P = base(svg, o);
    const p = o.prefix ?? "pv";
    const s = P.s;
    Object.assign(s, { pessary: 0, press: 0, up: 0, hymen: 0, gauge: 0, sag: 0, ...(o.state || {}) });
    const g = document.getElementById(p);
    const labels = document.getElementById(p + "-labels");

    // same displacement as the kit (the floor and what rests on it move with `lift`)
    const disp = ([x, y], k = 1) => {
      const L = s.lift;
      const w = smooth(560, 780, y) * k;
      if (L >= 0) return [x - L * 14 * w * smooth(380, 640, x), y - L * 30 * w];
      return [x + L * 4 * w, y - L * 46 * w];
    };

    /* ---------- extra layers ---------- */
    // anterior wall that gives way: over the bladder outline
    const sag = mk(g, "path", { id: `${p}-sag`, fill: "none", stroke: DEEP, "stroke-width": 9, "stroke-linecap": "round" });
    // pessary: over the vagina, under the bladder (the bladder rests on it)
    const pes = mk(g, "g", { id: `${p}-pessary` });
    const pesO = mk(pes, "ellipse", { fill: COL.violetSoft, stroke: COL.violet, "stroke-width": 11 });
    const pesI = mk(pes, "ellipse", { fill: "none", stroke: COL.violet, "stroke-width": 3, opacity: 0.55 });
    P.part("vagina").parentNode.insertBefore(pes, P.part("bladder"));
    sag.remove(); P.part("bladder").after(sag);
    // hymenal plane + gauge, above the organs, under the labels
    const hy = mk(g, "path", { id: `${p}-hymen`, fill: "none", stroke: "#262023", "stroke-width": 4, "stroke-dasharray": "14 12", "stroke-linecap": "round" });
    const ga = mk(g, "g", { id: `${p}-gauge`, stroke: DEEP, "stroke-width": 7, "stroke-linecap": "round", fill: "none" });
    const gaL = mk(ga, "path"), gaT = mk(ga, "path"), gaB = mk(ga, "path");
    // pressure arrows (deep) and counter-support (violet)
    const press = mk(g, "g", { id: `${p}-press`, stroke: DEEP, "stroke-width": 12, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const PR = [[330, 238, 410], [470, 214, 362], [610, 236, 312]].map(([x, y0, y1]) => ({ x, y0, y1, sh: mk(press, "path"), hd: mk(press, "path") }));
    const up = mk(g, "g", { id: `${p}-up`, stroke: COL.violet, "stroke-width": 14, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const upS = mk(up, "path"), upH = mk(up, "path");
    if (labels) svg.appendChild(labels);   // labels stay on top of the new layers

    const arrow = (sh, hd, x, y0, y1, dir) => {
      // dir +1 = pointing down, −1 = pointing up; the head sits at y1
      sh.setAttribute("d", `M${x.toFixed(1)} ${y0.toFixed(1)} L${x.toFixed(1)} ${(y1 - dir * 8).toFixed(1)}`);
      hd.setAttribute("d", `M${(x - 22).toFixed(1)} ${(y1 - dir * 24).toFixed(1)} L${x.toFixed(1)} ${y1.toFixed(1)} L${(x + 22).toFixed(1)} ${(y1 - dir * 24).toFixed(1)}`);
    };

    const draw0 = P.draw;
    function extras() {
      // pessary: an oval along the vaginal axis, between the bladder base and the posterior fornix
      const c = disp([452, 716], 0.8);
      const k = s.pessary;
      pesO.setAttribute("cx", c[0].toFixed(1)); pesO.setAttribute("cy", c[1].toFixed(1));
      pesO.setAttribute("rx", (78 * (0.7 + 0.3 * k)).toFixed(1)); pesO.setAttribute("ry", (30 * (0.7 + 0.3 * k)).toFixed(1));
      pesI.setAttribute("cx", c[0].toFixed(1)); pesI.setAttribute("cy", c[1].toFixed(1));
      pesI.setAttribute("rx", (58 * (0.7 + 0.3 * k)).toFixed(1)); pesI.setAttribute("ry", (14 * (0.7 + 0.3 * k)).toFixed(1));
      for (const e of [pesO, pesI]) e.setAttribute("transform", `rotate(-42 ${c[0].toFixed(1)} ${c[1].toFixed(1)})`);
      pes.setAttribute("opacity", Math.min(1, k * 1.25).toFixed(3));
      pes.style.display = k > 0.001 ? "" : "none";
      P.geom.pessary = [c[0] + 50, c[1] - 6];

      // anterior wall that gives way: lower contour of the bladder (same points as the kit)
      const cy = s.cysto;
      const N = disp([346, 652], 0.8);
      const b8 = disp([lerp(428, 420, cy), lerp(620, 790, cy)], 0.6), b9 = disp([lerp(394, 380, cy), lerp(646, 772, cy)], 0.7);
      sag.setAttribute("d", spline([[442, 568], b8, b9, N]));
      sag.setAttribute("opacity", (s.sag * Math.min(1, cy * 2)).toFixed(3));
      sag.style.display = s.sag > 0.001 && cy > 0.01 ? "" : "none";
      const low = b8[1] > b9[1] ? b8 : b9;
      P.geom.bulge = [low[0], low[1]];

      // hymenal plane through the introitus
      const I = disp([352, 828]);
      hy.setAttribute("d", `M${(I[0] - 120).toFixed(1)} ${I[1].toFixed(1)} L${(I[0] + 150).toFixed(1)} ${I[1].toFixed(1)}`);
      hy.setAttribute("opacity", s.hymen.toFixed(3));
      hy.style.display = s.hymen > 0.001 ? "" : "none";
      P.geom.hymen = [I[0] - 120, I[1]];

      // gauge: from the lowest point of the bulge down to the hymenal plane
      const gx = low[0] + 6, gt = low[1] + 10, gb = I[1];
      const gm = lerp(gt, gb, 1 - s.gauge);
      gaL.setAttribute("d", `M${gx} ${gm.toFixed(1)} L${gx} ${gb.toFixed(1)}`);
      gaT.setAttribute("d", `M${gx - 20} ${gm.toFixed(1)} L${gx + 20} ${gm.toFixed(1)}`);
      gaB.setAttribute("d", `M${gx - 20} ${gb.toFixed(1)} L${gx + 20} ${gb.toFixed(1)}`);
      ga.setAttribute("opacity", Math.min(1, s.gauge * 3).toFixed(3));
      ga.style.display = s.gauge > 0.001 ? "" : "none";
      P.geom.gauge = [gx + 20, (gt + gb) / 2];

      // pressure arrows: grow downward from above the viscera
      for (const a of PR) {
        const y1 = lerp(a.y0 + 2, a.y1, s.press);
        arrow(a.sh, a.hd, a.x, a.y0, y1, 1);
      }
      press.setAttribute("opacity", Math.min(1, s.press * 3).toFixed(3));
      press.style.display = s.press > 0.001 ? "" : "none";

      P.geom.floorP = disp([520, 812]);
      // counter-support: from the floor up under the bladder base
      const f0 = disp([400, 812]), tip = [f0[0], lerp(f0[1] - 2, b8[1] + 34, s.up)];
      arrow(upS, upH, f0[0], f0[1] + 34, tip[1], -1);
      up.setAttribute("opacity", Math.min(1, s.up * 3).toFixed(3));
      up.style.display = s.up > 0.001 ? "" : "none";
    }
    function draw() { extras(); draw0(); }
    P.draw = draw;
    Object.assign(P.parts, { pessary: pes, sag, hymen: hy, gauge: ga, press, up });
    const part0 = P.part;
    P.part = (k) => P.parts[k] ?? part0(k);
    draw();
    return P;
  }

  window.HLA.pelvis = pelvis;
  window.HLA.DEEP = DEEP;
})();
