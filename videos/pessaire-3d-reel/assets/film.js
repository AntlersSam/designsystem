document.fonts.ready.then(() => {
  const tl = gsap.timeline({ paused: true }), H = HL; H.use(tl);
  const { cue, start, end } = H, $ = (s) => document.querySelector(s), title = H.titles();
  const SFX = (window.HL_SFX = []), sfx = (n, t, g = 1) => SFX.push([n, +t.toFixed(3), g]);

  /* piste : valeur de départ, puis [instant, cible, durée]. Fonction pure du temps. */
  const ez = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
  const K = (v0, ...k) => { k.sort((a, b) => a[0] - b[0]);
    return (t) => { let v = v0; for (const [t0, to, d] of k) { if (t < t0) break; v = v + (to - v) * ez((t - t0) / d); } return v; }; };
  const inR = (t, a, b) => t >= a && t < b;

  /* ---------- repères de la voix ---------- */
  const T = {
    desc: cue("hook", 0, "retenir") - 0.7, fall: cue("hook", 0, "vessie") - 0.1,
    pr: start("principe"), com: cue("principe", 0, "combler"), sou: cue("principe", 0, "soutenir"),
    cu: start("cube"), face: cue("cube", 0, "face"), trous: cue("cube", 0, "percé"), cu1: start("cube", 1), adh: cue("cube", 1, "adhère"),
    do: start("donut"), epa: cue("donut", 0, "épaissi"), press: cue("donut", 1, "comprime"), dep: cue("donut", 1, "déploie"),
    ge: start("gellhorn"), tige: cue("gellhorn", 0, "tige"), ge1: start("gellhorn", 1), but: cue("gellhorn", 1, "butée"), t2: cue("gellhorn", 1, "tige"),
    an: start("anneau"), an1: start("anneau", 1), comp: cue("anneau", 1, "souple"), rep: cue("anneau", 1, "reprend"), tend: cue("anneau", 1, "tend"), sans: start("anneau", 2), rel: cue("anneau", 2, "releveurs"),
    re: start("retenir"), req: cue("retenir", 0, "rééquilibre"), cb: cue("retenir", 0, "comblant"), st: cue("retenir", 0, "soutenant"), mec: cue("retenir", 0, "mécanisme"), fin: end("retenir") + 0.35,
  };
  const F = 0.33, loc = (wx, wy) => [Math.cos(F) * wx - Math.sin(F) * wy, Math.sin(F) * wx + Math.cos(F) * wy];
  const ST = -14, dn = 1.3;                                  // vitrine sous le bassin, durée d'une descente de caméra
  const up = { cu: T.cu1 - 0.35, do: T.press + 0.75, ge: T.ge1 - 0.5, an: T.comp + 0.85 }, ud = 1.55;   // montées
  const D = { pr: T.pr - 1.0, do: T.do - 1.0, ge: T.ge - 1.0, an: T.an - 1.0, re: T.re - 1.0 };        // descentes

  /* ---------- caméra ---------- */
  const down = (t) => [t, ST, dn];
  const cy = K(ST, [T.desc, 5.3, 1.5], down(D.pr), [up.cu, 5.4, 1.4], down(D.do), [up.do, 5.4, 1.4], down(D.ge), [up.ge, 5.4, 1.4], down(D.an), [up.an, 5.4, 1.4], down(D.re));
  const cx = K(0, [T.desc, -0.7, 1.5], [D.pr, 0, dn], [up.cu, -0.7, 1.4], [D.do, 0, dn], [up.do, -0.7, 1.4], [D.ge, 0, dn], [up.ge, -0.7, 1.4], [D.an, 0, dn], [up.an, -0.7, 1.4], [D.re, 0, dn]);
  const cd = K(25, [T.desc, 57, 1.5], [D.pr, 46, dn], [T.cu - 0.7, 25, 1.3], [up.cu, 44, 1.4], [T.adh - 0.2, 33, 1.8], [D.do, 30, dn], [up.do, 45, 1.4], [T.dep + 0.6, 39, 2.2], [D.ge, 30, dn], [up.ge, 45, 1.4], [T.but + 0.2, 39, 2.4],
    [D.an, 32, dn], [up.an, 45, 1.4], [T.tend - 0.2, 40, 1.8], [T.sans - 0.2, 47, 1.6], [D.re, 56, dn]);
  const az = K(0.1, [0, 0.36, 5.5], [D.pr, 0.2, dn], [up.cu, 0.42, 1.5], [T.adh, 0.24, 3.5], [D.do, 0.1, dn], [up.do, 0.4, 1.6], [T.dep, 0.24, 3], [D.ge, 0.1, dn], [up.ge, 0.4, 1.6], [T.but, 0.24, 3.5], [D.an, 0.1, dn], [up.an, 0.4, 1.6], [T.rep, 0.22, 5], [D.re, 0.05, dn]);
  const el = K(0.2, [T.desc, 0.12, 1.5], [D.pr, 0.22, dn], [up.cu, 0.12, 1.5], [D.do, 0.24, dn], [up.do, 0.14, 1.5], [D.ge, 0.16, dn], [up.ge, 0.1, 1.5], [D.an, 0.26, dn], [up.an, 0.14, 1.5], [D.re, 0.2, dn]);

  const oy = K(150, [T.desc, 215, 1.5], [D.pr, 150, dn], [up.cu, 130, 1.4]);

  /* ---------- anatomie : descente, releveurs ---------- */
  const reset = (t) => [t + 1.0, 1, 0.05];                   // hors champ, la coupe revient à l'état « prolapsus »
  const desc = K(0, [T.fall, 1, 1.7], reset(D.pr), [up.cu + 0.7, 0, 1.0], reset(D.do), [up.do + 0.7, 0, 1.0], reset(D.ge), [up.ge + 0.75, 0, 0.95], reset(D.an), [up.an + 0.7, 0, 1.0]);
  const lev = K(0.35, [T.sans, 0, 1.0], [T.rel, 1, 0.9]), hot = K(0, [T.rel, 1, 0.7]);
  const suct = K(0, [T.adh, 1, 0.8]);

  /* ---------- objets ---------- */
  const spin = (t, a, w = 0.42) => (t - a) * w;
  const pA = loc(-2.3, 2.8), pB = loc(-2.1, -3.2), lA = loc(3.3, 2.8), lB = loc(3.3, -3.2), gr = { cube: loc(-3.2, 2.6), gellhorn: loc(3.0, 4.2), donut: loc(-3.3, -3.2), ring: loc(3.45, -3.6) };
  const cubeY = K(ST, [T.desc + 1.4, ST + pA[1], 0.05], [T.cu - 0.7, ST, 1.2], [up.cu, 4.9, ud]), cubeX = K(0, [T.desc + 1.4, pA[0], 0.05], [T.cu - 0.7, 0, 1.2]);
  const cubeRx = K(0.42, [T.face - 0.3, 0.12, 1.0], [up.cu, 0, 1.2]), cubeRy = K(0.1, [0, 0.95, 5], [T.desc + 1.4, 0.35, 0.05], [T.pr, 0.8, 5], [T.face - 0.3, 1.5708 + 0.12, 1.1], [T.trous, 1.5708 - 0.45, 1.6], [up.cu, 1.5708, 1.3]);
  const ringY0 = K(ST + pB[1], [T.cu - 0.7, ST - 16, 1.2]);
  const donY = K(ST, [up.do, 4.9, ud]), donSq = K(0, [T.press, 1, 0.7], [T.dep - 0.1, 0, 0.9]), donRx = K(0.25, [D.do, 0.75, T.press - 0.35 - D.do], [T.press - 0.3, 1.5708, 0.9], [T.dep - 0.1, 0, 0.9]), donRz = K(0.05, [D.do, 0.5, T.press - 0.35 - D.do], [T.press - 0.3, 0.33, 0.9], [T.dep - 0.1, 0.1, 0.9]);
  const gelY = K(ST + 1.6, [up.ge, 7.0, ud]), gelRx = K(0.55, [T.tige - 0.4, -0.45, 1.2], [up.ge, 0.9, 0.7], [up.ge + 0.8, 0, 0.75]), gelRz = K(0.55, [T.tige - 0.4, 0.75, 1.2], [up.ge, 0, 0.8]);
  const ringOpen = up.an + 1.2;                               // il ne se rouvre qu’une fois en place
  const rinY = K(ST, [up.an, 5.1, ud], [T.sans + 0.2, 4.35, 1.3], [T.rel, 5.2, 0.9]), rinSq = K(0, [T.comp, 1, 0.7], [ringOpen, 0, 0.9]), rinRx = K(0.25, [D.an, 0.75, T.comp - 0.35 - D.an], [T.comp - 0.3, 1.5708, 0.9], [ringOpen, 0, 0.9]), rinRz = K(0.05, [D.an, 0.5, T.comp - 0.35 - D.an], [T.comp - 0.3, 0.33, 0.9], [ringOpen, 0.12, 0.9], [T.sans + 0.2, -0.02, 1.3], [T.rel, 0.12, 0.9]);
  const pc = K(0, [T.st - 0.1, 1, 0.6], [T.mec, 0, 0.7]), ps = K(0, [T.cb - 0.1, 1, 0.6], [T.st - 0.1, 0, 0.6]);
  const RE = D.re + 0.85, cut = (d) => d + 1.0;              // objet précédent coupé une fois la caméra redescendue

  function stateAt(t) {
    const off = { on: false, y: ST, sq: 0 }, S = { anat: t < RE ? 1 : 0, desc: desc(t), lev: lev(t), levHot: hot(t), suct: suct(t), thread: K(1, [T.desc + 1.4, 0.3, 0.05], [T.cu - 0.7, 1, 1.2])(t), cube: off, donut: off, ring: off, gellhorn: off };
    S.cam = { x: cx(t), y: cy(t), d: cd(t), az: az(t), el: el(t), local: true, lens: 0.1, oy: oy(t) };
    if (t < T.desc + 1.4 || inR(t, D.pr - 0.1, cut(D.do))) S.cube = { on: true, x: cubeX(t), y: cubeY(t), rx: cubeRx(t), ry: cubeRy(t), rz: K(0.33, [up.cu, 0, 1.2])(t) };
    if (inR(t, D.pr - 0.1, T.cu + 0.5)) S.ring = { on: true, x: pB[0], y: ringY0(t), sq: 0, rx: 0.5 + 0.12 * Math.sin((t - T.pr) * 0.7), ry: 0, rz: 0.33 };
    if (inR(t, D.do, cut(D.ge))) S.donut = { on: true, y: donY(t), sq: donSq(t), rx: donRx(t), rz: donRz(t) };
    if (inR(t, D.ge, cut(D.an))) S.gellhorn = { on: true, y: gelY(t), rx: gelRx(t), rz: gelRz(t) };
    if (inR(t, D.an, cut(D.re))) S.ring = { on: true, y: rinY(t), sq: rinSq(t), rx: rinRx(t), rz: rinRz(t) };
    if (t >= D.re + 0.25) { const w = spin(t, T.re, 0.3), c = pc(t), s = ps(t);
      S.cube = { on: true, x: gr.cube[0], y: ST + gr.cube[1], pale: c, rx: 0.35, ry: 0.5 + w, rz: 0.33 }; S.thread = 0;
      S.donut = { on: true, x: gr.donut[0], y: ST + gr.donut[1], pale: c, sq: 0, rx: 0.6 + 0.1 * Math.sin(w * 3), rz: 0.33 };
      S.gellhorn = { on: true, x: gr.gellhorn[0], y: ST + gr.gellhorn[1], pale: c, rx: 0.35 + 0.1 * Math.sin(w * 3), rz: 0.55 };
      if (t >= cut(D.re) - 0.15) S.ring = { on: true, x: gr.ring[0], y: ST + gr.ring[1], pale: s, sq: 0, rx: 0.75 + 0.1 * Math.sin(w * 3 + 1), rz: 0.33 }; }
    return S;
  }

  const E = HL3D.create($("#gl"), { samples: window.HL_SAMPLES || 6, top: 540 });
  const put = (id, p) => gsap.set(id, { x: p[0], y: p[1] });
  function draw(t) {
    if (t < T.fin + 0.95) { const S = stateAt(t); E.render(S); const k = S.desc;
      put("#l-ves", E.project(-3.5 + 0.8 * k, 6.8 - 2.8 * k, 2.2)); put("#l-ute", E.project(-1.9, 11.2 - 2.7 * k, 2.2));
      put("#l-lev", [800, 1312]); put("#l-com", E.project(lA[0], ST + lA[1], 0)); put("#l-sou", E.project(lB[0], ST + lB[1], 0)); }
  }
  /* le rendu suit la tête de lecture, à chaque recherche d'image */
  const head = { _t: -1, get t() { return this._t; }, set t(v) { if (Math.abs(v - this._t) > 1e-5) { this._t = v; draw(v); } } };
  tl.fromTo(head, { t: 0 }, { t: HL_TOTAL, duration: HL_TOTAL, ease: "none" }, 0);

  /* ---------- titres et libellés ---------- */
  gsap.set(["#cap", ".lab"], { autoAlpha: 0 });
  H.linesOut("#t-hook .tt", T.fall - 0.5);                                     // image 0 = vignette, titre déjà en place
  title("t-desc", T.fall - 0.1); H.fade("#l-ves", cue("hook", 0, "vessie"), 1, { d: 0.35 }); H.fade("#l-ute", cue("hook", 0, "utérus"), 1, { d: 0.35 });
  H.fade("#cap", T.fall + 0.8, 1); H.fade(["#l-ves", "#l-ute", "#cap"], D.pr - 0.1, 0, { d: 0.3 });
  title("t-two", T.pr); H.fade("#l-com", T.com, 1, { d: 0.35 }); H.fade("#l-sou", T.sou, 1, { d: 0.35 }); H.fade(["#l-com", "#l-sou"], T.cu - 0.85, 0, { d: 0.3 });
  title("t-cube", T.cu); H.mark("#t-cube .hl", cue("cube", 0, "cube"));
  title("t-suc", T.cu1 + 0.1); H.mark("#t-suc .hl", cue("cube", 1, "ventouse"));
  title("t-don", T.do); H.mark("#t-don .hl", cue("donut", 0, "donut"));
  title("t-don2", T.press);
  title("t-gel", T.ge); H.mark("#t-gel .hl", cue("gellhorn", 0, "gellhorn"));
  title("t-gel2", T.ge1 + 0.1); H.mark("#t-gel2 .hl", T.but);
  title("t-ann", T.an); H.mark("#t-ann .hl", T.an + 1.2);
  title("t-ann2", T.rep); title("t-ann3", T.sans + 0.1); H.fade("#l-lev", T.rel + 0.45, 1, { d: 0.35 }); H.fade("#l-lev", D.re + 0.05, 0, { d: 0.25 });
  title("t-r1", T.re - 0.75); title("t-r2", T.req); title("t-r4", T.cb - 0.1); H.mark("#t-r4 .h-com", T.cb + 0.45); H.mark("#t-r4 .h-sou", T.st + 0.1);
  H.takeover("#take", T.fin, { x: 540, y: 1050 });
  tl.set(["#t-r4", "#gl"], { autoAlpha: 0 }, T.fin + 1.3);
  H.enter("#end-mark", T.fin + 0.7, { y: 40 }); H.rise("#end .ml > span", T.fin + 1.0);

  /* ---------- son ---------- */
  for (const t of Object.values(D)) sfx("whoosh", t + 0.1, 0.5);
  for (const t of Object.values(up)) sfx("whoosh", t + 0.1, 0.7);
  sfx("whoosh", T.desc, 0.6); sfx("pop", T.com, 0.6); sfx("pop", T.sou, 0.6); sfx("pop", T.adh + 0.45, 0.9); sfx("pop", T.dep + 0.3, 0.7); sfx("pop", T.but, 0.9); sfx("pop", ringOpen + 0.3, 0.7); sfx("swell", T.rel - 0.2, 0.6); sfx("hit", T.fin + 0.2, 0.6);
  window.HL_T = T;
  window.__timelines["main"] = tl;
});
