/* Hey Lilie — "trait dessiné" kit (line art drawn live, whiteboard spirit, no hand).
 *
 * window.TR, loaded after hl-motion.js / hl-anatomy.js. Everything is a pure
 * function of the paused GSAP timeline (seekable in any order):
 *
 *   TR.init(tl, worldG, penEl)      world <g> (camera target) + the pen nib
 *   TR.write(el|[els], t, d, o)     draw a stroke / write a label (a: 0, b: 0 → 1)
 *   TR.erase(el|[els], t, d, o)     wipe it (a: 0 → 1, the line leaves from its start)
 *   TR.label(parent, text, x, y, o) world annotation (NHG, slightly tilted) + optional leader
 *   TR.cam                          camera track: key(t, x, y, s), follow(el, t, d, o), build(total)
 *   TR.wall(g, state)               line-art transverse section of the anterior abdominal wall
 *   TR.woman(g, state)              schematic supine silhouette (head lift, drawing-in)
 *
 * Strokes are revealed with stroke-dasharray / stroke-dashoffset; while nothing
 * of an element is drawn it is visibility:hidden (QA and layout ignore it).
 * Geometry of the wall: same model as assets/hl-paroi.js (HLA.paroi), redrawn
 * as open strokes, midline at x = 0, skin at the midline at y = 0.
 */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const DEEP = "#290a5c", VIOLET = "#7a29ff";
  const { spline: spl, smooth } = window.HLA;
  const lerp = (a, b, k) => a + (b - a) * k;
  const f1 = (q) => q.toFixed(1);
  const mk = (parent, tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined) e.setAttribute(k, v);
    parent.appendChild(e);
    return e;
  };
  // seeded wobble so hand-made marks are never ruler-straight (deterministic)
  const wob = (i, seed = 7) => { const h = Math.sin((i + 1) * 12.9898 * seed) * 43758.5453; return (h - Math.floor(h)) * 2 - 1; };

  let tl = null, world = null, pen = null;
  const ST = new WeakMap();
  const leaves = (x) => (Array.isArray(x) ? x.flatMap(leaves) : x.tagName === "g" && !x._tr ? [...x.children].flatMap(leaves) : [x]);

  function stateOf(el) {
    if (!ST.has(el)) { ST.set(el, { a: 0, b: 0 }); render(el); }
    return ST.get(el);
  }
  function render(el) {
    const s = ST.get(el);
    if (el._tr) return el._tr(s);
    if (s.b - s.a <= 0.0005) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "visible";
    if (s.a <= 0 && s.b >= 1) { el.style.strokeDasharray = "none"; el.style.strokeDashoffset = "0"; return; }
    const L = el.getTotalLength();
    el.style.strokeDasharray = `${f1((s.b - s.a) * L + 0.01)} ${f1(L + 20)}`;
    el.style.strokeDashoffset = f1(-s.a * L);
  }
  function toWorld(el, x, y) {
    const m = world.getCTM().inverse().multiply(el.getCTM());
    const p = new DOMPoint(x, y).matrixTransform(m);
    return [p.x, p.y];
  }
  function tip(el, k) {
    if (el._tip) return el._tip(k);
    const L = el.getTotalLength(), p = el.getPointAtLength(L * k);
    return toWorld(el, p.x, p.y);
  }
  function movePen(el, k, on) {
    if (!pen) return;
    if (!on) { pen.style.visibility = "hidden"; return; }
    const [x, y] = tip(el, k);
    pen.setAttribute("cx", f1(x)); pen.setAttribute("cy", f1(y));
    pen.style.visibility = "visible";
  }

  /** draw strokes / write labels: sequential by default (one pen), or staggered */
  function write(sel, t, d = 0.8, o = {}) {
    const els = leaves(sel);
    const each = o.stagger !== undefined ? d : d / els.length;
    els.forEach((el, i) => {
      const s = stateOf(el);
      const t0 = t + i * (o.stagger !== undefined ? o.stagger : each);
      const usePen = o.pen !== false && (o.stagger === undefined || i === els.length - 1);
      tl.fromTo(s, { a: 0, b: 0 }, { a: 0, b: 1, duration: each, ease: o.ease ?? "power1.inOut", immediateRender: false,
        onUpdate: () => { render(el); if (usePen) movePen(el, s.b, s.b > 0.002 && s.b < 0.998); } }, t0);
    });
  }
  function erase(sel, t, d = 0.45, o = {}) {
    const els = leaves(sel);
    els.forEach((el, i) => {
      const s = stateOf(el);
      tl.fromTo(s, { a: 0 }, { a: 1, duration: d, ease: o.ease ?? "power2.in", immediateRender: false,
        onUpdate: () => render(el) }, t + i * (o.stagger ?? 0));
    });
  }
  /** a hand-drawn polyline through points (slight wobble) */
  function hand(parent, pts, attrs = {}, w = 1.6, seed = 3) {
    const P = pts.map(([x, y], i) => [x + wob(i, seed) * w, y + wob(i + 9, seed) * w]);
    return mk(parent, "path", { d: spl(P, false, 0.9), fill: "none", stroke: DEEP, "stroke-width": 4,
      "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs });
  }
  /** an arrow (shaft + head) as two paths in a group, from p0 to p1 */
  function arrow(parent, p0, p1, attrs = {}, hd = 18) {
    const g = mk(parent, "g", { fill: "none", stroke: attrs.stroke ?? VIOLET, "stroke-width": attrs["stroke-width"] ?? 6,
      "stroke-linecap": "round", "stroke-linejoin": "round" });
    const shaft = mk(g, "path", {});
    const head = mk(g, "path", {});
    g.set = (a, b) => {
      shaft.setAttribute("d", `M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`);
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const l = [b[0] - hd * Math.cos(ang - 0.6), b[1] - hd * Math.sin(ang - 0.6)];
      const r = [b[0] - hd * Math.cos(ang + 0.6), b[1] - hd * Math.sin(ang + 0.6)];
      head.setAttribute("d", `M${f1(l[0])} ${f1(l[1])} L${f1(b[0])} ${f1(b[1])} L${f1(r[0])} ${f1(r[1])}`);
    };
    g.set(p0, p1);
    return g;
  }

  /** annotation in the world: NHG, a little tilted, written left to right */
  let nLab = 0;
  function label(parent, text, x, y, o = {}) {
    const id = `trl-${nLab++}`;
    const rot = o.rot ?? -2;
    const g = mk(parent, "g", { transform: `rotate(${rot} ${x} ${y})`, class: "trl" });
    const defs = mk(g, "defs");
    const cp = mk(defs, "clipPath", { id: `${id}-c`, clipPathUnits: "userSpaceOnUse" });
    const rect = mk(cp, "rect", { x, y: y - 200, width: 0, height: 400 });
    const fs = o.size ?? 46;
    const tx = mk(g, "text", { x, y, "text-anchor": o.anchor ?? "middle", "font-size": fs, "font-weight": o.weight ?? 400,
      fill: o.color ?? DEEP, "clip-path": `url(#${id}-c)`, "letter-spacing": "0.01em" });
    tx.textContent = text;
    const bb = tx.getBBox();
    const x0 = bb.x - 6, w = bb.width + 12;
    tx._tr = (s) => {
      rect.setAttribute("x", f1(x0 + s.a * w));
      rect.setAttribute("width", f1(Math.max(0, (s.b - s.a) * w)));
      tx.style.visibility = s.b - s.a > 0.0005 ? "visible" : "hidden";
    };
    tx._tip = (k) => toWorld(tx, x0 + k * w, y + 6);
    const lab = { g, text: tx, box: bb, leader: null, all: [tx] };
    if (o.to) {
      const [lx, ly] = o.from ?? [x, y + 14];
      const ld = hand(g, [[lx, ly], [lerp(lx, o.to[0], 0.5) + 6, lerp(ly, o.to[1], 0.5)], o.to],
        { stroke: o.leaderColor ?? DEEP, "stroke-width": 3, opacity: 0.8, "data-qa": "leader" }, 1.2, nLab);
      lab.leader = ld; lab.all.push(ld);
    }
    stateOf(tx); if (lab.leader) stateOf(lab.leader);
    return lab;
  }
  // write a label = the text, then its leader
  const writeLabel = (lab, t, o = {}) => {
    const d = o.d ?? Math.min(0.9, 0.18 + lab.text.textContent.length * 0.045);
    write(lab.text, t, d, { ease: "none" });
    if (lab.leader) write(lab.leader, t + d * 0.85, 0.35);
    return t + d;
  };
  const eraseLabel = (lab, t, d = 0.35) => erase(lab.all, t, d);

  /* ---------------- camera: keys → monotone cubic, one tween for the film ---------------- */
  const cam = (() => {
    const keys = [];
    const VC = [540, 390];
    function apply(x, y, s) {
      world.setAttribute("transform", `translate(${VC[0]} ${VC[1]}) scale(${s.toFixed(4)}) translate(${f1(-x)} ${f1(-y)})`);
    }
    function key(t, x, y, s = 1) { keys.push({ t, v: [x, y, s] }); }
    // keys at the start and end of a stroke, pulled toward its tip
    function follow(el, t, d, o = {}) {
      const k = o.k ?? 0.45, s = o.s ?? 1, base = o.base ?? [0, 0];
      const n = o.n ?? 2;
      for (let i = 0; i <= n; i++) {
        const q = tip(el, i / n);
        key(t + (d * i) / n, lerp(base[0], q[0], k), lerp(base[1], q[1], k), s);
      }
    }
    function build(total) {
      keys.sort((a, b) => a.t - b.t);
      const K = keys.filter((q, i) => i === 0 || q.t - keys[i - 1].t > 1e-3);
      const n = K.length;
      const T = K.map((q) => q.t);
      const ch = [0, 1, 2].map((c) => {
        const Y = K.map((q) => q.v[c]);
        const dlt = [], m = new Array(n).fill(0);
        for (let i = 0; i < n - 1; i++) dlt.push((Y[i + 1] - Y[i]) / (T[i + 1] - T[i]));
        for (let i = 1; i < n - 1; i++) m[i] = dlt[i - 1] * dlt[i] <= 0 ? 0 : (dlt[i - 1] + dlt[i]) / 2;
        for (let i = 0; i < n - 1; i++) {
          if (dlt[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
          const a = m[i] / dlt[i], b = m[i + 1] / dlt[i], h = a * a + b * b;
          if (h > 9) { const r = 3 / Math.sqrt(h); m[i] = r * a * dlt[i]; m[i + 1] = r * b * dlt[i]; }
        }
        return { Y, m };
      });
      const at = (t) => {
        if (t <= T[0]) return K[0].v;
        if (t >= T[n - 1]) return K[n - 1].v;
        let i = 0; while (T[i + 1] < t) i++;
        const h = T[i + 1] - T[i], u = (t - T[i]) / h;
        const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
        return ch.map(({ Y, m }) => h00 * Y[i] + h10 * h * m[i] + h01 * Y[i + 1] + h11 * h * m[i + 1]);
      };
      const P = { t: 0 };
      const upd = () => { const v = at(P.t); apply(v[0], v[1], v[2]); };
      upd();
      tl.fromTo(P, { t: 0 }, { t: total, duration: total, ease: "none", immediateRender: false, onUpdate: upd }, 0);
      return at;
    }
    return { key, follow, build, apply, keys };
  })();

  /* ---------------- the wall, line art ---------------- */
  function wall(parent, init = {}) {
    const g = mk(parent, "g", { id: "wall", fill: "none", stroke: DEEP, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const s = { gap: 0, curl: 0, draw: 0, dome: 0, strength: 0, ...init };
    const P = (attrs) => mk(g, "path", attrs);
    const parts = {
      latL: [0, 1, 2].map(() => P({ "stroke-width": 3, opacity: 0.5 })),
      latR: [0, 1, 2].map(() => P({ "stroke-width": 3, opacity: 0.5 })),
      skin: P({ "stroke-width": 5 }),
      rectusL: P({ "stroke-width": 5 }), rectusR: P({ "stroke-width": 5 }),
      linea: P({ "stroke-width": 4 }),
    };
    const C = 0.00045, RV = 112, W = 232;
    const dmA = (u) => s.dome * 34 * Math.exp(-((u / 110) ** 2));
    const at = (u, v) => [u, C * u * u + v];
    const geom = {};
    function draw() {
      const mBase = lerp(13, 80, s.gap);
      const m = mBase * (1 - 0.5 * s.curl) + s.draw * 24;
      const h = 40 * (1 + 0.3 * s.curl + 0.22 * s.strength);
      const lt = lerp(30, 9, s.gap);
      const dm = dmA;
      const sk = []; for (let u = -480; u <= 480; u += 40) sk.push([u, C * u * u - dm(u) * 0.8]);
      parts.skin.setAttribute("d", spl(sk));
      const lens = (side) => {
        const top = [[0, -0.5], [0.08, -0.92], [0.35, -1], [0.7, -0.78], [1, 0]];
        const bot = [[0.7, 0.7], [0.35, 0.95], [0.08, 0.88], [0, 0.5]];
        return spl([...top, ...bot].map(([k, e]) => { const u = m + k * W; return at(side * u, RV + e * h - dm(u) * (1 - k)); }), true);
      };
      parts.rectusR.setAttribute("d", lens(1));
      parts.rectusL.setAttribute("d", lens(-1));
      const lw = m + 6, lp = [];
      for (let i = 0; i <= 6; i++) { const u = -lw + (2 * lw * i) / 6; lp.push(at(u, RV - lt / 2 - dm(u))); }
      for (let i = 6; i >= 0; i--) { const u = -lw + (2 * lw * i) / 6; lp.push(at(u, RV + lt / 2 - dm(u))); }
      parts.linea.setAttribute("d", spl(lp, true, 0.6));
      const uL = m + W - 4;
      const lat = (cvFull, cvEdge, thFull, k = 1) => (side) => {
        const top = [], bot = [];
        for (let i = 0; i <= 12; i++) {
          const u = uL + (500 - uL) * (i / 12) ** 1.3;
          const r = smooth(uL, uL + 110, u);
          const cv = lerp(cvEdge, cvFull, r), th = lerp(2, thFull * k, r);
          top.push(at(side * u, cv - th)); bot.unshift(at(side * u, cv + th));
        }
        return spl([...top, ...bot], false, 0.5);
      };
      const L3 = [lat(70, RV - 30, 15), lat(108, RV, 16), lat(146 - 3 * s.draw, RV + 30, 13, 1 + 0.45 * s.draw)];
      L3.forEach((f, i) => { parts.latL[i].setAttribute("d", f(-1)); parts.latR[i].setAttribute("d", f(1)); });
      geom.m = m; geom.uL = uL; geom.h = h;
      geom.spanY = C * 0 + RV + 70;
      geom.rectusL = at(-(m + W * 0.42), RV - h - 2);
      geom.rectusR = at(m + W * 0.42, RV - h - 2);
      geom.lineaUnder = at(0, RV + lt / 2 + 6);
      geom.transverse = at(uL + 120, 146 - 12);
      geom.skinMid = at(0, -dm(0) * 0.8);
      for (const fn of hooks) fn(geom, s);
    }
    const hooks = [];
    draw();
    return { s, draw, parts, geom, g, at, onDraw: (fn) => { hooks.push(fn); fn(geom, s); } };
  }

  /* ---------------- schematic supine silhouette ---------------- */
  function woman(parent, init = {}, o = {}) {
    const g = mk(parent, "g", { id: o.id ?? "woman", transform: o.transform ?? "", fill: "none", stroke: DEEP,
      "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const s = { curl: 0, draw: 0, ...init };
    const parts = {
      floor: mk(g, "path", { "stroke-width": 3, opacity: 0.5 }),
      head: mk(g, "path", {}),
      back: mk(g, "path", {}),
      front: mk(g, "path", {}),
      leg: mk(g, "path", {}),
    };
    const PV = [205, -8];
    function lift(p) {
      const w = smooth(PV[0], PV[0] - 95, p[0]);
      const th = (28 * Math.PI / 180) * s.curl * w;   // head and shoulders come off the floor
      const dx = p[0] - PV[0], dy = p[1] - PV[1];
      return [PV[0] + dx * Math.cos(th) - dy * Math.sin(th), PV[1] + dx * Math.sin(th) + dy * Math.cos(th)];
    }
    const belly = (x) => s.draw * 17 * Math.exp(-(((x - 275) / 55) ** 2));
    function draw() {
      parts.floor.setAttribute("d", "M-60 4 L660 4");
      // head: a circle drawn as a path (so it can be stroked on), lifted with the shoulders
      const hc = lift([38, -40]), r = 31, hp = [];
      for (let i = 0; i <= 24; i++) { const a = Math.PI * 0.5 + (i / 24) * Math.PI * 2; hp.push([hc[0] + r * Math.cos(a), hc[1] + r * Math.sin(a)]); }
      parts.head.setAttribute("d", spl(hp, false, 1));
      const back = [[80, -18], [118, -9], [170, -5], [240, -5], [330, -6], [372, -10]].map(lift);
      parts.back.setAttribute("d", spl(back));
      const front = [[74, -58], [104, -76], [150, -96], [205, -93], [250, -84], [290, -82], [335, -70], [372, -58]]
        .map(([x, y]) => [x, y + belly(x)]).map(lift);
      parts.front.setAttribute("d", spl(front));
      parts.leg.setAttribute("d", spl([[372, -58], [420, -118], [470, -160], [500, -150], [545, -60], [566, -10], [612, -8]]));
    }
    draw();
    return { s, draw, parts, g, all: [parts.floor, parts.head, parts.back, parts.front, parts.leg] };
  }

  window.TR = {
    init(timeline, worldG, penEl) { tl = timeline; world = worldG; pen = penEl; if (pen) pen.style.visibility = "hidden"; },
    write, erase, label, writeLabel, eraseLabel, hand, arrow, cam, wall, woman, tip, stateOf, render, mk, DEEP, VIOLET,
  };
})();
