/* LOCAL SCHEMA (film "nevralgie-pudendale-youtube") — HLA.pudendal.
 * Loaded AFTER assets/vendor/hl-anatomy.js; adds one schema to window.HLA,
 * the shared kit is untouched. Same contract as the kit schemas:
 *   { s, draw, part, parts, names, geom, label, focus, reset }
 *
 * Right hemipelvis, posterior view tilted from below (posteroinferior), simplified.
 * Medial (the midline: sacrum, coccyx, perineum) on the LEFT, lateral on the right.
 * viewBox "0 0 1056 760" (draw it at 1000 × 720).
 * References used for the drawing: course of the nerve after Ahmed 2026 (S2–S4,
 * greater sciatic foramen, sacrospinous ligament at the ischial spine, lesser
 * sciatic foramen, Alcock's canal, three branches) and Ploteau 2017 / Labat 2017
 * (clamp between sacrospinous and sacrotuberous ligaments, falciform process,
 * compression when sitting). Proportions are a schema, not an atlas.
 *
 * Parts: sacrum, coccyx, foramina, coxal (with spine = ischial spine, tuber =
 * ischial tuberosity), piri (piriformis), ssl (sacrospinous lig.), stl
 * (sacrotuberous lig. + falciform process), oi (obturator internus + tendon),
 * levator (levator ani, right half), alcock (Alcock's canal), roots (S2, S3, S4),
 * nerve (trunk), branches (inferior rectal, perineal, dorsal nerve of the
 * clitoris), perineum (anus, vulva, clitoris), terr (sensory territory),
 * seat (seat plane), comp (compression halo), trig (trigger points), pain.
 *
 * State:
 *   path    0 → 1  the nerve draws itself: roots (0–.3), trunk to the spine (.3–.55),
 *                  Alcock's canal (.55–.8), the three branches (.8–1)
 *   pinch   0 → 1  the two ligaments close slightly on the nerve at the spine
 *   sit     0 → 1  the seat rises under the tuberosity, the sacrotuberous
 *                  ligament / falciform process presses on the nerve, deep halo
 *   trigger 0 → 1  trigger points (deep) on obturator internus and levator ani
 *   terr    0 → 1  the territory of the three branches fills, anus → clitoris
 *   pain    0 → 1  deep halo on the territory (burning pain); > 1 spreads beyond it
 *
 * Live points (labels and camera): roots, s2, s3, s4, trunk, spine, pinchPt,
 * alcock, tuber, rectal, perineal, dorsal, anus, vulva, clit, compPt, oiPt,
 * lvPt, ssl, stl, piri, levator, oi, sacrum, terr.
 */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const { spline, COL } = window.HLA;
  const DEEP = "#290a5c", VIOLET = "#7a29ff", SOFT = "#efe6ff", VLINE = "#b48cff";
  const LIG = "#eceaf2", LIGL = "#bdb7cc";
  const lerp = (a, b, k) => a + (b - a) * k;
  const LP = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
  const cl = (x) => Math.max(0, Math.min(1, x));
  const mk = (parent, tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
  };

  function pudendal(svg, o = {}) {
    const p = o.prefix ?? "pd";
    const names = {
      sacrum: "Sacrum", coccyx: "Coccyx", coxal: "Os coxal", spine: "Épine sciatique", tuber: "Tubérosité\nischiatique",
      piri: "Muscle piriforme", ssl: "Ligament\nsacro-épineux", stl: "Ligament\nsacro-tubéral", oi: "Obturateur\ninterne",
      levator: "Releveur\nde l'anus", alcock: "Canal d'Alcock", roots: "S2 – S4", nerve: "Nerf pudendal",
      branches: "Trois branches", seat: "Assise",
    };
    const g = mk(svg, "g", { id: p });
    const P = (id, a = {}) => mk(g, "path", { id: `${p}-${id}`, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });

    /* ---------------- static geometry ---------------- */
    const SAC = [[96, 62], [210, 50], [326, 62], [342, 100], [340, 180], [334, 252], [304, 338], [266, 418], [228, 470],
      [192, 470], [154, 418], [116, 338], [86, 252], [80, 180], [78, 100]];
    const FOR = [[262, 112], [258, 182], [250, 252], [238, 318]];
    const COX = [[354, 72], [430, 30], [560, 14], [690, 22], [790, 58], [834, 112], [812, 176], [772, 252], [742, 334],
      [730, 404], [700, 474], [654, 560], [624, 636], [596, 688], [546, 702], [504, 684], [490, 640], [500, 590],
      [504, 540], [482, 502], [438, 462], [470, 440], [512, 410], [522, 360], [496, 314], [440, 292], [366, 286],
      [352, 250], [350, 150]];
    const SPINE = [438, 462], TUBER = [548, 690];
    const ANUS = [206, 622], VULVA = [206, 678], CLIT = [206, 726];

    /* ---------------- parts (z-order) ---------------- */
    const parts = {};
    parts.terr = P("terr", { fill: SOFT, stroke: VLINE, "stroke-width": 3 });
    parts.pain = mk(g, "g", { id: `${p}-pain` });
    const painFill = mk(parts.pain, "ellipse", { fill: DEEP, "fill-opacity": 0.13 });
    const painRing = mk(parts.pain, "ellipse", { fill: "none", stroke: DEEP, "stroke-width": 4, "stroke-dasharray": "2 12" });
    parts.sacrum = P("sacrum", { fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5, d: spline(SAC, true, 0.8) });
    parts.foramina = mk(g, "g", { id: `${p}-foramina`, fill: "none", stroke: COL.boneLine, "stroke-width": 4 });
    FOR.forEach(([x, y]) => { mk(parts.foramina, "ellipse", { cx: x, cy: y, rx: 12, ry: 9 }); mk(parts.foramina, "ellipse", { cx: 420 - x, cy: y, rx: 12, ry: 9 }); });
    parts.coccyx = mk(g, "g", { id: `${p}-coccyx`, fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5 });
    [[210, 486, 16, 12], [210, 511, 12, 10], [210, 531, 8, 8]].forEach(([x, y, rx, ry]) => mk(parts.coccyx, "ellipse", { cx: x, cy: y, rx, ry }));
    parts.coxal = P("coxal", { fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5, d: spline(COX, true, 0.7) });
    parts.levator = P("levator", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 4 });
    parts.oi = mk(g, "g", { id: `${p}-oi` });
    const oiBody = mk(parts.oi, "path", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 4, "stroke-linejoin": "round" });
    parts.ssl = P("ssl", { fill: LIG, stroke: LIGL, "stroke-width": 4 });
    parts.piri = P("piri", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 4, "fill-opacity": 0.82 });
    parts.stl = mk(g, "g", { id: `${p}-stl` });
    const stlBody = mk(parts.stl, "path", { fill: LIG, "fill-opacity": 0.55, stroke: LIGL, "stroke-width": 4, "stroke-linejoin": "round" });
    const stlFalc = mk(parts.stl, "path", { fill: "none", stroke: LIGL, "stroke-width": 9, "stroke-linecap": "round" });
    parts.alcock = mk(g, "g", { id: `${p}-alcock`, fill: "none", stroke: COL.organLine, "stroke-width": 4, "stroke-dasharray": "10 9", "stroke-linecap": "round" });
    const alcL = mk(parts.alcock, "path"), alcR = mk(parts.alcock, "path");
    // the nerve: roots, trunk, branches (pathLength 1 → the dash draws it)
    const nerveAttrs = { fill: "none", stroke: VIOLET, "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1, "stroke-dasharray": "1 1" };
    parts.roots = mk(g, "g", { id: `${p}-roots` });
    const roots = [0, 1, 2].map(() => mk(parts.roots, "path", { ...nerveAttrs, "stroke-width": 8 }));
    parts.nerve = P("nerve", { ...nerveAttrs, "stroke-width": 12 });
    parts.branches = mk(g, "g", { id: `${p}-branches` });
    const br = [0, 1, 2].map(() => mk(parts.branches, "path", { ...nerveAttrs, "stroke-width": 7 }));
    // the sacrotuberous ligament passes OVER the nerve at the spine: a clipped copy drawn on top
    const clipId = `${p}-stlclip`;
    const clip = mk(mk(svg, "defs"), "clipPath", { id: clipId });
    mk(clip, "rect", { x: 396, y: 404, width: 130, height: 112 });
    const stlOverG = mk(g, "g", { id: `${p}-stl-over`, "clip-path": `url(#${clipId})` });
    const stlOver = mk(stlOverG, "path", { fill: "none", stroke: LIGL, "stroke-width": 4, "stroke-linejoin": "round" });
    parts.perineum = mk(g, "g", { id: `${p}-perineum`, fill: COL.organ, stroke: COL.organLine, "stroke-width": 4 });
    mk(parts.perineum, "circle", { cx: ANUS[0], cy: ANUS[1], r: 17 });
    mk(parts.perineum, "ellipse", { cx: VULVA[0], cy: VULVA[1], rx: 11, ry: 30 });
    mk(parts.perineum, "circle", { cx: CLIT[0], cy: CLIT[1], r: 9 });
    parts.comp = mk(g, "g", { id: `${p}-comp` });
    const compFill = mk(parts.comp, "circle", { fill: DEEP, "fill-opacity": 0.16 });
    const compRing = mk(parts.comp, "circle", { fill: "none", stroke: DEEP, "stroke-width": 5 });
    parts.seat = mk(g, "g", { id: `${p}-seat` });
    const seatRect = mk(parts.seat, "rect", { x: 380, width: 600, height: 60, rx: 10, fill: "#e5e7eb", stroke: "#ababab", "stroke-width": 4 });
    const seatArr = mk(parts.seat, "path", { fill: "none", stroke: DEEP, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" });
    parts.trig = mk(g, "g", { id: `${p}-trig` });
    const TRG = [[540, 560], [565, 612], [352, 560], [300, 590]];
    const trg = TRG.map(([x, y]) => {
      const t = mk(parts.trig, "g");
      return { halo: mk(t, "circle", { cx: x, cy: y, fill: "none", stroke: DEEP, "stroke-width": 3 }),
        dot: mk(t, "circle", { cx: x, cy: y, fill: DEEP }) };
    });

    const base = {
      sacrum: { fill: COL.bone, stroke: COL.boneLine, focusStroke: VLINE, focusFill: COL.bone },
      coccyx: { fill: COL.bone, stroke: COL.boneLine, focusStroke: VLINE, focusFill: COL.bone },
      foramina: { fill: "none", stroke: COL.boneLine },
      coxal: { fill: COL.bone, stroke: COL.boneLine, focusStroke: VLINE, focusFill: COL.bone },
      levator: { fill: COL.organ, stroke: COL.organLine },
      oi: null, // a group: coloured through its children
      ssl: { fill: LIG, stroke: LIGL },
      piri: { fill: COL.organ, stroke: COL.organLine },
      alcock: { fill: "none", stroke: COL.organLine },
      roots: { fill: "none", stroke: VIOLET, focusStroke: VIOLET },
      nerve: { fill: "none", stroke: VIOLET, focusStroke: VIOLET },
      branches: { fill: "none", stroke: VIOLET, focusStroke: VIOLET },
      stl: null,
      perineum: { fill: COL.organ, stroke: COL.organLine },
    };
    const groupBase = { oi: [[oiBody], COL.organ, COL.organLine], stl: [[stlBody], LIG, LIGL] };

    const s = Object.assign({ path: 1, pinch: 0, sit: 0, trigger: 0, terr: 0, pain: 0 }, o.state || {});
    const geom = {};
    const sp = (pts, k) => spline(pts, false, k ?? 1);

    function draw() {
      const pin = s.pinch, sit = s.sit;
      // sacrospinous: from the sacrum/coccyx border to the spine; rises a little on `pinch`
      const up = 10 * pin;
      parts.ssl.setAttribute("d", spline([[300, 352], [372, 404 - up], [436, 448 - up], [446, 466], [420, 478], [330, 488], [236, 500], [252, 440]], true, 0.6));
      // sacrotuberous: broad fan from the posterior sacrum to the tuberosity; the waist moves onto the nerve on
      // `pinch`, the lower part (falciform process) presses up-and-in on `sit`
      const w = 14 * pin + 6 * sit, f = 16 * sit;
      const ST = [[316, 266], [340, 296], [402, 378], [470 + w, 452], [514 + f * 0.3, 538 - f * 0.4], [544, 612], [540, 654], [510, 664],
        [476 - f, 612 - f * 0.3], [420 - f * 0.5, 562], [330, 514], [250, 502], [266, 420], [298, 330]];
      stlBody.setAttribute("d", spline(ST, true, 0.55)); stlOver.setAttribute("d", stlBody.getAttribute("d"));
      stlFalc.setAttribute("d", sp([[506, 656], [486 - f * 0.8, 676 - f * 0.4], [462 - f * 0.6, 690]]));
      // obturator internus: body on the lateral wall + tendon out of the lesser sciatic foramen
      oiBody.setAttribute("d", spline([[500, 478], [572, 488], [604, 556], [590, 636], [548, 662], [516, 630], [508, 560]], true, 0.7));
      // levator ani (right half): from the lateral wall down to the midline raphe and the anorectum
      parts.levator.setAttribute("d", spline([[466, 472], [456, 610], [338, 618], [234, 616], [216, 556], [300, 520]], true, 0.6));
      // piriformis through the greater sciatic foramen
      parts.piri.setAttribute("d", spline([[300, 146], [420, 214], [560, 262], [880, 296], [884, 344], [550, 322], [408, 302], [300, 276]], true, 0.5));
      // nerve course (the trunk bends around the spine; flattened under the falciform process when sitting)
      const sq = 10 * sit, pz = 5 * pin;
      const TR = [[392, 346], [420, 396], [440 + pz * 0.4, 438], [450, 466], [468, 490], [482, 512], [482 + sq * 0.3, 548], [476 + sq * 0.5, 592], [468, 632]];
      parts.nerve.setAttribute("d", sp(TR, 0.9));
      parts.nerve.setAttribute("stroke-width", 12 - 3 * pin - 3 * sit);
      const RT = [[[258, 182], [318, 246], [392, 344]], [[250, 252], [316, 300], [392, 346]], [[238, 318], [312, 344], [392, 348]]];
      RT.forEach((pts, i) => roots[i].setAttribute("d", sp(pts)));
      const BR = [[[480, 540], [400, 572], [300, 596], [232, 604]], [[468, 630], [390, 652], [300, 664], [226, 664]],
        [[466, 636], [392, 682], [300, 708], [224, 712]]];
      BR.forEach((pts, i) => br[i].setAttribute("d", sp(pts)));
      // Alcock's canal: a dashed tube around the trunk below the lesser sciatic foramen
      const AL = TR.slice(5);
      alcL.setAttribute("d", sp(AL.map(([x, y]) => [x - 20, y])));
      alcR.setAttribute("d", sp(AL.map(([x, y]) => [x + 20, y])));
      // drawing progress
      const kr = cl(s.path / 0.3), kt = cl((s.path - 0.3) / 0.5), kb = cl((s.path - 0.8) / 0.2);
      roots.forEach((e) => { e.setAttribute("stroke-dashoffset", 1 - kr); e.style.opacity = kr > 0.001 ? 1 : 0; });
      parts.nerve.setAttribute("stroke-dashoffset", 1 - kt); parts.nerve.style.opacity = kt > 0.001 ? 1 : 0;
      br.forEach((e) => { e.setAttribute("stroke-dashoffset", 1 - kb); e.style.opacity = kb > 0.001 ? 1 : 0; });
      // territory: grows from the anus towards the clitoris
      const tb = lerp(ANUS[1], CLIT[1] + 22, cl(s.terr));
      parts.terr.setAttribute("d", `M${ANUS[0] - 40} ${ANUS[1] - 30} Q${ANUS[0]} ${ANUS[1] - 54} ${ANUS[0] + 40} ${ANUS[1] - 30} L${ANUS[0] + 40} ${tb} Q${ANUS[0]} ${tb + 26} ${ANUS[0] - 40} ${tb} Z`);
      parts.terr.style.opacity = s.terr > 0.001 ? 1 : 0;
      // pain halo on the territory (beyond 1: spreads past it — central sensitisation)
      const pc = [206, 668], ex = Math.max(0, s.pain - 1);
      for (const e of [painFill, painRing]) { e.setAttribute("cx", pc[0]); e.setAttribute("cy", pc[1]); }
      painFill.setAttribute("rx", 60 + 24 * Math.min(1, s.pain) + 150 * ex); painFill.setAttribute("ry", 76 + 12 * Math.min(1, s.pain) + 80 * ex);
      painRing.setAttribute("rx", 72 + 24 * Math.min(1, s.pain) + 150 * ex); painRing.setAttribute("ry", 88 + 12 * Math.min(1, s.pain) + 80 * ex);
      parts.pain.style.opacity = Math.min(1, s.pain * 1.4); parts.pain.style.display = s.pain > 0.001 ? "" : "none";
      // seat: rises under the tuberosity; push arrow under it
      const sy = lerp(800, 694, sit);
      seatRect.setAttribute("y", sy);
      seatArr.setAttribute("d", `M548 ${sy + 46} L548 ${sy + 8} M532 ${sy + 24} L548 ${sy + 8} L564 ${sy + 24}`);
      parts.seat.style.opacity = cl(sit * 2.5);
      // compression halo at the falciform process / canal
      const cp = [486, 600];
      compFill.setAttribute("cx", cp[0]); compFill.setAttribute("cy", cp[1]); compFill.setAttribute("r", 30 + 26 * sit);
      compRing.setAttribute("cx", cp[0]); compRing.setAttribute("cy", cp[1]); compRing.setAttribute("r", 40 + 24 * sit);
      parts.comp.style.opacity = cl(sit * 1.6); parts.comp.style.display = sit > 0.001 ? "" : "none";
      // trigger points
      trg.forEach(({ halo, dot }, i) => {
        const k = cl(s.trigger * 1.3 - i * 0.1);
        dot.setAttribute("r", 11 * k); halo.setAttribute("r", 14 + 14 * k); halo.style.opacity = k;
      });
      parts.trig.style.display = s.trigger > 0.001 ? "" : "none";
      Object.assign(geom, {
        sacrum: [300, 150], coccyx: [222, 520], spine: SPINE, tuber: TUBER, pinchPt: [452, 462], s2: [258, 182], s3: [250, 252], s4: [238, 318],
        roots: [318, 290], trunk: [412, 380], alcock: [500, 580], rectal: [400, 572], perineal: [390, 652], dorsal: [392, 682],
        anus: ANUS, vulva: VULVA, clit: CLIT, compPt: cp, oiPt: [590, 520], lvPt: [380, 600], ssl: [372, 440], stl: [372, 470],
        piri: [700, 300], levator: [380, 600], oi: [592, 600], terr: [212, 660], seat: [700, sy + 30],
      });
      update();
    }

    /* ---------------- labels, focus (same machinery as the kit) ---------------- */
    const labels = mk(svg, "g", { id: `${p}-labels`, "font-family": "HL Display, sans-serif", "font-weight": 500 });
    const live = [];
    function update() {
      for (const { ln, dot, x0, y0, key } of live) {
        const q = geom[key]; if (!q) continue;
        ln.setAttribute("d", `M${x0} ${y0} L${q[0].toFixed(1)} ${q[1].toFixed(1)}`);
        dot.setAttribute("cx", q[0]); dot.setAttribute("cy", q[1]);
      }
    }
    function label(name, text, a = {}) {
      let id = `${p}-lb-${name}`, k = 2;
      while (document.getElementById(id)) id = `${p}-lb-${name}-${k++}`;
      const lg = mk(labels, "g", { id });
      const fs = a.size ?? 40;
      const tx = mk(lg, "text", { x: a.at[0], y: a.at[1], "text-anchor": a.anchor ?? "middle", "font-size": fs, fill: a.color ?? COL.label });
      const rows = String(text ?? names[name]).split("\n");
      rows.forEach((r, i) => { const ts = mk(tx, "tspan", { x: a.at[0], dy: i ? fs * 1.08 : 0 }); ts.textContent = r; });
      const to = typeof a.to === "string" ? geom[a.to] : a.to;
      if (to) {
        const hgt = fs * (1 + (rows.length - 1) * 1.08);
        const x0 = a.anchor === "end" ? a.at[0] + 14 : a.anchor === "start" ? a.at[0] - 14 : a.at[0];
        const y0 = a.y0 ?? (a.anchor === "middle" || !a.anchor ? (to[1] > a.at[1] ? a.at[1] - fs + hgt + 4 : a.at[1] - fs - 10) : a.at[1] - fs * 0.34);
        const ln = mk(lg, "path", { d: `M${x0} ${y0} L${to[0]} ${to[1]}`, stroke: COL.labelSoft, "stroke-width": 2.5, "stroke-linecap": "round", fill: "none", "data-qa": "leader" });
        const dot = mk(lg, "circle", { cx: to[0], cy: to[1], r: 5, fill: COL.labelSoft, "data-qa": "leader" });
        if (typeof a.to === "string") live.push({ ln, dot, x0, y0, key: a.to });
      }
      if (window.gsap) gsap.set(lg, { autoAlpha: 0 });
      return lg;
    }
    function focus(tl, list, t, fo = {}) {
      const d = fo.d ?? 0.6, dim = fo.dim ?? 0.5;
      for (const [name, el] of Object.entries(parts)) {
        const on = list.includes(name);
        if (groupBase[name]) {
          const [els, f0, s0] = groupBase[name];
          tl.to(els, { attr: on ? { fill: SOFT, stroke: VIOLET } : { fill: f0, stroke: s0 }, duration: d, ease: "hl.mark" }, t);
          tl.to(name === "stl" ? [el, stlOverG] : el, { opacity: on ? 1 : dim, duration: d, ease: "hl.mark" }, t);
          if (name === "stl") tl.to(stlOver, { attr: { stroke: on ? VIOLET : s0 }, duration: d, ease: "hl.mark" }, t);
          continue;
        }
        const b = base[name];
        if (!b) continue;
        const vars = on
          ? { attr: { fill: b.fill === "none" ? "none" : b.focusFill ?? SOFT, stroke: b.focusStroke ?? VIOLET }, opacity: 1 }
          : { attr: { fill: b.fill, stroke: b.stroke }, opacity: dim };
        if (["roots", "nerve", "branches"].includes(name)) delete vars.opacity;
        tl.to(el, { ...vars, duration: d, ease: "hl.mark" }, t);
      }
    }
    function reset(tl, t, ro = {}) {
      for (const [name, el] of Object.entries(parts)) {
        if (groupBase[name]) {
          const [els, f0, s0] = groupBase[name];
          tl.to(els, { attr: { fill: f0, stroke: s0 }, duration: ro.d ?? 0.6, ease: "hl.mark" }, t);
          tl.to(name === "stl" ? [el, stlOverG] : el, { opacity: 1, duration: ro.d ?? 0.6, ease: "hl.mark" }, t);
          if (name === "stl") tl.to(stlOver, { attr: { stroke: s0 }, duration: ro.d ?? 0.6, ease: "hl.mark" }, t);
          continue;
        }
        const b = base[name];
        if (!b) continue;
        const nv = ["roots", "nerve", "branches"].includes(name);
        tl.to(el, { attr: { fill: b.fill, stroke: b.stroke }, ...(nv ? {} : { opacity: 1 }), duration: ro.d ?? 0.6, ease: "hl.mark" }, t);
      }
    }

    draw();
    return { s, draw, part: (k) => parts[k], stlOver: stlOverG, parts, names, geom, label, focus, reset, roots, branches: br, trunk: parts.nerve };
  }

  window.HLA.pudendal = pudendal;
})();
