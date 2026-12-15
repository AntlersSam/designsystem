/* Hey Lilie — HLA.pudendal, local schema for the "névralgie pudendale" films.
 *
 * Loaded AFTER assets/vendor/hl-anatomy.js (uses HLA.COL and HLA.spline).
 * Right hemipelvis seen from the midline (medial view, slightly posterior),
 * anterior on the LEFT as every Hey Lilie sagittal schema, simplified:
 * one coxal bone, the sacrum and coccyx, the two ligaments, the obturator
 * internus with the pudendal (Alcock) canal on its fascia, the levator ani
 * as one band, the pudendal nerve from the sacral roots to its three
 * terminal branches and their territory (anus → vulve → clitoris).
 *
 * viewBox 0 0 1000 724 (1 unit = 1 px at camera scale 1 in the house #cam).
 *
 * Parts: sacrum, coccyx, coxal (with spine = épine sciatique, tuber =
 * tubérosité ischiatique), foramina, roots (S2, S3, S4), ssl (ligament
 * sacro-épineux), stl (ligament sacro-tubéral), falx (processus falciforme du
 * sacro-tubéral), oi (obturateur interne), alcock (canal d'Alcock), levator
 * (releveur de l'anus), nerve (nerf pudendal), branches (rectal inférieur,
 * périnéal, dorsal du clitoris), terr (territoire cutané), seat (assise).
 *
 * States (all 0 → 1):
 *   path     the nerve draws itself: roots (0–0.2), then trunk to the end of
 *            the Alcock canal (0.2–1)
 *   terr     the three branches draw, then the territory fills from the anus
 *            to the clitoris
 *   pinch    the two ligaments close slightly on the nerve at the spine;
 *            two short deep arrows press on it
 *   burn     the whole territory shown at once in deep (the complaint, hook)
 *   sit      0 → 0.45 a seat rises under the ischial tuberosity, the falciform edge of
 *            the sacro-tubéral pushes into the nerve (0.45 → 1), the nerve flattens and
 *            a deep pain spot lights at the entry of the canal
 *   trigger  trigger points (deep): 0.5 = obturator internus, 1 = + levator ani
 *   run      a violet pulse travelling along the nerve (position 0 → 1);
 *            runA its opacity
 *
 * Colour code (DS): violet = the nerve (subject); deep #290a5c = the problem
 * (pain, compression, trigger points); greys = bone, ligaments, muscles.
 * Not merged into the shared kit (other films are being made in parallel):
 * candidate for kit/anatomy once validated.
 */
(() => {
  const { COL, spline } = window.HLA;
  const NS = "http://www.w3.org/2000/svg";
  const DEEP = "#290a5c";
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const mk = (parent, tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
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
      const fs = a.size ?? 40;
      const tx = mk(g, "text", { x: a.at[0], y: a.at[1], "text-anchor": a.anchor ?? "middle", "font-size": fs,
        fill: a.color ?? COL.label });
      const rows = String(text ?? names[name]).split("\n");
      rows.forEach((r, i) => { const ts = mk(tx, "tspan", { x: a.at[0], dy: i ? fs * 1.08 : 0 }); ts.textContent = r; });
      const to = pt(a.to);
      if (to) {
        const hgt = fs * (1 + (rows.length - 1) * 1.08);
        const x0 = a.anchor === "end" ? a.at[0] + 14 : a.anchor === "start" ? a.at[0] - 14 : a.at[0];
        const y0 = a.anchor === "middle" || !a.anchor ? (to[1] > a.at[1] ? a.at[1] - fs + hgt + 6 : a.at[1] - fs - 10)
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

  /* polyline length + point at a fraction, for the travelling pulse */
  function along(P) {
    const seg = [];
    let L = 0;
    for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
    return (k) => {
      let r = clamp(k) * L;
      for (let i = 0; i < seg.length; i++) {
        if (r <= seg[i] || i === seg.length - 1) { const u = seg[i] ? Math.min(1, r / seg[i]) : 0; return [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; }
        r -= seg[i];
      }
      return P[P.length - 1];
    };
  }

  function pudendal(svg, o = {}) {
    const p = o.prefix ?? "pn";
    const names = {
      sacrum: "Sacrum", coccyx: "Coccyx", coxal: "Os coxal", spine: "Épine sciatique", tuber: "Tubérosité ischiatique",
      roots: "Racines S2 à S4", ssl: "Ligament\nsacro-épineux", stl: "Ligament\nsacro-tubéral", falx: "Processus falciforme",
      oi: "Obturateur interne", alcock: "Canal d'Alcock", levator: "Releveur de l'anus", nerve: "Nerf pudendal",
      anus: "Anus", vulva: "Vulve", clitoris: "Clitoris", seat: "Assise",
    };
    const g = mk(svg, "g", { id: p });
    const L = (parent, id, attrs) => mk(parent, "path", { id: `${p}-${id}`, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs });

    /* ---- layers, back to front ---- */

    const parts = {
      coxal: L(g, "coxal", { fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5 }),
      stl: L(g, "stl", { fill: "#eceaf1", stroke: "#b9b4c6", "stroke-width": 3 }),
      sacrum: L(g, "sacrum", { fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5 }),
      coccyx: L(g, "coccyx", { fill: COL.bone, stroke: COL.boneLine, "stroke-width": 5 }),
      falx: L(g, "falx", { fill: "none", stroke: "#b9b4c6", "stroke-width": 9 }),
      oi: L(g, "oi", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 3 }),
      ssl: L(g, "ssl", { fill: "#e4e1ec", stroke: "#b9b4c6", "stroke-width": 3 }),
      levator: L(g, "levator", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 3 }),
      alcock: L(g, "alcock", { fill: "none", stroke: COL.organLine, "stroke-width": 3, "stroke-dasharray": "10 9" }),
    };
    const seatG = mk(g, "g", { id: `${p}-seat` });
    const seat = mk(seatG, "rect", { x: 420, y: 790, width: 300, height: 40, rx: 20, fill: "#d1d5db" });
    const foramina = mk(g, "g", { id: `${p}-foramina`, fill: COL.boneLine });
    const FOR = [[726, 128], [748, 200], [762, 272], [766, 340]];
    FOR.forEach(([x, y]) => mk(foramina, "ellipse", { cx: x, cy: y, rx: 9, ry: 7 }));
    const burn = L(g, "burn", { fill: "none", stroke: DEEP, "stroke-width": 18, opacity: 0 });
    parts.terr = L(g, "terr", { fill: "none", stroke: COL.violet, "stroke-width": 16 });
    parts.roots = mk(g, "g", { id: `${p}-roots`, fill: "none", stroke: COL.violet, "stroke-width": 9, "stroke-linecap": "round" });
    const rootP = [0, 1, 2].map((i) => mk(parts.roots, "path", {}));
    parts.branches = mk(g, "g", { id: `${p}-branches`, fill: "none", stroke: COL.violet, "stroke-width": 8, "stroke-linecap": "round" });
    const brP = [0, 1, 2].map(() => mk(parts.branches, "path", {}));
    parts.nerve = L(g, "nerve", { fill: "none", stroke: COL.violet, "stroke-width": 13 });
    const squash = L(g, "squash", { fill: "none", stroke: DEEP, "stroke-width": 13 });
    const pain = mk(g, "circle", { id: `${p}-pain`, cx: 574, cy: 508, r: 40, fill: DEEP, opacity: 0 });
    const arrows = mk(g, "g", { id: `${p}-pinch`, fill: "none", stroke: DEEP, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const arA = [mk(arrows, "path", {}), mk(arrows, "path", {})];
    const arB = [mk(arrows, "path", {}), mk(arrows, "path", {})];
    const pulse = mk(g, "circle", { id: `${p}-pulse`, r: 15, fill: "#fff", stroke: COL.violet, "stroke-width": 6, opacity: 0 });
    const trig = mk(g, "g", { id: `${p}-trigger` });
    const TP = [[330, 455], [470, 446], [300, 584], [520, 590]];
    const tp = TP.map(([x, y]) => {
      const gg = mk(trig, "g", {});
      const ring = mk(gg, "circle", { cx: x, cy: y, r: 26, fill: "none", stroke: DEEP, "stroke-width": 3 });
      const dot = mk(gg, "circle", { cx: x, cy: y, r: 12, fill: DEEP });
      return { ring, dot };
    });
    parts.trigger = trig;
    parts.seat = seatG;

    const base = {
      coxal: { fill: COL.bone, stroke: COL.boneLine },
      sacrum: { fill: COL.bone, stroke: COL.boneLine },
      coccyx: { fill: COL.bone, stroke: COL.boneLine },
      stl: { fill: "#eceaf1", stroke: "#b9b4c6", focusFill: "#e4dafa", focusStroke: COL.violetLine },
      ssl: { fill: "#e4e1ec", stroke: "#b9b4c6", focusFill: "#e4dafa", focusStroke: COL.violetLine },
      oi: { fill: COL.organ, stroke: COL.organLine },
      levator: { fill: COL.organ, stroke: COL.organLine },
    };

    /* ---- fixed geometry ---- */
    parts.coxal.setAttribute("d", spline([
      [262, 96], [420, 70], [580, 88], [664, 124], [698, 178],           // iliac crest → auricular margin
      [670, 222], [638, 268], [620, 318], [624, 362], [650, 388],        // greater sciatic notch
      [668, 399], [648, 410],                                            // ischial spine (points back)
      [618, 428], [604, 466], [602, 516], [614, 558],                    // lesser sciatic notch
      [628, 596], [612, 630], [566, 642], [520, 630],                    // ischial tuberosity
      [440, 602], [330, 586], [240, 578],                                // ischio-pubic ramus
      [184, 568], [156, 532], [154, 472], [176, 430],                    // pubic body, symphysis
      [222, 390], [238, 312], [226, 232], [234, 152],                    // anterior border
    ], true, 0.85));
    parts.sacrum.setAttribute("d", spline([
      [700, 60], [732, 140], [758, 222], [772, 306], [768, 376], [748, 440],
      [790, 462], [842, 412], [876, 330], [886, 226], [868, 126], [812, 50],
    ], true));
    parts.coccyx.setAttribute("d", spline([[748, 440], [790, 462], [764, 502], [724, 536], [708, 526], [732, 486]], true));
    parts.oi.setAttribute("d", spline([
      [222, 470], [244, 424], [330, 392], [450, 398], [548, 432], [600, 470], [594, 510],
      [528, 536], [420, 552], [300, 552], [236, 522],
    ], true));
    parts.levator.setAttribute("d", spline([
      [200, 544], [330, 568], [470, 578], [610, 558], [722, 520],
      [734, 542], [614, 590], [470, 608], [330, 600], [206, 572],
    ], true));
    parts.alcock.setAttribute("d", spline([[612, 482], [540, 494], [440, 503], [346, 509], [338, 538], [440, 533], [540, 526], [606, 512]], true));

    /* ---- state ---- */
    const s = { path: 0, terr: 0, burn: 0, pinch: 0, sit: 0, trigger: 0, run: 0, runA: 0 };
    const NERVE = [[672, 340], [688, 372], [688, 404], [670, 438], [640, 472], [604, 496], [570, 505], [530, 511], [440, 518], [350, 524]];
    const geom = { roots: [714, 268], nerve: [688, 372], spine: [664, 399], ssl: [740, 430], stl: [800, 470], alcock: [440, 535],
      oi: [330, 430], levator: [300, 590], tuber: [566, 640], anus: [648, 672], clitoris: [154, 656], vulva: [386, 684], pinch: [688, 404], falx: [590, 540] };
    const runAt = along(NERVE);

    function setDash(el, len, k) {
      el.setAttribute("stroke-dasharray", `${len} ${len + 10}`);
      el.setAttribute("stroke-dashoffset", (len * (1 - clamp(k))).toFixed(1));
    }

    function draw() {
      const pi = s.pinch, seatK = clamp(s.sit / 0.45), si = clamp((s.sit - 0.45) / 0.55);
      // ligaments: the pinch tilts the sacro-spinous down and slides the sacro-tubal toward the spine
      parts.ssl.setAttribute("d", spline([[662, 398], [712, 372 + 8 * pi], [770, 352], [776, 410], [760, 474], [712, 438 - 6 * pi]], true, 0.8));
      const dx = -14 * pi - 4 * si, dy = -10 * pi - 8 * si;
      parts.stl.setAttribute("d", spline([
        [868, 150], [894, 300], [862, 432], [770 + dx, 504 + dy], [680 + dx, 562 + dy], [628, 606], [598, 606],
        [620, 568 + dy], [676 + dx, 512 + dy], [760 + dx, 454 + dy], [826, 360], [826, 200],
      ], true, 0.8));
      // falciform process: runs just under the nerve at the entry of the canal; sitting pushes it up
      const fy = -9 * si;
      parts.falx.setAttribute("d", spline([[624, 600], [606, 556 + fy], [580, 530 + fy], [520, 526 + fy * 0.6]]));
      // nerve: roots then trunk
      const ROOTS = [[[748, 200], [712, 270], [672, 340]], [[762, 272], [716, 306], [672, 340]], [[766, 340], [718, 346], [672, 346]]];
      ROOTS.forEach((r, i) => { rootP[i].setAttribute("d", spline(r)); setDash(rootP[i], rootP[i].getTotalLength(), s.path / 0.2); });
      const N = NERVE.map(([x, y], i) => (i >= 5 && i <= 7 ? [x, y + 5 * si * (i === 6 ? 1 : 0.6)] : [x, y]));
      parts.nerve.setAttribute("d", spline(N));
      const nl = parts.nerve.getTotalLength();
      setDash(parts.nerve, nl, (s.path - 0.2) / 0.8);
      parts.nerve.setAttribute("stroke-width", (13 - 2 * pi).toFixed(1));
      // compression: a deep, flattened segment at the canal entry
      squash.setAttribute("d", spline([N[5], N[6], N[7]]));
      squash.setAttribute("stroke-width", (13 - 5 * si).toFixed(1));
      squash.setAttribute("opacity", si.toFixed(3));
      pain.setAttribute("opacity", (0.22 * si).toFixed(3));
      pain.setAttribute("r", (26 + 22 * si).toFixed(1));
      // branches (inferior rectal, perineal, dorsal nerve of the clitoris) then the territory
      const BR = [[[566, 506], [600, 566], [622, 616], [646, 666]], [[382, 521], [384, 586], [386, 672]], [[350, 524], [268, 542], [208, 590], [158, 650]]];
      BR.forEach((b, i) => { brP[i].setAttribute("d", spline(b)); setDash(brP[i], brP[i].getTotalLength(), s.terr / 0.5); });
      const TERR = spline([[650, 672], [520, 682], [386, 684], [240, 674], [152, 654]]);
      parts.terr.setAttribute("d", TERR);
      burn.setAttribute("d", TERR);
      burn.setAttribute("opacity", s.burn.toFixed(3));
      setDash(parts.terr, parts.terr.getTotalLength(), (s.terr - 0.35) / 0.65);
      // pinch arrows: from the sacro-spinous (above) and the sacro-tubal (below) onto the nerve at the spine
      const ar = (els, from, to) => {
        const k = clamp(pi * 1.4);
        const tip = [lerp(from[0], to[0], k), lerp(from[1], to[1], k)];
        const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
        els[0].setAttribute("d", `M${from[0]} ${from[1]} L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`);
        const h = 16, w = 0.6;
        els[1].setAttribute("d", `M${(tip[0] - h * Math.cos(a - w)).toFixed(1)} ${(tip[1] - h * Math.sin(a - w)).toFixed(1)} L${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L${(tip[0] - h * Math.cos(a + w)).toFixed(1)} ${(tip[1] - h * Math.sin(a + w)).toFixed(1)}`);
      };
      ar(arA, [744, 330], [704, 376]);
      ar(arB, [750, 470], [706, 432]);
      arrows.setAttribute("opacity", clamp(pi * 3).toFixed(3));
      // seat + push under the tuberosity
      seat.setAttribute("y", lerp(790, 644, seatK).toFixed(1));
      seatG.setAttribute("opacity", clamp(seatK * 4).toFixed(3));
      // trigger points
      tp.forEach(({ ring, dot }, i) => {
        const k = clamp(s.trigger * 2 - (i < 2 ? 0 : 1));
        dot.setAttribute("r", (12 * k).toFixed(2));
        ring.setAttribute("r", (12 + 16 * k).toFixed(2));
        ring.setAttribute("opacity", (0.55 * k).toFixed(3));
      });
      // travelling pulse
      const q = runAt(s.run);
      pulse.setAttribute("cx", q[0].toFixed(1)); pulse.setAttribute("cy", q[1].toFixed(1));
      pulse.setAttribute("opacity", s.runA.toFixed(3));
      ui.update();
    }

    const anchors = {
      nerve: { at: [430, 250], anchor: "middle", to: "nerve", color: COL.violet },
      roots: { at: [470, 176], anchor: "middle", to: "roots" },
      spine: { at: [480, 330], anchor: "end", to: "spine" },
      ssl: { at: [700, 640], anchor: "middle", to: "ssl" },
      stl: { at: [900, 520], anchor: "middle", to: "stl" },
      alcock: { at: [400, 470], anchor: "middle", to: "alcock" },
      oi: { at: [380, 360], anchor: "middle", to: "oi" },
      levator: { at: [430, 650], anchor: "middle", to: "levator" },
      anus: { at: [660, 720], anchor: "middle" },
      clitoris: { at: [160, 712], anchor: "middle" },
      vulva: { at: [380, 720], anchor: "middle" },
      tuber: { at: [556, 700], anchor: "middle" },
      falx: { at: [430, 640], anchor: "middle", to: "falx" },
      sacrum: { at: [900, 120], anchor: "middle" },
      coccyx: { at: [760, 580], anchor: "middle" },
      seat: { at: [600, 700], anchor: "middle" },
    };
    const ui = kit(svg, p, parts, base, anchors, names, geom);
    draw();
    return { s, draw, part: (n) => parts[n] ?? document.getElementById(`${p}-${n}`), parts, names, geom,
      label: ui.label, focus: ui.focus, reset: ui.reset, tp, pain, squash, pulse, arrows, burn };
  }

  window.HLA.pudendal = pudendal;
})();
