/* Hey Lilie — HLA.paroi: transverse section of the anterior abdominal wall.
 *
 * Loaded AFTER assets/vendor/hl-anatomy.js. Adds HLA.paroi with the kit
 * contract (s, draw, part, parts, names, geom, label, focus, reset).
 * Anterior at the TOP, the patient's right on the viewer's left (radiological
 * convention), supra-umbilical level by default.
 *
 * viewBox "0 0 1000 724" (1:1 with the 1000 × 724 #cam of the house layout).
 * parts: skin, rectusL, rectusR (grands droits), sheath (gaines), linea (ligne
 *        blanche), oblExt, oblInt, transverse (three lateral layers, both
 *        sides), viscera (abdominal content, grey), span (inter-recti distance,
 *        dimension line), pull (transversus pull arrows), probe (ultrasound
 *        probe + beam)
 * state:
 *   gap       0 narrow thick linea alba → 1 diastasis (thinned, widened linea,
 *             recti apart)
 *   curl      0 → 1 head lift / curl-up: recti contract, thicken, come closer
 *   draw      0 → 1 maximal drawing-in: transversus contracts and pulls
 *             laterally, the inter-recti distance widens (shown with a
 *             "sous l'ombilic" card, same section)
 *   dome      0 → 1 doming of the linea alba under effort
 *   strength  0 → 1 thicker recti (12-week trial)
 *   probe     0 → 1 the probe comes down onto the skin, beam visible
 *
 * Simplified schema: rectus sheaths and lateral layers stylised; drawn from
 * textbook knowledge, not traced from an atlas (no reference supplied).
 * Candidate for kit/anatomy once validated.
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

  function paroi(svg, o = {}) {
    const p = o.prefix ?? "pr";
    const names = { rectusL: "Grand droit", rectusR: "Grand droit", linea: "Ligne blanche", oblExt: "Oblique externe",
      oblInt: "Oblique interne", transverse: "Transverse", viscera: "Viscères", skin: "Peau", span: "Écart", probe: "Sonde" };
    const g = mk(svg, "g", { id: p });
    const parts = {};
    const P = (parent, id, a) => mk(parent, "path", { id: id ? `${p}-${id}` : undefined, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });

    // back to front
    parts.viscera = P(g, "viscera", { fill: COL.organ, stroke: COL.organLine, "stroke-width": 4 });
    parts.beam = P(g, "beam", { fill: COL.violet, "fill-opacity": 0.08, stroke: "none" });
    const layer = (id, fill, stroke) => { const e = mk(g, "g", { id: `${p}-${id}`, fill, stroke, "stroke-width": 4, "stroke-linejoin": "round" }); return [e, P(e, null, {}), P(e, null, {})]; };
    const [tr, trL, trR] = layer("transverse", COL.organ, COL.organLine);
    const [oi, oiL, oiR] = layer("oblInt", COL.organ, COL.organLine);
    const [oe, oeL, oeR] = layer("oblExt", COL.organ, COL.organLine);
    parts.transverse = tr; parts.oblInt = oi; parts.oblExt = oe;
    parts.sheath = mk(g, "g", { id: `${p}-sheath`, fill: "#ffffff", stroke: COL.organLine, "stroke-width": 3 });
    const shL = P(parts.sheath, null, {}), shR = P(parts.sheath, null, {});
    parts.linea = P(g, "linea", { fill: "#ffffff", stroke: COL.organLine, "stroke-width": 4 });
    parts.rectusL = P(g, "rectusL", { fill: COL.violetSoft, stroke: COL.violet, "stroke-width": 5 });
    parts.rectusR = P(g, "rectusR", { fill: COL.violetSoft, stroke: COL.violet, "stroke-width": 5 });
    parts.skin = P(g, "skin", { fill: "none", stroke: "#b9b4c7", "stroke-width": 6 });
    parts.span = mk(g, "g", { id: `${p}-span`, stroke: DEEP, "stroke-width": 5, "stroke-linecap": "round", fill: "none" });
    const spLine = P(parts.span, null, {}), spA = P(parts.span, null, {}), spB = P(parts.span, null, {});
    parts.pull = mk(g, "g", { id: `${p}-pull`, stroke: COL.violet, "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const pulls = [0, 1].map(() => [P(parts.pull, null, {}), P(parts.pull, null, {})]);
    parts.probe = mk(g, "g", { id: `${p}-probe` });
    const cable = P(parts.probe, "cable", { fill: "none", stroke: "#262023", "stroke-width": 6 });
    const body = P(parts.probe, "probebody", { fill: "#ffffff", stroke: "#262023", "stroke-width": 5 });
    const face = P(parts.probe, "probeface", { fill: "none", stroke: COL.violet, "stroke-width": 8 });

    const base = {
      rectusL: { fill: COL.violetSoft, stroke: COL.violet }, rectusR: { fill: COL.violetSoft, stroke: COL.violet },
      linea: { fill: "#ffffff", stroke: COL.organLine }, sheath: { fill: "#ffffff", stroke: COL.organLine },
      oblExt: { fill: COL.organ, stroke: COL.organLine }, oblInt: { fill: COL.organ, stroke: COL.organLine },
      transverse: { fill: COL.organ, stroke: COL.organLine }, viscera: { fill: COL.organ, stroke: COL.organLine },
    };

    const s = { gap: 0, curl: 0, draw: 0, dome: 0, strength: 0, probe: 0, ...(o.state || {}) };
    const geom = {};
    const SK = 230, C = 0.00045, RV = 112, W = 232;   // skin at midline, curvature, rectus depth, rectus width
    // (u, v): u = signed distance from the midline, v = depth under the skin
    const domeAt = (u) => s.dome * 34 * Math.exp(-((u / 110) ** 2));
    const Y = (u, v) => SK + C * u * u + v;
    const X = (u) => 500 + u;
    const at = (u, v) => [X(u), Y(u, v)];
    const f1 = (q) => q.toFixed(1);

    function draw() {
      const mBase = lerp(13, 80, s.gap);
      const m = mBase * (1 - 0.5 * s.curl) + s.draw * 24;              // medial edge of each rectus
      const h = 40 * (1 + 0.3 * s.curl + 0.22 * s.strength);         // rectus half-thickness
      const lt = lerp(34, 10, s.gap);                                  // linea alba thickness
      const dm = (u) => domeAt(u);
      // skin
      const sk = []; for (let u = -560; u <= 560; u += 40) sk.push([X(u), Y(u, 0) - dm(u) * 0.8]);
      parts.skin.setAttribute("d", spl(sk));
      // recti (lens, thicker medially)
      const lens = (side) => {
        const top = [[0, -0.5], [0.08, -0.92], [0.35, -1], [0.7, -0.78], [1, 0]];
        const bot = [[0.7, 0.7], [0.35, 0.95], [0.08, 0.88], [0, 0.5]];
        const pts = [...top, ...bot].map(([k, e]) => {
          const u = m + k * W;
          return at(side * u, RV + e * h - dm(u) * (1 - k));
        });
        return spl(pts, true);
      };
      parts.rectusR.setAttribute("d", lens(1));
      parts.rectusL.setAttribute("d", lens(-1));
      // sheaths: the same lens, 9 units larger
      const sheath = (side) => {
        const top = [[-0.02, -0.5], [0.08, -0.92], [0.35, -1], [0.7, -0.78], [1.04, 0]];
        const bot = [[0.7, 0.7], [0.35, 0.95], [0.08, 0.88], [-0.02, 0.5]];
        const pts = [...top, ...bot].map(([k, e]) => {
          const u = m + k * W;
          return at(side * u, RV + e * (h + 9) - dm(u) * (1 - k));
        });
        return spl(pts, true);
      };
      shR.setAttribute("d", sheath(1)); shL.setAttribute("d", sheath(-1));
      // linea alba: band between the medial edges, under their tips
      const lw = m + 10, lpts = [];
      for (let i = 0; i <= 6; i++) { const u = -lw + (2 * lw * i) / 6; lpts.push(at(u, RV - lt / 2 - dm(u))); }
      for (let i = 6; i >= 0; i--) { const u = -lw + (2 * lw * i) / 6; lpts.push(at(u, RV + lt / 2 - dm(u))); }
      parts.linea.setAttribute("d", spl(lpts, true, 0.6));
      // lateral layers: aponeurosis at the lateral edge of the rectus, fleshy laterally
      const uL = m + W - 4;
      const lat = (cvFull, cvEdge, thFull, k = 1) => (side) => {
        const top = [], bot = [];
        for (let i = 0; i <= 14; i++) {
          const u = uL + (620 - uL) * (i / 14) ** 1.3;
          const r = smooth(uL, uL + 110, u);
          const cv = lerp(cvEdge, cvFull, r), th = lerp(2, thFull * k, r);
          top.push(at(side * u, cv - th)); bot.unshift(at(side * u, cv + th));
        }
        return spl([...top, ...bot], true, 0.5);
      };
      const eo = lat(70, RV - 30, 15), io = lat(108, RV, 16), ta = lat(146 - 3 * s.draw, RV + 30, 13, 1 + 0.45 * s.draw);
      oeR.setAttribute("d", eo(1)); oeL.setAttribute("d", eo(-1));
      oiR.setAttribute("d", io(1)); oiL.setAttribute("d", io(-1));
      trR.setAttribute("d", ta(1)); trL.setAttribute("d", ta(-1));
      // viscera: the abdominal content behind the wall
      const vt = [], vb = [];
      for (let u = -420; u <= 420; u += 60) vt.push(at(u, 228));
      const vis = [...vt, [X(440), 572], [X(270), 606], [X(0), 618], [X(-270), 606], [X(-440), 572]];
      parts.viscera.setAttribute("d", spl(vis, true, 0.7));
      // span: inter-recti distance, measured under the linea
      const sy = Y(0, RV + 72);
      spLine.setAttribute("d", `M${f1(X(-m))} ${f1(sy)} L${f1(X(m))} ${f1(sy)}`);
      spA.setAttribute("d", `M${f1(X(-m))} ${f1(sy - 14)} L${f1(X(-m))} ${f1(sy + 14)}`);
      spB.setAttribute("d", `M${f1(X(m))} ${f1(sy - 14)} L${f1(X(m))} ${f1(sy + 14)}`);
      // transversus pull arrows (lateral)
      pulls.forEach(([ln, hd], i) => {
        const side = i ? 1 : -1, u0 = uL + 10, len = 30 + 60 * s.draw;
        const a0 = at(side * u0, 194), a1 = at(side * (u0 + len), 194);
        const y0 = a0[1], y1 = a1[1];
        ln.setAttribute("d", `M${f1(a0[0])} ${f1(y0)} L${f1(a1[0])} ${f1(y1)}`);
        hd.setAttribute("d", `M${f1(a1[0] - side * 16)} ${f1(y1 - 16)} L${f1(a1[0] + side * 2)} ${f1(y1)} L${f1(a1[0] - side * 16)} ${f1(y1 + 16)}`);
      });
      parts.pull.style.opacity = Math.min(1, s.draw * 3);
      // probe
      const off = (1 - s.probe) * -240, py = SK - 10 - dm(0) * 0.8 + off;
      body.setAttribute("d", `M440 ${f1(py)} L440 ${f1(py - 120)} Q440 ${f1(py - 150)} 470 ${f1(py - 150)} L530 ${f1(py - 150)} Q560 ${f1(py - 150)} 560 ${f1(py - 120)} L560 ${f1(py)} Z`);
      face.setAttribute("d", `M446 ${f1(py + 2)} L554 ${f1(py + 2)}`);
      cable.setAttribute("d", `M500 ${f1(py - 150)} C500 ${f1(py - 200)} 540 ${f1(py - 210)} 560 ${f1(py - 260)}`);
      parts.probe.style.opacity = s.probe > 0.001 ? 1 : 0;
      parts.beam.setAttribute("d", `M450 ${f1(SK + 4)} L550 ${f1(SK + 4)} L700 ${f1(Y(200, 250))} L300 ${f1(Y(-200, 250))} Z`);
      parts.beam.style.opacity = smooth(0.7, 1, s.probe);
      // live points for leaders
      geom.rectusL = at(-(m + W * 0.42), RV - h - 4);
      geom.rectusR = at(m + W * 0.42, RV - h - 4);
      geom.linea = at(0, RV - lt / 2 - dm(0) - 4);
      geom.lineaUnder = at(0, RV + lt / 2 - dm(0) + 4);
      geom.transverse = at(uL + 100, 146 - 10);
      geom.span = [X(0), sy];
      geom.m = m;
      if (k) k.update();
    }
    const anchors = {
      rectusL: { at: [250, 128], to: "rectusL", size: 44 }, rectusR: { at: [750, 128], to: "rectusR", size: 44 },
      linea: { at: [500, 186], to: "linea", size: 44 }, transverse: { at: [800, 226], to: "transverse", size: 44 },
      span: { at: [500, 528], color: DEEP, size: 44 }, viscera: { at: [500, 540], color: COL.labelSoft, size: 40 },
      probe: { at: [620, 70], anchor: "start", size: 40 },
    };
    let k = null;
    draw();
    k = kit(svg, p, parts, base, anchors, names, geom);
    draw();
    return { s, draw, part: (n) => parts[n], parts, names, geom, ...k };
  }

  window.HLA.paroi = paroi;
})();
