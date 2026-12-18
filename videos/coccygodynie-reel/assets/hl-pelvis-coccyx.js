/* Hey Lilie — local extension of HLA.pelvis for the "coccygodynie" reel.
 *
 * Loaded AFTER assets/vendor/hl-anatomy.js. It replaces HLA.pelvis, in this
 * project only, by the same drawing (same parts, labels, focus, states lift /
 * cysto / hystero / recto / open) plus the mobility of the coccyx:
 *
 *   sit     0 standing → 1 sitting: the pelvis rolls back on the ischial
 *           tuberosities (posterior tilt, 10° about the ischial level) and a
 *           seat rises under the perineum
 *   coccyx  0 neutral → 1 posterior luxation: the mobile segment slides back
 *           and extends under the load (the step with the sacral apex shows);
 *           −1 = hypermobility (excessive flexion), not used in the reel
 *   pain    0 → 1 a deep (#290a5c) spot at the sacro-coccygeal junction
 *   push    0 → 1 the seat's upward push on the coccygeal tip (deep arrow)
 *
 * The levator ani keeps its posterior insertion on the coccygeal tip, so the
 * hammock follows the luxation. Simplified schema: the coccyx is one segment.
 * Not merged into the shared kit (other films are being made in parallel):
 * candidates for kit/anatomy once validated.
 */
(() => {
  const { COL, spline: spl, smooth } = window.HLA;
  const NS = "http://www.w3.org/2000/svg";
  const DEEP = "#290a5c";
  const lerp = (a, b, k) => a + (b - a) * k;
  const mk = (parent, tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
  };
  const rot = ([x, y], [cx, cy], deg) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  };

  /* same label + focus machinery as the kit (not exported there) */
  function kit(svg, prefix, parts, base, anchors, names, geom = {}) {
    const labels = mk(svg, "g", { id: `${prefix}-labels`, "font-family": "HL Display, sans-serif", "font-weight": 500 });
    const live = [];
    const pt = (to) => (typeof to === "string" ? geom[to] : to);
    function update() {
      for (const { ln, dot, x0, y0, key } of live) {
        const q = geom[key]; if (!q) continue;
        ln.setAttribute("d", `M${x0} ${y0} L${q[0].toFixed(1)} ${q[1].toFixed(1)}`);
        dot.setAttribute("cx", q[0]); dot.setAttribute("cy", q[1]);
      }
    }
    function label(name, text, o = {}) {
      const a = { ...anchors[name], ...o };
      let id = `${prefix}-lb-${name}`, k = 2;
      while (document.getElementById(id)) id = `${prefix}-lb-${name}-${k++}`;
      const g = mk(labels, "g", { id });
      const fs = a.size ?? 46;
      const tx = mk(g, "text", { x: a.at[0], y: a.at[1], "text-anchor": a.anchor ?? "middle", "font-size": fs,
        fill: a.color ?? COL.label });
      const rows = String(text ?? names[name]).split("\n");
      rows.forEach((r, i) => { const ts = mk(tx, "tspan", { x: a.at[0], dy: i ? fs * 1.08 : 0 }); ts.textContent = r; });
      const to = pt(a.to);
      if (to) {
        const hgt = fs * (1 + (rows.length - 1) * 1.08);
        const x0 = a.anchor === "end" ? a.at[0] + 14 : a.anchor === "start" ? a.at[0] - 14 : a.at[0];
        const y0 = a.anchor === "middle" || !a.anchor ? (to[1] > a.at[1] ? a.at[1] - fs + hgt + 4 : a.at[1] - fs - 10)
          : a.at[1] - fs * 0.34;
        const ln = mk(g, "path", { d: `M${x0} ${y0} L${to[0]} ${to[1]}`, stroke: COL.labelSoft, "stroke-width": 2.5,
          "stroke-linecap": "round", fill: "none", "data-qa": "leader" });
        const dot = mk(g, "circle", { cx: to[0], cy: to[1], r: 5, fill: COL.labelSoft, "data-qa": "leader" });
        g.leader = ln;
        if (typeof a.to === "string") live.push({ ln, dot, x0, y0, key: a.to });
      }
      if (window.gsap) gsap.set(g, { autoAlpha: 0 });
      return g;
    }
    function focus(tl, list, t, o = {}) {
      const d = o.d ?? 0.6;
      for (const [name, el] of Object.entries(parts)) {
        const on = list.includes(name), b = base[name];
        if (!b) continue;
        const vars = on
          ? { attr: { fill: b.fill === "none" ? "none" : b.focusFill ?? COL.violetSoft, stroke: b.focusStroke ?? COL.violet }, opacity: 1 }
          : { attr: { fill: b.fill, stroke: b.stroke }, opacity: o.dim ?? 0.55 };
        tl.to(el, { ...vars, duration: d, ease: "hl.mark" }, t);
      }
    }
    function reset(tl, t, o = {}) {
      for (const [name, el] of Object.entries(parts)) {
        const b = base[name];
        if (b) tl.to(el, { attr: { fill: b.fill, stroke: b.stroke }, opacity: 1, duration: o.d ?? 0.6, ease: "hl.mark" }, t);
      }
    }
    return { label, focus, reset, update };
  }

  function pelvis(svg, o = {}) {
    const p = o.prefix ?? "pv";
    const names = { bladder: "Vessie", urethra: "Urètre", uterus: "Utérus", vagina: "Vagin", rectum: "Rectum",
      anal: "Canal anal", body: "Centre tendineux", floor: "Plancher pelvien", pubis: "Pubis", sacrum: "Sacrum",
      coccyx: "Coccyx", knot: "Faisceau pubo-rectal", wall: "Paroi abdominale", skin: "Périnée", seat: "Assise" };
    const g = mk(svg, "g", { id: p });
    const L = (id, attrs) => mk(g, "path", { id: `${p}-${id}`, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs });

    const base = {
      wall: { fill: "none", stroke: COL.organLine },
      sacrum: { fill: "none", stroke: COL.boneLine, focusStroke: COL.violetLine },
      coccyx: { fill: "none", stroke: COL.boneLine, focusStroke: COL.violet },
      pubis: { fill: COL.bone, stroke: COL.boneLine, focusFill: COL.violetSoft },
      rectum: { fill: "none", stroke: COL.organ },
      anal: { fill: "none", stroke: "#e3dfec" },
      vagina: { fill: "none", stroke: COL.organ },
      bladder: { fill: COL.organ, stroke: COL.organLine },
      urethra: { fill: "none", stroke: COL.lumen, focusStroke: COL.violet },
      uterus: { fill: COL.organ, stroke: COL.organLine },
      body: { fill: COL.organ, stroke: COL.organLine },
      floor: { fill: "none", stroke: COL.violet, focusStroke: COL.violet },
      knot: { fill: COL.violet, stroke: COL.violet, focusFill: COL.violet },
      skin: { fill: "none", stroke: COL.skin },
    };
    // the seat sits under everything, the pain spot and the push arrow above
    const seat = mk(g, "g", { id: `${p}-seat` });
    const seatFill = mk(seat, "path", { fill: "#e5e7eb" });
    const seatTop = mk(seat, "path", { fill: "none", stroke: "#ababab", "stroke-width": 8, "stroke-linecap": "round" });
    const parts = {
      wall: L("wall", { fill: "none", stroke: COL.organLine, "stroke-width": 6 }),
      sacrum: L("sacrum", { fill: "none", stroke: COL.boneLine, "stroke-width": 40 }),
      coccyx: L("coccyx", { fill: "none", stroke: COL.boneLine, "stroke-width": 26 }),
      skin: L("skin", { fill: "none", stroke: COL.skin, "stroke-width": 5 }),
      rectum: L("rectum", { fill: "none", stroke: COL.organ, "stroke-width": 52 }),
      anal: L("anal", { fill: "none", stroke: "#e3dfec", "stroke-width": 30 }),
      vagina: L("vagina", { fill: "none", stroke: COL.organ, "stroke-width": 32 }),
      body: L("body", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 4 }),
      floor: L("floor", { fill: "none", stroke: COL.violet, "stroke-width": 16 }),
      knot: mk(g, "circle", { id: `${p}-knot`, r: 19, fill: COL.violet, stroke: COL.violet, "stroke-width": 2 }),
      bladder: L("bladder", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 5 }),
      urethra: L("urethra", { fill: "none", stroke: COL.lumen, "stroke-width": 11 }),
      uterus: L("uterus", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 5 }),
      pubis: mk(g, "ellipse", { id: `${p}-pubis`, rx: 34, ry: 80, fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5 }),
    };
    parts.seat = seat;
    // the coccyx over the sacrum (the step of the luxation must read)
    parts.sacrum.after(parts.coccyx);
    const edge = {};
    for (const [k, w] of [["rectum", 52], ["anal", 30], ["vagina", 32]]) {
      edge[k] = L(`${k}-e`, { fill: "none", stroke: COL.organLine, "stroke-width": w + 9 });
      parts[k].before(edge[k]);
    }
    const lum = {
      rectum: L("rectum-l", { fill: "none", stroke: COL.lumen, "stroke-width": 3, opacity: 0.7 }),
      anal: L("anal-l", { fill: "none", stroke: COL.lumen, "stroke-width": 3, opacity: 0.7 }),
      vagina: L("vagina-l", { fill: "none", stroke: COL.lumen, "stroke-width": 3, opacity: 0.7 }),
    };
    parts.rectum.after(lum.rectum); parts.anal.after(lum.anal); parts.vagina.after(lum.vagina);
    // problem layer: pain spot + push arrow (deep), on top of the bones
    const pain = mk(g, "g", { id: `${p}-pain` });
    const painHalo = mk(pain, "circle", { r: 40, fill: DEEP, "fill-opacity": 0.16 });
    const painRing = mk(pain, "circle", { r: 40, fill: "none", stroke: DEEP, "stroke-width": 4 });
    const painDot = mk(pain, "circle", { r: 0, fill: DEEP });
    parts.sacrum.before(pain);   // under the bones: the step of the luxation stays visible
    const push = mk(g, "g", { id: `${p}-push`, stroke: DEEP, "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const pushShaft = mk(push, "path");
    const pushHead = mk(push, "path");
    parts.pain = pain; parts.push = push;

    const s = { lift: 0, cysto: 0, hystero: 0, recto: 0, open: 0, sit: 0, coccyx: 0, pain: 0, push: 0, ...(o.state || {}) };
    const geom = {};
    const PIV = [560, 800], TILT = 10;   // pelvis rolls back about the ischial level
    const R = (q) => (s.sit ? rot(q, PIV, TILT * s.sit) : q);
    const spline = (P, closed, k) => spl(P.map(R), closed, k);

    const disp = ([x, y], k = 1) => {
      const L = s.lift;
      const w = smooth(560, 780, y) * k;
      if (L >= 0) return [x - L * 14 * w * smooth(380, 640, x), y - L * 30 * w];
      return [x + L * 4 * w, y - L * 46 * w];
    };
    // coccyx: one mobile segment hinged on the sacral apex
    const SAP = [776, 572];
    const coc = (q) => {
      const c = s.coccyx;
      if (c >= 0) { const r = rot(q, SAP, -16 * c); return [r[0] + 40 * c, r[1] + 6 * c]; }   // luxation: back + extension
      return rot(q, SAP, -30 * c);                                                               // hypermobility: flexion
    };
    function draw() {
      const D = (pts, k) => pts.map((q) => disp(q, k));
      parts.wall.setAttribute("d", spline([[152, 160], [150, 300], [164, 440], [196, 540], [222, 582]]));
      parts.sacrum.setAttribute("d", spline([[688, 214], [752, 282], [792, 382], [798, 480], [776, 572]]));
      const cpts = D([[776, 572], [758, 632], [734, 690]], 0.4).map(coc);
      parts.coccyx.setAttribute("d", spline(cpts));
      const arj = disp([578, 736]);
      const ang = s.open;
      const anus = [lerp(612, 640, ang), lerp(864, 872, ang)];
      const rect = D([[640, 328], [702, 402], [722, 500], [700, 600], [646, 680]]);
      rect[4] = [lerp(rect[4][0], 664, ang), lerp(rect[4][1], 700, ang)];
      const rpts = [...rect, arj];
      for (const e of [parts.rectum, lum.rectum, edge.rectum]) e.setAttribute("d", spline(rpts));
      const apts = [arj, [lerp(arj[0], anus[0], 0.5) + 6 - ang * 10, lerp(arj[1], anus[1], 0.5)], anus];
      for (const e of [parts.anal, lum.anal, edge.anal]) e.setAttribute("d", spline(apts));
      parts.body.setAttribute("d", spline(D([[432, 820], [470, 808], [512, 818], [506, 858], [470, 870], [440, 858]]), true));
      const h = s.hystero;
      const I = disp([352, 828]);
      const A = [lerp(556, 440, h), lerp(624, 772, h)];
      const vmid = disp([450, 706], 0.6);
      const vpts = [I, [lerp(I[0], vmid[0], 0.5), lerp(I[1], vmid[1], 0.5)], [lerp(vmid[0], A[0], h * 0.6), lerp(vmid[1], A[1], h * 0.6)], A];
      for (const e of [parts.vagina, lum.vagina, edge.vagina]) e.setAttribute("d", spline(vpts));
      const C = [lerp(540, 424, h), lerp(634, 780, h)];
      const F = [C[0] - 96 + h * 30, C[1] - 212 + h * 40];
      const ax = [F[0] - C[0], F[1] - C[1]], len = Math.hypot(ax[0], ax[1]);
      const u = [ax[0] / len, ax[1] / len], n = [-u[1], u[0]];
      const W = [[0, 24], [0.22, 30], [0.4, 40], [0.62, 56], [0.82, 60], [0.95, 46]];
      const left = W.map(([t, w]) => [C[0] + ax[0] * t + n[0] * w, C[1] + ax[1] * t + n[1] * w]);
      const right = W.map(([t, w]) => [C[0] + ax[0] * t - n[0] * w, C[1] + ax[1] * t - n[1] * w]).reverse();
      const tip = [F[0] + u[0] * 16, F[1] + u[1] * 16];
      parts.uterus.setAttribute("d", spline([[C[0] - u[0] * 4, C[1] - u[1] * 4], ...left, tip, ...right], true));
      const c = s.cysto;
      const N = disp([346, 652], 0.8);
      const bl = [N, [306, 626], [290, 574], [304, 516], [350, 490], [400, 492], [430, 518], [442, 568],
        disp([lerp(428, 420, c), lerp(620, 790, c)], 0.6), disp([lerp(394, 380, c), lerp(646, 772, c)], 0.7)];
      parts.bladder.setAttribute("d", spline(bl, true));
      parts.urethra.setAttribute("d", spline([N, disp([340, 702], 0.9), disp([333, 752]), disp([324, 806])]));
      // levator ani: pubis → coccygeal tip; its posterior insertion follows the coccyx
      const fl = D([[296, 744], [352, 792], [440, 818], [530, 808], [600, 772], [672, 724], [734, 690]]);
      fl[4] = [lerp(fl[4][0], 616, ang), lerp(fl[4][1], 806, ang)];
      fl[5] = [lerp(fl[5][0], 684, ang), lerp(fl[5][1], 748, ang)];
      fl[6] = cpts[2];
      fl[5] = [fl[5][0] + (cpts[2][0] - 734) * 0.45, fl[5][1] + (cpts[2][1] - 690) * 0.45];
      parts.floor.setAttribute("d", spline(fl));
      const kn = R([lerp(arj[0] + 34, 630, ang), lerp(arj[1] + 22, 790, ang)]);
      parts.knot.setAttribute("cx", kn[0]); parts.knot.setAttribute("cy", kn[1]);
      const pb = R([256, 650]);
      parts.pubis.setAttribute("transform", `translate(${pb[0].toFixed(1)} ${pb[1].toFixed(1)}) rotate(${(-30 + TILT * s.sit).toFixed(2)})`);
      const tipC = R(cpts[2]), midC = R(cpts[1]), sac = R([782, 420]), jun = R(lerp2(SAP, cpts[0], 0.5));
      Object.assign(geom, { fundus: R([tip[0] - u[0] * 30 - n[0] * 40, tip[1] - u[1] * 30 - n[1] * 40]), cervix: R(C), arj: R(arj),
        anus: R([anus[0] + 14, anus[1] + 8]), urethra: R(disp([328, 794])), vagina: R([lerp(I[0], vmid[0], 0.22) + 4, lerp(I[1], vmid[1], 0.22)]),
        body: R(disp([478, 866])), floor: R(fl[5]), knot: [kn[0] + 14, kn[1] + 8], base: R(bl[8]),
        coccyx: midC, tip: tipC, sacrum: sac, junction: jun, levator: R(lerp2(fl[4], fl[5], 0.5)) });
      parts.skin.setAttribute("d", spline([[214, 806], [290, 822], I, disp([470, 872]), anus, [700, 846], [770, 806]]));
      if (s.recto > 0.001) {
        const r = s.recto;
        if (!parts.pouch) parts.pouch = mk(g, "path", { id: `${p}-pouch`, fill: COL.organ, stroke: COL.organLine, "stroke-width": 4 });
        parts.rectum.after(parts.pouch);
        const b0 = disp([606, 690]), b1 = disp([560, 760]);
        const tipR = [lerp(560, 470, r), lerp(712, 760, r)];
        parts.pouch.setAttribute("d", spline([b0, [lerp(b0[0], tipR[0], 0.6), tipR[1] - 34 * r], tipR, [lerp(b1[0], tipR[0], 0.5), tipR[1] + 30 * r], b1], true));
        parts.pouch.style.display = "";
        geom.pouch = R(tipR);
      } else if (parts.pouch) parts.pouch.style.display = "none";
      // seat: rises from below the frame to just under the perineum
      const sy = lerp(1060, 888, s.sit);
      seatTop.setAttribute("d", `M380 ${sy.toFixed(1)} L940 ${sy.toFixed(1)}`);
      seatFill.setAttribute("d", `M380 ${sy.toFixed(1)} L940 ${sy.toFixed(1)} L940 ${(sy + 45).toFixed(1)} L380 ${(sy + 45).toFixed(1)} Z`);   // 45 (was 90): the block stays above the viewfinder's bottom corners
      seat.style.display = s.sit > 0.001 ? "" : "none";
      geom.seat = [660, sy];
      // pain spot on the sacro-coccygeal junction
      for (const e of [painHalo, painRing, painDot]) { e.setAttribute("cx", jun[0].toFixed(1)); e.setAttribute("cy", jun[1].toFixed(1)); }
      painHalo.setAttribute("r", (34 + 26 * s.pain).toFixed(1));
      painRing.setAttribute("r", (34 + 26 * s.pain).toFixed(1));
      pain.setAttribute("opacity", Math.min(1, s.pain * 1.4).toFixed(3));
      pain.style.display = s.pain > 0.001 ? "" : "none";
      // push: from the seat up toward the coccygeal tip (grows with `push`)
      const x0 = tipC[0] + 6, y0 = sy - 14, y1 = lerp(y0, tipC[1] + 46, s.push);
      pushShaft.setAttribute("d", `M${x0.toFixed(1)} ${y0.toFixed(1)} L${x0.toFixed(1)} ${(y1 + 6).toFixed(1)}`);
      pushHead.setAttribute("d", `M${(x0 - 18).toFixed(1)} ${(y1 + 22).toFixed(1)} L${x0.toFixed(1)} ${y1.toFixed(1)} L${(x0 + 18).toFixed(1)} ${(y1 + 22).toFixed(1)}`);
      push.style.display = s.push > 0.02 ? "" : "none";
      if (K) K.update();
    }
    const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    let K = null;
    draw();

    const anchors = {
      bladder: { at: [364, 594], size: 36 },
      uterus: { at: [330, 366], anchor: "end", to: "fundus" },
      rectum: { at: [574, 270], to: [636, 338] },
      wall: { at: [178, 202], anchor: "start", color: COL.labelSoft, size: 40 },
      pubis: { at: [196, 704], anchor: "end", to: [228, 690] },
      urethra: { at: [176, 872], anchor: "end", to: "urethra" },
      skin: { at: [120, 960], anchor: "middle", color: COL.labelSoft, size: 40, to: [226, 814] },
      vagina: { at: [306, 942], to: "vagina" },
      body: { at: [510, 922], to: "body" },
      anal: { at: [856, 944], anchor: "start", to: "anus" },
      sacrum: { at: [880, 380], anchor: "start", to: "sacrum" },
      coccyx: { at: [880, 600], anchor: "start", to: "coccyx" },
      floor: { at: [856, 676], anchor: "start", color: COL.violet, to: "floor" },
      knot: { at: [856, 800], anchor: "start", color: COL.violet, to: "knot" },
      seat: { at: [900, 960], anchor: "end", color: COL.labelSoft, size: 40 },
    };
    names.body = "Centre\ntendineux"; names.floor = "Plancher\npelvien"; names.knot = "Faisceau\npubo-rectal";
    K = kit(svg, p, parts, base, anchors, names, geom);
    return { s, draw, part: (k) => parts[k], parts, names, geom, ...K };
  }

  window.HLA.pelvis = pelvis;
  window.HLA.DEEP = DEEP;
})();
