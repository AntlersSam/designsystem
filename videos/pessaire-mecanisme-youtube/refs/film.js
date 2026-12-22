      document.fonts.ready.then(() => {
        const tl = gsap.timeline({ paused: true });
        const H = HL;
        H.use(tl);
        const { cue, start, end } = H;
        const $ = (s) => document.querySelector(s);
        const $$ = (s) => gsap.utils.toArray(s);
        const title = H.titles();
        const NS = "http://www.w3.org/2000/svg";
        const VIOLET = "#7a29ff", DEEP = "#290a5c", SOFT = "#d2baf7", TINT = "#ede8f7", INK3 = "#999999", LINE = "#ababab", INK2 = "#262023";
        const mk = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
        const txt = (p, x, y, s, o = {}) => { const e = mk(p, "text", { x, y, "text-anchor": o.anchor || "middle", "font-size": o.size || 40,
          fill: o.color || "#000", "font-family": "HL Display, sans-serif", "font-weight": o.weight || 500 });
          String(s).split("\n").forEach((r, i) => { const t = mk(e, "tspan", { x, dy: i ? (o.size || 40) * 1.14 : 0 }); t.textContent = r; }); return e; };

        /* ---------- sound design: cues collected here, mixed after render ---------- */
        const SFX = (window.HL_SFX = []);
        const sfx = (n, t, g = 1) => SFX.push([n, +t.toFixed(3), g]);
        const T = (id, t) => { title(id, t); sfx("whoosh", t - 0.35, 0.35); };
        const M = (sel, t) => { H.mark(sel, t); sfx("marker", t, 0.5); };
        const IN = (sel, t, o = {}) => { H.enter(sel, t, { y: 20, ...o }); sfx("pop", t, 0.4); };
        const OUT = (sel, t) => H.exit(sel, t, { y: -12 });
        const NOTE = (sel, t) => { tl.set(sel, { autoAlpha: 1 }, t); H.note(sel, t); sfx("marker", t, 0.35); };
        const NOTEOUT = (sel, t) => { H.noteOut(sel, t); tl.set(sel, { autoAlpha: 0 }, t + 0.9); };
        const TC = (id, s) => { title(null, s - 0.9); T(id, s); };
        const W = (clip, k, w, nth = 1) => cue(clip, k, w, nth);

        /* ---------- music: sections restart on each card (103.36 BPM, 4-bar blocks of 9.288 s from 0.60 s) ---------- */
        const BLOCK = (k) => +(0.6 + k * 9.288).toFixed(3);
        sfx("@music", 0, 0);
        gsap.set(".card", { autoAlpha: 0 });
        function CARD(sel, s, block, art = true) {
          const el = $(sel), t = s - 2.6;
          tl.set(el, { autoAlpha: 1, yPercent: 0 }, t);
          tl.fromTo(el, { clipPath: "circle(0px at 960px 540px)" }, { clipPath: "circle(1150px at 960px 540px)", duration: 0.55, ease: "hl.cam", immediateRender: false }, t);
          tl.fromTo(el.querySelector(".glow"), { scale: 0.7 }, { scale: 1, duration: 1.3, ease: "hl.out", immediateRender: false }, t);
          tl.fromTo(el.querySelectorAll(".rg"), { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.3, ease: "hl.out", stagger: 0.07, immediateRender: false }, t + 0.05);
          const logo = el.querySelector(".cd-logo"), ttl = el.querySelector(".cd-t");
          if (logo) H.enter(logo, t + 0.12, { y: 30 });
          H.enter(el.querySelector(".pill"), t + 0.45, { y: 24 });
          if (ttl) H.lines(ttl, t + 0.5);
          tl.to(el, { yPercent: -100, duration: 0.42, ease: "power3.in" }, s - 0.5);
          tl.set(el, { autoAlpha: 0 }, s - 0.06);
          if (art) { tl.set("#art", { autoAlpha: 0 }, t + 0.4); tl.to("#art", { autoAlpha: 1, duration: 0.15, ease: "hl.mark" }, s - 0.2); }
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
        gsap.set("#cam", { transformOrigin: "0 0" });
        const camTo = ([bx, by], s) => ({ x: 800 - s * bx, y: 360 - s * by, scale: s });
        const CAM = (pt, s, t, d = 1.4) => { tl.to("#cam", { ...camTo(pt, s), duration: d, ease: "hl.cam" }, t); sfx("whoosh", t, 0.4); };
        const CAMBACK = (t, d = 1.3) => { tl.to("#cam", { x: 0, y: 0, scale: 1, duration: d, ease: "hl.cam" }, t); sfx("whoosh", t, 0.4); };

        /* =================== the living pelvis (local extension: devices, ligaments, hiatus, axis, kink) =================== */
        const P = HLA.pelvis($("#pv-wrap"), { prefix: "pv" });
        const KS = 1600 / 1867, VX = -40, VY = 150;
        const toBoard = ([x, y]) => [(x - VX) * KS, (y - VY) * KS];
        const snap = (st) => { const keep = { ...P.s }; Object.assign(P.s, st); P.draw(); const g = JSON.parse(JSON.stringify(P.geom)); Object.assign(P.s, keep); P.draw(); return g; };
        const G0 = snap({});
        const GD = snap({ cysto: 0.8, hystero: 0.35, vert: 1 });
        const GK = snap({ cysto: 1, kink: 1 });
        const S = H.state(P.s, P.draw);
        const lbBl = P.label("bladder");
        const lbUt = P.label("uterus", "Utérus", { at: [350, 350], anchor: "end", to: "fundus" });
        const lbUt0 = P.label("uterus", "Utérus", { at: [856, 330], anchor: "start", to: "fundus" });
        const lbRe = P.label("rectum", "Rectum", { at: [856, 300], anchor: "start", to: [712, 400] });
        const lbVa = P.label("vagina", "Vagin", { at: [306, 942], to: "vagina" });
        const lbFl = P.label("floor", "Plancher\npelvien", { at: [856, 690], anchor: "start", color: VIOLET, to: "floor" });
        const lbPu = P.label("pubis", "Pubis", { at: [196, 716], anchor: "end", to: [232, 700] });
        const lbSa = P.label("sacrum", "Sacrum", { at: [856, 420], anchor: "start", to: [812, 430] });
        const lbHi = P.label("hiatus", "Fente urogénitale", { at: [520, 962], color: DEEP, to: "hiatus" });
        const lbUS = P.label("lig", "Utéro-sacrés", { at: [856, 560], anchor: "start", color: VIOLET, to: "lig_us" });
        const lbCA = P.label("lig", "Cardinaux", { at: [856, 440], anchor: "start", color: VIOLET, to: "lig_ca" });
        const lbPV = P.label("lig", "Pubo-vésicaux", { at: [190, 935], color: VIOLET, to: "lig_pv" });
        const lbUr = P.label("urethra", "Urètre", { at: [262, 912], to: "urethra" });
        const lbKi = P.label("kinkm", "Coude", { at: [176, 760], anchor: "end", color: DEEP, to: "kink" });
        const lbDe = P.label("dev", "Pessaire", { at: [856, 640], anchor: "start", color: VIOLET, to: "O" });
        const lbFil = P.label("fil", "Fil", { at: [176, 860], anchor: "end", to: "fil" });
        const lbBu = P.label("butee", "Butée", { at: [856, 600], anchor: "start", color: DEEP, to: "butee" });
        const LBL = [lbBl, lbUt, lbUt0, lbRe, lbVa, lbFl, lbPu, lbSa, lbHi, lbUS, lbCA, lbPV, lbUr, lbKi, lbDe, lbFil, lbBu];
        const PIN = (lb, t) => IN(lb, t, { y: 10 });
        const POUT = (lb, t) => H.exit(lb, t, { y: 0 });

        /* =================== the balance (board 1) =================== */
        const bs = $("#ba-svg");
        const PX = 800, PY = 250, ARM = 470, HANG = 170;
        mk(bs, "path", { d: `M${PX} ${PY} L${PX} 650 M${PX - 120} 650 L${PX + 120} 650`, stroke: LINE, "stroke-width": 10, "stroke-linecap": "round", fill: "none" });
        mk(bs, "path", { d: `M${PX - 34} ${PY + 50} L${PX} ${PY - 6} L${PX + 34} ${PY + 50} Z`, fill: "#fff", stroke: LINE, "stroke-width": 6, "stroke-linejoin": "round" });
        const beam = mk(bs, "path", { stroke: INK2, "stroke-width": 12, "stroke-linecap": "round", fill: "none" });
        const plate = (col) => ({ str: mk(bs, "path", { stroke: LINE, "stroke-width": 4, fill: "none" }), pl: mk(bs, "path", { fill: "#fff", stroke: col, "stroke-width": 8, "stroke-linecap": "round" }) });
        const PL = plate(DEEP), PR = plate(VIOLET);
        const arrows = (col, n) => Array.from({ length: n }, () => [mk(bs, "path", { stroke: col, "stroke-width": 10, "stroke-linecap": "round", fill: "none" }), mk(bs, "path", { stroke: col, "stroke-width": 10, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" })]);
        const AL = arrows(DEEP, 2), AR = arrows(VIOLET, 2);
        const tL1 = txt(bs, 0, 0, "Pression abdominale", { size: 44, color: DEEP }), tL2 = txt(bs, 0, 0, "Gravité", { size: 44, color: DEEP });
        const tR1 = txt(bs, 0, 0, "Forces de soutien", { size: 44, color: VIOLET });
        const tok = mk(bs, "ellipse", { rx: 52, ry: 16, fill: "none", stroke: VIOLET, "stroke-width": 11 });
        const tokL = txt(bs, 0, 0, "Pessaire", { size: 40, color: VIOLET, anchor: "start" });
        const B = { tilt: 0, al: 0, ar: 0, tok: 0 };
        const drawB = () => {
          const a = (B.tilt * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
          const L = [PX - ARM * c, PY + ARM * s], R = [PX + ARM * c, PY - ARM * s];
          beam.setAttribute("d", `M${L[0].toFixed(1)} ${L[1].toFixed(1)} L${R[0].toFixed(1)} ${R[1].toFixed(1)}`);
          [[PL, L], [PR, R]].forEach(([p, e]) => {
            const y = e[1] + HANG;
            p.str.setAttribute("d", `M${(e[0] - 130).toFixed(1)} ${y.toFixed(1)} L${e[0].toFixed(1)} ${e[1].toFixed(1)} L${(e[0] + 130).toFixed(1)} ${y.toFixed(1)}`);
            p.pl.setAttribute("d", `M${(e[0] - 150).toFixed(1)} ${y.toFixed(1)} Q${e[0].toFixed(1)} ${(y + 60).toFixed(1)} ${(e[0] + 150).toFixed(1)} ${y.toFixed(1)} Z`);
          });
          const yl = L[1] + HANG, yr = R[1] + HANG;
          AL.forEach(([l, h], i) => { const x = L[0] + (i ? 50 : -50), y0 = yl - 150, y1 = yl - 20 - 10 * (1 - B.al);
            l.setAttribute("d", `M${x.toFixed(1)} ${y0.toFixed(1)} L${x.toFixed(1)} ${y1.toFixed(1)}`); h.setAttribute("d", `M${(x - 18).toFixed(1)} ${(y1 - 22).toFixed(1)} L${x.toFixed(1)} ${(y1 + 2).toFixed(1)} L${(x + 18).toFixed(1)} ${(y1 - 22).toFixed(1)}`); });
          AR.forEach(([l, h], i) => { const x = R[0] + (i ? 50 : -50), y0 = yr - 20, y1 = yr - 150;
            l.setAttribute("d", `M${x.toFixed(1)} ${y0.toFixed(1)} L${x.toFixed(1)} ${y1.toFixed(1)}`); h.setAttribute("d", `M${(x - 18).toFixed(1)} ${(y1 + 22).toFixed(1)} L${x.toFixed(1)} ${(y1 - 2).toFixed(1)} L${(x + 18).toFixed(1)} ${(y1 + 22).toFixed(1)}`); });
          const st = (e, x, y) => { e.setAttribute("x", x.toFixed(1)); e.setAttribute("y", y.toFixed(1)); e.querySelectorAll("tspan").forEach((t) => t.setAttribute("x", x.toFixed(1))); };
          st(tL1, L[0], yl + 100); st(tL2, L[0], yl + 152); st(tR1, R[0], yr + 100);
          const ty = lerp(yr - 300, yr + 2, B.tok);
          tok.setAttribute("cx", R[0].toFixed(1)); tok.setAttribute("cy", ty.toFixed(1));
          st(tokL, R[0] + 178, ty + 14);
        };
        const lerp = (a, b, k) => a + (b - a) * k;
        const SB = H.state(B, drawB);

        /* =================== Cochrane piles (board 3) =================== */
        const coS = $("#co-svg"), piles = [];
        for (let i = 0; i < 4; i++) { const g = mk(coS, "g"); for (let k = 4; k >= 0; k--) mk(g, "rect", { x: 40 + i * 175 + k * 8, y: 170 - k * 8, width: 120, height: 150, rx: 6, fill: "#ffffff", stroke: k ? "#d1d5db" : LINE, "stroke-width": 3 }); piles.push(g); }
        const coT = piles.map((g, i) => txt(coS, 100 + i * 175 + 16, 370, `Essai ${i + 1}`, { size: 32, color: INK2, weight: 400 }));

        /* ---------- initial states ---------- */
        gsap.set("#cam", { x: 236 });
        const GDb = toBoard(GD.O);
        const IX = 160 + 236 + GDb[0], IY = 290 + GDb[1];
        gsap.set("#art", { clipPath: `circle(0px at ${IX}px ${IY}px)` });
        gsap.set("#ring", { left: IX - 350, top: IY - 350 });
        gsap.set([".h0", "#ring", "#chrome .mark", "#chrome .chapter span", ".nbox", "#hk-cube", "#hk-p", ...piles, ...coT, tok, tokL, tL1, tL2, tR1, ...AL.flat(), ...AR.flat()], { autoAlpha: 0 });
        gsap.set(["#hk-stack .ml:nth-child(2) > span"], { autoAlpha: 0 });

        /* =================== COLD OPEN =================== */
        sfx("hit", 0.25, 0.45);
        M("#hk-age", W("ouverture", 0, "soixante"));
        H.rise("#hk-stack .ml:nth-child(2) > span", W("ouverture", 0, "sensation")); sfx("pop", W("ouverture", 0, "sensation"), 0.5);
        M("#hk-bv", W("ouverture", 0, "boule"));
        const tCu = W("ouverture", 0, "cube");
        tl.fromTo("#hk-cube", { autoAlpha: 0, scale: 0.6, rotation: -8, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: "hl.out", immediateRender: false }, tCu - 0.3);
        sfx("pop", tCu - 0.3, 0.6);
        IN("#hk-p", tCu, { y: 14 });
        const h1 = start("ouverture", 1);
        H.sink("#hk-stack .ml > span", h1 - 0.5, { stagger: 0.05, d: 0.4 });
        H.exit(["#hk-cube", "#hk-p"], h1 - 0.3, { y: 0 });
        // iris: the window opens on the cut, centred on the device
        S.set({ cysto: 0.8, hystero: 0.35, vert: 1, cube: 0 }, 0);
        tl.set("#ring", { autoAlpha: 1 }, h1 - 0.2);
        tl.fromTo("#ring", { scale: 0 }, { scale: 0.45, duration: 1.2, ease: "hl.cam", immediateRender: false }, h1 - 0.2);
        H.iris("#art", h1 - 0.2, { x: IX, y: IY, to: 160 });
        H.iris("#art", h1 + 1.1, { x: IX, y: IY, from: 160, to: 1700, d: 1.3 });
        tl.to("#ring", { scale: 3.5, autoAlpha: 0, duration: 1.1, ease: "hl.cam" }, h1 + 1.1);
        sfx("whoosh", h1 - 0.2, 0.6);
        T("t-hk1", h1 + 0.2);
        S.to({ cube: 1 }, W("ouverture", 1, "objet"), 0.7, "hl.out"); sfx("pop", W("ouverture", 1, "objet"), 0.5);
        M("#t-hk1 .hl", W("ouverture", 1, "centimètres"));
        P.focus(tl, ["bladder", "uterus"], W("ouverture", 1, "vessie"), { dim: 0.7 });
        PIN(lbBl, W("ouverture", 1, "vessie")); PIN(lbUt0, W("ouverture", 1, "utérus"));
        S.to({ press: 1 }, W("ouverture", 1, "descend") - 0.1, 0.6, "hl.out"); sfx("pulse", W("ouverture", 1, "descend"), 0.5);
        const h2 = start("ouverture", 2);
        T("t-hk2", h2);
        POUT([lbBl, lbUt0], h2 + 0.2);
        S.to({ press: 0 }, h2 + 0.2, 0.6, "hl.mark");
        P.focus(tl, ["vagina"], h2 + 0.2, { dim: 0.7 });
        S.to({ hold: 1, vert: 0 }, W("ouverture", 2, "soutien") - 0.2, 1.2, "hl.cam"); sfx("whoosh", W("ouverture", 2, "soutien"), 0.4);
        M("#t-hk2 .hl", W("ouverture", 2, "soutien"));

        /* =================== BRAND + PLAN =================== */
        const p0 = start("plan");
        CARD("#cd-id", p0, 2, false);
        TC("t-plan", p0);
        tl.set("#art", { autoAlpha: 0 }, p0 - 2.2);
        tl.set("#cam", { x: 0, y: 0, scale: 1 }, p0 - 2.2);
        tl.set("#hook", { autoAlpha: 0 }, p0 - 2.2);
        ["deux", "forces", "combler", "soutenir", "l'incontinence"].forEach((w, i) => {
          const t = W("plan", 0, w);
          H.rise($$("#plan-list .row")[i].querySelectorAll(".ml > span"), t, { stagger: 0.06 });
          sfx("pop", t, 0.4);
        });
        H.sink("#plan-list .ml > span", end("plan") - 0.1, { stagger: 0.03 });

        /* =================== CH 01 · DEUX SYSTÈMES =================== */
        const a0 = start("ch1-soutien");
        CARD("#cd-01", a0, 4);
        tl.set("#art", { clipPath: "circle(1700px at 960px 650px)" }, a0 - 1.0);
        tl.set("#plan", { autoAlpha: 0 }, a0 - 1.0);
        S.set({ cysto: 0, hystero: 0, vert: 0, cube: 0, hold: 0, press: 0 }, a0 - 1.0);
        P.reset(tl, a0 - 1.0, { d: 0.05 });
        TC("t-2s", a0);
        H.chapter(0, a0 - 1.2);
        H.enter("#chrome .mark", a0 + 0.3, { y: 0 });
        IN("#cap-pv", a0 + 0.6, { y: 10 });
        M("#t-2s .hl", W("ch1-soutien", 0, "complémentaires"));
        P.focus(tl, ["bladder", "uterus", "rectum", "vagina"], W("ch1-soutien", 0, "organes"), { dim: 0.6 });
        IN("#sd-2s .it:nth-child(1)", Math.min(W("ch1-soutien", 0, "deux"), a0 + 0.8));
        IN("#sd-2s .it:nth-child(2)", W("ch1-soutien", 0, "complémentaires"));
        // c1 · the floor
        const a1 = start("ch1-soutien", 1);
        T("t-pp", a1);
        OUT("#sd-2s .it", a1 - 0.4);
        const tPl = W("ch1-soutien", 1, "plancher");
        P.focus(tl, ["floor", "knot", "body"], tPl, { dim: 0.55 });
        PIN(lbFl, tPl);
        M("#t-pp .hl", tPl + 0.1);
        IN("#sd-fl .it", tPl + 0.2);
        const tPu = W("ch1-soutien", 1, "pubis");
        P.focus(tl, ["floor", "knot", "body", "pubis"], tPu, { dim: 0.55 }); PIN(lbPu, tPu);
        const tSa = W("ch1-soutien", 1, "sacrum");
        P.focus(tl, ["floor", "knot", "body", "pubis", "sacrum", "coccyx"], tSa, { dim: 0.55 }); PIN(lbSa, tSa);
        // c2 · the vaginal orifice (push-in → read → return)
        const a2 = start("ch1-soutien", 2);
        T("t-or", a2);
        POUT([lbPu, lbSa, lbFl], a2 + 0.4);
        OUT(["#sd-fl .it", "#cap-pv"], a2 - 0.4);
        const tOr = W("ch1-soutien", 2, "fente");
        S.to({ hiatus: 1 }, tOr, 0.6, "hl.mark");
        CAM(toBoard(G0.hiatus), 1.45, tOr - 0.3, 1.4);
        PIN(lbHi, tOr + 0.6);
        const tPv = W("ch1-soutien", 2, "pelvien");
        S.to({ hiatus: 0.35 }, tPv + 0.3, 0.3, "hl.mark"); S.to({ hiatus: 1 }, tPv + 0.6, 0.35, "hl.out"); sfx("pulse", tPv + 0.3, 0.35);
        S.to({ hiatus: 0.35 }, W("ch1-soutien", 2, "zone"), 0.3, "hl.mark"); S.to({ hiatus: 1 }, W("ch1-soutien", 2, "zone") + 0.3, 0.35, "hl.out");
        M("#t-or .hl", W("ch1-soutien", 2, "zone"));
        sfx("pulse", W("ch1-soutien", 2, "vulnérable"), 0.5);
        // c3 · three planes
        const a3 = start("ch1-soutien", 3);
        T("t-3p", a3);
        POUT(lbHi, a3 - 0.4);
        CAMBACK(a3 - 0.3);
        S.to({ hiatus: 0 }, a3, 0.6, "hl.mark");
        M("#t-3p .hl", W("ch1-soutien", 3, "plans"));
        IN("#sd-pl .row3:nth-child(1)", W("ch1-soutien", 3, "superficiel"));
        IN("#sd-pl .row3:nth-child(2)", W("ch1-soutien", 3, "moyen"));
        IN("#sd-pl .row3:nth-child(3)", W("ch1-soutien", 3, "profond"));
        IN("#sd-pl .pill", W("ch1-soutien", 3, "releveurs"));
        PIN(lbFl, W("ch1-soutien", 3, "releveurs"));
        tl.to(P.part("floor"), { attr: { "stroke-width": 22 }, duration: 0.5, ease: "hl.mark", yoyo: true, repeat: 1 }, W("ch1-soutien", 3, "principale"));
        // c4 · three bundles
        const a4 = start("ch1-soutien", 4);
        T("t-ea", a4);
        OUT(["#sd-pl .row3", "#sd-pl .pill"], a4 - 0.4);
        IN("#sd-ea .it", a4 + 0.2);
        M("#t-ea .hl", W("ch1-soutien", 4, "trois"));
        IN("#sd-ea .num-l:nth-child(2)", W("ch1-soutien", 4, "ilio-coccygien"));
        IN("#sd-ea .num-l:nth-child(3)", W("ch1-soutien", 4, "pubo-viscéral"));
        IN("#sd-ea .num-l:nth-child(4)", W("ch1-soutien", 4, "pubo-rectal"));
        tl.fromTo(P.part("knot"), { attr: { r: 19 } }, { attr: { r: 28 }, duration: 0.35, ease: "hl.out", yoyo: true, repeat: 1, immediateRender: false }, W("ch1-soutien", 4, "pubo-rectal")); sfx("pulse", W("ch1-soutien", 4, "pubo-rectal"), 0.4);

        /* ch1-suspension */
        const b0 = start("ch1-suspension");
        T("t-su", b0);
        OUT(["#sd-ea .it", "#sd-ea .num-l"], b0 - 0.4);
        POUT(lbFl, b0 - 0.4);
        P.focus(tl, ["bladder", "uterus", "vagina"], b0 - 0.2, { dim: 0.55 });
        M("#t-su .hl", W("ch1-suspension", 0, "suspension"));
        S.to({ lig: 1 }, W("ch1-suspension", 0, "ligaments"), 0.8, "hl.mark"); sfx("tens", W("ch1-suspension", 0, "ligaments"), 0.5);
        PIN(lbUS, W("ch1-suspension", 0, "utéro-sacrés"));
        PIN(lbCA, W("ch1-suspension", 0, "cardinaux"));
        PIN(lbPV, W("ch1-suspension", 0, "pubo-vésicaux"));
        const b1 = start("ch1-suspension", 1);
        T("t-dy", b1);
        POUT([lbUS, lbCA, lbPV], b1 - 0.4);
        IN("#sd-dy .it", W("ch1-suspension", 1, "dynamique"));
        M("#t-dy .hl", W("ch1-suspension", 1, "dynamique"));
        const tMo = W("ch1-suspension", 1, "mobilité");
        S.to({ lift: -0.5 }, tMo - 1.2, 0.9, "sine.inOut");
        S.to({ lift: 0.4 }, tMo - 0.3, 1.0, "sine.inOut");
        S.to({ lift: 0 }, tMo + 0.7, 0.9, "sine.inOut");

        /* ch1-descente */
        const c0 = start("ch1-descente");
        T("t-de", c0);
        OUT("#sd-dy .it", c0 - 0.4);
        const tDs = W("ch1-descente", 0, "descendent");
        S.to({ cysto: 0.8, hystero: 0.35, vert: 0.45, tens: 1 }, tDs, 1.6, "hl.cam"); sfx("whoosh", tDs, 0.5);
        tl.to([P.part("bladder"), P.part("uterus")], { attr: { stroke: DEEP }, duration: 0.6, ease: "hl.mark" }, tDs + 0.6);
        P.focus(tl, ["vagina"], W("ch1-descente", 0, "l'axe"), { dim: 0.7 });
        IN("#sd-de .it", tDs + 0.8);
        M("#t-de .hl", W("ch1-descente", 0, "prolapsus"));
        // c1 · factors
        const c1 = start("ch1-descente", 1);
        T("t-fa", c1);
        OUT("#sd-de .it", c1 - 0.4);
        [["l'âge", 1], ["accouchements", 2], ["ménopause", 3], ["hyperpressions", 4], ["tissu", 5]].forEach(([w, k]) =>
          IN(`#sd-fa .pill:nth-child(${k})`, W("ch1-descente", 1, w), { y: 14 }));
        M("#t-fa .hl", W("ch1-descente", 1, "cite"));
        S.to({ press: 1 }, W("ch1-descente", 1, "hyperpressions"), 0.6, "hl.out"); sfx("pulse", W("ch1-descente", 1, "hyperpressions"), 0.5);
        // c2 · more vertical, pressure on the walls
        const c2 = start("ch1-descente", 2);
        T("t-ve", c2);
        OUT("#sd-fa .pill", c2 - 0.4);
        S.to({ press: 0 }, c2 - 0.4, 0.5, "hl.mark");
        const tVe = W("ch1-descente", 2, "vertical");
        S.to({ axis: 1 }, tVe - 0.9, 0.6, "hl.mark");
        S.to({ vert: 1 }, tVe - 0.2, 1.2, "hl.cam"); sfx("whoosh", tVe, 0.4);
        IN("#sd-ve .it:nth-child(1)", tVe);
        M("#t-ve .hl", tVe + 0.1);
        const tPr = W("ch1-descente", 2, "pression");
        S.to({ wallp: 1 }, tPr, 0.7, "hl.out"); sfx("pulse", tPr, 0.5);
        IN("#sd-ve .it:nth-child(2)", tPr);
        // c3 · pressures and functions
        const c3 = start("ch1-descente", 3);
        T("t-fn", c3);
        OUT("#sd-ve .it", c3 + 0.05);
        S.to({ axis: 0, wallp: 0 }, c3 - 0.4, 0.6, "hl.mark");
        const tEf = W("ch1-descente", 3, "pressions");
        S.to({ press: 1 }, tEf, 0.6, "hl.out"); sfx("pulse", tEf, 0.5);
        IN("#sd-fn .it", tEf);
        IN("#sd-fn .pill:nth-child(1)", W("ch1-descente", 3, "urinaire"), { y: 14 });
        IN("#sd-fn .pill:nth-child(2)", W("ch1-descente", 3, "digestive"), { y: 14 });
        IN("#sd-fn .pill:nth-child(3)", W("ch1-descente", 3, "sexuelle"), { y: 14 });
        M("#t-fn .hl", W("ch1-descente", 3, "fonction"));
        // c4 · where the discomfort comes from
        const c4 = start("ch1-descente", 4);
        T("t-ge", c4);
        OUT(["#sd-fn .it", "#sd-fn .pill"], c4 - 0.4);
        S.to({ press: 0 }, c4 - 0.4, 0.5, "hl.mark");
        IN("#sd-ge .it:nth-child(1)", W("ch1-descente", 4, "statique"));
        M("#t-ge .hl", W("ch1-descente", 4, "statique"));
        const tTe = W("ch1-descente", 4, "tension");
        IN("#sd-ge .it:nth-child(2)", tTe);
        tl.fromTo(P.part("lig").querySelectorAll("path"), { attr: { "stroke-width": 6 } }, { attr: { "stroke-width": 11 }, duration: 0.45, ease: "hl.out", yoyo: true, repeat: 1, immediateRender: false }, tTe); sfx("tens", tTe, 0.5);
        const tCo = W("ch1-descente", 4, "compression");
        IN("#sd-ge .it:nth-child(3)", tCo);
        S.to({ wallp: 1 }, tCo, 0.6, "hl.out");
        // c5 · POP-Q pointer
        const c5 = start("ch1-descente", 5);
        T("t-pq", c5);
        OUT("#sd-ge .it", c5 - 0.4);
        S.to({ wallp: 0 }, c5 - 0.4, 0.5, "hl.mark");
        P.focus(tl, ["bladder", "uterus", "vagina"], W("ch1-descente", 5, "descente"), { dim: 0.6 });
        IN("#sd-pq .pill", W("ch1-descente", 5, "POP-Q") - 0.8);
        IN("#sd-pq .it", W("ch1-descente", 5, "POP-Q") - 0.5);
        M("#t-pq .hl", W("ch1-descente", 5, "vidéo"));
        P.reset(tl, W("ch1-descente", 5, "Haute"), { d: 0.6 });

        /* =================== CH 02 · RÉÉQUILIBRER (board 1: balance) =================== */
        const d0 = start("ch2-balance");
        CARD("#cd-02", d0, 6);
        OUT(["#sd-pq .pill", "#sd-pq .it"], d0 - 2.0);
        go(1, d0 - 1.3);
        TC("t-ba", d0);
        H.chapter(1, d0 - 1.2);
        SB.set({ tilt: 0 }, d0 - 1.0);
        M("#t-ba .hl", W("ch2-balance", 0, "balance"));
        const tPa = W("ch2-balance", 0, "pression");
        tl.set([...AL.flat()], { autoAlpha: 1 }, tPa);
        SB.to({ al: 1 }, tPa, 0.6, "hl.out");
        H.draw(AL.map((a) => a[0]), tPa, { d: 0.5 });
        IN(tL1, tPa, { y: 10 });
        IN(tL2, W("ch2-balance", 0, "gravité"), { y: 10 });
        const d1 = start("ch2-balance", 1);
        T("t-ba2", d1);
        const tFo = W("ch2-balance", 1, "forces");
        tl.set([...AR.flat()], { autoAlpha: 1 }, tFo);
        H.draw(AR.map((a) => a[0]), tFo, { d: 0.5 });
        IN(tR1, tFo, { y: 10 });
        M("#t-ba2 .hl", W("ch2-balance", 1, "soutien"));
        const d2 = start("ch2-balance", 2);
        T("t-ba3", d2);
        const tPe = W("ch2-balance", 2, "penche");
        SB.to({ tilt: 11 }, tPe - 0.2, 1.3, "power2.out"); sfx("drop", tPe, 0.6);
        M("#t-ba3 .hl", tPe);
        const d3 = start("ch2-balance", 3);
        T("t-ba4", d3);
        const tPs = W("ch2-balance", 3, "pessaire");
        tl.set([tok, tokL], { autoAlpha: 1 }, tPs);
        SB.to({ tok: 1 }, tPs, 0.8, "power2.in"); sfx("pop", tPs + 0.8, 0.6);
        const tEq = W("ch2-balance", 3, "rétablit");
        SB.to({ tilt: 0 }, Math.max(tEq, tPs + 0.9), 1.4, "hl.cam"); sfx("whoosh", tEq, 0.5);
        M("#t-ba4 .hl", W("ch2-balance", 3, "l'équilibre"));

        /* ch2-actions (back to the pelvis) */
        const e0 = start("ch2-actions");
        S.set({ cysto: 0.8, hystero: 0.35, vert: 1, tens: 1, lig: 1, ring: 0, hold: 0 }, e0 - 1.2);
        P.reset(tl, e0 - 1.2, { d: 0.05 });
        go(0, e0 - 0.9);
        T("t-ac1", e0);
        IN("#sd-ac .num-l:nth-child(1)", W("ch2-actions", 0, "appui"));
        const tRi = W("ch2-actions", 0, "appui");
        S.to({ ring: 1 }, tRi, 0.8, "hl.out"); sfx("pop", tRi, 0.6);
        PIN(lbDe, tRi + 0.4);
        P.focus(tl, ["vagina"], W("ch2-actions", 0, "paroi"), { dim: 0.6 });
        P.focus(tl, ["vagina", "floor", "knot"], W("ch2-actions", 0, "releveurs"), { dim: 0.6 });
        S.to({ walls: 1 }, W("ch2-actions", 0, "releveurs"), 0.6, "hl.out");
        M("#t-ac1 .hl", W("ch2-actions", 0, "d'ancrage"));
        const e1 = start("ch2-actions", 1);
        T("t-ac2", e1);
        S.to({ walls: 0 }, e1 - 0.4, 0.4, "hl.mark");
        const tRm = W("ch2-actions", 1, "remontent");
        S.to({ hold: 1, vert: 0 }, tRm - 0.1, 1.4, "hl.cam"); sfx("whoosh", tRm, 0.5);
        P.focus(tl, ["bladder", "uterus", "vagina"], tRm, { dim: 0.6 });
        IN("#sd-ac .num-l:nth-child(2)", tRm);
        M("#t-ac2 .hl", tRm + 0.1);
        P.focus(tl, ["bladder", "uterus"], W("ch2-actions", 1, "descente"), { dim: 0.6 });
        tl.fromTo(P.part("devS"), { opacity: 1 }, { opacity: 0.4, duration: 0.3, ease: "hl.mark", yoyo: true, repeat: 1, immediateRender: false }, W("ch2-actions", 1, "diminue"));
        const e2 = start("ch2-actions", 2);
        T("t-ac3", e2);
        const tDt = W("ch2-actions", 2, "détend");
        S.to({ tens: 0 }, tDt, 1.0, "hl.mark"); sfx("swell", tDt, 0.4);
        P.focus(tl, ["bladder", "uterus", "floor", "knot"], W("ch2-actions", 2, "muscles"), { dim: 0.6 });
        IN("#sd-ac .num-l:nth-child(3)", W("ch2-actions", 2, "soulage"));
        M("#t-ac3 .hl", W("ch2-actions", 2, "sollicités"));
        const e3 = start("ch2-actions", 3);
        T("t-ac4", e3);
        P.focus(tl, ["urethra", "bladder"], e3, { dim: 0.6 });
        PIN(lbUr, W("ch2-actions", 3, "incontinences"));
        IN("#sd-ac .num-l:nth-child(4)", W("ch2-actions", 3, "incontinences"));
        M("#t-ac4 .hl", W("ch2-actions", 3, "d'effort"));

        /* ch2-limite: the guide's summary (board 2) */
        const f0 = start("ch2-limite");
        POUT([lbDe, lbUr], f0 - 0.6);
        go(2, f0 - 0.6);
        T("t-li1", f0);
        OUT("#sd-ac .num-l", f0 - 1.0);
        IN("#qt1", W("ch2-limite", 0, "guérit"));
        H.strike("#qt1", W("ch2-limite", 0, "l'anatomie") + 0.4); sfx("marker", W("ch2-limite", 0, "l'anatomie") + 0.4, 0.4);
        IN("#qt2", W("ch2-limite", 0, "restaure"));
        M("#t-li1 .hl", W("ch2-limite", 0, "fonction"));
        IN("#qt3", W("ch2-limite", 0, "diminuant"));
        IN("#qt4", W("ch2-limite", 0, "fonction"));
        const f1 = start("ch2-limite", 1);
        T("t-li2", f1);
        H.fade(["#qt1", "#qt3", "#qt4"], f1, 0.3);
        NOTE("#nt-mo", W("ch2-limite", 1, "limite"));
        M("#t-li2 .hl", W("ch2-limite", 1, "modèle"));
        H.fade("#qt2", W("ch2-limite", 1, "biomécanique"), 0.3);
        // Cochrane (board 3)
        const f2 = start("ch2-limite", 2);
        NOTEOUT("#nt-mo", f2 - 0.7);
        go(3, f2 - 0.4);
        T("t-co1", f2);
        IN("#co-head", W("ch2-limite", 2, "cochrane"));
        M("#t-co1 .hl", W("ch2-limite", 2, "deux"));
        const tQe = W("ch2-limite", 2, "quatre");
        tl.fromTo(piles, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "hl.out", stagger: 0.12, immediateRender: false }, tQe); sfx("pop", tQe, 0.4);
        tl.fromTo(coT, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "hl.out", stagger: 0.12, immediateRender: false }, tQe + 0.2);
        const tQc = W("ch2-limite", 2, "cent");
        IN(["#co-n", "#co-nc"], tQc - 0.3); H.count("#co-n", 478, tQc - 0.3, { d: 1.2 });
        const f3 = start("ch2-limite", 3);
        T("t-co2", f3);
        IN("#co-res .it", W("ch2-limite", 3, "incertaine"));
        M("#t-co2 .hl", W("ch2-limite", 3, "incertaine"));
        IN("#co-res .pill", W("ch2-limite", 3, "très"));
        tl.to(piles, { opacity: 0.5, duration: 0.5, ease: "hl.mark", stagger: 0.06 }, W("ch2-limite", 3, "faible"));

        /* =================== CH 03 · COMBLER =================== */
        const g0 = start("ch3-principe");
        CARD("#cd-03", g0, 8);
        go(4, g0 - 1.3);
        TC("t-lo", g0);
        H.chapter(2, g0 - 1.2);
        const tCb = W("ch3-principe", 0, "combler");
        IN(["#col-a .ch", "#col-a .cs"], tCb, { stagger: 0.08 });
        tl.set("#col-a .rule", { autoAlpha: 1 }, tCb + 0.2); tl.fromTo("#col-a .rule", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "hl.mark", immediateRender: false }, tCb + 0.2);
        const tSo = W("ch3-principe", 0, "soutenir");
        IN(["#col-b .ch", "#col-b .cs"], tSo, { stagger: 0.08 });
        tl.set("#col-b .rule", { autoAlpha: 1 }, tSo + 0.2); tl.fromTo("#col-b .rule", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "hl.mark", immediateRender: false }, tSo + 0.2);
        M("#t-lo .hl", W("ch3-principe", 0, "logiques"));
        // c1 · filling: back to the pelvis
        const g1 = start("ch3-principe", 1);
        S.set({ ring: 0, hold: 0, cysto: 0.8, hystero: 0.35, vert: 1, tens: 0.6, lig: 0 }, g1 - 1.0);
        P.reset(tl, g1 - 1.0, { d: 0.05 });
        go(0, g1 - 0.7);
        T("t-cb", g1);
        tl.to(["#col-a .ch", "#col-a .cs", "#col-a .rule", "#col-b .ch", "#col-b .cs", "#col-b .rule"], { autoAlpha: 0, duration: 0.3 }, g1 + 0.7);
        const tOc = W("ch3-principe", 1, "occupent");
        S.to({ blob: 1 }, tOc, 1.0, "hl.out"); sfx("swell", tOc, 0.5);
        IN("#sd-cb .it:nth-child(1)", tOc);
        M("#t-cb .hl", W("ch3-principe", 1, "l'espace"));
        const tVo = W("ch3-principe", 1, "volume");
        S.to({ hold: 1, vert: 0 }, W("ch3-principe", 1, "s'opposent"), 1.3, "hl.cam"); sfx("whoosh", tVo, 0.4);
        IN("#sd-cb .it:nth-child(2)", W("ch3-principe", 1, "s'opposent"));

        /* ch3-cube */
        const sheet = (id, t) => { IN(`#${id} .pic`, t, { y: 24 }); IN(`#${id} .dn`, t + 0.12, { y: 14 }); };
        const sheetOut = (id, t) => OUT([`#${id} .pic`, `#${id} .dn`], t);
        const swap = (from, to, t) => { if (from) OUT(`${from} > *`, t - 0.4); if (to) IN(`${to} > *`, t, { stagger: 0.12 }); };
        const k0 = start("ch3-cube");
        T("t-cu1", k0);
        OUT("#sd-cb .it", k0 - 0.4);
        sheet("dv-cube", k0 + 0.1);
        const tBl = W("ch3-cube", 0, "bloc");
        S.to({ blob: 0, cube: 1 }, tBl, 0.8, "hl.cam"); sfx("pop", tBl, 0.5);
        PIN(lbDe, tBl + 0.4);
        M("#t-cu1 .hl", W("ch3-cube", 0, "cube"));
        swap(null, "#dl-cu1", W("ch3-cube", 0, "silicone"));
        tl.fromTo("#dv-cube .pic", { rotation: 0 }, { rotation: -6, duration: 0.4, ease: "hl.mark", yoyo: true, repeat: 1, transformOrigin: "50% 50%", immediateRender: false }, W("ch3-cube", 0, "creux"));
        // c1 · suction: push-in on the cube, read, return
        const k1 = start("ch3-cube", 1);
        T("t-cu2", k1);
        OUT("#dl-cu1 > *", W("ch3-cube", 1, "ventouse") - 0.4);
        IN("#dl-cu2 .it:nth-child(1)", W("ch3-cube", 1, "adhère"));
        IN("#dl-cu2 .it:nth-child(2)", W("ch3-cube", 1, "non"));
        POUT(lbDe, k1 - 0.4);
        S.to({ suction: 1 }, W("ch3-cube", 1, "ventouse"), 0.6, "hl.out"); sfx("pulse", W("ch3-cube", 1, "ventouse"), 0.5);
        M("#t-cu2 .hl", W("ch3-cube", 1, "ventouse"));
        P.focus(tl, ["vagina"], W("ch3-cube", 1, "muqueuse"), { dim: 0.6 });
        // c2 · the book: walls brought together, holds even with weak levators
        const k2b = start("ch3-cube", 2);
        T("t-cu2b", k2b);
        swap("#dl-cu2", "#dl-cu2b", W("ch3-cube", 2, "rapproche"));
        const tIns = W("ch3-cube", 2, "insuffisants");
        P.focus(tl, ["floor", "knot", "vagina"], W("ch3-cube", 2, "releveurs") - 0.3, { dim: 0.6 });
        tl.to(P.part("floor"), { attr: { "stroke-width": 8, stroke: LINE }, duration: 0.6, ease: "hl.mark" }, tIns);
        tl.to(P.part("knot"), { attr: { fill: LINE, stroke: LINE }, duration: 0.6, ease: "hl.mark" }, tIns);
        S.to({ lift: -0.6 }, tIns, 0.9, "hl.cam"); sfx("pulse", tIns, 0.4);
        M("#t-cu2b .hl", tIns);
        const k2 = start("ch3-cube", 3);
        const kr = Math.max(k2 - 0.6, tIns + 0.95); // wait for the lift tween to end (no jump)
        tl.to(P.part("floor"), { attr: { "stroke-width": 16 }, duration: 0.5, ease: "hl.mark" }, kr);
        S.to({ lift: 0 }, kr, 0.6, "hl.cam");
        P.reset(tl, kr, { d: 0.5 });
        // c3 · the string
        T("t-cu3", k2);
        S.to({ suction: 0 }, k2 - 0.6, 0.4, "hl.mark");
        swap("#dl-cu2b", "#dl-cu3", W("ch3-cube", 3, "fil"));
        tl.fromTo(P.part("dev"), { opacity: 1 }, { opacity: 0.3, duration: 0.3, ease: "hl.mark", yoyo: true, repeat: 1, immediateRender: false }, W("ch3-cube", 3, "déconseille"));
        P.focus(tl, ["vagina"], W("ch3-cube", 3, "longtemps"), { dim: 0.6 });
        PIN(lbFil, W("ch3-cube", 3, "fil"));
        M("#t-cu3 .hl", W("ch3-cube", 3, "retirer"));
        // c3 · daily, by the patient
        const k3 = start("ch3-cube", 4);
        T("t-cu4", k3);
        POUT(lbFil, k3 - 0.4);
        OUT("#dl-cu3 > *", W("ch3-cube", 4, "mis") - 0.4);
        IN("#dl-cu4 .it", W("ch3-cube", 4, "mis"));
        IN("#dl-cu4 .pill", W("ch3-cube", 4, "formée"));
        P.reset(tl, W("ch3-cube", 4, "activités"), { d: 0.5 });
        const tJo = W("ch3-cube", 4, "jour");
        S.to({ cube: 0.25 }, tJo - 0.9, 0.5, "hl.in");
        S.to({ cube: 1 }, tJo - 0.3, 0.6, "hl.out"); sfx("pop", tJo, 0.4);
        M("#t-cu4 .hl", W("ch3-cube", 4, "patiente"));
        // c4 · first line, expert position
        const k4 = start("ch3-cube", 5);
        T("t-cu5", k4);
        OUT("#dl-cu4 > *", W("ch3-cube", 5, "intention") - 0.4);
        IN("#dl-cu5 .pill", W("ch3-cube", 5, "intention"));
        IN("#dl-cu5 .it", W("ch3-cube", 5, "étude"));
        tl.fromTo("#dv-cube .pic", { rotation: 0 }, { rotation: -6, duration: 0.4, ease: "hl.mark", yoyo: true, repeat: 1, transformOrigin: "50% 50%", immediateRender: false }, W("ch3-cube", 5, "d'experts"));
        M("#t-cu5 .hl", W("ch3-cube", 5, "guide"));

        /* ch3-donut */
        const m0 = start("ch3-donut");
        OUT("#dl-cu5 > *", m0 - 0.5);
        sheetOut("dv-cube", m0 - 0.5);
        T("t-do1", m0);
        sheet("dv-donut", m0 + 0.1);
        const tAn = W("ch3-donut", 0, "anneau");
        S.to({ cube: 0, donut: 1 }, tAn, 0.9, "hl.cam"); sfx("pop", tAn, 0.5);
        M("#t-do1 .hl", W("ch3-donut", 0, "donut"));
        IN("#dl-do1 > *", W("ch3-donut", 0, "épaissi"));
        const m1 = start("ch3-donut", 1);
        T("t-do2", m1);
        swap("#dl-do1", "#dl-do2", W("ch3-donut", 1, "comprime"));
        const tCp = W("ch3-donut", 1, "comprime");
        S.to({ squeeze: 1 }, tCp, 0.7, "hl.mark");
        tl.to("#dv-donut .pic", { scaleY: 0.55, duration: 0.6, ease: "hl.mark", transformOrigin: "50% 50%" }, tCp);
        const tDp = W("ch3-donut", 1, "déploie");
        S.to({ squeeze: 0 }, tDp, 0.8, "hl.out"); sfx("swell", tDp, 0.4);
        tl.to("#dv-donut .pic", { scaleY: 1, duration: 0.8, ease: "hl.out" }, tDp);
        M("#t-do2 .hl", tDp);
        S.to({ walls: 1 }, W("ch3-donut", 1, "largement"), 0.6, "hl.out");
        const m2 = start("ch3-donut", 2);
        T("t-do3", m2);
        S.to({ walls: 0 }, m2 - 0.4, 0.4, "hl.mark");
        swap("#dl-do2", "#dl-do3", W("ch3-donut", 2, "retrait"));
        tl.to(P.part("vagina-e") || P.part("vagina"), { attr: { stroke: DEEP }, duration: 0.5, ease: "hl.mark" }, W("ch3-donut", 2, "fragiles"));
        M("#t-do3 .hl", W("ch3-donut", 2, "délicat"));

        /* ch3-gellhorn */
        const n0 = start("ch3-gellhorn");
        OUT("#dl-do3 > *", n0 - 0.5);
        sheetOut("dv-donut", n0 - 0.5);
        P.reset(tl, n0 - 0.5, { d: 0.5 });
        T("t-ge1", n0);
        sheet("dv-gell", n0 + 0.1);
        const tDi = W("ch3-gellhorn", 0, "disque");
        S.to({ donut: 0, gell: 1 }, tDi, 0.9, "hl.cam"); sfx("pop", tDi, 0.5);
        IN("#dl-ge1 .it:nth-child(1)", tDi);
        IN("#dl-ge1 .it:nth-child(2)", W("ch3-gellhorn", 0, "tige"));
        M("#t-ge1 .hl", W("ch3-gellhorn", 0, "gellhorn"));
        const n1 = start("ch3-gellhorn", 1);
        T("t-ge2", n1);
        swap("#dl-ge1", "#dl-ge2", W("ch3-gellhorn", 1, "butée") - 0.3);
        P.focus(tl, ["uterus", "vagina"], W("ch3-gellhorn", 1, "disque"), { dim: 0.6 });
        P.focus(tl, ["vagina"], W("ch3-gellhorn", 1, "tige"), { dim: 0.6 });
        const tBu = W("ch3-gellhorn", 1, "butée");
        S.to({ butee: 1 }, tBu, 0.6, "hl.out"); sfx("pulse", tBu, 0.5);
        PIN(lbBu, tBu + 0.2);
        M("#t-ge2 .hl", tBu);
        const n2 = start("ch3-gellhorn", 2);
        T("t-ge3", n2);
        POUT(lbBu, n2 - 0.4);
        OUT("#dl-ge2 > *", W("ch3-gellhorn", 2, "stabilité") - 0.4);
        IN("#dl-ge3 .it", W("ch3-gellhorn", 2, "stabilité"));
        IN("#dl-ge3 .pill", W("ch3-gellhorn", 2, "professionnel"));
        P.focus(tl, ["vagina"], W("ch3-gellhorn", 2, "pose"), { dim: 0.6 });
        M("#t-ge3 .hl", W("ch3-gellhorn", 2, "professionnel"));

        /* =================== CH 04 · SOUTENIR =================== */
        const q0 = start("ch4-anneau");
        CARD("#cd-04", q0, 11);
        OUT("#dl-ge3 > *", q0 - 2.0); sheetOut("dv-gell", q0 - 2.0);
        POUT(lbDe, q0 - 2.0);
        S.set({ gell: 0, butee: 0, hold: 0, cysto: 0.8, hystero: 0.35, vert: 1 }, q0 - 1.0);
        P.reset(tl, q0 - 1.0, { d: 0.05 });
        TC("t-an0", q0);
        H.chapter(3, q0 - 1.2);
        const tPf = W("ch4-anneau", 0, "périphérie");
        S.to({ ring: 1 }, W("ch4-anneau", 0, "s'appuient"), 0.8, "hl.out"); sfx("pop", W("ch4-anneau", 0, "s'appuient"), 0.5);
        S.to({ hold: 1, vert: 0 }, W("ch4-anneau", 0, "s'appuient") + 0.6, 1.2, "hl.cam");
        P.focus(tl, ["vagina"], tPf, { dim: 0.6 });
        M("#t-an0 .hl", tPf);
        const r1 = start("ch4-anneau", 1);
        T("t-an1", r1);
        sheet("dv-ring", r1);
        M("#t-an1 .hl", W("ch4-anneau", 1, "l'anneau"));
        const tCo2 = W("ch4-anneau", 1, "compressible");
        S.to({ squeeze: 1 }, tCo2, 0.6, "hl.mark");
        tl.to("#dv-ring .pic", { scaleY: 0.5, duration: 0.6, ease: "hl.mark", transformOrigin: "50% 50%" }, tCo2);
        const tFm = W("ch4-anneau", 1, "forme");
        S.to({ squeeze: 0 }, tFm, 0.8, "hl.out");
        tl.to("#dv-ring .pic", { scaleY: 1, duration: 0.8, ease: "hl.out" }, tFm);
        IN("#dl-an1 > *", W("ch4-anneau", 1, "tend"));
        S.to({ walls: 1 }, W("ch4-anneau", 1, "tend"), 0.7, "hl.out"); sfx("tens", W("ch4-anneau", 1, "tend"), 0.5);
        const r2 = start("ch4-anneau", 2);
        T("t-an2", r2);
        swap("#dl-an1", "#dl-an2", W("ch4-anneau", 2, "releveurs"));
        P.focus(tl, ["floor", "vagina", "knot"], W("ch4-anneau", 2, "releveurs"), { dim: 0.6 });
        M("#t-an2 .hl", W("ch4-anneau", 2, "efficaces"));
        const r3 = start("ch4-anneau", 3);
        T("t-an3", r3);
        swap("#dl-an2", "#dl-an3", W("ch4-anneau", 3, "existe"));
        const tSu = W("ch4-anneau", 3, "support");
        tl.set("#dv-rsup .pic", { autoAlpha: 0 }, r3);
        tl.to("#dv-rsup .pic", { autoAlpha: 1, duration: 0.5, ease: "hl.out" }, tSu);
        S.to({ rsup: 1 }, tSu, 0.5, "hl.out"); sfx("pop", tSu, 0.4);
        M("#t-an3 .hl", tSu);
        const tLi = W("ch4-anneau", 3, "libre");
        tl.to("#dv-rsup .pic", { autoAlpha: 0, duration: 0.5, ease: "hl.mark" }, W("ch4-anneau", 3, "sans", 2));
        S.to({ rsup: 0 }, W("ch4-anneau", 3, "sans", 2), 0.5, "hl.mark");

        /* ch4-dish */
        const s0 = start("ch4-dish");
        OUT("#dl-an3 > *", s0 - 0.5); sheetOut("dv-ring", s0 - 0.5);
        S.to({ walls: 0 }, s0 - 0.5, 0.4, "hl.mark");
        T("t-di1", s0);
        sheet("dv-dish", s0 + 0.1);
        const tDs2 = W("ch4-dish", 0, "dish");
        S.to({ ring: 0, dish: 1 }, tDs2 + 0.2, 0.9, "hl.cam"); sfx("pop", tDs2, 0.5);
        M("#t-di1 .hl", tDs2);
        IN("#dl-di1 > *", W("ch4-dish", 0, "assiette"));
        const s1 = start("ch4-dish", 1);
        T("t-di2", s1);
        swap("#dl-di1", "#dl-di2", W("ch4-dish", 1, "bouton"));
        const tUr = W("ch4-dish", 1, "l'urètre");
        P.focus(tl, ["urethra", "bladder"], tUr - 0.6, { dim: 0.6 });
        S.to({ uret: 1 }, tUr, 0.8, "hl.out"); sfx("whoosh", tUr, 0.4);
        PIN(lbUr, tUr + 0.3);
        M("#t-di2 .hl", W("ch4-dish", 1, "proximal"));

        /* ch4-hodge-gehrung */
        const u0 = start("ch4-hodge-gehrung");
        OUT("#dl-di2 > *", u0 - 0.5); sheetOut("dv-dish", u0 - 0.5);
        POUT(lbUr, u0 - 0.5);
        S.to({ uret: 0 }, u0 - 0.5, 0.4, "hl.mark");
        P.reset(tl, u0 - 0.5, { d: 0.5 });
        T("t-ho1", u0);
        sheet("dv-hodge", u0 + 0.1);
        const tRg = W("ch4-hodge-gehrung", 0, "rigide");
        S.to({ dish: 0, hodge: 1 }, tRg, 0.9, "hl.cam"); sfx("pop", tRg, 0.5);
        M("#t-ho1 .hl", W("ch4-hodge-gehrung", 0, "hodge"));
        IN("#dl-ho1 > *", W("ch4-hodge-gehrung", 0, "barre"));
        P.focus(tl, ["uterus", "vagina"], W("ch4-hodge-gehrung", 0, "col"), { dim: 0.6 });
        const u1 = start("ch4-hodge-gehrung", 1);
        T("t-ho2", u1);
        OUT("#dl-ho1 > *", u1 - 0.4);
        IN("#dl-ho2 .it:nth-child(1)", W("ch4-hodge-gehrung", 1, "vagins"));
        M("#t-ho2 .hl", W("ch4-hodge-gehrung", 1, "profonds"));
        IN("#dl-ho2 .it:nth-child(2)", W("ch4-hodge-gehrung", 1, "anneau"));
        IN("#dl-ho2 .it:nth-child(3)", W("ch4-hodge-gehrung", 1, "moins"));
        P.focus(tl, ["vagina"], W("ch4-hodge-gehrung", 1, "muqueuse"), { dim: 0.6 });
        const u2 = start("ch4-hodge-gehrung", 2);
        OUT("#dl-ho2 > *", u2 - 0.5); sheetOut("dv-hodge", u2 - 0.5);
        T("t-gh", u2);
        sheet("dv-gehr", u2 + 0.1);
        const tU = W("ch4-hodge-gehrung", 2, "forme");
        S.to({ hodge: 0, gehr: 1 }, tU, 0.9, "hl.cam"); sfx("pop", tU, 0.5);
        M("#t-gh .hl", W("ch4-hodge-gehrung", 2, "gehrung"));
        IN("#dl-gh1 .it", W("ch4-hodge-gehrung", 2, "malléable"));
        const tSv = W("ch4-hodge-gehrung", 2, "vessie");
        P.focus(tl, ["bladder", "uterus", "vagina"], tSv - 0.3, { dim: 0.6 });
        S.to({ walls: 1 }, tSv, 0.7, "hl.out"); sfx("tens", tSv, 0.4);
        IN("#dl-gh1 .pill", W("ch4-hodge-gehrung", 2, "dans"));
        // c3 · the table, back on board 4
        const u3 = start("ch4-hodge-gehrung", 3);
        go(4, u3 - 0.2);
        T("t-tb", u3);
        OUT(["#dl-gh1 > *"], u3 + 0.9); sheetOut("dv-gehr", u3 + 0.9);
        tl.set(["#col-a .ch", "#col-a .cs", "#col-a .rule", "#col-b .ch", "#col-b .cs", "#col-b .rule"], { autoAlpha: 1 }, u3 - 0.5);
        tl.fromTo("#col-a .tr", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "hl.out", stagger: 0.12, immediateRender: false }, u3 + 0.4);
        tl.fromTo("#col-b .tr", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "hl.out", stagger: 0.12, immediateRender: false }, u3 + 0.8); sfx("pop", u3 + 0.4, 0.5);
        M("#t-tb .hl", W("ch4-hodge-gehrung", 3, "professionnel"));
        tl.to([...$$("#col-a .tr").slice(0, 2), ...$$("#col-b .tr").slice(0, 2)], { opacity: 0.4, duration: 0.5, ease: "hl.mark" }, W("ch4-hodge-gehrung", 3, "gère"));

        /* =================== CH 05 · L'INCONTINENCE DÉMASQUÉE =================== */
        const v0 = start("ch5-pelote");
        CARD("#cd-05", v0, 13);
        go(0, v0 - 1.3);
        S.set({ gehr: 0, walls: 0, hold: 0, cysto: 0.4, hystero: 0, vert: 0, lig: 0, tens: 0, kink: 0 }, v0 - 1.0);
        P.reset(tl, v0 - 1.0, { d: 0.05 });
        tl.set("#cam", { x: 0, y: 0, scale: 1 }, v0 - 1.0);
        TC("t-pe1", v0);
        H.chapter(4, v0 - 1.2);
        const tCy = W("ch5-pelote", 0, "cystocèle");
        P.focus(tl, ["bladder", "urethra"], tCy - 0.2, { dim: 0.55 });
        S.to({ cysto: 1 }, tCy, 1.2, "hl.cam"); sfx("whoosh", tCy, 0.4);
        CAM(toBoard(GK.kink), 1.45, tCy + 0.6, 1.4);
        const tCd = W("ch5-pelote", 0, "couder");
        S.to({ kink: 1 }, Math.max(tCd, tCy + 1.25), 0.9, "hl.cam"); sfx("tens", tCd, 0.5);
        PIN(lbKi, W("ch5-pelote", 0, "tuyau"));
        M("#t-pe1 .hl", W("ch5-pelote", 0, "tuyau"));
        const w1 = start("ch5-pelote", 1);
        CAMBACK(w1 - 0.5);
        T("t-pe2", w1);
        IN("#sd-pe .it:nth-child(1)", W("ch5-pelote", 1, "pelote"));
        M("#t-pe2 .hl", W("ch5-pelote", 1, "pelote"));
        IN("#sd-pe .pill", W("ch5-pelote", 1, "stade"));
        const w2 = start("ch5-pelote", 2);
        T("t-pe3", w2);
        IN("#sd-pe .it:nth-child(3)", W("ch5-pelote", 2, "masquer"));
        M("#t-pe3 .hl", W("ch5-pelote", 2, "masquer"));
        tl.fromTo(P.part("kinkm"), { attr: { r: 24 } }, { attr: { r: 32 }, duration: 0.35, ease: "hl.out", yoyo: true, repeat: 1, immediateRender: false }, W("ch5-pelote", 2, "ferme")); sfx("pulse", W("ch5-pelote", 2, "ferme"), 0.5);

        /* ch5-demasque */
        const x0 = start("ch5-demasque");
        OUT(["#sd-pe .it", "#sd-pe .pill"], x0 - 0.4);
        T("t-dm1", x0);
        const tRp = W("ch5-demasque", 0, "pessaire");
        S.to({ ring: 1 }, tRp, 0.7, "hl.out"); sfx("pop", tRp, 0.5);
        PIN(lbDe, tRp + 0.3);
        const tRv = W("ch5-demasque", 0, "remonte");
        S.to({ hold: 1 }, tRv, 1.3, "hl.cam"); sfx("whoosh", tRv, 0.5);
        POUT(lbKi, tRv + 0.4);
        IN("#sd-dm .it:nth-child(1)", W("ch5-demasque", 0, "redresse"));
        M("#t-dm1 .hl", W("ch5-demasque", 0, "redresse"));
        const x1 = start("ch5-demasque", 1);
        T("t-dm2", x1);
        const tAp = W("ch5-demasque", 1, "apparaître");
        S.to({ drop: 1 }, tAp, 1.1, "power2.in"); sfx("drop", tAp + 0.3, 0.6);
        IN("#sd-dm .it:nth-child(2)", W("ch5-demasque", 1, "incontinence"));
        M("#t-dm2 .hl", W("ch5-demasque", 1, "d'effort"));
        const x2 = start("ch5-demasque", 2);
        T("t-dm3", x2);
        OUT("#sd-dm .it", x2 - 0.4);
        S.to({ drop: 0 }, x2 - 0.2, 0.4, "hl.mark");
        IN("#sd-dm2 .it:nth-child(1)", W("ch5-demasque", 2, "auteurs"));
        M("#t-dm3 .hl", W("ch5-demasque", 2, "chirurgie"));
        const x2b = start("ch5-demasque", 3);
        T("t-dm3b", x2b);
        IN("#sd-dm2 .it:nth-child(2)", W("ch5-demasque", 3, "anneau"));
        tl.fromTo(P.part("devS"), { opacity: 1 }, { opacity: 0.35, duration: 0.3, ease: "hl.mark", yoyo: true, repeat: 1, immediateRender: false }, W("ch5-demasque", 3, "anneau")); sfx("pulse", W("ch5-demasque", 3, "anneau"), 0.4);
        M("#t-dm3b .hl", W("ch5-demasque", 3, "urétral"));
        IN("#sd-dm2 .pill", W("ch5-demasque", 3, "et"));
        const x3 = start("ch5-demasque", 4);
        T("t-dm4", x3);
        OUT(["#sd-dm2 .it", "#sd-dm2 .pill"], x3 + 0.3);
        const tPo = W("ch5-demasque", 4, "poussée");
        S.to({ press: 1 }, tPo, 0.6, "hl.out"); sfx("pulse", tPo, 0.5);
        IN("#sd-dm3 .it:nth-child(1)", tPo);
        IN("#sd-dm3 .it:nth-child(2)", W("ch5-demasque", 4, "ressenti"));
        IN("#sd-dm3 .pill", W("ch5-demasque", 4, "d'uriner"));
        S.to({ drop: 1 }, W("ch5-demasque", 4, "d'uriner"), 1.0, "power2.in");
        M("#t-dm4 .hl", W("ch5-demasque", 4, "repérer"));

        /* =================== RETOUR (the cube again) =================== */
        const y0 = start("retour");
        OUT(["#sd-dm3 .it", "#sd-dm3 .pill"], y0 - 0.6);
        POUT(lbDe, y0 - 0.6);
        S.to({ press: 0, drop: 0, kink: 0 }, y0 - 0.6, 0.5, "hl.mark");
        S.to({ ring: 0 }, y0 - 0.6, 0.5, "hl.in");
        P.reset(tl, y0 - 0.6, { d: 0.5 });
        T("t-rt1", y0);
        const tCb2 = W("retour", 0, "cube");
        S.to({ cube: 1 }, tCb2, 0.8, "hl.out"); sfx("pop", tCb2, 0.6);
        PIN(lbDe, tCb2 + 0.3);
        M("#t-rt1 .hl", tCb2);
        const y1 = start("retour", 1);
        T("t-rt2", y1);
        IN("#sd-rt .it:nth-child(1)", W("retour", 1, "répare"));
        H.strike("#rt-st", W("retour", 1, "plancher")); sfx("marker", W("retour", 1, "plancher"), 0.4);
        const tCm = W("retour", 1, "comble");
        IN("#sd-rt .it:nth-child(2)", tCm);
        P.focus(tl, ["vagina"], tCm, { dim: 0.6 });
        const tVt = W("retour", 1, "ventouse");
        IN("#sd-rt .it:nth-child(3)", tVt);
        S.to({ suction: 1 }, tVt, 0.6, "hl.out"); sfx("pulse", tVt, 0.4);
        IN("#sd-rt .it:nth-child(4)", W("retour", 1, "porte"));
        M("#t-rt2 .hl", W("retour", 1, "porte"));

        /* =================== À RETENIR (takeover from the cube) =================== */
        const rn0 = start("a-retenir");
        const GCb = toBoard(snap({ cube: 1, hold: 1 }).O);
        H.takeover("#take", rn0 - 1.0, { x: 160 + GCb[0], y: 290 + GCb[1] });
        sfx("swell", rn0 - 1.2, 0.8);
        sfx("hit", rn0 - 1.0, 0.8); sfx("@music", rn0 - 1.0, BLOCK(16));
        tl.fromTo("#take .glow", { scale: 0.7 }, { scale: 1, duration: 1.6, ease: "hl.out" }, rn0 - 1.0);
        tl.fromTo("#take .rg", { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6, ease: "hl.out", stagger: 0.08 }, rn0 - 0.9);
        tl.set(["#art", "#chrome", "#t-rt2"], { autoAlpha: 0 }, rn0 - 0.3);
        gsap.set(["#ret .rc > *", "#ret-p"], { autoAlpha: 0 });
        H.rise("#t-ret .kk .ml > span", rn0 - 0.6);
        gsap.set("#ret-st", { autoAlpha: 0 });
        H.enter("#ret-st", W("a-retenir", 0, "répare") - 0.2, { y: 20 }); sfx("pop", W("a-retenir", 0, "répare") - 0.2, 0.4);
        H.strike("#ret-st", W("a-retenir", 0, "tissus:") - 0.1); sfx("marker", W("a-retenir", 0, "tissus:") - 0.1, 0.4);
        H.exit("#ret-st", W("a-retenir", 0, "forces,") + 0.2, { y: -12 });
        H.lines("#t-ret .tt", W("a-retenir", 0, "rééquilibre"));
        sfx("marker", W("a-retenir", 0, "rééquilibre"), 0.4);
        ["comblant", "soutenant"].forEach((w, k) => {
          const t = W("a-retenir", 0, w) - 0.2, rc = `#ret .rc:nth-child(${k + 1})`;
          H.enter(`${rc} .n, ${rc} .w`, t, { y: 24, stagger: 0.06 });
          tl.set(`${rc} .ret-rule`, { autoAlpha: 1 }, t + 0.2);
          tl.fromTo(`${rc} .ret-rule`, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "hl.mark" }, t + 0.2);
          H.enter(`${rc} .d`, t + 0.35, { y: 16 });
          sfx("pop", t, 0.5);
        });
        H.enter("#ret-p", W("a-retenir", 0, "mécanisme"), { y: 14 }); sfx("pop", W("a-retenir", 0, "mécanisme"), 0.4);

        /* =================== END CARD =================== */
        const en0 = start("cta");
        H.sink("#t-ret .kk .ml > span", en0 - 0.6);
        H.linesOut("#t-ret .tt", en0 - 0.6);
        H.exit(["#ret .rc > *", "#ret-p"], en0 - 0.6, { y: -16, stagger: 0.02 });
        H.enter("#end-mark", en0 - 0.05, { y: 40 });
        sfx("hit", en0 - 0.05, 0.6);
        tl.fromTo("#end-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "hl.mark" }, W("cta", 0, "guide"));
        H.rise("#end-f .k > span", W("cta", 0, "guide") - 0.1);
        H.rise("#end-f .f > span", W("cta", 0, "gyneas") - 0.6);
        H.rise("#end-f .l > span", W("cta", 0, "formation"));

        window.__timelines["main"] = tl;
      });
