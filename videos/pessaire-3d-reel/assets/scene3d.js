/* Hey Lilie — moteur 3D du film (three.js, rendu déterministe).
 * Une image = fonction pure de l'état. Chaque image est la moyenne de N passes
 * (lumière, dôme, objectif et pixel décalés) : ombres douces, occlusion et
 * profondeur de champ sans bruit d'une image à l'autre. Unités : centimètres.
 * Repère du groupe G : y = axe du vagin (0 = entrée), x = arrière, z = vers nous. */
window.HL3D = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

  /* ---------- surface nets : une SDF -> un maillage lisse ---------- */
  function mesher(sdf, R, n) {
    const h = (2 * R) / n, N = n + 1, val = new Float32Array(N * N * N), id = (i, j, k) => i + N * (j + N * k);
    for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) val[id(i, j, k)] = sdf(-R + i * h, -R + j * h, -R + k * h);
    const vid = new Int32Array(N * N * N).fill(-1), pos = [], nor = [], idx = [];
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let sx = 0, sy = 0, sz = 0, c = 0;
      const ed = (a, b, c0, d, e, f) => { const u = val[id(i + a, j + b, k + c0)], v = val[id(i + d, j + e, k + f)];
        if (u < 0 !== v < 0) { const t = u / (u - v); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c0 + (f - c0) * t; c++; } };
      for (const p of [0, 1]) for (const q of [0, 1]) { ed(0, p, q, 1, p, q); ed(p, 0, q, p, 1, q); ed(p, q, 0, p, q, 1); }
      if (!c) continue;
      let x = -R + (i + sx / c) * h, y = -R + (j + sy / c) * h, z = -R + (k + sz / c) * h, g;
      for (let it = 0; it < 2; it++) { const e = 2e-3, d = sdf(x, y, z);
        g = V(sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)).normalize();
        x -= g.x * d; y -= g.y * d; z -= g.z * d; }
      vid[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(g.x, g.y, g.z);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
    for (let k = 1; k < n; k++) for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) {
      const v = val[id(i, j, k)] < 0;
      if (v !== val[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], v);
      if (v !== val[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], v);
      if (v !== val[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], v);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  }
  const smax = (a, b, k) => { const h = clamp(0.5 + (0.5 * (a - b)) / k); return mix(b, a, h) + k * h * (1 - h); };
  /* cube : faces creusées en ventouse, percées de trous (guide) */
  const CUBE = 1.75;
  function sdCube(x, y, z) {
    const r = 0.3, q = [Math.abs(x), Math.abs(y), Math.abs(z)], w = q.map((v) => v - CUBE + r);
    let d = Math.hypot(Math.max(w[0], 0), Math.max(w[1], 0), Math.max(w[2], 0)) + Math.min(Math.max(...w), 0) - r;
    const R = 3.1, c = CUBE - 0.5 + R;
    for (let a = 0; a < 3; a++) { const p = q.slice(); p[a] -= c; d = smax(d, R - Math.hypot(...p), 0.2); }
    for (let a = 0; a < 3; a++) { const o = q.filter((_, i) => i !== a); d = smax(d, 0.3 - Math.hypot(...o), 0.12); }
    return d;
  }

  /* ---------- matières ---------- */
  const COL = { violet: 0x7a29ff, soft: 0xd2baf7, tint: 0xede8f7, deep: 0x290a5c, bright: 0xa46dff };
  const silicone = () => new T.MeshPhysicalMaterial({ color: 0x6f1dff, roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 2.2, side: T.DoubleSide });
  const clay = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, side: T.DoubleSide, ...o });

  function lathe(pts, seg = 96) {
    const c = new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], 0)), false, "centripetal");
    return new T.LatheGeometry(c.getPoints(160).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), seg);
  }

  function create(canvas, o = {}) {
    const W = 1080, H = 1920, N = o.samples || 12;
    const gl = new T.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    gl.setSize(W, H, false); gl.setPixelRatio(1); gl.setClearColor(0, 0);
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NoToneMapping;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, W / H, 1, 200);
    scene.environment = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.38;
    scene.add(new T.HemisphereLight(0xffffff, 0xb48cff, 0.45));
    const mk = (I, size) => { const l = new T.DirectionalLight(0xffffff, I); l.castShadow = true; l.shadow.mapSize.set(size, size);
      Object.assign(l.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13, near: 1, far: 80 }); l.shadow.bias = -0.0012; l.shadow.normalBias = 0.05; l.shadow.radius = 1.5; scene.add(l, l.target); return l; };
    const key = mk(1.75, 1024), dome = mk(1.3, 768);

    const G = new T.Group(); G.rotation.z = -0.33; scene.add(G);
    const add = (g, m, p = G) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; p.add(x); return x; };

    /* ---------- utérus : poire, col vers le bas, corps basculé vers l'avant ---------- */
    const ug = lathe([[0, 0.06], [0.35, 0], [0.8, 0.06], [1.08, 0.4], [1.14, 1.1], [1.1, 1.9], [1.12, 2.7], [1.55, 3.7], [2.1, 4.8], [2.3, 5.9], [2.0, 6.9], [1.2, 7.6], [0, 7.85]]);
    { const p = ug.attributes.position, v = V(0, 0, 0);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = v.y, k = 1 - 0.18 * ss(2.4, 5, s); let x = v.x * k, z = v.z * 1.12;
        const a = 1.3 * ss(1.6, 5.2, s); let cx = 0, cy = 0; const M = 24; for (let j = 0; j < M; j++) { const q = (s * (j + 0.5)) / M, b = 1.3 * ss(1.6, 5.2, q); cx -= (Math.sin(b) * s) / M; cy += (Math.cos(b) * s) / M; }
        p.setXYZ(i, cx + x * Math.cos(a), cy + x * Math.sin(a), z); }
      ug.computeVertexNormals(); }
    const uterus = add(ug, clay(0xe6dcf6));
    const bg0 = new T.SphereGeometry(1, 80, 60), bladder = add(bg0.clone(), clay(0xe9e3f3));
    const pubis = add(new T.SphereGeometry(1, 48, 36), clay(0xf1eff5)); pubis.scale.set(0.95, 1.9, 1.5); pubis.position.set(-6.1, 2.9, -0.9); pubis.rotation.z = 0.55;

    /* ---------- vagin : demi-coque ouverte vers nous, parois calculées à chaque image ---------- */
    const NY = 130, NA = 44, TH = 0.3, row = NA + 1;
    const cg = new T.BufferGeometry(), strips = [NA + 1, NA + 1, 3, 3], cnt = (NY + 1) * strips.reduce((a, b) => a + b);
    const cp = new Float32Array(cnt * 3), cc = new Float32Array(cnt * 3), ci = [];
    { let b = 0; const cin = new T.Color(0xb795ee), cout = new T.Color(0xd9c8f6), cut = new T.Color(0xe9defb);
      strips.forEach((w, s) => { for (let j = 0; j <= NY; j++) for (let i = 0; i < w; i++) { const k = b + j * w + i, c = s === 0 ? cin : s === 1 ? cout : cut; c.toArray(cc, k * 3);
          if (j < NY && i < w - 1) ci.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); } b += (NY + 1) * w; }); }
    cg.setAttribute("position", new T.BufferAttribute(cp, 3)); cg.setAttribute("color", new T.BufferAttribute(cc, 3)); cg.setIndex(ci);
    const canal = add(cg, clay(0xffffff, { vertexColors: true, roughness: 0.5 }));

    /* ---------- releveurs : hamac, coupé au ras du plan, percé par le vagin ---------- */
    const LX = 90, LZ = 40, lg = new T.PlaneGeometry(1, 1, LX, LZ), lgB = lg.clone(), lEdge = new T.PlaneGeometry(1, 1, LX, 2);
    /* le trou suit le contour réel du vagin à chaque hauteur (texture : avant, arrière, largeur, médiane) */
    const hole = new T.DataTexture(new Float32Array((NY + 1) * 4), NY + 1, 1, T.RGBAFormat, T.FloatType), holeL = { value: 8.4 };
    const levM = clay(0xb9a5de); levM.onBeforeCompile = (s) => { s.uniforms.hole = { value: hole }; s.uniforms.holeL = holeL;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;uniform sampler2D hole;uniform float holeL;").replace("#include <clipping_planes_fragment>", "vec4 hp=texture2D(hole,vec2((clamp((vP.y+.25)/(holeL+.4),0.,1.)*130.+.5)/131.,.5));float hx=vP.x-hp.w;if(length(vec2(vP.x/0.75,vP.z/1.75))<1.0||length(vec2(hx/((hx<0.?hp.x:hp.y)+.2),vP.z/(hp.z+.2)))<1.0)discard;"); };
    const levs = [lg, lgB, lEdge].map((g) => add(g, levM));

    /* ---------- pessaires ---------- */
    const mat = { cube: silicone(), donut: silicone(), gellhorn: silicone(), ring: silicone() };
    const obj = {}, PALE = new T.Color(0xd9c9f7);
    for (const k in mat) { obj[k] = new T.Group(); G.add(obj[k]); }
    add(mesher(sdCube, 2.05, 96), mat.cube, obj.cube);
    const TU = 128, TV = 40;
    const torus = () => { const g = new T.TorusGeometry(1, 0.3, TV, TU); return g; };
    const tG = { donut: torus(), ring: torus() }; add(tG.donut, mat.donut, obj.donut); add(tG.ring, mat.ring, obj.ring);
    const shapeTorus = (g, rx, rz, r, bend) => { const p = g.attributes.position; let i = 0;
      for (let j = 0; j <= TV; j++) for (let k = 0; k <= TU; k++, i++) { const u = (k / TU) * 6.283185307, v = (j / TV) * 6.283185307, c = Math.cos(u), s = Math.sin(u);
        const nx = c * rz, nz = s * rx, l = Math.hypot(nx, nz), q = r * Math.cos(v); p.setXYZ(i, rx * c + (nx / l) * q, r * Math.sin(v) + bend * c * c, -(rz * s + (nz / l) * q)); }
      p.needsUpdate = true; g.computeVertexNormals();
      const n = g.attributes.normal; for (let j = 0; j <= TV; j++) { const a = j * (TU + 1), b = a + TU; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
      for (let k = 0; k <= TU; k++) { const b = TV * (TU + 1) + k; const x = n.getX(k) + n.getX(b), y = n.getY(k) + n.getY(b), z = n.getZ(k) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(k, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } };
    const RAD = { donut: [2.05, 1.02], ring: [2.95, 0.42] };
    /* Gellhorn : origine = face supérieure du disque, tige vers le bas */
    { const pr = [[0, -0.32], [0.9, -0.28], [1.8, -0.12], [2.35, 0.06], [2.62, 0.04], [2.74, -0.16], [2.62, -0.38], [2.2, -0.5], [1.3, -0.68], [0.7, -0.84], [0.5, -1.15], [0.46, -1.8], [0.46, -2.7], [0.5, -3.2], [0.72, -3.38], [0.84, -3.66], [0.76, -3.94], [0.42, -4.12], [0, -4.16]];
      add(lathe(pr.reverse(), 120), mat.gellhorn, obj.gellhorn); }
    /* fil de retrait du cube */
    const threadM = new T.MeshPhysicalMaterial({ color: COL.deep, roughness: 0.6 }); let thread = add(new T.BufferGeometry(), threadM);
    let urethra = add(new T.BufferGeometry(), clay(0xdcd6e8));

    /* ---------- points de contact -> forme des parois ---------- */
    const tmp = V(0, 0, 0);
    function contacts(S) {
      const out = [], push = (g, x, y, z, r) => { tmp.set(x, y, z).applyMatrix4(g.matrix); if (tmp.y > -1.2) out.push([tmp.x, tmp.y, tmp.z, r]); };
      for (const k of ["donut", "ring"]) if (S[k].on) { const [R, r] = RAD[k], q = S[k], rx = R * mix(1, 0.42, q.sq), rz = R * mix(1, 1.22, q.sq); for (let i = 0; i < 72; i++) { const u = (i / 72) * 6.2832; push(obj[k], rx * Math.cos(u), 0, rz * Math.sin(u), r * mix(1, 0.86, q.sq)); } }
      if (S.cube.on) for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i <= 16; i++) { const t = -1 + i / 8, e = CUBE - 0.3; push(obj.cube, a * e, t * e, b * e, 0.3); push(obj.cube, a * e, b * e, t * e, 0.3); push(obj.cube, t * e, a * e, b * e, 0.3); }
      if (S.gellhorn.on) { const sc = obj.gellhorn.scale.x; for (let i = 0; i < 48; i++) { const u = (i / 48) * 6.2832; push(obj.gellhorn, 2.5 * Math.cos(u), -0.2, 2.5 * Math.sin(u), 0.24); } for (let i = 0; i < 9; i++) push(obj.gellhorn, 0, -0.8 - i * 0.3, 0, 0.46 * sc); push(obj.gellhorn, 0, -3.68, 0, 0.84 * sc); }
      return out;
    }
    const prof = Array.from({ length: 5 }, () => new Float32Array(NY + 1));   // avant, arrière, largeur, ligne médiane, carrure
    function walls(S, L) {
      const [A, B, C, M, Q] = prof, pts = contacts(S), y0 = -0.25, y1 = L + 0.15;
      const cubeY = obj.cube.position.y, gap = S.cube.on ? mix(0.3, 0.02, S.suct) : 0.06;
      for (let j = 0; j <= NY; j++) { const y = mix(y0, y1, j / NY), f = y / L;
        let a = 0.3 + 0.12 * ss(0.12, 0, f), c = 1.45, top = ss(L - 2.6, L - 0.9, y);
        a = mix(a, 1.62, top); c = mix(c, 1.75, top); const cl = ss(L - 0.25, L + 0.15, y); a = mix(a, 1.15, cl); c = mix(c, 1.2, cl);
        let b = a; let m = S.desc * 0.95 * Math.exp(-(((y - 0.5 * L) / 1.6) ** 2)) + 0.12 * Math.sin(f * 3.1);
        let w = 0;
        for (const p of pts) { const d = Math.abs(y - p[1]), r = p[3], h = d < r ? Math.sqrt(r * r - d * d) : 0, u = d < r ? 0 : (d - r) / 1.15, k = Math.exp(-u * u);
          if (k < 0.02) continue; w = Math.max(w, k); const xx = (h + gap) * k;
          if (p[0] <= 0) a = Math.max(a, -p[0] * k + xx); if (p[0] >= 0) b = Math.max(b, p[0] * k + xx); c = Math.max(c, Math.abs(p[2]) * k + xx); }
        A[j] = a; B[j] = b; C[j] = c; M[j] = m * (1 - w); Q[j] = S.cube.on ? ss(2.3, 1.5, Math.abs(y - cubeY)) : 0; }
      for (let it = 0; it < 3; it++) for (const P of prof) { let pr = P[0]; for (let j = 1; j < NY; j++) { const v = P[j]; P[j] = Math.max(P === M ? -9 : 0, (pr + 2 * v + P[j + 1]) / 4); pr = v; } }
      const off = [0, 1, 2, 3].map((s) => strips.slice(0, s).reduce((x, w) => x + w, 0) * (NY + 1));
      const put = (s, j, i, x, y, z) => { const k = (off[s] + j * strips[s] + i) * 3; cp[k] = x; cp[k + 1] = y; cp[k + 2] = z; };
      for (let j = 0; j <= NY; j++) hole.image.data.set([A[j], B[j], C[j], M[j]], j * 4); hole.needsUpdate = true; holeL.value = L;
      const suck = S.cube.on ? S.suct : 0;
      for (let j = 0; j <= NY; j++) { const y = mix(y0, y1, j / NY), n = mix(1, 0.42, Q[j]), dq = clamp(1 - ((y - cubeY) / 1.5) ** 2), dim = suck * 0.42 * dq * dq * (Q[j] > 0 ? 1 : 0);
        const P = (th, e) => { const c = Math.cos(th), s = Math.sin(th), px = Math.sign(c) * Math.pow(Math.abs(c), n), pz = -Math.pow(Math.abs(s), n);
          const hx = (c < 0 ? A[j] : B[j]) + e, hz = C[j] + e, kz = clamp(1 - (pz * hz / 1.5) ** 2), kx = clamp(1 - (px * hx / 1.5) ** 2);
          return [M[j] + px * (hx - dim * kz * Math.abs(px)), y, pz * (hz - dim * kx * Math.abs(pz))]; };
        for (let i = 0; i <= NA; i++) { const th = (i / NA) * Math.PI; put(0, j, i, ...P(th, 0)); put(1, j, i, ...P(th, TH)); }
        for (const [s, th] of [[2, 0], [3, Math.PI]]) for (let i = 0; i < 3; i++) { const q = P(th, (TH * i) / 2); put(s, j, i, q[0], q[1], i === 1 ? 0.07 : 0); } }
      cg.attributes.position.needsUpdate = true; cg.computeVertexNormals();
    }
    function floor(S) {
      const f = (x, z) => 1.35 + 0.36 * x + 0.052 * (x - 0.4) ** 2 + 0.1 * z * z + S.lev * 0.55 * Math.exp(-((x / 4) ** 2)) , th = mix(0.2, 0.36, S.lev);
      [[lg, 0], [lgB, 1]].forEach(([g, s]) => { const p = g.attributes.position; let i = 0; for (let b = 0; b <= LZ; b++) for (let a = 0; a <= LX; a++, i++) { const x = mix(-5.7, 6.2, a / LX), z = (-4.2 * b) / LZ; p.setXYZ(i, x, f(x, z) - s * th, z); } p.needsUpdate = true; g.computeVertexNormals(); });
      const p = lEdge.attributes.position; let i = 0; for (let b = 0; b <= 2; b++) for (let a = 0; a <= LX; a++, i++) { const x = mix(-5.7, 6.2, a / LX); p.setXYZ(i, x, f(x, 0) - (b * th) / 2, b === 1 ? 0.09 : 0); } p.needsUpdate = true; lEdge.computeVertexNormals();
      levM.color.set(0xb9a5de).lerp(new T.Color(COL.bright), S.levHot); S._floor = f;
    }

    /* ---------- accumulation ---------- */
    const rtO = { type: T.HalfFloatType, depthBuffer: true, minFilter: T.NearestFilter, magFilter: T.NearestFilter };
    const rt = new T.WebGLRenderTarget(W, H, rtO), acc = new T.WebGLRenderTarget(W, H, { ...rtO, type: T.FloatType, depthBuffer: false });
    const qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qm = new T.Mesh(new T.PlaneGeometry(2, 2)); qs.add(qm); qm.frustumCulled = false;
    const vs = "varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
    const addM = new T.ShaderMaterial({ uniforms: { t: { value: rt.texture }, k: { value: 1 / N } }, vertexShader: vs, fragmentShader: "uniform sampler2D t;uniform float k;varying vec2 u;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(min(c.rgb,vec3(4.))*k,c.a*k);}", blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, depthTest: false, depthWrite: false });
    const outM = new T.ShaderMaterial({ uniforms: { t: { value: acc.texture } }, vertexShader: vs, depthTest: false, depthWrite: false, blending: T.NoBlending,
      fragmentShader: "uniform sampler2D t;varying vec2 u;vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}void main(){vec4 c=texture2D(t,u);float a=clamp(c.a,0.,1.);vec3 r=a>0.?c.rgb/a:vec3(0.);float p=max(r.r,max(r.g,r.b));float q=.78;if(p>q){float d=1.-q;float n=1.-d*d/(p+d-q);r*=n/p;}gl_FragColor=vec4(s(r)*a,a);}" });
    const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

    const P3 = V(0, 0, 0), tg = V(0, 0, 0), base = V(0, 0, 0), rgt = V(0, 0, 0), upv = V(0, 0, 0);
    let S = null;
    function pose(st) {
      S = st; const L = mix(8.4, 5.7, S.desc);
      for (const k in obj) { const q = S[k], g = obj[k]; g.visible = q.on; if (!q.on) continue; g.position.set(q.x || 0, q.y, q.z || 0); g.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0, "XYZ"); g.updateMatrix(); }
      for (const k of ["donut", "ring"]) if (S[k].on) { const [R, r] = RAD[k], s = S[k].sq; shapeTorus(tG[k], R * mix(1, 0.42, s), R * mix(1, 1.22, s), r * mix(1, 0.86, s), 0); }
      obj.gellhorn.scale.setScalar(1); obj.gellhorn.updateMatrix();
      walls(S, L); floor(S);
      uterus.position.set(0.12 * Math.sin(3.1), L - 1.15, 0);
      const bx = mix(-3.3, -2.5, S.desc), by = mix(6.7, 3.9, S.desc), br = mix(0.3, -0.35, S.desc), sx = mix(2.5, 2.35, S.desc), sy = mix(1.85, 2.1, S.desc);
      { const q = bg0.attributes.position, p = bladder.geometry.attributes.position, cs = Math.cos(br), sn = Math.sin(br);
        for (let i = 0; i < p.count; i++) { const u = q.getX(i) * sx, v = q.getY(i) * sy, z = q.getZ(i) * 2.3; let x = bx + u * cs - v * sn, y = by + u * sn + v * cs;
          const f = clamp((y + 0.25) / (L + 0.4)) * NY, j = Math.min(NY - 1, Math.floor(f)), k = f - j, A = mix(prof[0][j], prof[0][j + 1], k) + TH + 0.04, C = mix(prof[2][j], prof[2][j + 1], k) + TH, M = mix(prof[3][j], prof[3][j + 1], k);
          const e = Math.sqrt(clamp(1 - (z / (C + 0.8)) ** 2)), lim = M - A * e; const d = x - lim; if (d > -0.5) x = lim - 0.5 * Math.exp(-(d + 0.5) / 0.5); 
          p.setXYZ(i, x, y, z - 0.1); }
        p.needsUpdate = true; bladder.geometry.computeVertexNormals();
        const n = bladder.geometry.attributes.normal, W1 = 81; for (let j = 0; j <= 60; j++) { const a = j * W1, b = a + 80; P3.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, P3.x, P3.y, P3.z); n.setXYZ(b, P3.x, P3.y, P3.z); } }
      urethra.geometry.dispose();
      urethra.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([V(bx - 0.4, by - 1.2, 0), V(mix(-3.0, -3.3, S.desc), 2.4, 0), V(-2.2, -0.3, 0)]), 40, 0.33, 20);
      thread.visible = S.cube.on && S.thread > 0; if (thread.visible) { thread.geometry.dispose(); const b = V(0, -1.5, 0.1).applyMatrix4(obj.cube.matrix), y = b.y; const k = S.thread ?? 1;
        thread.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([V(0, -0.6, 0).applyMatrix4(obj.cube.matrix), b, V(b.x + 0.12, y - 1.4 * k, 0.25), V(b.x - 0.25, y - 3 * k, 0.35), V(b.x + 0.1, y - 4.5 * k, 0.3)]), 60, 0.075, 10); }
      for (const k in mat) mat[k].color.setHex(0x6f1dff).lerp(PALE, S[k].pale || 0);
      const an = S.anat; [uterus, bladder, pubis, canal, urethra, ...levs].forEach((m) => (m.visible = an > 0));
      scene.updateMatrixWorld(true);
      tg.set(S.cam.x, S.cam.y, S.cam.z || 0); if (S.cam.local) tg.applyMatrix4(G.matrixWorld);
      const az = S.cam.az, el = S.cam.el, d = S.cam.d; base.set(tg.x + d * Math.sin(az) * Math.cos(el), tg.y + d * Math.sin(el), tg.z + d * Math.cos(az) * Math.cos(el));
      cam.position.copy(base); cam.lookAt(tg); cam.setViewOffset(W, H, 0, -(S.cam.oy ?? 130), W, H); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    }
    function render(st) {
      pose(st); rgt.setFromMatrixColumn(cam.matrixWorld, 0); upv.setFromMatrixColumn(cam.matrixWorld, 1);
      gl.setRenderTarget(acc); gl.clear();
      for (let i = 0; i < N; i++) {
        const h = (b) => halton(i + 1, b), a = h(2) * 6.2832, r = Math.sqrt(h(3)) * (S.cam.lens ?? 0.12);
        cam.position.copy(base).addScaledVector(rgt, r * Math.cos(a)).addScaledVector(upv, r * Math.sin(a)); cam.lookAt(tg);
        cam.setViewOffset(W, H, h(5) - 0.5, -(S.cam.oy ?? 130) + h(7) - 0.5, W, H);
        key.target.position.copy(tg); dome.target.position.copy(tg); key.target.updateMatrixWorld(); dome.target.updateMatrixWorld();
        const ka = h(5) * 6.2832, kr = Math.sqrt(h(2)) * 7; key.position.set(tg.x - 15 + kr * Math.cos(ka), tg.y + 24 + kr * Math.sin(ka) * 0.5, tg.z + 26 + kr * Math.sin(ka) * 0.7);
        const u = Math.sqrt(1 - ((i + 0.5) / N) * 0.92), sn = Math.sqrt(1 - u * u), p = i * 2.39996; /* dôme orienté vers le haut et vers nous */
        P3.set(sn * Math.cos(p), u * 0.75 + sn * Math.sin(p) * -0.6, u * 0.6 + sn * Math.sin(p) * 0.75).normalize(); dome.position.copy(tg).addScaledVector(P3, 36);
        rt.scissorTest = true; rt.scissor.set(0, 0, W, H - (o.top || 0)); gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam);
        qm.material = addM; gl.autoClear = false; gl.setRenderTarget(acc); gl.render(qs, qc); gl.autoClear = true;
      }
      cam.position.copy(base); cam.lookAt(tg); cam.setViewOffset(W, H, 0, -(S.cam.oy ?? 130), W, H); cam.updateMatrixWorld();
      qm.material = outM; gl.setRenderTarget(null); gl.render(qs, qc);
    }
    /** point du repère G -> pixels de l'image */
    const project = (x, y, z) => { P3.set(x, y, z).applyMatrix4(G.matrixWorld).project(cam); return [((P3.x + 1) / 2) * W, ((1 - P3.y) / 2) * H]; };
    return { render, project, parts: { uterus, bladder }, floorY: (x, z) => S._floor(x, z) };
  }
  return { create, mix, clamp, ss };
})();
