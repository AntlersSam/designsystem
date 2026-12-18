/* Hey Lilie — local extension of HLA.caisson for this film (not in the shared kit).
 *
 * Adds a respiratory state to the abdominal pressure box:
 *   breath  0 expiration (diaphragm dome high) → 1 inspiration (dome lower and
 *           flatter, abdominal wall slightly forward)
 *   G       a dashed "ghost" of the pelvic floor: where it should be (same
 *           scale as C). Shown with autoAlpha on part("ghost").
 * C keeps the kit meaning (floor sag). This film uses:
 *   770 rest · 830 inspiration, floor relaxing and following the diaphragm
 *   712 guarded (defensive hypertonia: stays high whatever the breath)
 * 880 (failure) is never used here.
 * Same contract as the kit: { s, draw, part, parts, label, focus, reset }.
 */
window.HLB = (() => {
  const NS = "http://www.w3.org/2000/svg";
  function caisson(svg, o = {}) {
    const P = HLA.caisson(svg, { ...o, state: { C: 770, ...(o.state || {}) } });
    const s = P.s;
    if (s.breath === undefined) s.breath = 0;
    if (s.G === undefined) s.G = 830;
    const parts = P.parts;
    // the ghost floor sits just under the real floor in paint order
    const ghost = document.createElementNS(NS, "path");
    ghost.setAttribute("id", `${o.prefix ?? "cn"}-ghost`);
    ghost.setAttribute("fill", "none");
    ghost.setAttribute("stroke", "#a46dff");
    ghost.setAttribute("stroke-width", 6);
    ghost.setAttribute("stroke-dasharray", "4 18");
    ghost.setAttribute("stroke-linecap", "round");
    parts.floor.before(ghost);
    parts.ghost = ghost;
    const geom = {};
    const baseDraw = P.draw;
    function draw() {
      baseDraw();
      const b = s.breath;
      const cy = 110 + b * 90;            // dome control point: apex y 180 → 225 (flatter, lower)
      const ax = 705 + b * 22;            // belly moves forward on inspiration
      parts.dia.setAttribute("d", `M170 250 Q400 ${cy} 630 250`);
      parts.abdo.setAttribute("d", `M630 250 C${ax} 370 ${ax} 560 630 660`);
      parts.region.setAttribute("d", `M170 250 Q400 ${cy} 630 250 C${ax} 370 ${ax} 560 630 660 Q400 ${s.C} 170 660 Z`);
      ghost.setAttribute("d", `M170 660 Q400 ${s.G} 630 660`);
      geom.diaApex = [400, 125 + cy / 2];
      geom.floorApex = [400, 330 + s.C / 2];
    }
    if (window.gsap) gsap.set(ghost, { autoAlpha: 0 });
    draw();
    const label = (name, text, opts) => { const e = P.label(name, text, opts); draw(); return e; };
    return { ...P, s, draw, label, geom, part: (n) => parts[n] };
  }
  return { caisson };
})();
