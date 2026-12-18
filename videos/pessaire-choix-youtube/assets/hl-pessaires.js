/* Hey Lilie — pessaries seen from the front (film "pessaire-choix-youtube").
 * Redrawn as flat schematic icons from the descriptions of the guide
 * (Guide pratique du pessaire, Hey Lilie × Gyneas, p. 19-23); no image of the
 * guide is copied. Three tones, like the anatomy schemas.
 *
 *   HLP.draw(parent, kind, { x, y, r })  → <g> centred on (x, y), outer radius r
 *       kind: ring · support (anneau avec support) · dish (dish fin, ouvert)
 *             · dishr (dish rigide, bouton central) · cube · donut · gell (Gellhorn, profil)
 *   HLP.tone(tl, g, mode, t, d)  colour change on the timeline: "rest" grey,
 *       "on" violet (the subject), "deep" (the problem), "dim" (stepped back)
 */
window.HLP = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const T = {
    rest: { f: "#f2f0f7", s: "#b9b3c9", h: "#ffffff" },
    on: { f: "#efe6ff", s: "#7a29ff", h: "#ffffff" },
    deep: { f: "#ede8f7", s: "#290a5c", h: "#ffffff" },
  };
  const mk = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
  const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  function draw(parent, kind, o = {}) {
    const { x = 0, y = 0, r = 80 } = o;
    const g = mk(parent, "g", { class: `pes pes-${kind}` });
    g.setAttribute("transform", `translate(${x} ${y})`);
    const inner = mk(g, "g");
    const sw = Math.max(3, r * 0.06);
    const F = (d, extra = {}) => mk(inner, "path", { d, "data-k": "f", fill: T.rest.f, stroke: T.rest.s, "stroke-width": sw, "stroke-linejoin": "round", "fill-rule": "evenodd", ...extra });
    const S = (d, w = sw * 0.7) => mk(inner, "path", { d, "data-k": "s", fill: "none", stroke: T.rest.s, "stroke-width": w, "stroke-linecap": "round" });
    const Hh = (cx, cy, rr) => mk(inner, "circle", { cx, cy, r: rr, "data-k": "h", fill: T.rest.h, stroke: T.rest.s, "stroke-width": sw * 0.6 });
    if (kind === "ring") {
      F(circ(0, 0, r) + " " + circ(0, 0, r * 0.66));
    } else if (kind === "support") {
      F(circ(0, 0, r) + " " + circ(0, 0, r * 0.74));
      mk(inner, "circle", { cx: 0, cy: 0, r: r * 0.74, "data-k": "h", fill: "#ffffff", stroke: T.rest.s, "stroke-width": sw * 0.5 });
      S(`M${-r * 0.74} 0 L${-r * 0.5} 0 M${r * 0.5} 0 L${r * 0.74} 0`, sw * 0.6);
      [[0, -0.38], [0, 0.38], [-0.3, 0], [0.3, 0], [0, 0]].forEach(([a, b]) => Hh(a * r, b * r, r * 0.07));
    } else if (kind === "dish") {
      F(circ(0, 0, r) + " " + circ(0, 0, r * 0.52));
      [0, 1, 2, 3].forEach((i) => { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; Hh(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76, r * 0.06); });
    } else if (kind === "dishr") {
      F(circ(0, 0, r));
      mk(inner, "circle", { cx: 0, cy: 0, r: r * 0.3, "data-k": "f", fill: T.rest.f, stroke: T.rest.s, "stroke-width": sw });
      S(circ(0, 0, r * 0.18), sw * 0.6);
      [0, 1, 2, 3, 4, 5].forEach((i) => { const a = (i / 6) * Math.PI * 2; Hh(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, r * 0.06); });
    } else if (kind === "cube") {
      const h = r * 0.78, c = r * 0.14;
      S(`M${h * 0.6} ${h * 0.6} C${r * 1.25} ${r * 0.9} ${r * 1.1} ${r * 1.25} ${r * 0.55} ${r * 1.08}`, sw * 0.55);
      F(`M${-h} ${-h + c} Q${-h} ${-h} ${-h + c} ${-h} Q0 ${-h + r * 0.16} ${h - c} ${-h} Q${h} ${-h} ${h} ${-h + c} Q${h - r * 0.16} 0 ${h} ${h - c} Q${h} ${h} ${h - c} ${h} Q0 ${h - r * 0.16} ${-h + c} ${h} Q${-h} ${h} ${-h} ${h - c} Q${-h + r * 0.16} 0 ${-h} ${-h + c} Z`);
      Hh(0, 0, r * 0.16);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => Hh(a * h * 0.55, b * h * 0.55, r * 0.07));
    } else if (kind === "donut") {
      F(circ(0, 0, r) + " " + circ(0, 0, r * 0.2));
      S(circ(0, 0, r * 0.58), sw * 0.45);
    } else if (kind === "gell") {
      const dy = r * 0.42;
      F(`M${-r * 0.16} ${dy - r * 0.2} L${-r * 0.16} ${-r * 0.5} L${r * 0.16} ${-r * 0.5} L${r * 0.16} ${dy - r * 0.2} Z`);
      F(circ(0, -r * 0.62, r * 0.24));
      mk(inner, "ellipse", { cx: 0, cy: dy, rx: r, ry: r * 0.3, "data-k": "f", fill: T.rest.f, stroke: T.rest.s, "stroke-width": sw });
      S(`M${-r * 0.82} ${dy + r * 0.05} Q0 ${dy + r * 0.26} ${r * 0.82} ${dy + r * 0.05}`, sw * 0.5);
    }
    g.inner = inner;
    return g;
  }
  function colours(mode) { return T[mode === "dim" ? "rest" : mode] || T.rest; }
  function tone(tl, g, mode, t, d = 0.5) {
    const c = colours(mode);
    g.querySelectorAll("[data-k]").forEach((e) => {
      const k = e.dataset.k;
      const a = k === "f" ? { fill: c.f, stroke: c.s } : k === "h" ? { fill: c.h, stroke: c.s } : { stroke: c.s };
      tl.to(e, { attr: a, duration: d, ease: "hl.mark" }, t);
    });
    tl.to(g.inner, { opacity: mode === "dim" ? 0.35 : 1, duration: d, ease: "hl.mark" }, t);
  }
  function set(g, mode) {
    const c = colours(mode);
    g.querySelectorAll("[data-k]").forEach((e) => {
      const k = e.dataset.k;
      if (k === "f") { e.setAttribute("fill", c.f); e.setAttribute("stroke", c.s); }
      else if (k === "h") { e.setAttribute("fill", c.h); e.setAttribute("stroke", c.s); }
      else e.setAttribute("stroke", c.s);
    });
  }
  return { draw, tone, set, T };
})();
