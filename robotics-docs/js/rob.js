/* Rob — tiny robotics + 3D toolkit used by every lab.
   World convention: right-handed, Z up (robotics), NOT three.js' default Y up.
   All 4x4 matrices are row-major arrays of 16 numbers. Angles are radians internally. */
const Rob = (() => {
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const COL = { x: 0xff5560, y: 0x3ddc84, z: 0x5b8cff };

  /* ---------------- matrices ---------------- */
  const M = {
    I: () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
    mul(A, B) {
      const C = new Array(16).fill(0);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        let s = 0; for (let k = 0; k < 4; k++) s += A[i*4+k] * B[k*4+j]; C[i*4+j] = s;
      } return C;
    },
    mulN(...Ms) { return Ms.reduce((a, b) => M.mul(a, b)); },
    rot(ax, t) {            // Rot(axis, t)  — pure rotation operator
      const c = Math.cos(t), s = Math.sin(t);
      if (ax === 'x') return [1,0,0,0, 0,c,-s,0, 0,s,c,0, 0,0,0,1];
      if (ax === 'y') return [c,0,s,0, 0,1,0,0, -s,0,c,0, 0,0,0,1];
      return [c,-s,0,0, s,c,0,0, 0,0,1,0, 0,0,0,1];
    },
    trans: (x, y, z) => [1,0,0,x, 0,1,0,y, 0,0,1,z, 0,0,0,1],      // Trans(vector)
    transAx: (ax, d) => ax === 'x' ? M.trans(d,0,0) : ax === 'y' ? M.trans(0,d,0) : M.trans(0,0,d),
    inv(A) {                // inverse of a rigid transform: [R^T | -R^T p]
      const r = [A[0],A[4],A[8], A[1],A[5],A[9], A[2],A[6],A[10]], p = [A[3],A[7],A[11]];
      const t = [0,1,2].map(i => -(r[i*3]*p[0] + r[i*3+1]*p[1] + r[i*3+2]*p[2]));
      return [r[0],r[1],r[2],t[0], r[3],r[4],r[5],t[1], r[6],r[7],r[8],t[2], 0,0,0,1];
    },
    pt: (A, p) => [A[0]*p[0]+A[1]*p[1]+A[2]*p[2]+A[3], A[4]*p[0]+A[5]*p[1]+A[6]*p[2]+A[7], A[8]*p[0]+A[9]*p[1]+A[10]*p[2]+A[11]],
    pos: A => [A[3], A[7], A[11]],
    col: (A, j) => [A[j], A[4+j], A[8+j]],                          // j-th column of R
    // Standard Denavit–Hartenberg: ^{i-1}_i T = Rot(z,θ) Trans(z,d) Rot(x,α) Trans(x,a)
    dh: (th, d, a, al) => M.mulN(M.rot('z', th), M.transAx('z', d), M.rot('x', al), M.transAx('x', a)),
    // RPY as in the notes: R = Rot(ẑ,ψ) Rot(ŷ,β) Rot(x̂,α)   (α roll, β pitch, ψ yaw)
    rpy: (al, be, ps) => M.mulN(M.rot('z', ps), M.rot('y', be), M.rot('x', al)),
  };

  /* ---------------- number / TeX formatting ---------------- */
  const num = (v, d = 2) => { const s = parseFloat(v.toFixed(d)); return (Object.is(s, -0) ? 0 : s).toString(); };
  const matTex = (rows, o = {}) => {                                // 2-D array -> bmatrix
    const d = o.d ?? 2, c = rows[0].length;
    const body = rows.map(r => r.map(v => typeof v === 'number' ? num(v, d) : v).join(' & ')).join(' \\\\ ');
    return `\\begin{bmatrix}${body}\\end{bmatrix}`;
  };
  const T4tex = (A, d = 2) => {                                     // 4x4 with the notes' partition lines
    const f = v => num(v, d), r = i => [0,1,2,3].map(j => f(A[i*4+j])).join(' & ');
    const rows = [0,1,2].map(i => `${f(A[i*4])} & ${f(A[i*4+1])} & ${f(A[i*4+2])} & ${f(A[i*4+3])}`);
    return `\\left[\\begin{array}{ccc|c}${rows.join(' \\\\ ')} \\\\ \\hline 0 & 0 & 0 & 1\\end{array}\\right]`;
  };
  const R3tex = (A, d = 2) => matTex([0,1,2].map(i => [0,1,2].map(j => A[i*4+j])), { d });
  const vecTex = (v, d = 2) => matTex(v.map(x => [x]), { d });

  const MACROS = {
    '\\rot': '{}^{#1}_{#2}R', '\\tf': '{}^{#1}_{#2}T', '\\vq': '{}^{#1}\\bar{#2}',
    '\\Rot': '\\mathrm{Rot}', '\\Trans': '\\mathrm{Trans}', '\\Borg': '\\bar{Q}_{Borg}',
  };
  const tex = (el, s, display = false) => katex.render(s, el, { displayMode: display, throwOnError: false, macros: { ...MACROS } });
  const texStr = (s, display = false) => katex.renderToString(s, { displayMode: display, throwOnError: false, macros: { ...MACROS } });
  const renderMath = (root = document.body) => renderMathInElement(root, {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    macros: { ...MACROS }, throwOnError: false,
  });

  /* ---------------- 3D view with Z-up orbit controls ---------------- */
  class View {
    constructor(host, o = {}) {
      this.host = host;
      this.az = (o.az ?? -50) * D2R; this.el = (o.el ?? 24) * D2R; this.dist = o.dist ?? 6;
      this.target = new THREE.Vector3(...(o.target || [0, 0, 0]));
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(45, 1, 0.05, 300);
      this.camera.up.set(0, 0, 1);
      this.ticks = []; this.visible = true; this.t0 = performance.now();
      try { this.renderer = new THREE.WebGLRenderer({ antialias: true }); }
      catch (e) { host.innerHTML = '<p style="color:#fff;padding:20px">WebGL is not available in this browser, so the 3D view cannot be shown.</p>'; this.dead = true; return; }
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      this.renderer.setClearColor(o.bg ?? 0x101827);
      host.appendChild(this.renderer.domElement);
      this.scene.add(new THREE.AmbientLight(0xffffff, 1.5));
      const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(3, -4, 6); this.scene.add(dl);
      if (o.grid !== false) {
        const n = o.gridSize ?? 10, g = new THREE.GridHelper(n, n, 0x4a5a7a, 0x26324a);
        g.rotation.x = Math.PI / 2; this.scene.add(g);
      }
      const hint = document.createElement('div'); hint.className = 'hint';
      hint.textContent = o.hint ?? 'drag: orbit · shift/right-drag: pan · wheel: zoom'; host.appendChild(hint);
      this._bind(); this._resize();
      new ResizeObserver(() => this._resize()).observe(host);
      new IntersectionObserver(e => { this.visible = e[0].isIntersecting; }).observe(host);
      const loop = () => {
        requestAnimationFrame(loop);
        if (!this.visible) return;
        const t = (performance.now() - this.t0) / 1000;
        for (const f of this.ticks) f(t);
        this._cam(); this.renderer.render(this.scene, this.camera);
      };
      loop();
    }
    add(o) { this.scene.add(o); return o; }
    tick(f) { this.ticks.push(f); }
    _cam() {
      const c = Math.cos(this.el);
      this.camera.position.set(this.target.x + this.dist * c * Math.cos(this.az), this.target.y + this.dist * c * Math.sin(this.az), this.target.z + this.dist * Math.sin(this.el));
      this.camera.lookAt(this.target);
    }
    _resize() {
      const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
      this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    }
    _bind() {
      const cv = this.renderer.domElement; let drag = null;
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, pan: e.shiftKey || e.button === 2 }; });
      cv.addEventListener('pointerup', () => drag = null);
      cv.addEventListener('contextmenu', e => e.preventDefault());
      cv.addEventListener('pointermove', e => {
        if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
        if (drag.pan) {
          const k = this.dist * 0.0018, r = new THREE.Vector3(-Math.sin(this.az), Math.cos(this.az), 0);
          this.target.addScaledVector(r, -dx * k); this.target.z += dy * k;
        } else { this.az -= dx * 0.008; this.el = Math.max(-1.5, Math.min(1.5, this.el + dy * 0.008)); }
      });
      cv.addEventListener('wheel', e => { e.preventDefault(); this.dist = Math.max(0.8, Math.min(60, this.dist * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    }
  }

  /* ---------------- 3D primitives ---------------- */
  const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, transparent: o.opacity != null, opacity: o.opacity ?? 1 });
  function label(text, color = '#ffffff', size = 0.35) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const g = cv.getContext('2d'); g.font = 'italic 600 44px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = color;
    const [b, s] = String(text).split('_');
    if (s === undefined) g.fillText(text, 128, 48);
    else { const w1 = g.measureText(b).width; g.font = 'italic 600 30px Georgia, serif'; const w2 = g.measureText(s).width;
      const x0 = 128 - (w1 + w2) / 2; g.textAlign = 'left'; g.fillText(s, x0 + w1 + 1, 60);
      g.font = 'italic 600 44px Georgia, serif'; g.fillText(b, x0, 46); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true }));
    sp.scale.set(size * 2.67, size, 1); sp.renderOrder = 10; return sp;
  }
  function arrow(dir, len, color, th = 0.02, head = 0.07) {       // dir: THREE.Vector3 (unit)
    const g = new THREE.Group(), m = mat(color);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(th, th, 1, 10), m);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(th * 2.6, head, 14), m);
    g.userData = { shaft, cone, th, head }; g.add(shaft, cone);
    setArrow(g, dir, len); return g;
  }
  function setArrow(g, dir, len) {                                  // re-aim/re-size an arrow (origin at its own origin)
    const { shaft, cone, head } = g.userData, d = dir.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    const L = Math.max(len, 1e-4), sl = Math.max(L - head, 1e-4);
    shaft.scale.set(1, sl, 1); shaft.position.copy(d).multiplyScalar(sl / 2); shaft.quaternion.copy(q);
    cone.position.copy(d).multiplyScalar(L - head / 2); cone.quaternion.copy(q); g.visible = len > 1e-4;
  }
  function axes(len = 1, sub = '', o = {}) {                        // coordinate frame triad with x,y,z labels
    const g = new THREE.Group(), th = o.th ?? 0.02 * len;
    [['x', [1,0,0]], ['y', [0,1,0]], ['z', [0,0,1]]].forEach(([k, v]) => {
      g.add(arrow(new THREE.Vector3(...v), len, COL[k], th, 0.09 * len));
      if (o.labels !== false) {
        const t = label(sub ? `${k}_${sub}` : k, '#' + COL[k].toString(16).padStart(6, '0'), 0.2 * Math.max(len, 0.7));
        t.position.set(...v.map(c => c * (len + 0.14 * Math.max(len, 0.7)))); g.add(t);
      }
    });
    return g;
  }
  function setM(obj, A) {                                           // put a 4x4 (row-major) on any Object3D
    obj.matrixAutoUpdate = false; obj.matrix.set(...A); obj.matrixWorldNeedsUpdate = true;
  }
  const v3 = p => new THREE.Vector3(p[0], p[1], p[2]);
  function sphere(r, color, o) { return new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(color, o)); }
  function box(w, h, d, color, o = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o));
    if (o.edges !== false) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })));
    return m;
  }
  function line(points, color = 0xffffff, o = {}) {
    const g = new THREE.BufferGeometry().setFromPoints(points.map(v3));
    return new THREE.Line(g, o.dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.1, gapSize: 0.07 }) : new THREE.LineBasicMaterial({ color }));
  }
  function setLine(l, points) {
    l.geometry.setFromPoints(points.map(v3)); l.geometry.computeBoundingSphere();
    if (l.material.isLineDashedMaterial) l.computeLineDistances();
  }
  function arcPoints(r, a0, a1, n = 40, plane = 'xy') {              // helper for angle arcs
    const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = r * Math.cos(a), s = r * Math.sin(a); pts.push(plane === 'xy' ? [c, s, 0] : plane === 'xz' ? [c, 0, s] : [0, c, s]); } return pts;
  }
  function cyl(r, len, color, o) {                                  // cylinder from (0,0,0) to (0,0,len) — oriented via setSeg
    const g = new THREE.CylinderGeometry(r, r, 1, 16); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.5);
    return new THREE.Mesh(g, mat(color, o));
  }
  function setSeg(mesh, a, b) {
    const A = v3(a), B = v3(b), d = B.clone().sub(A), L = d.length();
    mesh.visible = L > 1e-4; if (!mesh.visible) return;
    mesh.position.copy(A); mesh.scale.set(1, 1, L);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
  }

  /* ---------------- DH forward kinematics + arm model ---------------- */
  // row: {t:'R'|'P', th, d, a, al, off?}  (th, al in rad). Joint variable q replaces th (R) or d (P), plus off.
  function dhMat(row, q) {
    const off = row.off || 0;
    return row.t === 'P' ? M.dh(row.th, q + off, row.a, row.al) : M.dh(q + off, row.d, row.a, row.al);
  }
  function fkChain(rows, q, base = M.I()) {                         // [T0, T01, T02, ..., T0n]
    const Ts = [base]; rows.forEach((r, i) => Ts.push(M.mul(Ts[i], dhMat(r, q[i])))); return Ts;
  }
  class Arm {
    constructor(view, rows, o = {}) {
      this.rows = rows; this.base = o.base || M.I(); this.n = rows.length; this.o = o;
      const fl = o.frameLen ?? 0.35, lr = o.linkR ?? 0.045, col = o.color ?? 0xf0b429;
      this.root = new THREE.Group(); view.add(this.root);
      this.frames = []; this.joints = []; this.seg1 = []; this.seg2 = [];
      for (let i = 0; i <= this.n; i++) {
        const f = new THREE.Group();
        if (o.frames !== false) f.add(axes(fl, i === 0 && o.baseLabel === false ? '' : String(i), { th: 0.012 }));
        this.frames.push(f); this.root.add(f);
      }
      for (let i = 0; i < this.n; i++) {
        const P = rows[i].t === 'P';
        const j = P ? box(lr * 2.6, lr * 2.6, lr * 2.6, 0xe5484d, { edges: false }) : (() => { const c = cyl(lr * 1.7, 1, 0xe5484d); c.geometry.translate(0, 0, -0.5); c.scale.set(1, 1, lr * 3.4); return c; })();
        this.frames[i].add(j); this.joints.push(j);
        const s1 = cyl(lr * (P ? 1.15 : 1), 1, P ? 0xff9a3c : col), s2 = cyl(lr, 1, col);
        this.root.add(s1, s2); this.seg1.push(s1); this.seg2.push(s2);
      }
      this.tip = sphere(lr * 1.3, 0xffffff); this.root.add(this.tip);
      this.q = new Array(this.n).fill(0); this.set(o.q || this.q);
    }
    set(q) {
      this.q = q.slice(); const Ts = fkChain(this.rows, q, this.base); this.Ts = Ts;
      Ts.forEach((T, i) => setM(this.frames[i], T));
      for (let i = 0; i < this.n; i++) {
        const A = M.pos(Ts[i]), z = M.col(Ts[i], 2), d = this.rows[i].t === 'P' ? q[i] + (this.rows[i].off || 0) : this.rows[i].d;
        const mid = [A[0] + d * z[0], A[1] + d * z[1], A[2] + d * z[2]];
        setSeg(this.seg1[i], A, mid); setSeg(this.seg2[i], mid, M.pos(Ts[i + 1]));
      }
      this.tip.position.copy(v3(M.pos(Ts[this.n]))); return Ts;
    }
    T() { return this.Ts[this.n]; }
    tipPos() { return M.pos(this.Ts[this.n]); }
  }

  /* ---------------- UI lab builder ---------------- */
  function lab(id, o = {}) {
    const el = document.getElementById(id); el.classList.add('lab');
    el.innerHTML = `<header><div>${o.title || 'Interactive 3D lab'}</div><span>${o.sub || ''}<button class="fs" title="Expand / collapse full screen (Esc to exit)">⛶ Full screen</button></span></header>
      <div class="body"><div class="view"></div><div class="ctl"></div></div>${o.out === false ? '' : '<div class="out"></div>'}`;
    if (o.height) el.querySelector('.view').style.minHeight = o.height + 'px';
    const L = { el, v: {}, cbs: [], ctl: el.querySelector('.ctl'), outEl: el.querySelector('.out'), view: new View(el.querySelector('.view'), o.view || {}) };
    const fsb = el.querySelector('.fs'), setFs = on => { el.classList.toggle('expanded', on); fsb.textContent = on ? '✕ Exit full screen' : '⛶ Full screen'; };
    fsb.onclick = () => {
      if (el.classList.contains('expanded')) { if (document.fullscreenElement) document.exitFullscreen(); setFs(false); return; }
      setFs(true); if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    };
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFs(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('expanded')) { setFs(false); } });
    const fire = () => L.cbs.forEach(f => f(L.v));
    L.on = f => { L.cbs.push(f); f(L.v); };
    L.fire = fire;
    L.slider = (key, label, min, max, val, o2 = {}) => {
      const step = o2.step ?? 1, unit = o2.unit ?? '°', row = document.createElement('div'); row.className = 'row';
      row.innerHTML = `<label><span></span><output></output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${val}">`;
      tex(row.querySelector('span'), label);
      const inp = row.querySelector('input'), out = row.querySelector('output');
      const upd = () => { L.v[key] = +inp.value; out.textContent = (step < 1 ? (+inp.value).toFixed(2) : inp.value) + unit; };
      inp.addEventListener('input', () => { upd(); if (o2.cb) o2.cb(L.v); fire(); }); upd();
      L.ctl.appendChild(row); row.set = v => { inp.value = v; upd(); }; row.inp = inp; return row;
    };
    L.button = (txt, f, cls = '') => { const b = document.createElement('button'); b.textContent = txt; b.className = cls; b.onclick = () => f(b); L.ctl.appendChild(b); return b; };
    L.select = (key, opts, f) => {
      const s = document.createElement('select'); opts.forEach(([v, t]) => s.add(new Option(t, v)));
      s.onchange = () => { L.v[key] = s.value; f && f(s.value); fire(); }; L.v[key] = s.value; L.ctl.appendChild(s); return s;
    };
    L.note = html => { const d = document.createElement('div'); d.style.cssText = 'font-size:12.5px;color:var(--muted);margin:6px 0'; d.innerHTML = html; L.ctl.appendChild(d); renderMath(d); return d; };
    L.clear = () => { L.ctl.innerHTML = ''; };
    L.show = s => tex(L.outEl, s, true);
    L.rad = k => L.v[k] * D2R;
    return L;
  }

  /* ---------------- tiny 2-D plot ---------------- */
  function plot(cv, series, o = {}) {
    const dpr = Math.min(devicePixelRatio, 2), W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
    g.clearRect(0, 0, W, H); const pad = { l: 44, r: 10, t: 10, b: 24 };
    const xs = series.flatMap(s => s.x), ys = series.flatMap(s => s.y);
    const x0 = o.x0 ?? Math.min(...xs), x1 = o.x1 ?? Math.max(...xs);
    let y0 = o.y0 ?? Math.min(...ys), y1 = o.y1 ?? Math.max(...ys); if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
    const X = x => pad.l + (x - x0) / (x1 - x0 || 1) * (W - pad.l - pad.r), Y = y => H - pad.b - (y - y0) / (y1 - y0) * (H - pad.t - pad.b);
    g.strokeStyle = '#2b3750'; g.fillStyle = '#9db0d4'; g.font = '11px system-ui'; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const yy = y0 + (y1 - y0) * i / 4; g.beginPath(); g.moveTo(pad.l, Y(yy)); g.lineTo(W - pad.r, Y(yy)); g.stroke(); g.fillText(num(yy, 1), 4, Y(yy) + 4); }
    for (let i = 0; i <= 4; i++) { const xx = x0 + (x1 - x0) * i / 4; g.fillText(num(xx, 1), X(xx) - 8, H - 8); }
    if (o.xlabel) g.fillText(o.xlabel, W - pad.r - g.measureText(o.xlabel).width, H - 8 - 12);
    series.forEach((s, k) => {
      g.strokeStyle = s.color || ['#5b8cff', '#ffb347', '#3ddc84', '#ff5560'][k % 4]; g.lineWidth = 2; g.beginPath();
      s.x.forEach((x, i) => i ? g.lineTo(X(x), Y(s.y[i])) : g.moveTo(X(x), Y(s.y[i]))); g.stroke();
      g.fillStyle = g.strokeStyle; g.fillText(s.label || '', pad.l + 8 + k * 90, pad.t + 10);
    });
    if (o.marker != null) { g.strokeStyle = '#ffffff88'; g.beginPath(); g.moveTo(X(o.marker), pad.t); g.lineTo(X(o.marker), H - pad.b); g.stroke(); }
  }

  return { M, D2R, R2D, COL, num, matTex, T4tex, R3tex, vecTex, tex, texStr, renderMath, View, label, arrow, setArrow, axes, setM, v3, sphere, box, line, setLine, arcPoints, cyl, setSeg, mat, Arm, fkChain, dhMat, lab, plot };
})();
