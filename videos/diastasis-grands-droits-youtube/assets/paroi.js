/* Hey Lilie — HLA.paroi: transverse section of the anterior abdominal wall
 * (supra-umbilical level, anterior UP, patient lying supine seen from the feet).
 * Local to this film until it is merged into kit/anatomy/hl-anatomy.js
 * (same contract as HLA.pelvis / HLA.caisson: draws into an <svg>, returns
 * { s, draw, part, parts, names, geom, label, focus, reset }).
 *
 * viewBox "0 0 1000 720": midline x = 500, wall arches down laterally.
 * Simplified on purpose ("schéma simplifié"): sheaths drawn as one aponeurotic
 * envelope, lateral muscles as three flat layers, thickness exaggerated.
 *
 * state:
 *   gap      0 linea alba narrow and thick → 1 diastasis (thin, wide, recti apart)
 *   curl     0 → 1 head lift: recti contract, thicken, come closer (≈ −1 cm)
 *   kink     0 → 1 distortion of the linea alba (sags inward: Lee & Hodges 2016)
 *   draw     0 → 1 maximal drawing-in: transversus pulls outward, gap widens (below the umbilicus)
 *   dome     0 → 1 doming of the linea alba on effort (bulges forward)
 *   strength 0 → 1 rectus thickness after 12 weeks of training
 *   probe    0 → 1 ultrasound probe lands on the midline (beam shown)
 *   cal      0 → 1 caliper above the skin, jaws on the medial edges of the recti
 *   ird      0 → 1 dimension line of the inter-recti distance (above the skin)
 */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const COL = {
    violet: "#7a29ff", violetSoft: "#efe6ff", violetLine: "#b48cff", deep: "#290a5c", deepFill: "#e2d8f3",
    organ: "#f2f0f7", organLine: "#c4bfd3", apo: "#ffffff", apoLine: "#c9c4d6", fat: "#fbfaf6", skin: "#cfcadb",
    muscle: "#ece9f2", muscleLine: "#b9b3c8", label: "#0a0a0f", labelSoft: "#6b7280", probe: "#262023",
  };
  const mk = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
  const lerp = (a, b, k) => a + (b - a) * k;
  const f1 = (v) => v.toFixed(1);
  const poly = (P) => P.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join(" ");

  function paroi(svg, o = {}) {
    const p = o.prefix ?? "pw";
    const names = { rectusL: "Grand droit", rectusR: "Grand droit", linea: "Ligne blanche", oblExt: "Oblique externe",
      oblInt: "Oblique interne", transverse: "Transverse", viscera: "Viscères", skin: "Peau", obl: "Obliques" };
    // soft lateral fade: the cut ends in the paper, never on a hard edge
    const defs = mk(svg, "defs");
    const grad = mk(defs, "linearGradient", { id: `${p}-fadeg`, x1: 0, x2: 1000, y1: 0, y2: 0, gradientUnits: "userSpaceOnUse" });
    for (const [o2, a] of [[0, 0], [0.11, 1], [0.89, 1], [1, 0]]) mk(grad, "stop", { offset: o2, "stop-color": "#fff", "stop-opacity": a });
    const mask = mk(defs, "mask", { id: `${p}-fade`, maskUnits: "userSpaceOnUse", x: -200, y: -200, width: 1400, height: 1200 });
    mk(mask, "rect", { x: -200, y: -200, width: 1400, height: 1200, fill: `url(#${p}-fadeg)` });
    const g = mk(svg, "g", { id: p, mask: `url(#${p}-fade)` });
    const P = (id, a) => mk(g, "path", { id: `${p}-${id}`, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
    const parts = {};
    parts.viscera = mk(g, "g", { id: `${p}-viscera` });
    const visBody = mk(parts.viscera, "path", { fill: COL.organ, stroke: "none" });
    const visEdge = mk(parts.viscera, "path", { fill: "none", stroke: COL.organLine, "stroke-width": 4 });
    const loops = [[300, 560, 58], [430, 640, 52], [610, 590, 60], [800, 640, 42], [200, 680, 44], [850, 540, 34]]
      .map(([cx, cy, r]) => mk(parts.viscera, "circle", { cx, cy, r, fill: "#e9e6f0", stroke: "none" }));
    parts.fat = P("fat", { fill: COL.fat, stroke: "none" });
    parts.skin = P("skin", { fill: "none", stroke: COL.skin, "stroke-width": 7 });
    parts.transverse = P("transverse", { fill: COL.muscle, stroke: COL.muscleLine, "stroke-width": 3 });
    parts.oblInt = P("oblInt", { fill: COL.muscle, stroke: COL.muscleLine, "stroke-width": 3 });
    parts.oblExt = P("oblExt", { fill: COL.muscle, stroke: COL.muscleLine, "stroke-width": 3 });
    parts.sheath = P("sheath", { fill: COL.apo, stroke: COL.apoLine, "stroke-width": 3 });
    parts.linea = P("linea", { fill: COL.apo, stroke: COL.apoLine, "stroke-width": 4 });
    parts.rectusL = P("rectusL", { fill: COL.violetSoft, stroke: COL.violet, "stroke-width": 5 });
    parts.rectusR = P("rectusR", { fill: COL.violetSoft, stroke: COL.violet, "stroke-width": 5 });
    // movement arrows
    parts.push = mk(g, "g", { id: `${p}-push`, fill: "none", stroke: COL.violet, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const pushA = [0, 1].map(() => [mk(parts.push, "path"), mk(parts.push, "path")]);
    parts.pull = mk(g, "g", { id: `${p}-pull`, fill: "none", stroke: COL.violet, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const pullA = [0, 1].map(() => [mk(parts.pull, "path"), mk(parts.pull, "path")]);
    // instruments
    parts.probe = mk(g, "g", { id: `${p}-probe` });
    const beam = mk(parts.probe, "path", { fill: COL.violet, "fill-opacity": 0.1, stroke: "none" });
    const probeBody = mk(parts.probe, "path", { fill: COL.probe, stroke: "none" });
    const probeCable = mk(parts.probe, "path", { fill: "none", stroke: COL.probe, "stroke-width": 8, "stroke-linecap": "round" });
    parts.cal = mk(g, "g", { id: `${p}-cal`, fill: "none", stroke: COL.probe, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const calBar = mk(parts.cal, "path"), calJL = mk(parts.cal, "path"), calJR = mk(parts.cal, "path");
    parts.ird = mk(g, "g", { id: `${p}-ird`, fill: "none", stroke: COL.violet, "stroke-width": 5, "stroke-linecap": "round" });
    const irdL = mk(parts.ird, "path"), irdT = mk(parts.ird, "path");

    const base = {
      rectusL: { fill: COL.violetSoft, stroke: COL.violet }, rectusR: { fill: COL.violetSoft, stroke: COL.violet },
      linea: { fill: COL.apo, stroke: COL.apoLine, focusFill: COL.deepFill, focusStroke: COL.deep },
      sheath: { fill: COL.apo, stroke: COL.apoLine },
      oblExt: { fill: COL.muscle, stroke: COL.muscleLine }, oblInt: { fill: COL.muscle, stroke: COL.muscleLine },
      transverse: { fill: COL.muscle, stroke: COL.muscleLine },
      skin: { fill: "none", stroke: COL.skin },
    };
    const s = { gap: 0, curl: 0, kink: 0, draw: 0, dome: 0, strength: 0, probe: 0, cal: 0, ird: 0, ...(o.state || {}) };
    const geom = {};
    const X0 = 500, U = 480, W = 205;
    const yc = (u) => 372 + 0.00042 * u * u;              // mid-depth of the wall
    const live = [];

    function draw() {
      const h = Math.max(8, 15 + 37 * s.gap - 15 * s.curl * Math.max(s.gap, 0.4) + 11 * s.draw);   // half inter-recti distance
      const R = 40 * (1 + 0.26 * s.strength + 0.2 * s.curl);    // rectus half-thickness
      const lt = lerp(26, 10, Math.min(1, s.gap));                // linea thickness
      const bw = h + 26;                                         // width of the midline bump
      const bump = (u) => (Math.abs(u) >= bw ? 0 : Math.cos((Math.PI * u) / (2 * bw)) ** 2);
      const dy = (u) => (-s.dome * 46 + s.kink * 18) * bump(u);
      const lat = 8 * s.draw;
      const dyS = (u) => -s.dome * 40 * bump(u);                 // the skin follows the doming, not the kink
      const N = 26;
      // rectus bellies
      const belly = (sg) => {
        const top = [], bot = [];
        for (let i = 0; i <= N; i++) {
          const v = i / N, u = sg * (h + v * W) + sg * lat * v;
          const t = Math.max(3, R * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.04)) ** 0.55 * (1 - 0.12 * v));
          top.push([X0 + u, yc(u) - t]); bot.push([X0 + u, yc(u) + t]);
        }
        return { top, bot, d: poly([...top, ...bot.reverse()]) + " Z" };
      };
      const BR = belly(1), BL = belly(-1);
      parts.rectusR.setAttribute("d", BR.d); parts.rectusL.setAttribute("d", BL.d);
      // aponeurotic envelope (sheath) around bellies + linea
      const env = (u) => {
        const a = Math.abs(u);
        if (a <= h) return lt / 2 + 3;
        const v = (a - h) / W;
        if (v >= 1) return 5;
        return Math.max(lt / 2 + 3, Math.max(3, R * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.04)) ** 0.55 * (1 - 0.12 * v)) + 6);
      };
      const top = [], bot = [], M = 80, E = h + W + lat + 8;
      for (let i = 0; i <= M; i++) { const u = -E + (2 * E * i) / M; top.push([X0 + u, yc(u) - env(u) + dy(u)]); bot.push([X0 + u, yc(u) + env(u) + dy(u)]); }
      parts.sheath.setAttribute("d", poly([...top, ...bot.slice().reverse()]) + " Z");
      // linea alba band
      const lt0 = [], lb0 = [];
      for (let i = 0; i <= 16; i++) { const u = -h - 2 + ((2 * h + 4) * i) / 16; lt0.push([X0 + u, yc(u) - lt / 2 + dy(u)]); lb0.push([X0 + u, yc(u) + lt / 2 + dy(u)]); }
      parts.linea.setAttribute("d", poly([...lt0, ...lb0.reverse()]) + " Z");
      // lateral layers: external oblique (outer), internal oblique, transversus (inner)
      const layer = (el, off, th, taper) => {
        const d = [];
        for (const sg of [-1, 1]) {
          const T = [], B = [];
          const u0 = h + W + lat - taper;
          for (let i = 0; i <= 20; i++) {
            const u = u0 + ((U - u0) * i) / 20, k = Math.min(1, (u - u0) / 70);
            const y = yc(u) + off, t = th * (0.25 + 0.75 * k);
            T.push([X0 + sg * u, y - t]); B.push([X0 + sg * u, y + t]);
          }
          d.push(poly([...T, ...B.reverse()]) + " Z");
        }
        el.setAttribute("d", d.join(" "));
      };
      layer(parts.oblExt, -30, 14, 30);
      layer(parts.oblInt, 1, 14, 22);
      layer(parts.transverse, 32, 13 * (1 + 0.35 * s.draw), 14);
      // skin and subcutaneous fat
      const sk = [];
      for (let i = 0; i <= 60; i++) { const u = -U - 20 + ((2 * U + 40) * i) / 60; sk.push([X0 + u, yc(u) - 104 + dyS(u)]); }
      parts.skin.setAttribute("d", poly(sk));
      const fb = sk.map(([x]) => [x, yc(x - X0) - 30]).reverse();
      parts.fat.setAttribute("d", poly([...sk, ...fb]) + " Z");
      // viscera below the wall
      const vt = [];
      for (let i = 0; i <= 40; i++) { const u = -U - 20 + ((2 * U + 40) * i) / 40; vt.push([X0 + u, yc(u) + 70 + Math.max(0, dy(u)) * 0.6]); }
      visBody.setAttribute("d", poly([...vt, [X0 + U + 20, 740], [X0 - U - 20, 740]]) + " Z");
      visEdge.setAttribute("d", poly(vt));
      // arrows: recti come closer (curl), transversus pulls outward (draw)
      for (const [i, sg] of [[0, -1], [1, 1]]) {
        const x1 = X0 + sg * (h + W * 0.5), y = yc(h + W * 0.5) - R - 30, L = 70 * Math.min(1, s.curl * 1.3);
        pushA[i][0].setAttribute("d", `M${f1(x1)} ${f1(y)} L${f1(x1 - sg * L)} ${f1(y)}`);
        pushA[i][1].setAttribute("d", `M${f1(x1 - sg * L + sg * 16)} ${f1(y - 15)} L${f1(x1 - sg * L)} ${f1(y)} L${f1(x1 - sg * L + sg * 16)} ${f1(y + 15)}`);
        parts.push.style.display = s.curl > 0.02 ? "" : "none";
        const ux = h + W + 70, yy = yc(ux) + 32 + 46, Lp = 80 * Math.min(1, s.draw * 1.3);
        const xa = X0 + sg * ux;
        pullA[i][0].setAttribute("d", `M${f1(xa)} ${f1(yy)} L${f1(xa + sg * Lp)} ${f1(yy)}`);
        pullA[i][1].setAttribute("d", `M${f1(xa + sg * Lp - sg * 16)} ${f1(yy - 15)} L${f1(xa + sg * Lp)} ${f1(yy)} L${f1(xa + sg * Lp - sg * 16)} ${f1(yy + 15)}`);
        parts.pull.style.display = s.draw > 0.02 ? "" : "none";
      }
      // ultrasound probe on the midline
      const ys0 = yc(0) - 104 + dyS(0), off = (1 - s.probe) * 150;
      probeBody.setAttribute("d", `M${X0 - 74} ${f1(ys0 - 4 - off)} L${X0 + 74} ${f1(ys0 - 4 - off)} L${X0 + 60} ${f1(ys0 - 62 - off)} L${X0 + 30} ${f1(ys0 - 120 - off)} L${X0 - 30} ${f1(ys0 - 120 - off)} L${X0 - 60} ${f1(ys0 - 62 - off)} Z`);
      probeCable.setAttribute("d", `M${X0} ${f1(ys0 - 120 - off)} L${X0} ${f1(ys0 - 160 - off)}`);
      beam.setAttribute("d", `M${X0 - 70} ${f1(ys0)} L${X0 + 70} ${f1(ys0)} L${X0 + 200} ${f1(yc(200) + 60)} L${X0 - 200} ${f1(yc(200) + 60)} Z`);
      parts.probe.style.opacity = Math.min(1, s.probe * 1.5);
      parts.probe.style.display = s.probe > 0.01 ? "" : "none";
      beam.style.opacity = Math.max(0, s.probe * 2 - 1);
      // caliper: a bar above the skin, jaws on the medial edges of the recti
      const yb = ys0 - 78 - (1 - s.cal) * 60, jx = h + 2;
      calBar.setAttribute("d", `M${X0 - 130} ${f1(yb)} L${X0 + 130} ${f1(yb)}`);
      calJL.setAttribute("d", `M${f1(X0 - jx)} ${f1(yb)} L${f1(X0 - jx)} ${f1(yc(jx) - 104 + dyS(jx) - 6)}`);
      calJR.setAttribute("d", `M${f1(X0 + jx)} ${f1(yb)} L${f1(X0 + jx)} ${f1(yc(jx) - 104 + dyS(jx) - 6)}`);
      parts.cal.style.opacity = Math.min(1, s.cal * 1.5);
      parts.cal.style.display = s.cal > 0.01 ? "" : "none";
      // inter-recti distance: dimension line just above the skin
      const yi = ys0 - 34;
      irdL.setAttribute("d", `M${f1(X0 - h)} ${f1(yi)} L${f1(X0 + h)} ${f1(yi)}`);
      irdT.setAttribute("d", `M${f1(X0 - h)} ${f1(yi - 16)} L${f1(X0 - h)} ${f1(yi + 16)} M${f1(X0 + h)} ${f1(yi - 16)} L${f1(X0 + h)} ${f1(yi + 16)}`);
      parts.ird.style.opacity = s.ird;
      parts.ird.style.display = s.ird > 0.01 ? "" : "none";
      // live points
      const um = h + W * 0.45;
      Object.assign(geom, {
        rectR: [X0 + um, yc(um) - R * 0.55], rectL: [X0 - um, yc(um) - R * 0.55],
        lineaBot: [X0, yc(0) + lt / 2 + dy(0) + 4], lineaTop: [X0, yc(0) - lt / 2 + dy(0)], lineaMid: [X0, yc(0) + dy(0)],
        eo: [X0 - 410, yc(410) - 30], io: [X0 - 400, yc(400) + 1], tra: [X0 - 380, yc(380) + 34], traR: [X0 + 380, yc(380) + 26],
        skin: [X0, ys0], ird: [X0, yi], h: [h, 0],
      });
      for (const { ln, dot, x0, y0, key } of live) {
        const q = geom[key]; if (!q) continue;
        ln.setAttribute("d", `M${x0} ${y0} L${f1(q[0])} ${f1(q[1])}`);
        dot.setAttribute("cx", f1(q[0])); dot.setAttribute("cy", f1(q[1]));
      }
    }

    /* ---------- labels, focus (same machinery as the kit) ---------- */
    const labels = mk(svg, "g", { id: `${p}-labels`, "font-family": "HL Display, sans-serif", "font-weight": 500 });
    const anchors = {
      rectusL: { at: [250, 200], to: "rectL" }, rectusR: { at: [750, 200], to: "rectR" },
      linea: { at: [500, 170], to: "lineaTop", color: COL.label },
      obl: { at: [160, 280], to: "eo" }, transverse: { at: [150, 600], to: "tra" },
      viscera: { at: [640, 700], color: COL.labelSoft, size: 36 },
    };
    function label(name, text, o2 = {}) {
      const a = { ...anchors[name], ...o2 };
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
        const y0 = a.anchor === "middle" || !a.anchor ? (to[1] > a.at[1] ? a.at[1] - fs + hgt + 10 : a.at[1] - fs - 10) : a.at[1] - fs * 0.34;
        const ln = mk(lg, "path", { d: `M${x0} ${y0} L${to[0]} ${to[1]}`, stroke: COL.labelSoft, "stroke-width": 2.5, "stroke-linecap": "round", fill: "none", "data-qa": "leader" });
        const dot = mk(lg, "circle", { cx: to[0], cy: to[1], r: 5, fill: COL.labelSoft, "data-qa": "leader" });
        if (typeof a.to === "string") live.push({ ln, dot, x0, y0, key: a.to });
      }
      if (window.gsap) gsap.set(lg, { autoAlpha: 0 });
      return lg;
    }
    function focus(tl, list, t, o2 = {}) {
      const d = o2.d ?? 0.6;
      for (const [name, el] of Object.entries(parts)) {
        const on = list.includes(name), b = base[name];
        if (!b) continue;
        const vars = on ? { attr: { fill: b.fill === "none" ? "none" : b.focusFill ?? COL.violetSoft, stroke: b.focusStroke ?? COL.violet }, opacity: 1 }
          : { attr: { fill: b.fill, stroke: b.stroke }, opacity: o2.dim ?? 0.55 };
        tl.to(el, { ...vars, duration: d, ease: "hl.mark" }, t);
      }
    }
    function reset(tl, t, o2 = {}) {
      for (const [name, el] of Object.entries(parts)) {
        const b = base[name];
        if (b) tl.to(el, { attr: { fill: b.fill, stroke: b.stroke }, opacity: 1, duration: o2.d ?? 0.6, ease: "hl.mark" }, t);
      }
    }
    draw();
    return { s, draw, part: (k) => parts[k], parts, names, geom, label, focus, reset, COL };
  }

  window.HLA = window.HLA || {};
  window.HLA.paroi = paroi;
})();
