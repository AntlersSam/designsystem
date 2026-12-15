/* Calendrier mictionnel — the film's timeline (inlined into index.html by assemble.py). */
document.fonts.ready.then(() => {
  const tl = gsap.timeline({ paused: true });
  const H = HL;
  H.use(tl);
  const { cue, start, end } = H;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => gsap.utils.toArray(s);
  const title = H.titles();
  const { mk, C } = CAL;

  /* ---------- sound design: cues collected here, mixed after render ---------- */
  const SFX = (window.HL_SFX = []);
  const sfx = (n, t, g = 1) => SFX.push([n, +t.toFixed(3), g]);
  const T = (id, t) => { title(id, t); sfx("whoosh", t - 0.35, 0.35); };
  const M = (sel, t) => { H.mark(sel, t); sfx("marker", t, 0.5); };
  const IN = (sel, t, o = {}) => { H.enter(sel, t, { y: 20, ...o }); sfx("pop", t, o.g ?? 0.4); };
  const OUT = (sel, t, o = {}) => H.exit(sel, t, { y: -12, ...o });
  const NOTE = (sel, t) => { tl.set(sel, { autoAlpha: 1 }, t); H.note(sel, t); sfx("marker", t, 0.35); };
  const NOTEOUT = (sel, t) => { H.noteOut(sel, t); tl.set(sel, { autoAlpha: 0 }, t + 0.9); };
  const TC = (id, s) => { title(null, s - 0.9); T(id, s); };

  /* ---------- music: sections restarted on each card (103.36 BPM, 4-bar blocks of 9.288 s from 0.60 s) ---------- */
  const BLOCK = (k) => +(0.6 + k * 9.288).toFixed(3);
  sfx("@music", 0, 0);
  gsap.set(".card", { autoAlpha: 0 });
  function CARD(sel, s, block) {
    const el = $(sel), t = s - 1.62;
    tl.set(el, { autoAlpha: 1, yPercent: 0 }, t);
    tl.fromTo(el, { clipPath: "circle(0px at 960px 540px)" }, { clipPath: "circle(1150px at 960px 540px)", duration: 0.55, ease: "hl.cam", immediateRender: false }, t);
    tl.fromTo(el.querySelector(".glow"), { scale: 0.7 }, { scale: 1, duration: 1.3, ease: "hl.out", immediateRender: false }, t);
    tl.fromTo(el.querySelectorAll(".rg"), { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.3, ease: "hl.out", stagger: 0.07, immediateRender: false }, t + 0.05);
    const logo = el.querySelector(".cd-logo"), ttl = el.querySelector(".cd-t");
    if (logo) H.enter(logo, t + 0.12, { y: 30 });
    H.enter(el.querySelector(".pill"), t + (logo ? 0.3 : 0.16), { y: 24 });
    if (ttl) H.lines(ttl, t + 0.24);
    tl.to(el, { yPercent: -100, duration: 0.42, ease: "power3.in" }, s - 0.5);
    tl.set(el, { autoAlpha: 0 }, s - 0.06);
    sfx("riser", t - 0.95, 0.7); sfx("hit", t, 1); sfx("@music", t, BLOCK(block)); sfx("whoosh", s - 0.5, 0.6);
  }

  /* ---------- world camera: boards side by side, the camera pans ---------- */
  const boards = $$(".board");
  boards.forEach((b, i) => gsap.set(b, { visibility: i ? "hidden" : "visible" }));
  let curB = 0;
  function go(i, t, d = 1.3) {
    const p = curB;
    tl.set(boards[i], { visibility: "visible" }, t);
    tl.to("#world", { x: -1600 * i, duration: d, ease: "hl.cam" }, t);
    if (p !== i) tl.set(boards[p], { visibility: "hidden" }, t + d);
    curB = i;
    sfx("whoosh", t, 0.8);
  }

  /* ---------- schemas ---------- */
  // hook: three complete sheets
  const hk = $("#hk-svg");
  const hkS = [400, 790, 1180].map((x) => CAL.mini(hk, x, 400, { w: 340, h: 450, rows: 9 }).g);
  // ch1: the 24 h band
  const sy = $("#sym-svg");
  const band = mk(sy, "g", { id: "band" });
  const dayR = mk(band, "rect", { x: 0, y: 230, width: 1067, height: 140, rx: 14, fill: C.hair });
  const nightR = mk(band, "rect", { x: 1079, y: 230, width: 521, height: 140, rx: 14, fill: C.tint });
  const dayT = mk(band, "text", { x: 40, y: 315, "font-size": 40, fill: C.ink3 }); dayT.textContent = "Jour";
  const nightT = mk(band, "text", { x: 1119, y: 315, "font-size": 40, fill: C.violet }); nightT.textContent = "Nuit comprise";
  // the sheet
  const SH = CAL.sheet($("#sheet-host"));
  const G = CAL.glass($("#sheet-svg"), 1290, 70);
  const GS = H.state(G.s, G.draw);
  // eight vs eight
  const cs = $("#cmp-svg");
  const BA = CAL.bars(cs, { x: 60, y: 140, w: 640, h: 360, vols: [330, 300, 350, 280, 320, 300, 340, 310], bw: 58 });
  const BB = CAL.bars(cs, { x: 900, y: 140, w: 640, h: 360, vols: [110, 80, 120, 90, 100, 70, 110, 90], bw: 58 });
  // four profiles
  const ps = $("#prof-svg");
  const PX = [0, 410, 820, 1230];
  const PR = [
    CAL.bars(ps, { x: PX[0] + 10, y: 150, w: 350, h: 240, vols: [300, 280, 320, 260, 300, 290], leak: { 1: "T", 4: "M" }, bw: 40 }),
    CAL.bars(ps, { x: PX[1] + 10, y: 150, w: 350, h: 240, vols: [120, 90, 150, 100, 80, 130, 110, 90, 120, 100], urg: [0, 1, 3, 4, 6, 7, 9], leak: { 2: "I", 7: "I" }, gap: 10 }),
    CAL.bars(ps, { x: PX[2] + 10, y: 150, w: 350, h: 240, vols: [280, 60, 250, 50, 300, 70, 260], prec: [1, 3, 5], bw: 36 }),
    CAL.bars(ps, { x: PX[3] + 10, y: 150, w: 350, h: 240, vols: [250, 300, 280, 260, 400, 380, 420], night: 4, bw: 36 }),
  ];
  // precaution: the "signal" threshold as a dotted line of small marks
  const sig = mk(ps, "g", { id: "sig" });
  const P3 = PR[2];
  for (let x = P3.x0 - 10; x < P3.x0 + P3.span + 10; x += 22) mk(sig, "rect", { x, y: -3, width: 12, height: 6, rx: 3, fill: C.deep });
  const sigT = mk(sig, "text", { x: P3.x0 + P3.span + 10, y: -16, "text-anchor": "end", "font-size": 32, fill: C.deep }); sigT.textContent = "signal";
  const SG = H.state({ ml: 300 }, (s) => sig.setAttribute("transform", `translate(0 ${P3.base - (s.ml / P3.max) * P3.h})`));
  // follow-up
  const pg = $("#prog-svg");
  const spMini = CAL.mini(pg, 40, 60, { w: 420, h: 520, rows: 9 });
  const BP = CAL.bars(pg, { x: 20, y: 150, w: 600, h: 340, vols: [120, 90, 150, 100, 80, 130, 110, 90, 120, 100, 140], urg: [0, 1, 3, 4, 6, 8, 9], gap: 12 });
  const BQ = CAL.bars(pg, { x: 980, y: 150, w: 600, h: 340, vols: [250, 220, 280, 240, 260, 230, 270], urg: [2], bw: 56 });
  // the folded sheet, then three complete days
  const fs = $("#fold-svg");
  const fold = CAL.mini(fs, 110, 40, { w: 460, h: 520, rows: 9, folded: true, head: C.line, cells: (r, k) => k === 0 && r < 5 });
  const holes = mk(fs, "g", { id: "holes" });
  // the empty volume column and the empty night, outlined in deep
  [[fold.x + 0.24 * fold.w, fold.top, 0.18 * fold.w, 5 * fold.rh], [fold.x + 12, fold.top + 6 * fold.rh, fold.w - 24, 3 * fold.rh - 6]].forEach(([x, y, w, h]) =>
    mk(holes, "rect", { x, y: y + 4, width: w, height: h - 8, rx: 8, fill: "none", stroke: C.deep, "stroke-width": 4, "stroke-dasharray": "10 8" }));
  const three = [800, 1065, 1330].map((x) => CAL.mini(fs, x, 120, { w: 230, h: 400, rows: 9 }).g);

  /* ---------- initial states ---------- */
  gsap.set("#art", { clipPath: "circle(0px at 960px 650px)" });
  gsap.set(["#chrome .mark", "#chrome .chapter span", ".nbox", ".board .ab", ".board .pn", ".badge", "#sym-q .q", "#fia-ok .it", "#cot .sc span", ".jb", ".vb", ".vb-l",
    ".lg span", ".days span", "#pb .it", "#pv .it", "#pf .it", "#pf-x .it", "#er .err", ".pf .ph", ".pf .po", ".pf .pw", "#al-a > *", "#al-b > *", "#al-steps > *",
    "#sp-items > *", "#cmp-mid .eq", "#plan-ves .ml > span", "#hk-k .ml > span", ".bh", ".bt"], { autoAlpha: 0 });
  gsap.set([...hkS, band, G.g, sig, spMini.g, BA.g, BB.g, ...PR.map((p) => p.g), BP.g, BQ.g, fold.g, holes, ...three], { autoAlpha: 0 });
  gsap.set([SH.el, SH.title, SH.ex, ...SH.head, SH.night, SH.hiRow, SH.lost], { autoAlpha: 0 });
  gsap.set(SH.rule, { scaleX: 0 });
  const allCells = [...SH.rows.flatMap((r) => r.cells), ...SH.total.cells];
  allCells.forEach((c) => gsap.set(c.vars, { autoAlpha: 0 }));
  gsap.set([...SH.rows.map((r) => r.line), SH.total.line], { autoAlpha: 0 });

  const cell = (r, k) => (r === 7 ? SH.total.cells[k] : SH.rows[r].cells[k]);
  const fill = (r, k, t) => { const c = cell(r, k); if (c.vars[0].textContent) H.enter(c.vars[0], t, { y: 12, d: 0.5 }); };
  const fillRow = (r, t, gap = 0.08) => { for (let k = 0; k < 6; k++) fill(r, k, t + k * gap); tl.set(SH.rows[r].line, { autoAlpha: 1 }, t); };
  const swap = (r, k, v, t) => {
    const c = cell(r, k);
    if (c.vars[c.cur].textContent) tl.to(c.vars[c.cur], { autoAlpha: 0, y: -10, duration: 0.25, ease: "hl.in" }, t);
    if (c.vars[v] && c.vars[v].textContent) tl.fromTo(c.vars[v], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "hl.out", immediateRender: false }, t + 0.22);
    c.cur = v;
  };
  const colEls = (k) => [SH.head[k], ...SH.rows.map((r) => r.cells[k]), SH.total.cells[k]];
  function focus(cols, t) {
    for (let k = 0; k < 6; k++) {
      const on = cols.includes(k);
      tl.to(colEls(k), { opacity: on ? 1 : 0.22, duration: 0.5, ease: "hl.mark" }, t);
      tl.to(SH.head[k].querySelector("b"), { color: on && cols.length < 6 ? "#7a29ff" : "#000000", duration: 0.5, ease: "hl.mark" }, t);
    }
  }
  const tint = (els, color, t, st = 0.08) => tl.to(els, { color, duration: 0.4, ease: "hl.mark", stagger: st }, t);
  const rowY = (r) => SH.ROW0 + r * SH.ROW_H;
  const grow = (B, t, o = {}) => {
    tl.set(B.g, { autoAlpha: 1 }, t);
    tl.fromTo(B.rects, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: o.d ?? 0.7, ease: "hl.out", stagger: o.st ?? 0.06, immediateRender: false }, t);
    tl.fromTo(B.baseL, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.6, ease: "hl.mark", immediateRender: false }, t);
    if (B.nightRect) tl.set(B.nightRect, { autoAlpha: 0 }, t);
    if (B.urg.length + B.leaks.length) gsap.set([...B.urg, ...B.leaks], { autoAlpha: 0 });
  };
  const pops = (els, t, st = 0.1) => { tl.fromTo(els, { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "hl.out", stagger: st, immediateRender: false }, t); sfx("pop", t, 0.35); };

  /* =================== HOOK =================== */
  gsap.set("#hk-stack .ml:nth-child(1) > span", { autoAlpha: 1, yPercent: 0 });
  sfx("hit", 0.25, 0.45);
  H.rise("#hk-k .ml > span", cue("hook", 0, "calendrier")); sfx("pop", cue("hook", 0, "calendrier"), 0.35);
  tl.to("#hk-pl", { color: "#7a29ff", duration: 0.5, ease: "hl.mark" }, cue("hook", 0, "pliée"));
  H.rise("#hk-stack .ml:nth-child(2) > span", cue("hook", 0, "heures")); sfx("pop", cue("hook", 0, "heures"), 0.5);
  H.rise("#hk-stack .ml:nth-child(3) > span", cue("hook", 0, "aucun")); sfx("drop", cue("hook", 0, "aucun"), 0.7);
  H.sink(["#hk-k .ml > span", "#hk-stack .ml > span"], cue("hook", 1, "trois") - 0.55, { stagger: 0.04, d: 0.35 });
  hkS.forEach((g, i) => { H.enter(g, cue("hook", 1, "trois") - 0.1 + i * 0.18, { y: 60 }); sfx("pop", cue("hook", 1, "trois") + i * 0.18, 0.4); });
  // "par où commencer": the three sheets slide apart a little, nothing to hold on to
  hkS.forEach((g, i) => tl.to(g, { x: (i - 1) * 40, y: [16, -10, 22][i], duration: 1.0, ease: "hl.cam" }, cue("hook", 1, "commencer")));
  T("t-hk", start("hook", 2));
  M("#t-hk .hl", cue("hook", 2, "premier"));

  /* =================== PLAN =================== */
  const p0 = start("plan");
  CARD("#cd-id", p0, 2);
  TC("t-plan", p0);
  H.exit(hkS, p0 - 1.62, { y: 0, d: 0.3 });
  tl.set("#hook", { autoAlpha: 0 }, p0 - 1.0);
  ["fiable", "consigne", "l'ordre", "quatre", "erreurs", "suivi"].forEach((w, i) => {
    const t = cue("plan", 0, w);
    H.rise($$(`#plan-list .row:nth-child(${i + 1}) .ml > span`), t, { stagger: 0.06 }); sfx("pop", t, 0.4);
  });
  const p1 = start("plan", 1);
  H.sink("#plan-list .ml > span", p1 + 0.1, { stagger: 0.02 });
  H.rise("#plan-ves .ml > span", cue("plan", 1, "vessie"));
  H.sink("#plan-ves .ml > span", cue("plan", 1, "ici") - 0.45);
  T("t-plan2", cue("plan", 1, "calendrier"));
  M("#t-plan2 .hl", cue("plan", 1, "sujet"));

  /* =================== CH 1 · UN OUTIL VALIDÉ =================== */
  const s1 = start("symptome");
  CARD("#cd-01", s1, 4);
  tl.set("#art", { clipPath: "circle(1500px at 960px 650px)" }, s1 - 1.0);
  tl.set(["#hook", "#plan"], { autoAlpha: 0 }, s1 - 1.0);
  TC("t-sym", s1);
  H.chapter(0, s1 - 1.2);
  H.enter("#chrome .mark", s1 + 0.3, { y: 0 });
  M("#t-sym .hl", cue("symptome", 0, "diagnostic"));
  tl.set("#sym-int", { autoAlpha: 1 }, s1);
  gsap.set(["#sym-int b", "#sym-int i"], { autoAlpha: 0 });
  IN("#sym-int b", cue("symptome", 0, "comprendre"));
  IN("#sym-int i", cue("symptome", 0, "l'interrogatoire"));
  const q1 = start("symptome", 1);
  T("t-q", q1);
  tl.set("#sym-q", { autoAlpha: 1 }, q1);
  ["combien", "volume", "circonstances", "boit"].forEach((w, i) => IN(`#sym-q .q:nth-child(${i + 1})`, cue("symptome", 1, w)));
  const q2 = start("symptome", 2);
  OUT(["#sym-int", "#sym-q"], q2 - 0.4);
  T("t-rel", q2);
  tl.set(band, { autoAlpha: 1 }, cue("symptome", 2, "relevé"));
  tl.fromTo(dayR, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.9, ease: "hl.cam", immediateRender: false }, cue("symptome", 2, "relevé"));
  tl.fromTo(dayT, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, cue("symptome", 2, "relevé") + 0.5);
  gsap.set([nightR, nightT], { autoAlpha: 0 });
  IN("#day-who", cue("symptome", 2, "patiente"));
  IN("#day-lb", cue("symptome", 2, "vingt-quatre"));
  tl.fromTo(nightR, { autoAlpha: 0, scaleX: 0, transformOrigin: "0% 50%" }, { autoAlpha: 1, scaleX: 1, duration: 0.7, ease: "hl.cam", immediateRender: false }, cue("symptome", 2, "nuit"));
  tl.to(nightR, { attr: { fill: C.violet }, duration: 0.5, ease: "hl.mark" }, cue("symptome", 2, "comprise"));
  tl.to(nightT, { autoAlpha: 1, fill: "#ffffff", duration: 0.5 }, cue("symptome", 2, "comprise"));
  M("#t-rel .hl", cue("symptome", 2, "comprise"));

  // reliability
  const f0 = start("fiabilite");
  OUT([band, "#day-who", "#day-lb"], f0 - 0.5);
  go(1, f0 - 0.4);
  T("t-fia", f0);
  M("#t-fia .hl", cue("fiabilite", 0, "fiable"));
  IN("#fia-src", cue("fiabilite", 0, "espagnole"));
  tl.set("#fia-n", { autoAlpha: 1 }, f0);
  gsap.set(["#fia-n1", "#fia-n2"], { autoAlpha: 0 });
  IN("#fia-n1", cue("fiabilite", 0, "quatorze")); H.count("#n14", 14, cue("fiabilite", 0, "quatorze"));
  IN("#fia-n2", cue("fiabilite", 0, "cent")); H.count("#n136", 136, cue("fiabilite", 0, "cent"));
  const f1 = start("fiabilite", 1);
  T("t-fia2", f1);
  tl.set("#fia-ok", { autoAlpha: 1 }, f1);
  ["faisable", "reproductible", "cohérent"].forEach((w, i) => IN(`#fia-ok .it:nth-child(${i + 1})`, cue("fiabilite", 1, w)));
  M("#t-fia2 .hl", cue("fiabilite", 1, "reproductible"));
  const f2 = start("fiabilite", 2);
  T("t-cot", f2);
  NOTE("#nt-fia", cue("fiabilite", 2, "limite"));
  tl.to("#fia-ok", { opacity: 0.35, duration: 0.5 }, cue("fiabilite", 2, "observateur"));
  IN("#cot", cue("fiabilite", 2, "d'où") - 0.2);
  pops($$("#cot .sc span"), cue("fiabilite", 2, "cotation"), 0.12);
  tl.to("#cot .sc span", { backgroundColor: "#7a29ff", color: "#ffffff", duration: 0.3, ease: "hl.mark", stagger: 0.18 }, cue("fiabilite", 2, "précise"));
  M("#t-cot .hl", cue("fiabilite", 2, "précise"));

  // three days
  const j0 = start("troisjours");
  NOTEOUT("#nt-fia", j0 - 0.9);
  go(2, j0 - 0.3);
  T("t-3j", j0);
  M("#t-3j .hl", cue("troisjours", 0, "trois"));
  IN("#j-src", cue("troisjours", 0, "anglaise"));
  IN("#j-src2", cue("troisjours", 0, "hommes"));
  ["#jb1", "#jb2", "#jb3", "#jb4"].forEach((s, i) => IN(s, cue("troisjours", 0, "comparé") + i * 0.15, { g: 0.3 }));
  tl.to(["#jb1", "#jb2", "#jb3"], { backgroundColor: "#7a29ff", color: "#ffffff", duration: 0.5, ease: "hl.mark", stagger: 0.1 }, cue("troisjours", 0, "durées") + 0.5);
  const j1 = start("troisjours", 1);
  T("t-94", j1);
  tl.to("#jb4", { opacity: 0.4, duration: 0.5 }, j1);
  IN(["#vbl4", "#vbl3"], j1 + 0.1);
  tl.set("#vb4", { autoAlpha: 1 }, j1 + 0.2);
  tl.fromTo("#vb4", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "hl.mark", immediateRender: false }, j1 + 0.2);
  tl.set("#vb3", { autoAlpha: 1 }, cue("troisjours", 1, "compte"));
  tl.fromTo("#vb3", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "hl.mark", immediateRender: false }, cue("troisjours", 1, "compte"));
  IN("#v94", cue("troisjours", 1, "quatre"));
  H.count("#n94", 94, cue("troisjours", 1, "quatre"));
  M("#t-94 .hl", cue("troisjours", 1, "variance"));
  tl.to("#vbl4", { color: "#7a29ff", duration: 0.4 }, cue("troisjours", 1, "quatre", 2));
  const j2 = start("troisjours", 2);
  OUT(["#j-src", "#j-src2", "#jb1", "#jb2", "#jb3", "#jb4", "#vbl4", "#vbl3", "#vb4", "#vb3", "#v94"], j2 - 0.45, { stagger: 0.02 });
  T("t-pad", j2);
  IN("#pad-a", cue("troisjours", 2, "compte"));
  M("#t-pad .hl", cue("troisjours", 2, "peser"));
  IN("#pad-plus", cue("troisjours", 2, "quantifier"));
  IN("#pad-b", cue("troisjours", 2, "pad"));

  /* =================== CH 2 · LA CONSIGNE =================== */
  const s2 = start("feuille");
  CARD("#cd-02", s2, 11);
  go(3, s2 - 1.3);
  TC("t-feu", s2);
  H.chapter(1, s2 - 1.2);
  H.enter(SH.el, s2 + 0.1, { y: 30 });
  H.rise(SH.title.querySelector(".ml > span"), cue("feuille", 0, "lever"));
  tl.set(SH.title, { autoAlpha: 1 }, cue("feuille", 0, "lever"));
  M("#t-feu .hl", cue("feuille", 0, "lendemain"));
  tl.to(SH.rule, { scaleX: 1, duration: 0.8, ease: "hl.mark" }, cue("feuille", 0, "lendemain") + 0.3);
  const d1 = start("feuille", 1);
  T("t-jrs", d1);
  tl.set("#days", { autoAlpha: 1 }, d1);
  IN($$("#days span").slice(0, 2), cue("feuille", 1, "deux"), { stagger: 0.12 });
  IN($$("#days span").slice(2, 4), cue("feuille", 1, "quatre"), { stagger: 0.12 });
  tl.to($$("#days span").slice(0, 3), { color: "#7a29ff", borderBottomColor: "#7a29ff", duration: 0.5, ease: "hl.mark", stagger: 0.1 }, cue("feuille", 1, "trois"));
  tl.to($$("#days span")[3], { opacity: 0.35, duration: 0.5 }, cue("feuille", 1, "trois"));
  M("#t-jrs .hl", cue("feuille", 1, "trois"));
  tl.to($$("#days span"), { x: (i) => [0, 30, 10, 40][i], duration: 0.8, ease: "hl.cam" }, cue("feuille", 1, "consécutifs"));

  // columns
  const c0 = start("colonnes");
  OUT("#days", c0 - 0.4);
  T("t-col", c0);
  IN(SH.head[0], cue("colonnes", 0, "l'heure"));
  fill(0, 0, cue("colonnes", 0, "l'heure") + 0.3);
  H.rise(SH.ex.querySelector(".ml > span"), cue("colonnes", 0, "l'heure") + 0.3);
  tl.set(SH.ex, { autoAlpha: 1 }, cue("colonnes", 0, "l'heure") + 0.3);
  IN(SH.head[1], cue("colonnes", 0, "volume"));
  M("#t-col .hl", cue("colonnes", 0, "volume"));
  tl.set(G.g, { autoAlpha: 1 }, cue("colonnes", 0, "millilitres") - 0.2);
  tl.fromTo(G.g, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "hl.out", immediateRender: false }, cue("colonnes", 0, "millilitres") - 0.2);
  GS.to({ ml: 350 }, cue("colonnes", 0, "verre"), 1.3, "hl.mark");
  IN("#gl-v", cue("colonnes", 0, "millilitres"));
  H.count("#gl-n", 350, cue("colonnes", 0, "verre"), { d: 1.3 });
  fill(0, 1, cue("colonnes", 0, "verre") + 1.2);
  const c1 = start("colonnes", 1);
  T("t-urg", c1);
  OUT([G.g, "#gl-v"], c1 - 0.3);
  IN(SH.head[2], cue("colonnes", 1, "urgenturie"));
  tl.set("#lg-urg", { autoAlpha: 1 }, cue("colonnes", 1, "cotée"));
  IN($$("#lg-urg span"), cue("colonnes", 1, "cotée"), { stagger: 0.35 });
  fill(0, 2, cue("colonnes", 1, "trois"));
  M("#t-urg .hl", cue("colonnes", 1, "trois"));
  const c2 = start("colonnes", 2);
  T("t-fui", c2);
  OUT("#lg-urg", c2);
  IN(SH.head[3], cue("colonnes", 2, "fuite"));
  fill(0, 3, cue("colonnes", 2, "fuite") + 0.3);
  M("#t-fui .hl", cue("colonnes", 2, "circonstance"));
  tl.set("#lg-fui", { autoAlpha: 1 }, cue("colonnes", 2, "toux") - 0.2);
  ["toux", "impériosité", "marche"].forEach((w, i) => IN(`#lg-fui span:nth-child(${i + 1})`, cue("colonnes", 2, w) - 0.2));
  tl.set(SH.rows[0].line, { autoAlpha: 1 }, cue("colonnes", 2, "lettre"));
  fill(1, 0, cue("colonnes", 2, "lettre")); fill(1, 1, cue("colonnes", 2, "lettre") + 0.1); fill(1, 2, cue("colonnes", 2, "lettre") + 0.2);
  fill(1, 3, cue("colonnes", 2, "impériosité"));
  const c3 = start("colonnes", 3);
  T("t-boi", c3);
  OUT("#lg-fui", c3 - 0.3);
  IN(SH.head[4], cue("colonnes", 3, "boissons"));
  fill(0, 4, cue("colonnes", 3, "volume")); fill(1, 4, cue("colonnes", 3, "volume") + 0.2);
  M("#t-boi .hl", cue("colonnes", 3, "équivalences"));
  tl.set("#lg-boi", { autoAlpha: 1 }, cue("colonnes", 3, "verre") - 0.2);
  ["verre", "tasse", "bol", "canette"].forEach((w, i) => IN(`#lg-boi span:nth-child(${i + 1})`, cue("colonnes", 3, w) - 0.15));
  const c4 = start("colonnes", 4);
  T("t-rem", c4);
  OUT("#lg-boi", c4);
  IN(SH.head[5], cue("colonnes", 4, "remarques"));
  fill(0, 5, cue("colonnes", 4, "aider")); fill(1, 5, cue("colonnes", 4, "aider") + 0.25);
  tl.set(SH.rows[1].line, { autoAlpha: 1 }, cue("colonnes", 4, "aider"));
  M("#t-rem .hl", cue("colonnes", 4, "aider"));
  IN("#lg-rem", cue("colonnes", 4, "l'aspect"));

  // the first line, with her, in session: push in → read → pull back
  const l0 = start("ligne");
  OUT("#lg-rem", l0 + 0.2);
  T("t-lig", l0);
  const tZ = cue("ligne", 0, "remplissez") - 0.3;
  tl.to("#cam", { scale: 1.2, transformOrigin: `300px ${30 + rowY(0) + 29}px`, duration: 1.3, ease: "hl.cam" }, tZ);
  sfx("whoosh", tZ, 0.5);
  tl.fromTo(SH.hiRow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "hl.mark", immediateRender: false }, cue("ligne", 0, "première"));
  M("#t-lig .hl", cue("ligne", 0, "séance"));
  IN("#lig-a", cue("ligne", 0, "elle"));
  const l1 = start("ligne", 1);
  T("t-exp", l1);
  OUT("#lig-a", l1 - 0.3);
  tl.to("#cam", { scale: 1, duration: 1.3, ease: "hl.cam" }, l1 - 0.1);
  tl.to(SH.hiRow, { autoAlpha: 0, duration: 0.5 }, l1);
  for (let r = 2; r < 7; r++) fillRow(r, cue("ligne", 1, "meilleure") + (r - 2) * 0.45, 0.06);
  sfx("pop", cue("ligne", 1, "meilleure"), 0.35);
  M("#t-exp .hl", cue("ligne", 1, "exploitables"));

  /* =================== CH 3 · L'ORDRE DE LECTURE =================== */
  const s3 = start("boissons");
  CARD("#cd-03", s3, 6);
  TC("t-b1", s3);
  H.chapter(2, s3 - 1.2);
  tl.set(SH.title, { autoAlpha: 0 }, s3 - 1.0);
  tl.set(SH.rows[6].line, { autoAlpha: 1 }, s3 - 1.0);
  IN("#bd1", cue("boissons", 0, "boissons"), { g: 0.5 });
  focus([4], cue("boissons", 0, "boissons"));
  M("#t-b1 .hl", cue("boissons", 0, "boissons"));
  tl.set(["#pb", "#pv", "#pf", "#pf-x"], { autoAlpha: 1 }, s3);
  IN("#pb1", cue("boissons", 0, "litre"));
  tl.set(SH.total.line, { autoAlpha: 1 }, cue("boissons", 0, "litre"));
  fill(7, 0, cue("boissons", 0, "litre") + 0.3); fill(7, 4, cue("boissons", 0, "litre") + 0.4);
  const b1 = start("boissons", 1);
  T("t-b2", b1);
  IN("#pb2", cue("boissons", 1, "chaleur"));
  IN("#pb3", cue("boissons", 1, "répartition"));
  const drinkCells = SH.rows.slice(0, 6).map((r) => r.cells[4].vars[0]);
  tint(drinkCells, "#7a29ff", cue("boissons", 1, "répartition"), 0.12);
  tint(drinkCells, "#000000", cue("boissons", 1, "nature") - 0.1, 0);
  tint([cell(0, 4).vars[0], cell(3, 4).vars[0]], "#7a29ff", cue("boissons", 1, "nature"), 0.15);
  M("#t-b2 .hl", cue("boissons", 1, "nature"));
  const b2 = start("boissons", 2);
  OUT("#pb .it", b2 - 0.4, { stagger: 0.03 });
  T("t-b3", b2);
  gsap.set("#pb4 .exc span", { autoAlpha: 0 });
  gsap.set(["#pb4 b", "#pb4 i"], { autoAlpha: 1 });
  IN("#pb4", cue("boissons", 2, "cite"));
  ["café", "thé", "vin", "champagne"].forEach((w) => tl.fromTo(`#pb4 .exc span:nth-child(${["café", "thé", "vin", "champagne"].indexOf(w) + 1})`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, immediateRender: false }, cue("boissons", 2, w)));
  M("#t-b3 .hl", cue("boissons", 2, "excitants"));

  const v0 = start("volumes");
  OUT("#pb4", v0 - 0.4);
  T("t-v1", v0);
  OUT("#bd1", v0 + 0.2);
  IN("#bd2", cue("volumes", 0, "deuxième"), { g: 0.5 });
  focus([0, 1], cue("volumes", 0, "fréquence"));
  tint(drinkCells, "#000000", cue("volumes", 0, "fréquence"), 0);
  M("#t-v1 .hl", cue("volumes", 0, "volume"));
  const v1 = start("volumes", 1);
  T("t-v2", v1);
  IN("#pv1", cue("volumes", 1, "trois"));
  M("#t-v2 .hl", cue("volumes", 1, "trois"));
  IN("#pv2", cue("volumes", 1, "cinq"));
  const v2 = start("volumes", 2);
  T("t-v3", v2);
  tl.fromTo(SH.night, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "hl.mark", immediateRender: false }, cue("volumes", 2, "nuit"));
  M("#t-v3 .hl", cue("volumes", 2, "nuit"));
  IN("#pv3", cue("volumes", 2, "nuit") + 0.2);
  tint(SH.rows.map((r) => r.cells[1].vars[0]), "#7a29ff", cue("volumes", 2, "volume"), 0.1);
  fill(7, 1, cue("volumes", 2, "total"));
  tint([cell(7, 1).vars[0]], "#7a29ff", cue("volumes", 2, "total") + 0.5, 0);
  // eight voids, two bladders
  const v3 = start("volumes", 3);
  OUT("#pv .it", v3 - 0.3, { stagger: 0.03 });
  go(4, v3 - 0.4);
  T("t-v4", v3);
  M("#t-v4 .hl", cue("volumes", 3, "trompe"));
  IN(["#ca-h", "#cb-h"], cue("volumes", 3, "huit"), { stagger: 0.25 });
  H.count("#na", 8, cue("volumes", 3, "huit")); H.count("#nb", 8, cue("volumes", 3, "huit") + 0.25);
  grow(BA, cue("volumes", 3, "gros"));
  IN("#ca-t", cue("volumes", 3, "gros") + 0.3);
  grow(BB, cue("volumes", 3, "petit"));
  IN("#cb-t", cue("volumes", 3, "petit") + 0.3);
  tl.to(BA.rects, { attr: { fill: C.violet }, duration: 0.5, ease: "hl.mark", stagger: 0.03 }, cue("volumes", 3, "racontent"));
  tl.to(BB.rects, { attr: { fill: C.deep }, duration: 0.5, ease: "hl.mark", stagger: 0.03 }, cue("volumes", 3, "vessie"));
  sfx("marker", cue("volumes", 3, "vessie"), 0.4);

  // what precedes each leak
  const u0 = start("fuites");
  go(3, u0 - 0.6);
  T("t-f1", u0);
  OUT("#bd2", u0);
  IN("#bd3", cue("fuites", 0, "troisième"), { g: 0.5 });
  tint(SH.rows.map((r) => r.cells[1].vars[0]).concat([cell(7, 1).vars[0]]), "#000000", u0, 0);
  focus([2, 3], cue("fuites", 0, "précède"));
  M("#t-f1 .hl", cue("fuites", 0, "précède"));
  tl.set(SH.hiRow, { y: rowY(3) - rowY(0) }, cue("fuites", 0, "toux") - 0.1);
  tl.fromTo(SH.hiRow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, cue("fuites", 0, "toux"));
  IN("#pf1", cue("fuites", 0, "toux"));
  tl.to(SH.hiRow, { y: rowY(1) - rowY(0), duration: 0.8, ease: "hl.cam" }, cue("fuites", 0, "urgenturie"));
  IN("#pf2", cue("fuites", 0, "urgenturie"));
  const u1 = start("fuites", 1);
  OUT("#pf .it", u1 - 0.35, { stagger: 0.03 });
  T("t-f2", u1);
  tl.to(SH.hiRow, { y: rowY(3) - rowY(0), duration: 0.8, ease: "hl.cam" }, cue("fuites", 1, "croisée"));
  IN("#px1", cue("fuites", 1, "croisée"));
  M("#t-f2 .hl", cue("fuites", 1, "croisée"));
  tl.to(SH.hiRow, { y: rowY(1) - rowY(0), duration: 0.8, ease: "hl.cam" }, cue("fuites", 1, "urgenturies"));
  IN("#px2", cue("fuites", 1, "urgenturies"));

  /* =================== CH 4 · QUATRE PROFILS =================== */
  const s4 = start("effort");
  CARD("#cd-04", s4, 8);
  go(5, s4 - 1.3);
  TC("t-p1", s4);
  H.chapter(3, s4 - 1.2);
  tl.set(".pf", { autoAlpha: 1 }, s4 - 1.0);
  const pf = (i) => `#pf-${i + 1}`;
  const P = (i, t, wGrow) => { IN(`${pf(i)} .ph`, t); grow(PR[i], wGrow); };
  P(0, s4 + 0.1, cue("effort", 0, "fuites"));
  M("#t-p1 .hl", cue("effort", 0, "l'effort"));
  pops([PR[0].leaks[0]], cue("effort", 0, "toux")); pops([PR[0].leaks[1]], cue("effort", 0, "marche"));
  IN("#pf-legend", cue("effort", 0, "urgenturie"));
  IN(`${pf(0)} .po`, cue("effort", 1, "orientation"));
  const h0 = start("hyper");
  T("t-p2", h0);
  tl.to(pf(0), { opacity: 0.35, duration: 0.5 }, h0);
  tl.to(PR[0].g, { opacity: 0.35, duration: 0.5 }, h0);
  P(1, h0 + 0.1, cue("hyper", 0, "fréquentes"));
  pops(PR[1].urg, cue("hyper", 0, "urgenturie"), 0.06);
  M("#t-p2 .hl", cue("hyper", 0, "urgenturie"));
  pops(PR[1].leaks, cue("hyper", 0, "impériosité"), 0.2);
  IN(`${pf(1)} .po`, cue("hyper", 1, "orientation"));
  const r0 = start("precaution");
  T("t-p3", r0);
  tl.to([pf(1), PR[1].g], { opacity: 0.35, duration: 0.5 }, r0);
  IN(`${pf(2)} .ph`, r0 + 0.1);
  tl.set(PR[2].g, { autoAlpha: 1 }, r0 + 0.3);
  tl.fromTo(PR[2].baseL, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.6, ease: "hl.mark", immediateRender: false }, r0 + 0.3);
  const big3 = PR[2].rects.filter((_, i) => ![1, 3, 5].includes(i)), small3 = PR[2].rects.filter((_, i) => [1, 3, 5].includes(i));
  tl.fromTo(big3, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.7, ease: "hl.out", stagger: 0.06, immediateRender: false }, r0 + 0.3);
  tl.fromTo(small3, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.6, ease: "hl.out", stagger: 0.15, immediateRender: false }, cue("precaution", 0, "précaution"));
  sfx("pop", cue("precaution", 0, "précaution"), 0.4);
  M("#t-p3 .hl", cue("precaution", 0, "précaution"));
  IN("#pw3", cue("precaution", 0, "sans"));
  const r1 = start("precaution", 1);
  OUT("#pw3", cue("precaution", 1, "signal") - 0.4);
  tl.fromTo(sig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: false }, cue("precaution", 1, "signal"));
  SG.to({ ml: 140 }, cue("precaution", 1, "volume"), 1.4, "hl.cam");
  sfx("whoosh", cue("precaution", 1, "volume"), 0.3);
  IN("#po3", cue("precaution", 1, "faible"));
  const a0 = start("apports");
  T("t-p4", a0);
  OUT("#pf-legend", a0 - 0.3);
  tl.to([pf(2), PR[2].g, sig], { opacity: 0.35, duration: 0.5 }, a0);
  P(3, a0 + 0.1, cue("apports", 0, "irrégulières"));
  M("#t-p4 .hl", cue("apports", 0, "excessives"));
  IN("#pw4", cue("apports", 0, "corrige"));
  const a1 = start("apports", 1);
  tl.fromTo(PR[3].nightRect, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "hl.mark", immediateRender: false }, cue("apports", 1, "mictions"));
  tl.to(PR[3].rects.slice(4), { attr: { fill: C.deep }, duration: 0.5, ease: "hl.mark", stagger: 0.1 }, cue("apports", 1, "nombreuses"));
  sfx("marker", cue("apports", 1, "nombreuses"), 0.4);
  OUT("#pw4", start("apports", 1));
  IN("#po4", cue("apports", 1, "production"));
  const a2 = start("apports", 2);
  T("t-p4b", a2);
  M("#t-p4b .hl", cue("apports", 2, "avis"));
  // overview: the four profiles orient, they do not diagnose
  const al0 = start("alerte");
  T("t-al", al0);
  tl.to([pf(0), pf(1), pf(2), ...PR.map((p) => p.g), sig], { opacity: 1, duration: 0.5 }, al0);
  M("#t-al .hl", cue("alerte", 0, "diagnostic"));
  go(6, cue("alerte", 0, "hématurie") - 0.9);
  tl.set("#al-a", { autoAlpha: 1 }, cue("alerte", 0, "hématurie") - 0.9);
  IN("#al-a .colk", cue("alerte", 0, "hématurie") - 0.3);
  ["hématurie", "signes", "résidu"].forEach((w, i) => IN(`#al-a .fl:nth-child(${i + 2})`, cue("alerte", 0, w)));
  const al1 = start("alerte", 1);
  T("t-al2", al1);
  tl.set("#al-b", { autoAlpha: 1 }, al1);
  IN("#al-b .colk", al1 + 0.2);
  ["infection", "vésicale", "neurologique"].forEach((w, i) => IN(`#al-b .fl:nth-child(${i + 2})`, cue("alerte", 1, w)));
  M("#t-al2 .hl", cue("alerte", 1, "rééduquer"));
  const al2 = start("alerte", 2);
  T("t-al3", al2);
  tl.set("#al-flow", { autoAlpha: 1 }, al2);
  tl.fromTo("#al-flow .rule", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "hl.mark", immediateRender: false }, al2);
  IN("#as1", cue("alerte", 2, "bandelette"));
  M("#t-al3 .hl", cue("alerte", 2, "bandelette"));
  IN("#as2", cue("alerte", 2, "douteuse") - 0.2);
  IN("#as3", cue("alerte", 2, "examen"));
  tl.to(["#al-a", "#al-b"], { opacity: 0.35, duration: 0.5 }, cue("alerte", 2, "examen"));

  /* =================== CH 5 · ERREURS FRÉQUENTES =================== */
  const s5 = start("remplissage");
  CARD("#cd-05", s5, 13);
  go(3, s5 - 1.3);
  TC("t-e0", s5);
  H.chapter(4, s5 - 1.2);
  // the sheet comes back clean: every column, no badge, no highlight
  const tR = s5 - 1.0;
  tl.set(["#bd3", "#pf-x", SH.hiRow, SH.night], { autoAlpha: 0 }, tR);
  for (let k = 0; k < 6; k++) { tl.set(colEls(k), { opacity: 1 }, tR); tl.set(SH.head[k].querySelector("b"), { color: "#000000" }, tR); }
  tl.set([cell(0, 4).vars[0], cell(3, 4).vars[0], ...SH.rows.map((r) => r.cells[1].vars[0])], { color: "#000000" }, tR);
  tl.set("#er", { autoAlpha: 1 }, tR);
  M("#t-e0 .hl", cue("remplissage", 0, "remplissage"));
  const e1 = start("remplissage", 1);
  T("t-e1", e1);
  IN("#er1", cue("remplissage", 1, "mémoire"));
  M("#t-e1 .hl", cue("remplissage", 1, "mémoire"));
  for (let r = 0; r < 6; r++) swap(r, 0, 1, cue("remplissage", 1, "s'arrondissent") + r * 0.1);
  for (let r = 0; r < 6; r++) swap(r, 2, 1, cue("remplissage", 1, "disparaissent") + r * 0.1);
  sfx("pop", cue("remplissage", 1, "s'arrondissent"), 0.3); sfx("pop", cue("remplissage", 1, "disparaissent"), 0.3);
  const e2 = start("remplissage", 2);
  T("t-e2", e2);
  IN("#er2", cue("remplissage", 2, "volumes"));
  M("#t-e2 .hl", cue("remplissage", 2, "l'œil"));
  for (let r = 0; r < 6; r++) { swap(r, 1, 1, cue("remplissage", 2, "l'œil") + r * 0.1); tl.set(cell(r, 1).vars[1], { color: C.deep }, cue("remplissage", 2, "l'œil")); }
  swap(7, 1, 1, cue("remplissage", 2, "fiable") - 0.3);
  tl.set(cell(7, 1).vars[1], { color: C.deep }, cue("remplissage", 2, "fiable"));
  const e3 = start("remplissage", 3);
  T("t-e3", e3);
  IN("#er3", cue("remplissage", 3, "nuit"));
  tl.to(SH.rows[6].cells, { opacity: 0, duration: 0.5, ease: "hl.in" }, cue("remplissage", 3, "oubliée"));
  tl.fromTo(SH.lost, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: false }, cue("remplissage", 3, "oubliée") + 0.3);
  M("#t-e3 .hl", cue("remplissage", 3, "oubliée"));
  const m0 = start("boiremoins");
  T("t-e4", m0);
  IN("#er4", cue("boiremoins", 0, "boit"));
  for (let r = 0; r < 6; r++) swap(r, 4, 1, cue("boiremoins", 0, "moins") + r * 0.1);
  swap(7, 4, 1, cue("boiremoins", 0, "fuir"));
  M("#t-e4 .hl", cue("boiremoins", 0, "fuir"));
  const m1 = start("boiremoins", 1);
  T("t-e5", m1);
  H.strike("#er4 .st", cue("boiremoins", 1, "réduit"));
  sfx("marker", cue("boiremoins", 1, "réduit"), 0.4);
  tl.to("#er4", { opacity: 0.45, duration: 0.4 }, cue("boiremoins", 1, "d'infection"));
  IN("#er5", cue("boiremoins", 1, "répartit"));
  for (let r = 0; r < 6; r++) swap(r, 4, 2, cue("boiremoins", 1, "répartit") + r * 0.12);
  swap(7, 4, 2, cue("boiremoins", 1, "régulièrement"));
  M("#t-e5 .hl", cue("boiremoins", 1, "répartit"));

  /* =================== CH 6 · SUIVRE LES PROGRÈS =================== */
  const s6 = start("support");
  CARD("#cd-06", s6, 9);
  go(7, s6 - 1.3);
  TC("t-s1", s6);
  H.chapter(5, s6 - 1.2);
  H.enter(spMini.g, s6 + 0.2, { y: 30 });
  tl.set("#sp-items", { autoAlpha: 1 }, s6);
  IN("#sp1", cue("support", 0, "l'étudiez"));
  IN("#sp2", cue("support", 0, "corriger"));
  M("#t-s1 .hl", cue("support", 0, "rééducation"));
  const sp1 = start("support", 1);
  T("t-s2", sp1);
  IN("#sp3", cue("support", 1, "paliers"));
  M("#t-s2 .hl", cue("support", 1, "paliers"));
  IN("#sp-vid", cue("support", 1, "détaillé"));
  const k0 = start("comparer");
  OUT([spMini.g, "#sp-items"], k0 - 0.45);
  T("t-c1", k0);
  IN("#pa-h", k0 + 0.2);
  grow(BP, k0 + 0.3, { st: 0.04 });
  pops(BP.urg, k0 + 1.0, 0.05);
  M("#t-c1 .hl", cue("comparer", 0, "calendrier"));
  IN("#pb-h", cue("comparer", 0, "nouveau"));
  grow(BQ, cue("comparer", 0, "nouveau") + 0.2);
  pops(BQ.urg, cue("comparer", 0, "conditions"));
  const k1 = start("comparer", 1);
  T("t-c2", k1);
  tl.set("#cmp-mid", { autoAlpha: 1 }, k1);
  ["jours", "consigne", "comparables"].forEach((w, i) => IN(`#cmp-mid .eq:nth-child(${i + 1})`, cue("comparer", 1, w) - 0.2));
  M("#t-c2 .hl", cue("comparer", 1, "conditions"));
  const k2 = start("comparer", 2);
  T("t-c3", k2);
  IN("#cmp-cyc", cue("comparer", 2, "cycle") - 0.2);
  M("#t-c3 .hl", cue("comparer", 2, "cycle"));
  tl.to("#cmp-mid", { opacity: 0.35, duration: 0.5 }, cue("comparer", 2, "règles"));
  M("#cyc-hl", cue("comparer", 3, "pensez"));
  tl.to("#cmp-mid", { opacity: 1, duration: 0.5 }, cue("comparer", 3, "comparant"));
  tl.to(["#pa-h .k", "#pb-h .k"], { color: "#7a29ff", duration: 0.5, ease: "hl.mark", stagger: 0.15 }, cue("comparer", 3, "calendriers"));
  const k4 = start("comparer", 4);
  T("t-c4", k4);
  tl.to(["#cmp-cyc"], { opacity: 0.35, duration: 0.5 }, k4);
  tl.to(BQ.rects, { attr: { fill: C.violet }, duration: 0.5, ease: "hl.mark", stagger: 0.06 }, cue("comparer", 4, "papier"));
  tl.to("#pb-h .n", { color: "#7a29ff", duration: 0.5 }, cue("comparer", 4, "papier"));
  sfx("marker", cue("comparer", 4, "papier"), 0.4);
  M("#t-c4 .hl", cue("comparer", 4, "motivent"));
  // limit
  const lm = start("limite");
  OUT(["#cmp-cyc", "#cmp-mid"], lm - 0.4);
  T("t-lim", lm);
  NOTE("#nt-suivi", cue("limite", 0, "limite") + 0.2);
  tl.to(BQ.rects, { opacity: 0.4, duration: 0.6, ease: "hl.mark", stagger: 0.04 }, cue("limite", 0, "capacité"));
  M("#t-lim .hl", cue("limite", 0, "pilote"));

  /* =================== FIN · RETOUR =================== */
  const rt = start("retour");
  NOTEOUT("#nt-suivi", rt - 0.9);
  go(8, rt - 0.5);
  tl.set(["#chrome .chapter span"], { autoAlpha: 0 }, rt);
  T("t-r1", rt);
  H.enter(fold.g, cue("retour", 0, "feuille"), { y: 40 }); sfx("pop", cue("retour", 0, "feuille"), 0.4);
  tl.fromTo(holes, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: false }, cue("retour", 0, "volumes"));
  IN("#fd-a", cue("retour", 0, "volumes"));
  tl.fromTo(fold.g, { rotation: 0 }, { rotation: -3, svgOrigin: "340 300", duration: 0.8, ease: "hl.cam", immediateRender: false }, cue("retour", 0, "conclure"));
  M("#t-r1 .hl", cue("retour", 0, "manquait"));
  const rt1 = start("retour", 1);
  T("t-r2", rt1);
  tl.to([fold.g, holes, "#fd-a"], { opacity: 0.35, duration: 0.5 }, rt1);
  IN("#fd-b", cue("retour", 1, "consigne"));
  three.forEach((g, i) => { H.enter(g, cue("retour", 1, "trois") + i * 0.2, { y: 50 }); sfx("pop", cue("retour", 1, "trois") + i * 0.2, 0.35); });
  M("#t-r2 .hl", cue("retour", 1, "fiable"));

  /* =================== À RETENIR =================== */
  const rr = start("retenir");
  H.takeover("#take", rr - 1.0, { x: 960, y: 640 });
  sfx("swell", rr - 1.2, 0.8);
  sfx("hit", rr - 1.0, 0.8); sfx("@music", rr - 1.0, BLOCK(16));
  tl.fromTo("#take .glow", { scale: 0.7 }, { scale: 1, duration: 1.6, ease: "hl.out" }, rr - 1.0);
  tl.fromTo("#take .rg", { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6, ease: "hl.out", stagger: 0.08 }, rr - 0.9);
  tl.set(["#art", "#chrome", "#t-r2"], { autoAlpha: 0 }, rr + 0.4);
  gsap.set(["#ret .rc > *"], { autoAlpha: 0 });
  H.rise("#t-ret .kk .ml > span", rr);
  H.lines("#t-ret .tt", rr + 0.1);
  ["boit", "volume", "précède"].forEach((w, k) => {
    const t = cue("retenir", 1, w) - 0.2, rc = `#ret .rc:nth-child(${k + 1})`;
    H.enter(`${rc} .n, ${rc} .w`, cue("retenir", 0, "l'ordre") + k * 0.3, { y: 24, stagger: 0.06 });
    tl.set(`${rc} .ret-rule`, { autoAlpha: 1 }, t + 0.2);
    tl.fromTo(`${rc} .ret-rule`, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "hl.mark" }, t + 0.2);
    H.enter(`${rc} .d`, t + 0.35, { y: 16 });
    sfx("pop", t, 0.5);
  });

  /* =================== END CARD =================== */
  const en0 = start("cta");
  H.sink("#t-ret .kk .ml > span", en0 - 0.6);
  H.linesOut("#t-ret .tt", en0 - 0.6);
  H.exit(["#ret .rc > *"], en0 - 0.6, { y: -16, stagger: 0.02 });
  H.enter("#end-mark", en0 - 0.05, { y: 40 });
  sfx("hit", en0 - 0.05, 0.6);
  tl.fromTo("#end-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "hl.mark" }, cue("cta", 0, "modèle"));
  H.rise("#end-f .ml:nth-child(1) > span", cue("cta", 0, "modèle"));
  H.rise("#end-f .ml:nth-child(2) > span", cue("cta", 0, "l'article"));
  H.rise("#end-f .ml:nth-child(3) > span", cue("cta", 0, "pratiquer"));
  H.rise("#end-f .ml:nth-child(4) > span", cue("cta", 0, "formation") + 0.15);
  H.rise("#end-f .ml:nth-child(5) > span", cue("cta", 0, "essentiels"));

  window.__timelines["main"] = tl;
});
