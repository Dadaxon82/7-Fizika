/* «Interaktiv model: uzunlik va hajmni o‘lchash (3D)» — 1.1-mavzu.
   Sakkiz sahna bitta 3D olamda (1 birlik = 1 cm):
   1 chizg‘ich (nol belgisi, paralaks) · 2 yupqa varaqlar (500 varaq) · 3 egri chiziq (ip bilan) · 4 brusok hajmi V = abc ·
   5 menzurka (menisk, bo‘lim qiymati) · 6 siqib chiqarish usuli (tosh) · 7 suzuvchi jism (cho‘ktirgich bilan) ·
   8 birliklar (1 m³ ni 1000 ta litr kub bilan to‘ldirish, birlik o‘tkazish).
   O‘lchash haqiqiy geometriyadan: ko‘rsatish lupa (ikkinchi kamera, ko‘z holatidan) orqali o‘qiladi, javob tekshiriladi.
   Ota sahifadan postMessage: {m3d:'tour'} — ovozli namoyish, {m3d:'stop'} — to‘xtatish, {m3d:'scene', s:'menzurka'} — sahnani ochish. */
(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const AL = s => window.YAF_ALIF ? YAF_ALIF.A(String(s)) : String(s);
  const OLD = s => window.YAF_ALIF && YAF_ALIF.toOld ? YAF_ALIF.toOld(String(s)) : String(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f = (v, d = 1) => { let s = (+v).toFixed(d); if (/^-0(\.0*)?$/.test(s)) s = s.slice(1); s = s.replace('-', '−'); return window.F7I && F7I.lang === 'en' ? s : s.replace('.', ','); };
  const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.').replace('−', '-'));
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const rnd = (a, b, st) => { const v = a + Math.random() * (b - a); return st ? Math.round(v / st) * st : v; };

  const SCN = ['chizgich', 'varaq', 'egri', 'brusok', 'menzurka', 'siqib', 'suzuvchi', 'birlik'];
  const NAMES = ['1 · Chizg‘ich', '2 · Yupqa varaqlar', '3 · Egri chiziq', '4 · Brusok hajmi', '5 · Menzurka', '6 · Siqib chiqarish', '7 · Suzuvchi jism', '8 · Birliklar'];
  const P = { slow: 1 };
  const S1 = { L: 12.7, eye: 0, edge: false };
  const S2 = { N: 500, t: .1 };
  const S3 = { amp: 2, k: 2, u: 0, run: false, dir: 1 };
  const S4 = { a: 8, b: 5, c: 3 };
  const S5 = { cap: 100, V: 63.4, eye: 0 };
  const S6 = { V1: 50, Vs: 12, d: 0, run: false, dir: 1 };
  const S7 = { V1: 45, hw: 3.5, ph: 0, from: 0, u: 1, rd: [null, null, null, null] };
  const S8 = { u: 0, run: false, foc: 0, task: 0, X: 2.5 };
  const OBJ = { S1, S2, S3, S4, S5, S6, S7, S8 };
  let SCENE = 0, paused = false, READY = false;

  // ---------------- three.js ----------------
  const stage = $('#stage');
  let renderer, scene, camera, lupaCam, STARS, tick = 0;
  const G = SCN.map(() => new THREE.Group());
  const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
  const cast = m => { m.castShadow = m.receiveShadow = true; return m; };
  const MAXA = () => renderer.capabilities.getMaxAnisotropy();

  function initThree() {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.autoClear = false;
    stage.prepend(renderer.domElement); renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('aria-label', AL('3D sahna: sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring'));
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x050a18); scene.fog = new THREE.Fog(0x050a18, 120, 520);
    camera = new THREE.PerspectiveCamera(40, 1, .1, 6000);
    lupaCam = new THREE.PerspectiveCamera(28, 1.47, .05, 200);
    scene.add(new THREE.HemisphereLight(0xbfd6ff, 0x0b1020, .8));
    const sun = new THREE.DirectionalLight(0xfff1d6, .95); sun.position.set(-30, 60, 40); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 200 }); scene.add(sun);
    const fill = new THREE.DirectionalLight(0x9fb6ff, .35); fill.position.set(30, 20, 50); scene.add(fill);
    const sg = new THREE.BufferGeometry(), sp = [];
    for (let i = 0; i < 1800; i++) { const u = Math.random() * 2 * Math.PI, v = Math.random() * 2 - 1, r = 3000; sp.push(r * Math.cos(u) * Math.sqrt(1 - v * v), r * Math.abs(v) * .9 + 80, r * Math.sin(u) * Math.sqrt(1 - v * v)); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    STARS = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fb6e8, size: 2.4, sizeAttenuation: false, fog: false })); scene.add(STARS);
    // laboratoriya stoli: to‘q sirt va 1 cm li to‘r
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std(0x0b1426, { roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
    const g1 = new THREE.GridHelper(400, 80, 0x22365a, 0x16243f); g1.position.y = .01; scene.add(g1);
    G.forEach(g => scene.add(g));
    build1(); build2(); build3(); build4(); build5(); build6(); build7(); build8();
    resize(); new ResizeObserver(resize).observe(stage);
    bindOrbit();
  }
  function resize() {
    const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(3, Math.max(2, devicePixelRatio || 1)));
    renderer.setSize(w, h); camera.aspect = w / h; viewOffset();
  }
  // sahna markazini panel egallamagan qismga suradi
  function viewOffset() {
    const W = stage.clientWidth, H = stage.clientHeight, r = $('#side').getBoundingClientRect(), c = stage.getBoundingClientRect();
    const right = r.left > c.left + W * .4 && r.top < c.top + H * .5;
    const ox = right ? (c.right - r.left + 12) / 2 : 0;
    camera.setViewOffset(W, H, ox, 0, W, H); camera.updateProjectionMatrix();
  }

  // ---------------- orbit (inersiya bilan) ----------------
  const CAM = { t: V3(0, 0, 0), r: 40, th: .2, ph: 1, vth: 0, vph: 0, drag: false };
  let fly = null;
  function bindOrbit() {
    const el = renderer.domElement, pts = new Map(); let pd = null;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); CAM.drag = true; fly = null; });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const pr = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(pd / d); pd = d; return; }
      CAM.vth = -(e.clientX - pr[0]) * .006; CAM.vph = -(e.clientY - pr[1]) * .005; CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .12, 1.52);
    });
    const up = e => { pts.delete(e.pointerId); pd = null; if (!pts.size) CAM.drag = false; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); }, { passive: false });
  }
  function zoom(k) { fly = null; CAM.r = clamp(CAM.r * k, 3, SCENE === 7 ? 420 : 200); }
  function camUpdate() {
    if (fly) {
      const u = clamp((performance.now() / 1000 - fly.t0) / 1.3, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      CAM.t.lerpVectors(fly.ft, fly.tt, e); CAM.r = fly.fr + (fly.tr - fly.fr) * e; CAM.th = fly.fth + (fly.tth - fly.fth) * e; CAM.ph = fly.fph + (fly.tph - fly.fph) * e;
      if (u >= 1) fly = null;
    } else if (!CAM.drag) { CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .12, 1.52); CAM.vth *= .9; CAM.vph *= .9; }
    const s = Math.sin(CAM.ph);
    camera.position.set(CAM.t.x + CAM.r * s * Math.sin(CAM.th), CAM.t.y + CAM.r * Math.cos(CAM.ph), CAM.t.z + CAM.r * s * Math.cos(CAM.th));
    camera.lookAt(CAM.t);
  }
  const FR = [[V3(13, 0, 1), 30, .05, .95], [V3(8, 3, -6), 52, .55, 1.12], [V3(10, 0, 0), 34, .05, .82], [V3(5, 2, -2), 30, .7, 1.05],
    [V3(0, 9, 0), 32, .2, 1.32], [V3(0, 9, 0), 32, .2, 1.32], [V3(0, 9, 0), 32, .2, 1.32], [V3(62, 38, -45), 250, .7, 1.12]];
  function frame(i) {
    const [t, r, th, ph] = FR[i], k = innerWidth < 760 ? 1.3 : 1;
    let tth = th; while (tth - CAM.th > Math.PI) tth -= 2 * Math.PI; while (CAM.th - tth > Math.PI) tth += 2 * Math.PI;
    fly = { t0: performance.now() / 1000, ft: CAM.t.clone(), tt: t, fr: CAM.r, tr: r * k, fth: CAM.th, tth, fph: CAM.ph, tph: ph };
  }

  // ---------------- yorliqlar va HUD ----------------
  const lbs = {};
  function label(id, txt, col, pos) {
    let e = lbs[id]; if (!e) { e = lbs[id] = document.createElement('div'); e.className = 'lb'; $('#labels').appendChild(e); }
    const v = pos.clone().project(camera);
    if (v.z > 1) { e.style.display = 'none'; return; }
    e.style.display = 'block'; e.style.color = col; const t = AL(txt); if (e.textContent !== t) e.textContent = t;
    e.style.left = ((v.x + 1) / 2 * stage.clientWidth) + 'px'; e.style.top = ((1 - v.y) / 2 * stage.clientHeight - 6) + 'px';
  }
  function hideLabels(pre) { for (const k in lbs) if (!k.startsWith(pre)) lbs[k].style.display = 'none'; }
  function hud(h) { const e = $('#hud'); if (e._h !== h) { e._h = h; e.innerHTML = AL(h); } }

  // ---------------- chizg‘ich (kanvas teksturasi: mm, 5 mm, cm chiziqlari) ----------------
  // guruh boshi — nol belgisi, ustki sirtning old qirrasida; chizg‘ich x bo‘ylab, kengligi -z tomonga
  function makeRuler(len, o = {}) {
    const off = o.off == null ? .6 : o.off, w = o.w || 3, th = o.th || .7, tot = len + off + .6, ppc = Math.min(110, Math.floor(4000 / tot));
    const cv = document.createElement('canvas'); cv.width = Math.round(tot * ppc); cv.height = Math.round(w * ppc);
    const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, o.col || '#f3e6c4'); gr.addColorStop(1, o.col2 || '#e2cf9d');
    x.fillStyle = gr; x.fillRect(0, 0, cv.width, cv.height);
    // kanvasning pastki qirrasi — chizg‘ichning old (nol belgisi turgan) qirrasi
    const H = cv.height; x.fillStyle = '#1c1c22'; x.strokeStyle = '#1c1c22'; x.textAlign = 'center'; x.textBaseline = 'bottom';
    for (let i = 0; i <= len * 10 + 1e-6; i++) {
      const X = (off + i / 10) * ppc, L = i % 10 === 0 ? .9 : i % 5 === 0 ? .62 : .36;
      x.lineWidth = i % 10 === 0 ? Math.max(2, ppc * .028) : Math.max(1.2, ppc * .016);
      x.beginPath(); x.moveTo(X, H); x.lineTo(X, H - L * ppc); x.stroke();
      if (i % 10 === 0) { x.font = `600 ${Math.round(ppc * .42)}px Inter, Arial`; x.fillText(String(i / 10), X, H - .98 * ppc); }
    }
    x.font = `600 ${Math.round(ppc * .32)}px Inter, Arial`; x.textAlign = 'left'; x.fillText('cm', (off + .15) * ppc, H - 1.55 * ppc);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = MAXA();
    const side = std(o.col3 || 0xc9ae6e, { roughness: .7 }), top = new THREE.MeshStandardMaterial({ map: tex, roughness: .55 });
    const m = cast(new THREE.Mesh(new THREE.BoxGeometry(tot, th, w), [side, side, top, side, side, side]));
    m.position.set(tot / 2 - off, -th / 2, -w / 2);
    const g = new THREE.Group(); g.add(m); g.userData = { len, th, w }; return g;
  }
  function orient(obj, X, Y) { const Z = X.clone().cross(Y); obj.setRotationFromMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }

  // ---------------- 1-sahna: chizg‘ich ----------------
  const J1 = {};
  function build1() {
    const g = G[0]; J1.ruler = makeRuler(30); J1.ruler.position.set(0, .7, 0); g.add(J1.ruler);
    J1.pen = new THREE.Group(); g.add(J1.pen);
    const yel = std(0xf2c230, { roughness: .45 }), wood = std(0xe7c08a, { roughness: .8 }), gra = std(0x2a2a2e, { roughness: .4, metalness: .3 }), pink = std(0xf28aa0, { roughness: .8 }), met = std(0xb9c0c9, { metalness: .8, roughness: .3 });
    J1.body = cast(new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1, 6), yel)); J1.body.rotation.z = -Math.PI / 2;
    J1.cone = cast(new THREE.Mesh(new THREE.CylinderGeometry(.06, .35, 1.3, 6), wood)); J1.cone.rotation.z = -Math.PI / 2;
    J1.lead = new THREE.Mesh(new THREE.ConeGeometry(.06, .25, 12), gra); J1.lead.rotation.z = -Math.PI / 2;
    J1.ferr = cast(new THREE.Mesh(new THREE.CylinderGeometry(.37, .37, .5, 16), met)); J1.ferr.rotation.z = -Math.PI / 2;
    J1.eras = cast(new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .6, 16), pink)); J1.eras.rotation.z = -Math.PI / 2;
    J1.pen.add(J1.body, J1.cone, J1.lead, J1.ferr, J1.eras);
    J1.pen.position.set(0, .35, .38);
  }
  function upd1() {
    const L = S1.L, x0 = S1.edge ? -.6 : 0, b = L - 1.3 - .25 - .5 - .6;
    J1.eras.position.x = x0 + .3; J1.ferr.position.x = x0 + .85; J1.body.scale.y = b; J1.body.position.x = x0 + 1.1 + b / 2;
    J1.cone.position.x = x0 + 1.1 + b + .65; J1.lead.position.x = x0 + L - .125;
  }
  const r1 = () => (S1.edge ? -.6 : 0) + S1.L; // uchi qarshisidagi shkala qiymati
  // paralaks: shkala y = 0,7 cm, qalam uchi o‘qi y = 0,35 cm
  const par1 = () => .35 * Math.tan(S1.eye * Math.PI / 180);

  // ---------------- 2-sahna: yupqa varaqlar ----------------
  const J2 = {};
  function build2() {
    const g = G[1];
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d');
    for (let i = 0; i < 256; i++) { const c = 226 + Math.round(Math.random() * 24); x.fillStyle = `rgb(${c},${c},${c - 4})`; x.fillRect(0, i, 64, 1); }
    J2.tex = new THREE.CanvasTexture(cv); J2.tex.wrapS = J2.tex.wrapT = THREE.RepeatWrapping; J2.tex.anisotropy = MAXA();
    const sideM = new THREE.MeshStandardMaterial({ map: J2.tex, roughness: .9 }), topM = std(0xf7f7f2, { roughness: .9 });
    J2.stack = cast(new THREE.Mesh(new THREE.BoxGeometry(29.7, 1, 21), [sideM, sideM, topM, topM, sideM, sideM])); g.add(J2.stack);
    J2.ruler = makeRuler(10, { off: 0, w: 2.6, th: .5 }); orient(J2.ruler, V3(0, 1, 0), V3(0, 0, 1)); J2.ruler.position.set(-.05, 0, .55); g.add(J2.ruler);
    J2.top = new THREE.Mesh(new THREE.BoxGeometry(31, .02, .02), new THREE.MeshBasicMaterial({ color: 0x5fe8ff })); g.add(J2.top);
  }
  const h2 = () => S2.N * S2.t / 10; // cm
  function upd2() {
    const h = h2(); J2.stack.scale.y = h; J2.stack.position.set(29.7 / 2, h / 2, -21 / 2 + .02);
    J2.tex.repeat.set(1, S2.N / 256); J2.top.position.set(14.8, h, .56); J2.top.visible = false;
  }

  // ---------------- 3-sahna: egri chiziq va ip ----------------
  const J3 = { n: 240 };
  function build3() {
    const g = G[2]; J3.ruler = makeRuler(30); J3.ruler.position.set(0, .7, 5); g.add(J3.ruler);
    J3.red = new THREE.Mesh(new THREE.BufferGeometry(), std(0xff5d5d, { roughness: .5, emissive: 0x3a0808 })); g.add(J3.red);
    J3.th = cast(new THREE.Mesh(new THREE.BufferGeometry(), std(0xf4f1e8, { roughness: .9 }))); g.add(J3.th);
    J3.pin = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 12), std(0x5fe8ff, { emissive: 0x0b3a44 })); g.add(J3.pin);
  }
  function curve3() {
    const W = 15, pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V3(1 + u * W, .06, -1.5 + S3.amp * Math.sin(u * Math.PI * S3.k) * (.35 + .65 * Math.sin(u * Math.PI)))); }
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  }
  function upd3geom() {
    const c = curve3(); J3.curve = c; J3.len = c.getLength();
    J3.red.geometry.dispose(); J3.red.geometry = new THREE.TubeGeometry(c, 300, .07, 8, false);
    J3.sp = c.getSpacedPoints(J3.n); upd3();
  }
  function upd3() {
    const u = S3.u, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, n = J3.n, L = J3.len, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = J3.sp[i], s = L * i / n, lift = Math.sin(Math.PI * e) * 2.2;
      const b = V3(s, .78, 4.72);
      pts.push(V3(a.x + (b.x - a.x) * e, a.y + .1 + (b.y - a.y - .1) * e + lift * Math.sin(Math.PI * i / n * .5 + .2), a.z + (b.z - a.z) * e));
    }
    J3.th.geometry.dispose(); J3.th.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .045, 6, false);
    J3.end = pts[n]; J3.pin.position.copy(pts[n]); J3.pin.position.y += .2;
  }

  // ---------------- 4-sahna: brusok hajmi ----------------
  const J4 = {};
  function gridTex(base) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,50,20,${Math.random() * .12})`; x.fillRect(0, Math.random() * 128, 128, 1 + Math.random() * 3); }
    x.strokeStyle = 'rgba(40,20,5,.55)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 125, 125);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXA(); return t;
  }
  function build4() {
    const g = G[3]; J4.t = [0, 1, 2].map(() => gridTex('#c98d4a'));
    const m = J4.t.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: .75 }));
    J4.box = cast(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [m[0], m[0], m[1], m[1], m[2], m[2]])); g.add(J4.box);
    J4.dim = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x5fe8ff })); g.add(J4.dim);
  }
  function upd4() {
    const { a, b, c } = S4; J4.box.scale.set(a, c, b); J4.box.position.set(a / 2, c / 2, -b / 2);
    J4.t[0].repeat.set(b, c); J4.t[1].repeat.set(a, b); J4.t[2].repeat.set(a, c);
    const d = .8, P = [[0, 0, d, a, 0, d], [0, -.3, d, 0, .3, d], [a, -.3, d, a, .3, d], [a + d, 0, 0, a + d, 0, -b], [a + d - .3, 0, 0, a + d + .3, 0, 0], [a + d - .3, 0, -b, a + d + .3, 0, -b],
      [-d, 0, 0, -d, c, 0], [-d - .3, 0, 0, -d + .3, 0, 0], [-d - .3, c, 0, -d + .3, c, 0]];
    J4.dim.geometry.dispose(); J4.dim.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3));
  }

  // ---------------- menzurka (5–7-sahnalar uchun umumiy) ----------------
  const CYL = { 10: { r: .65, div: .2, lab: 2 }, 50: { r: 1.15, div: 1, lab: 10 }, 100: { r: 1.6, div: 1, lab: 10 }, 250: { r: 2.1, div: 2, lab: 50 } };
  const BASE = .8; // ichki tub balandligi
  function makeCyl(cap) {
    const C = CYL[cap], r = C.r, A = Math.PI * r * r, Hg = cap / A, H = Hg + 2.4, g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(r + .08, r + .08, H, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .2, roughness: .05, metalness: .1, side: THREE.DoubleSide, depthWrite: false }));
    glass.position.y = BASE - .3 + H / 2; glass.renderOrder = 3; g.add(glass);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r + .08, .05, 8, 48), new THREE.MeshStandardMaterial({ color: 0xe6f2ff, transparent: true, opacity: .5 })); rim.rotation.x = Math.PI / 2; rim.position.y = BASE - .3 + H; g.add(rim);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(r + .08, r + .08, .3, 48), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .35, depthWrite: false })); bot.position.y = BASE - .15; g.add(bot);
    const foot = cast(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.9 + .6, r * 1.9 + .8, .5, 6), std(0x2f6fd6, { roughness: .5 }))); foot.position.y = .25; g.add(foot);
    const stem = cast(new THREE.Mesh(new THREE.CylinderGeometry(r + .1, r + .3, BASE - .8, 32), std(0x2f6fd6))); stem.position.y = .5 + (BASE - .8) / 2; stem.visible = BASE > .8; g.add(stem);
    // shkala: shisha sirtidagi oq chiziqlar (kanvas teksturasi, yarim silindr bo‘lagi)
    const ppc = Math.min(120, Math.floor(3800 / Hg)), arc = 1.25, wcm = arc * (r + .09);
    const cv = document.createElement('canvas'); cv.width = Math.round(wcm * ppc); cv.height = Math.round(Hg * ppc); const x = cv.getContext('2d');
    x.strokeStyle = '#f4f8ff'; x.fillStyle = '#f4f8ff'; x.textBaseline = 'middle'; x.textAlign = 'right';
    const nd = Math.round(cap / C.div), cx = cv.width * .62;
    for (let i = 0; i <= nd; i++) {
      const v = i * C.div, Y = cv.height - v / cap * cv.height, big = Math.abs(v / C.lab - Math.round(v / C.lab)) < 1e-6, mid = !big && Math.abs(v / (C.lab / 2) - Math.round(v / (C.lab / 2))) < 1e-6;
      const L = (big ? .55 : mid ? .4 : .26) * ppc; x.lineWidth = big ? Math.max(2, ppc * .03) : Math.max(1.3, ppc * .018);
      x.beginPath(); x.moveTo(cx - L / 2, Y); x.lineTo(cx + L / 2, Y); x.stroke();
      if (big && v > 0) { x.font = `600 ${Math.round(ppc * .36)}px Inter, Arial`; x.fillText(String(v), cx - L / 2 - .1 * ppc, Y); }
    }
    x.font = `700 ${Math.round(ppc * .3)}px Inter, Arial`; x.textAlign = 'center'; x.fillText('ml', cx, ppc * .3 + 2);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = MAXA();
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(r + .09, r + .09, Hg, 48, 1, true, -arc / 2, arc), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.FrontSide }));
    sc.position.y = BASE + Hg / 2; sc.renderOrder = 4; g.add(sc);
    // suyuqlik: ustun + menisk (devor yonida ko‘tarilgan botiq sirt)
    const wm = new THREE.MeshStandardMaterial({ color: 0x3fa9ff, transparent: true, opacity: .55, roughness: .1, depthWrite: false });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(r - .01, r - .01, 1, 48), wm); col.renderOrder = 2; g.add(col);
    const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24; prof.push(new THREE.Vector2(u * (r - .01), .16 * Math.pow(u, 5))); }
    const men = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshStandardMaterial({ color: 0x7cc8ff, transparent: true, opacity: .7, roughness: .05, side: THREE.DoubleSide, depthWrite: false }));
    men.renderOrder = 2; g.add(men);
    const set = V => { const h = Math.max(.001, V / A); col.scale.y = h; col.position.y = BASE + h / 2; men.position.y = BASE + h; };
    return { g, set, A, r, Hg, H, cap, div: C.div, yOf: V => BASE + V / A };
  }

  // ---------------- 5-sahna: menzurka ----------------
  const J5 = {};
  function build5() { J5.host = new THREE.Group(); G[4].add(J5.host); set5cap(); }
  function set5cap() { if (J5.c) J5.host.remove(J5.c.g); J5.c = makeCyl(S5.cap); J5.host.add(J5.c.g); S5.V = clamp(S5.V, J5.c.div * 3, S5.cap * .95); upd5(); }
  const tru5 = () => S5.V;
  function upd5() { J5.c.set(S5.V); }

  // ---------------- 6-sahna: siqib chiqarish usuli (tosh) ----------------
  const J6 = {};
  function noise(x, y, z) { return .5 * Math.sin(3.1 * x + 1.7 * y) * Math.cos(2.3 * z - .4 * x) + .3 * Math.sin(5.3 * y + 4.1 * z + 1.2) + .2 * Math.cos(6.7 * x - 3.3 * z); }
  const RS = d => 1 + .1 * noise(d.x, d.y, d.z);
  const SA = 1.15, SC = 1.6; // ellipsoid yarim o‘qlari (birlik holatda)
  function build6() {
    const g = G[5]; J6.c = makeCyl(100); g.add(J6.c.g);
    const geo = new THREE.IcosahedronGeometry(1, 5), p = geo.attributes.position, v = V3(0, 0, 0);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const R = RS(v); p.setXYZ(i, v.x * R * SA, v.y * R * SC, v.z * R * SA); }
    geo.computeVertexNormals();
    let vol = 0; const a = V3(0, 0, 0), b = V3(0, 0, 0), c = V3(0, 0, 0), idx = geo.index;
    const tri = (i, j, k) => { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, j); c.fromBufferAttribute(p, k); vol += a.dot(b.clone().cross(c)) / 6; };
    if (idx) for (let i = 0; i < idx.count; i += 3) tri(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)); else for (let i = 0; i < p.count; i += 3) tri(i, i + 1, i + 2);
    J6.v0 = Math.abs(vol);
    let ymin = 1e9, ymax = -1e9; for (let i = 0; i < p.count; i++) { ymin = Math.min(ymin, p.getY(i)); ymax = Math.max(ymax, p.getY(i)); }
    J6.y0 = ymin; J6.y1 = ymax;
    // botgan hajm ulushi balandlik bo‘yicha (Monte-Karlo, yulduzsimon shakl uchun aniq ichkilik sharti)
    const NB = 80, hist = new Float64Array(NB); let inside = 0;
    for (let k = 0; k < 60000; k++) {
      const x = (Math.random() * 2 - 1) * SA * 1.12, y = ymin + Math.random() * (ymax - ymin), z = (Math.random() * 2 - 1) * SA * 1.12;
      const q = V3(x / SA, y / SC, z / SA), L = q.length(); if (L < 1e-9 || L >= RS(q.clone().normalize())) continue;
      inside++; hist[Math.min(NB - 1, Math.floor((y - ymin) / (ymax - ymin) * NB))]++;
    }
    J6.cum = [0]; let acc = 0; for (let i = 0; i < NB; i++) { acc += hist[i] / inside; J6.cum.push(acc); }
    const rock = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: .95, flatShading: true });
    J6.stone = cast(new THREE.Mesh(geo, rock)); g.add(J6.stone);
    J6.str = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1, 6), std(0xeeeeee)); g.add(J6.str);
  }
  function frac6(d) { // tub tomondan d (birlik shakl balandligi ulushi) gacha bo‘lgan hajm ulushi
    if (d <= 0) return 0; if (d >= 1) return 1; const NB = J6.cum.length - 1, i = Math.floor(d * NB), t = d * NB - i; return J6.cum[i] + (J6.cum[i + 1] - J6.cum[i]) * t;
  }
  function geo6() { const s = Math.cbrt(S6.Vs / J6.v0); return { s, h: (J6.y1 - J6.y0) * s, lo: J6.y0 * s }; }
  function upd6() {
    const { s, h, lo } = geo6(), c = J6.c, top = BASE + c.Hg + 3.5, bot = BASE + .05;
    const yb = top + (bot - top) * (S6.d < .5 ? 2 * S6.d * S6.d : 1 - Math.pow(-2 * S6.d + 2, 2) / 2); // tosh pastki nuqtasi
    let lev = c.yOf(S6.V1);
    for (let i = 0; i < 30; i++) lev = c.yOf(S6.V1 + S6.Vs * frac6((lev - yb) / h));
    J6.sub = S6.Vs * frac6((lev - yb) / h); J6.read = S6.V1 + J6.sub;
    c.set(J6.read); J6.stone.scale.setScalar(s); J6.stone.position.set(0, yb - lo, 0);
    const sy = yb + h, len = 40 - sy; J6.str.scale.y = len; J6.str.position.set(0, sy + len / 2, 0);
  }

  // ---------------- 7-sahna: suzuvchi jism (po‘lat cho‘ktirgich bilan) ----------------
  const J7 = { sw: 1.8, sh: 1.5, rho: .6 };
  function build7() {
    const g = G[6]; J7.c = makeCyl(100); g.add(J7.c.g);
    J7.steel = cast(new THREE.Mesh(new THREE.BoxGeometry(J7.sw, J7.sh, J7.sw), std(0x9aa3ad, { metalness: .85, roughness: .3 }))); g.add(J7.steel);
    J7.wood = cast(new THREE.Mesh(new THREE.BoxGeometry(J7.sw, 1, J7.sw), new THREE.MeshStandardMaterial({ map: gridTex('#b9874f'), roughness: .85 }))); g.add(J7.wood);
    J7.wood.material.map.repeat.set(1, 1);
  }
  const Vst = () => J7.sw * J7.sw * J7.sh, Vwd = () => J7.sw * J7.sw * S7.hw;
  // har bir bosqichda jismlarning pastki nuqtasi (y) — suv sathiga bog‘liq bo‘lsa, funksiya
  function pose7(ph, lev) {
    const out = BASE + J7.c.Hg + 4, A = J7.sw * J7.sw;
    const st = ph >= 2 ? BASE : out + 6, wd = ph === 1 ? lev - J7.rho * S7.hw : ph === 3 ? BASE + J7.sh : out;
    return { st, wd, A };
  }
  function level7(ph) {
    let lev = J7.c.yOf(S7.V1);
    for (let i = 0; i < 40; i++) {
      const p = pose7(ph, lev), subS = p.A * clamp(lev - p.st, 0, J7.sh), subW = ph === 1 ? J7.rho * Vwd() : p.A * clamp(lev - p.wd, 0, S7.hw);
      lev = J7.c.yOf(S7.V1 + subS + subW);
    }
    return lev;
  }
  function upd7() {
    const e = S7.u < .5 ? 2 * S7.u * S7.u : 1 - Math.pow(-2 * S7.u + 2, 2) / 2;
    const l0 = level7(S7.from), l1 = level7(S7.ph), lev = l0 + (l1 - l0) * e, p0 = pose7(S7.from, l0), p1 = pose7(S7.ph, l1);
    const st = p0.st + (p1.st - p0.st) * e, wd = p0.wd + (p1.wd - p0.wd) * e;
    J7.steel.position.set(0, st + J7.sh / 2, 0); J7.wood.scale.y = S7.hw; J7.wood.position.set(0, wd + S7.hw / 2, 0);
    J7.read = (lev - BASE) * J7.c.A; J7.c.set(J7.read);
    if (S7.u >= 1) S7.rd[S7.ph] = J7.read;
  }

  // ---------------- 8-sahna: birliklar (1 m³ = 1000 l) ----------------
  // kub burchagi koordinata boshida: x 0…100, y 0…100, z −100…0 (1 birlik = 1 cm)
  const J8 = {};
  function build8() {
    const g = G[7];
    const box = new THREE.BoxGeometry(100, 100, 100); box.translate(50, 50, -50);
    g.add(new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide })));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0x5fe8ff })));
    const cg = new THREE.BoxGeometry(9.4, 9.4, 9.4);
    J8.L = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: .25, metalness: .05, transparent: true, opacity: .82 }), 1000);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 1000; i++) { m.makeTranslation(5 + (i % 10) * 10, 5 + Math.floor(i / 100) * 10, -5 - (Math.floor(i / 10) % 10) * 10); J8.L.setMatrixAt(i, m); }
    J8.L.count = 0; g.add(J8.L);
    // 1 m li chizg‘ich old qirra bo‘ylab
    const r = makeRuler(100, { w: 4, th: .8 }); r.position.set(0, .8, 6); g.add(r);
    // 1 litrli sut paketi (7 × 7 × 20,4 cm ≈ 1000 cm³) va 1 cm³ qand
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 360; const x = cv.getContext('2d');
    x.fillStyle = '#f8fafc'; x.fillRect(0, 0, 128, 360); x.fillStyle = '#2563eb'; x.fillRect(0, 200, 128, 160);
    x.fillStyle = '#fff'; x.font = '700 54px Inter, Arial'; x.textAlign = 'center'; x.fillText('1 l', 64, 290); x.fillStyle = '#1d4ed8'; x.font = '800 40px Inter, Arial'; x.fillText('SUT', 64, 80); x.fillStyle = '#93c5fd'; x.beginPath(); x.ellipse(64, 140, 34, 14, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(52, 136, 10, 4, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 196, 128, 4);
    const pk = cast(new THREE.Mesh(new THREE.BoxGeometry(7, 20.4, 7), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cv), roughness: .5 })));
    pk.position.set(118, 10.2, 2); g.add(pk);
    { // paketning uchburchak qopqog‘i, choki va qopqoqchasi
      const tri = new THREE.Shape(); tri.moveTo(-3.5, 0); tri.lineTo(3.5, 0); tri.lineTo(0, 2.6); tri.closePath();
      const gb = cast(new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 7, bevelEnabled: false }), std(0xf8fafc, { roughness: .5 }))); gb.position.set(118, 20.4, 2 - 3.5); g.add(gb);
      const fin = cast(new THREE.Mesh(new THREE.BoxGeometry(.35, .7, 7), std(0xeef2f7, { roughness: .5 }))); fin.position.set(118, 23.2, 2); g.add(fin);
      const cap = cast(new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .6, 20), std(0x2563eb, { roughness: .4 }))); cap.position.set(116.5, 22.15, 2); cap.rotation.z = Math.atan2(2.6, 3.5); g.add(cap); }
    const qd = cast(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), std(0xffffff, { roughness: .9 }))); qd.position.set(132, .5, 4); g.add(qd);
  }
  const FOC8 = [[V3(62, 38, -45), 250, .7, 1.12], [V3(118, 10, 2), 48, .5, 1.15], [V3(132, .5, 4), 7, .45, 1.05]];
  function upd8() { J8.L.count = Math.min(1000, Math.floor(1000 * S8.u * S8.u)); J8.L.instanceMatrix.needsUpdate = true; }
  // birlik o‘tkazish topshiriqlari: [savol, javob, birlik, qoida]
  const TASK8 = [
    X => [`${fx(X)} l necha cm³?`, X * 1000, 'cm³', '1 l = 1 dm³ = 1000 cm³: litrni 1000 ga ko‘paytiring.', [.2, 3, .1]],
    X => [`${f(X, 0)} ml necha litr?`, X / 1000, 'l', '1 l = 1000 ml: millilitrni 1000 ga bo‘ling.', [50, 950, 50]],
    X => [`${fx(X)} m³ necha litr?`, X * 1000, 'l', '1 m³ = 1000 dm³ = 1000 l.', [.2, 5, .1]],
    X => [`${f(X, 0)} mm necha santimetr?`, X / 10, 'cm', '1 cm = 10 mm: millimetrni 10 ga bo‘ling.', [5, 95, 1]],
    X => [`${fx(X)} km necha metr?`, X * 1000, 'm', '1 km = 1000 m.', [.5, 9.5, .5]],
    X => [`${f(X, 0)} cm necha metr?`, X / 100, 'm', '1 m = 100 cm: santimetrni 100 ga bo‘ling.', [5, 250, 5]]];
  const T8 = () => TASK8[S8.task](S8.X);
  function fx(X) { return f(X, Math.abs(X - Math.round(X)) < 1e-9 ? 0 : 1); }
  function new8() { S8.task = (S8.task + 1 + Math.floor(Math.random() * (TASK8.length - 1))) % TASK8.length; const [a, b, st] = TASK8[S8.task](1)[4]; S8.X = rnd(a, b, st); }

  // ---------------- lupa (ko‘z holatidan ko‘rinish) ----------------
  function lupaPose() {
    if (SCENE === 0) { const t = V3(r1(), .6, -.1), a = S1.eye * Math.PI / 180; return { t, p: V3(t.x + 7 * Math.sin(a), t.y + 7 * Math.cos(a), t.z + .6), up: V3(0, 0, -1), name: 'Lupa · ko‘z uchi ustida' }; }
    if (SCENE === 1) { const t = V3(.6, h2(), .4); return { t, p: V3(.9, h2(), 8), up: V3(0, 1, 0), name: 'Lupa · to‘plam ustki qirrasi' }; }
    if (SCENE === 2) { if (S3.u < .999) return null; const t = J3.end.clone(); return { t, p: V3(t.x, t.y + 6.5, t.z + 1.8), up: V3(0, 0, -1), name: 'Lupa · ip uchi' }; }
    if (SCENE === 4) { const c = J5.c, y = c.yOf(S5.V); return { t: V3(0, y, 0), p: V3(0, y + S5.eye, 6 + c.r), up: V3(0, 1, 0), name: 'Lupa · menisk (ko‘z balandligi)' }; }
    if (SCENE === 5) { const y = J6.c.yOf(J6.read); return { t: V3(0, y, 0), p: V3(0, y, 7.5), up: V3(0, 1, 0), name: 'Lupa · menisk' }; }
    if (SCENE === 6) { const y = J7.c.yOf(J7.read); return { t: V3(0, y, 0), p: V3(0, y, 7.5), up: V3(0, 1, 0), name: 'Lupa · menisk' }; }
    return null;
  }

  // ---------------- tekshiruv (o‘quvchi javobi) ----------------
  // har sahna: savol, birlik, to‘g‘ri qiymat, ruxsat, yordam
  function Q() {
    switch (SCENE) {
      case 0: return { q: 'Qalam uzunligi necha santimetr?', u: 'cm', v: S1.L, tol: .1, d: 1, hint: S1.edge ? 'Qalam chizg‘ich chetidan qo‘yilgan: chet nol belgisidan 0,6 cm chapda. Uchidagi ko‘rsatishga 0,6 cm qo‘shing.' : 'Lupada uchining qarshisidagi chiziqni toping: butun santimetrlar + millimetrlar. Ko‘zni tik tuting (ko‘z burchagi 0°).' };
      case 1: return { q: 'To‘plam qalinligi h necha millimetr?', u: 'mm', v: S2.N * S2.t, tol: 1, d: 0, hint: 'Lupada to‘plamning ustki qirrasi qarshisidagi chiziqni o‘qing: 1 cm = 10 mm.' };
      case 2: return S3.u < .999 ? { q: 'Avval «Ipni to‘g‘rilash» tugmasini bosing, so‘ng ip uchidagi ko‘rsatishni o‘qing.', u: 'cm', v: J3.len, tol: .2, d: 1, hint: 'Ip egri chiziq bo‘ylab yotqizilgan; to‘g‘rilangach, uning uzunligi chizg‘ichda ko‘rinadi.', lock: true } : { q: 'Egri chiziq uzunligi necha santimetr?', u: 'cm', v: J3.len, tol: .2, d: 1, hint: 'Ip boshi nol belgisida. Lupada ip uchi qarshisidagi chiziqni o‘qing.' };
      case 3: return { q: 'Brusok hajmi V necha cm³?', u: 'cm³', v: S4.a * S4.b * S4.c, tol: Math.max(.05, S4.a * S4.b * S4.c * .005), d: 1, hint: 'V = a · b · c. Uchala o‘lchamni ko‘paytiring.' };
      case 4: return { q: 'Menzurkadagi suv hajmi necha ml?', u: 'ml', v: S5.V, tol: J5.c.div * .75, d: J5.c.div < 1 ? 1 : 0, hint: `Bo‘lim qiymati = ${f(J5.c.div, J5.c.div < 1 ? 1 : 0)} ml. Ko‘zni menisk sathiga keltiring (ko‘z balandligi 0) va meniskning pastki qismi bo‘yicha o‘qing.` };
      case 5: return S6.d < .999 ? { q: 'Avval «Toshni botirish» tugmasini bosing.', u: 'ml', v: S6.Vs, tol: 1, d: 0, lock: true, hint: 'Tosh botishidan oldingi va keyingi ko‘rsatishni yozib oling.' } : { q: 'Tosh hajmi necha cm³?', u: 'cm³', v: J6.read - S6.V1, tol: 1, d: 0, hint: `V = V₂ − V₁. Boshlang‘ich ko‘rsatish V₁ = ${f(S6.V1, 0)} ml edi; lupadan V₂ ni o‘qing (1 ml = 1 cm³).` };
      case 7: { const [q, v, u, h] = T8(); return { q, u, v, tol: Math.abs(v) * 1e-6 + 1e-9, d: 3, hint: h }; }
      default: return S7.ph < 3 || S7.u < 1 ? { q: 'Barcha bosqichlarni o‘ting (4-bosqichgacha).', u: 'cm³', v: Vwd(), tol: 1, d: 0, lock: true, hint: 'Har bosqichda menzurka ko‘rsatishini yozib oling.' } : { q: 'Yog‘och bo‘lagining hajmi necha cm³?', u: 'cm³', v: S7.rd[3] - S7.rd[2], tol: 1.5, d: 0, hint: 'V = V₃ − V₂: cho‘ktirgich bilan birga botgandagi ko‘rsatishdan faqat cho‘ktirgich botgandagisini ayiring.' };
    }
  }
  function check() {
    const q = Q(), inp = $('#ansIn'), fb = $('#ansFb'); if (!inp || q.lock) return;
    const a = num(inp.value);
    if (!isFinite(a)) { fb.className = 'fb hint'; fb.textContent = AL('Son kiriting (masalan, 12,7).'); return; }
    const ok = Math.abs(a - q.v) <= q.tol + 1e-9;
    fb.className = 'fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = AL(ok ? `To‘g‘ri! ${extra()}` : `Hali emas. ${q.hint}`);
  }
  function extra() {
    switch (SCENE) {
      case 0: return `Aniqroq qiymat: ${f(S1.L, 2)} cm. Chizg‘ich bilan natija 1 mm gacha aniqlikda yoziladi.`;
      case 1: { const t = S2.t; return `Bitta varaq qalinligi d = h : N = ${f(S2.N * t, 0)} mm : ${S2.N} = <b>${f(t, 3)} mm</b>. A4 varaq hajmi: 297 mm × 210 mm × ${f(t, 3)} mm ≈ <b>${f(297 * 210 * t, 0)} mm³</b>.`; }
      case 2: return `Hisoblangan uzunlik: ${f(J3.len, 2)} cm.`;
      case 3: { const V = S4.a * S4.b * S4.c; return `${f(V, 1)} cm³ = ${f(V, 1)} ml = ${f(V / 1000, 4)} l = ${f(V / 1e6, 6)} m³.`; }
      case 4: return `Menzurka ko‘rsatishi ${f(S5.V, 2)} ml; bo‘lim qiymati ${f(J5.c.div, 1)} ml bo‘lgani uchun javob shu aniqlikda yoziladi.`;
      case 5: return `Tosh hajmi (aniq): ${f(S6.Vs, 1)} cm³.`;
      case 7: return T8()[3];
      default: return `Yog‘och hajmi (aniq): ${f(Vwd(), 1)} cm³. Suzib turganda u faqat ${f(J7.rho * Vwd(), 1)} cm³ suvni siqib chiqaradi — shuning uchun cho‘ktirgich kerak.`;
    }
  }

  // ---------------- panel ----------------
  const dec = st => st < 1 ? (st < .1 ? 2 : 1) : 0;
  function slider(id, lab, min, max, step, o, key, unit) { const v = OBJ[o][key]; return `<label class="lbl" for="${id}">${AL(lab)}<b id="${id}V">${f(v, dec(step))}${unit ? ' ' + AL(unit) : ''}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" data-o="${o}" data-k="${key}" data-u="${unit}">`; }
  const slowSeg = () => `<div class="lbl" style="margin-top:10px">${AL('Animatsiya tezligi')}</div><div class="seg">${[[.25, '×0,25'], [.5, '×0,5'], [1, '×1']].map(([v, t]) => `<button type="button" class="btn${P.slow === v ? ' on' : ''}" data-slow="${v}">${f(v, 2).replace(/0+$/, '').replace(/[,.]$/, '')}×</button>`).join('')}</div>`;
  const UNITS = () => `<div class="card"><details><summary>${AL('Uzunlik va hajm birliklari')}</summary><table class="u" style="margin-top:8px">${[
    ['1 kilometr (km)', '1000 m'], ['1 metr (m)', '1 m'], ['1 detsimetr (dm)', '0,1 m'], ['1 santimetr (cm)', '0,01 m'], ['1 millimetr (mm)', '0,001 m'], ['1 mikrometr (µm)', '0,000 001 m'],
    ['1 m³', '1000 dm³ = 1000 l'], ['1 dm³ = 1 litr (l)', '1000 cm³'], ['1 cm³ = 1 millilitr (ml)', '0,000 001 m³']].map(([a, b]) => `<tr><td>${AL(a)}</td><td>${AL(b)}</td></tr>`).join('')}</table></details></div>`;
  function askCard() {
    const q = Q();
    return `<div class="card"><h4>${AL('O‘zingiz o‘lchang')}</h4><p style="margin-top:0">${AL(q.q)}</p>${q.lock ? '' : `<div class="ans"><input id="ansIn" inputmode="decimal" autocomplete="off" aria-label="${AL(q.q)}" placeholder="${AL('javob')}, ${AL(q.u)}"><button class="btn" type="button" id="ansGo">${AL('Tekshirish')}</button></div>`}<div class="fb" id="ansFb" aria-live="polite"></div></div>`;
  }
  function renderPanel() {
    const el = $('#side'); let h = '';
    if (SCENE === 0) h = `<div class="kicker">${AL(`1-sahna · uzunlikni o‘lchash`)}</div><h2>${AL(`Chizg‘ich bilan o‘lchash`)}</h2>
      <p>${AL(`Chizg‘ichning eng kichik bo‘limi 1 mm — bu uning <b>aniqligi</b>. Jism boshi <b>nol belgisiga</b> to‘g‘ri kelishi, ko‘z esa shkalaga <b>tik</b> qarashi kerak. Ko‘z qiya bo‘lsa, ko‘rsatish siljiydi (paralaks).`)}</p>
      <div class="fml">${AL(`natija = ko‘rsatish ± 0,5 mm`)}</div>
      <div class="card"><h4>${AL(`Jism va ko‘z`)}</h4><div class="seg">${[[false, 'Nol belgisidan'], [true, 'Chizg‘ich chetidan']].map(([k, t]) => `<button type="button" class="btn${S1.edge === k ? ' on' : ''}" data-edge="${k}">${AL(t)}</button>`).join('')}</div>
      ${slider('s1eye', 'Ko‘z burchagi (tikdan og‘ish)', -45, 45, 1, 'S1', 'eye', '°')}<button class="go" type="button" data-new>${AL('⟳ Boshqa qalam')}</button></div>`;
    else if (SCENE === 1) h = `<div class="kicker">${AL(`2-sahna · yupqa jismlar`)}</div><h2>${AL(`500 varaq qog‘oz`)}</h2>
      <p>${AL(`Bitta varaq chizg‘ichning 1 mm li bo‘limidan ham yupqa. Shuning uchun ko‘p varaqni birga o‘lchab, natijani varaqlar soniga bo‘lamiz. Simning diametri ham shunday topiladi: qalamga zich o‘ralgan o‘ramlar qatori o‘lchanadi.`)}</p>
      <div class="fml">${AL(`d = h : N`)}</div>
      <div class="card"><h4>${AL(`To‘plam`)}</h4>${slider('s2n', 'Varaqlar soni N', 100, 500, 50, 'S2', 'N', 'ta')}<button class="go" type="button" data-new>${AL('⟳ Boshqa qog‘oz turi')}</button></div>`;
    else if (SCENE === 2) h = `<div class="kicker">${AL(`3-sahna · egri chiziq uzunligi`)}</div><h2>${AL(`Ip yordamida o‘lchash`)}</h2>
      <p>${AL(`Egri chiziqni chizg‘ich bilan to‘g‘ridan-to‘g‘ri o‘lchab bo‘lmaydi. Ipni chiziq bo‘ylab yotqizamiz, boshini belgilaymiz, so‘ng ipni to‘g‘rilab chizg‘ichga qo‘yamiz.`)}</p>
      <div class="fml">${AL(`egri chiziq uzunligi = ip uzunligi`)}</div>
      <div class="card"><h4>${AL(`Chiziq shakli`)}</h4>${slider('s3a', 'Egilish (amplituda)', .5, 3, .1, 'S3', 'amp', 'cm')}${slider('s3k', 'To‘lqinlar soni', 1, 4, .5, 'S3', 'k', '')}
      <button class="go" type="button" data-go>${AL(S3.u > .5 ? '↺ Ipni chiziqqa qaytarish' : '▶ Ipni to‘g‘rilash')}</button>${slowSeg()}</div>`;
    else if (SCENE === 3) h = `<div class="kicker">${AL(`4-sahna · hajm`)}</div><h2>${AL(`To‘g‘ri burchakli brusok`)}</h2>
      <p>${AL(`Brusokning hajmi uchta o‘lchami — uzunligi, eni va balandligi ko‘paytmasiga teng. Har bir katak 1 cm × 1 cm: bir qatlamdagi kubchalar sonini qatlamlar soniga ko‘paytirish ham shu natijani beradi.`)}</p>
      <div class="fml">${AL(`V = a · b · c`)}</div>
      <div class="card"><h4>${AL(`O‘lchamlar`)}</h4>${slider('s4a', 'Uzunligi a', 2, 15, .5, 'S4', 'a', 'cm')}${slider('s4b', 'Eni b', 2, 10, .5, 'S4', 'b', 'cm')}${slider('s4c', 'Balandligi c', 1, 8, .5, 'S4', 'c', 'cm')}</div>`;
    else if (SCENE === 4) h = `<div class="kicker">${AL(`5-sahna · suyuqlik hajmi`)}</div><h2>${AL(`Menzurka`)}</h2>
      <p>${AL(`Suyuqlik sirti devor yonida ko‘tarilib, botiq <b>menisk</b> hosil qiladi. Ko‘zni menisk sathiga keltirib, ko‘rsatishni meniskning <b>pastki</b> qismi bo‘yicha olamiz. Menzurka hajmga mos tanlanadi: kichik menzurkaning bo‘lim qiymati kichik — o‘lchash aniqroq.`)}</p>
      <div class="fml">${AL(`bo‘lim qiymati = (ikki raqam farqi) : (bo‘limlar soni)`)}</div>
      <div class="card"><h4>${AL(`Menzurka`)}</h4><div class="seg">${[10, 50, 100, 250].map(k => `<button type="button" class="btn${S5.cap === k ? ' on' : ''}" data-cap="${k}">${k} ${AL('ml')}</button>`).join('')}</div>
      ${slider('s5e', 'Ko‘z balandligi (meniskka nisbatan)', -3, 3, .1, 'S5', 'eye', 'cm')}<button class="go" type="button" data-new>${AL('⟳ Boshqa miqdor suv')}</button></div>`;
    else if (SCENE === 5) h = `<div class="kicker">${AL(`6-sahna · siqib chiqarish usuli`)}</div><h2>${AL(`Noto‘g‘ri shakldagi jism`)}</h2>
      <p>${AL(`Toshning shakli noto‘g‘ri — uni chizg‘ich bilan o‘lchab bo‘lmaydi. Tosh suvga to‘liq botganda o‘z hajmiga teng suvni siqib chiqaradi: sath ko‘tariladi.`)}</p>
      <div class="fml">${AL(`V<sub>jism</sub> = V₂ − V₁`)}</div>
      <div class="card"><h4>${AL(`Tajriba`)}</h4>${slider('s6v', 'Boshlang‘ich suv V₁', 30, 60, 1, 'S6', 'V1', 'ml')}
      <button class="go" type="button" data-go>${AL(S6.d > .5 ? '↑ Toshni chiqarish' : '▼ Toshni botirish')}</button><button class="go sec" type="button" data-new>${AL('⟳ Boshqa tosh')}</button>${slowSeg()}</div>`;
    else if (SCENE === 7) h = `<div class="kicker">${AL(`8-sahna · birliklar`)}</div><h2>${AL(`1 m³ da necha litr?`)}</h2>
      <p>${AL(`Shaffof kubning qirrasi 1 m = 10 dm. Uni 1 litrli (1 dm³) kublar bilan to‘ldiramiz: bir qatlamda 10 · 10 = 100 ta, qatlamlar 10 ta — jami 1000 ta. Yonida 1 litrli sut paketi va 1 cm³ li qand bor: qand paketga 1000 marta sig‘adi.`)}</p>
      <div class="fml">${AL(`1 m³ = 1000 l · 1 l = 1000 cm³`)}</div>
      <div class="card"><h4>${AL(`Kamera`)}</h4><div class="seg">${['1 m³', '1 l', '1 cm³'].map((t, i) => `<button type="button" class="btn${S8.foc === i ? ' on' : ''}" data-foc="${i}">${AL(t)}</button>`).join('')}</div>
      <button class="go" type="button" data-go>${AL(S8.u >= 1 ? '↺ Kubni bo‘shatish' : S8.run ? '⏸ To‘xtatish' : '▶ 1 m³ ni litr kublar bilan to‘ldirish')}</button><button class="go sec" type="button" data-new>${AL('⟳ Boshqa topshiriq')}</button>${slowSeg()}</div>`;
    else h = `<div class="kicker">${AL(`7-sahna · suvda suzuvchi jism`)}</div><h2>${AL(`Cho‘ktirgich bilan o‘lchash`)}</h2>
      <p>${AL(`Yog‘och suvda suzadi va to‘liq botmaydi — siqib chiqargan suv uning hajmidan kam. Shuning uchun uni og‘ir <b>cho‘ktirgich</b> (po‘lat brusok) bilan birga botiramiz va cho‘ktirgichning o‘z hajmini ayiramiz.`)}</p>
      <div class="fml">${AL(`V<sub>yog‘och</sub> = V₃ − V₂`)}</div>
      <div class="card"><h4>${AL(`Bosqichlar`)}</h4>${slider('s7v', 'Boshlang‘ich suv V₁', 40, 60, 1, 'S7', 'V1', 'ml')}${slider('s7h', 'Yog‘och balandligi', 2, 4.5, .1, 'S7', 'hw', 'cm')}
      <table class="u" style="margin-top:8px">${['1) faqat suv: V₁', '2) yog‘och suzib turibdi', '3) po‘lat botgan: V₂', '4) po‘lat + yog‘och: V₃'].map((t, i) => `<tr${S7.ph === i ? ' style="color:#f5c45e"' : ''}><td>${AL(t)}</td><td>${S7.rd[i] == null ? '—' : f(Math.round(S7.rd[i]), 0) + ' ' + AL('ml')}</td></tr>`).join('')}</table>
      <button class="go" type="button" data-go>${AL(S7.ph < 3 ? '▶ Keyingi bosqich' : '↺ Boshidan')}</button>${slowSeg()}</div>`;
    el.innerHTML = h + askCard() + UNITS() + `<p class="note">${AL(`Sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring. Klavishlar: 1–8 sahna, Probel — boshlash, R — qaytadan, F — to‘liq ekran.`)}</p>`;
    $$('input[type=range]', el).forEach(e => e.oninput = () => {
      const v = +e.value; OBJ[e.dataset.o][e.dataset.k] = v; $('#' + e.id + 'V').textContent = f(v, dec(+e.step)) + (e.dataset.u ? ' ' + AL(e.dataset.u) : '');
      onParam(e.dataset.o, e.dataset.k);
    });
    $$('[data-slow]', el).forEach(b => b.onclick = () => { P.slow = +b.dataset.slow; renderPanel(); });
    $$('[data-edge]', el).forEach(b => b.onclick = () => { S1.edge = b.dataset.edge === 'true'; upd1(); renderPanel(); });
    $$('[data-cap]', el).forEach(b => b.onclick = () => { S5.cap = +b.dataset.cap; set5cap(); renderPanel(); });
    $$('[data-foc]', el).forEach(b => b.onclick = () => { S8.foc = +b.dataset.foc; focus8(); renderPanel(); });
    const g = $('[data-go]', el); if (g) g.onclick = go;
    const n = $('[data-new]', el); if (n) n.onclick = () => { renew(); renderPanel(); };
    const ag = $('#ansGo'); if (ag) { ag.onclick = check; $('#ansIn').onkeydown = e => { if (e.key === 'Enter') check(); }; }
    viewOffset();
  }
  function onParam(o, k) {
    if (o === 'S1') upd1(); else if (o === 'S2') upd2(); else if (o === 'S3') { upd3geom(); } else if (o === 'S4') upd4(); else if (o === 'S5') upd5();
    else if (o === 'S6') upd6(); else if (o === 'S7') { S7.ph = 0; S7.from = 0; S7.u = 1; S7.rd = [null, null, null, null]; upd7(); renderPanel(); }
    const fb = $('#ansFb'); if (fb) fb.className = 'fb';
  }
  function renew() {
    if (SCENE === 0) { S1.L = rnd(6, 26); upd1(); }
    else if (SCENE === 1) { S2.t = rnd(.07, .13, .001); upd2(); }
    else if (SCENE === 4) { S5.V = rnd(S5.cap * .15, S5.cap * .92); upd5(); }
    else if (SCENE === 5) { S6.Vs = rnd(5, 15, .1); S6.d = 0; S6.run = false; upd6(); }
    else if (SCENE === 7) new8();
  }
  function focus8() { const [t, r, th, ph] = FOC8[S8.foc]; fly = { t0: performance.now() / 1000, ft: CAM.t.clone(), tt: t, fr: CAM.r, tr: r * (innerWidth < 760 ? 1.3 : 1), fth: CAM.th, tth: th, fph: CAM.ph, tph: ph }; }
  function go() {
    paused = false;
    if (SCENE === 2) { S3.dir = S3.u > .5 ? -1 : 1; S3.run = true; }
    else if (SCENE === 5) { S6.dir = S6.d > .5 ? -1 : 1; S6.run = true; }
    else if (SCENE === 7) { if (S8.u >= 1) { S8.u = 0; S8.run = false; upd8(); } else S8.run = !S8.run; }
    else if (SCENE === 6) { const nx = S7.ph < 3 ? S7.ph + 1 : 0; if (nx === 0) S7.rd = [null, null, null, null]; S7.from = S7.ph; S7.ph = nx; S7.u = 0; }
    renderPanel();
  }
  function reset() {
    if (SCENE === 2) { S3.u = 0; S3.run = false; upd3(); }
    else if (SCENE === 5) { S6.d = 0; S6.run = false; upd6(); }
    else if (SCENE === 6) { S7.ph = 0; S7.from = 0; S7.u = 1; S7.rd = [null, null, null, null]; upd7(); }
    else if (SCENE === 7) { S8.u = 0; S8.run = false; upd8(); }
    renderPanel();
  }

  // ---------------- har kadr ----------------
  function step(dt) {
    if (paused) return; const k = dt * P.slow;
    if (SCENE === 2 && S3.run) { S3.u = clamp(S3.u + S3.dir * k / 2.4, 0, 1); upd3(); if (S3.u <= 0 || S3.u >= 1) { S3.run = false; renderPanel(); } }
    if (SCENE === 5 && S6.run) { S6.d = clamp(S6.d + S6.dir * k / 3, 0, 1); upd6(); if (S6.d <= 0 || S6.d >= 1) { S6.run = false; renderPanel(); } }
    if (SCENE === 7 && S8.run) { S8.u = clamp(S8.u + k / 9, 0, 1); upd8(); if (S8.u >= 1) { S8.run = false; renderPanel(); } }
    if (SCENE === 6 && S7.u < 1) { S7.u = clamp(S7.u + k / 1.8, 0, 1); upd7(); if (S7.u >= 1) renderPanel(); }
  }
  function draw() {
    const c = '#5fe8ff', w = '#e8ecf4', y = '#f5c45e';
    if (SCENE === 0) {
      const d = par1() * 10;
      label('a_t', 'qalam uchi', y, V3(r1(), 1.4, .55)); label('a_0', 'nol belgisi', w, V3(0, 1.3, -.4));
      hud(`<div class="k">Uzunlik · chizg‘ich, bo‘lim qiymati 1 mm</div>Ko‘z burchagi <b>${f(S1.eye, 0)}°</b> · paralaks siljishi ≈ <b>${f(Math.abs(d), 1)} mm</b><br>Boshlanish: <b>${S1.edge ? 'chizg‘ich cheti (xato!)' : 'nol belgisi'}</b>`);
    } else if (SCENE === 1) {
      label('b_n', `N = ${S2.N} varaq`, w, V3(15, h2() + 1.2, -10)); label('b_s', '297 mm × 210 mm', w, V3(15, .2, 1.5));
      hud(`<div class="k">Yupqa jism · ko‘p nusxani o‘lchash</div>Varaqlar soni N = <b>${S2.N}</b> · bitta varaq: d = h : N`);
    } else if (SCENE === 2) {
      label('c_0', 'ip boshi (nol)', w, V3(0, 1.4, 4.7)); label('c_e', 'egri chiziq', '#ff9b9b', V3(9, .8, -1.5 - S3.amp - .6));
      hud(`<div class="k">Egri chiziq · ip usuli</div>${S3.u >= .999 ? 'Ip to‘g‘rilandi: uchidagi ko‘rsatishni lupadan o‘qing.' : S3.run ? 'Ip chizg‘ichga ko‘chirilmoqda…' : 'Ip chiziq bo‘ylab yotqizilgan.'}`);
    } else if (SCENE === 3) {
      const { a, b, c: cc } = S4, V = a * b * cc;
      label('d_a', `a = ${f(a, 1)} cm`, c, V3(a / 2, -.2, 1.6)); label('d_b', `b = ${f(b, 1)} cm`, c, V3(a + 1.9, 0, -b / 2)); label('d_c', `c = ${f(cc, 1)} cm`, c, V3(-1.9, cc / 2 + .4, 0));
      hud(`<div class="k">Hajm · to‘g‘ri burchakli brusok</div>V = a · b · c = ${f(a, 1)} · ${f(b, 1)} · ${f(cc, 1)} = <b>?</b> cm³ · 1 cm³ = 1 ml`);
    } else if (SCENE === 4) {
      const cc = J5.c; label('e_c', `${S5.cap} ml menzurka`, w, V3(0, BASE + cc.H + .8, 0));
      hud(`<div class="k">Suyuqlik hajmi · menzurka</div>Bo‘lim qiymati <b>${f(cc.div, cc.div < 1 ? 1 : 0)} ml</b> · ko‘z ${Math.abs(S5.eye) < .15 ? '<b>menisk sathida ✓</b>' : `<b>${S5.eye > 0 ? 'yuqorida' : 'pastda'}</b> — ko‘rsatish ${S5.eye > 0 ? 'ortiq' : 'kam'} o‘qiladi`}`);
    } else if (SCENE === 5) {
      label('f_s', 'tosh', w, J6.stone.position.clone().add(V3(1.8, 0, 0)));
      hud(`<div class="k">Siqib chiqarish usuli</div>V₁ = <b>${f(S6.V1, 0)} ml</b> · hozirgi ko‘rsatish V = <b>?</b> (lupadan) · botgan qismi: <b>${f(J6.sub / S6.Vs * 100, 0)} %</b>`);
    } else if (SCENE === 7) {
      const n = J8.L.count;
      label('h_m', '1 m³', c, V3(50, 106, -50)); label('h_l', '1 l = 1 dm³', y, V3(118, 24, 2)); label('h_c', '1 cm³ = 1 ml', w, V3(132, 2.4, 4)); label('h_r', '1 m = 100 cm', w, V3(50, 3, 10));
      hud(`<div class="k">Hajm birliklari · 1 m³ = 1000 l</div>Kubga joylandi: <b>${n}</b> ta litr kub = <b>${n}</b> l = <b>${f(n / 1000, 3)}</b> m³<br>Qatlamlar: <b>${Math.floor(n / 100)}</b> ta to‘liq (har birida 100 l)`);
    } else {
      label('g_s', 'po‘lat', w, J7.steel.position.clone().add(V3(1.7, 0, 0))); label('g_w', 'yog‘och', y, J7.wood.position.clone().add(V3(1.9, 0, 0)));
      hud(`<div class="k">Suzuvchi jism · cho‘ktirgich bilan</div>${['Menzurkada faqat suv.', 'Yog‘och suzmoqda: uning faqat bir qismi botgan!', 'Faqat po‘lat cho‘ktirgich botgan.', 'Po‘lat va yog‘och birga to‘liq botgan.'][S7.ph]} Ko‘rsatish (1 ml gacha): <b>${f(J7.read, 0)} ml</b>`);
    }
  }
  const FOGF = () => SCENE === 7 ? 1400 : 520;
  function render() {
    const W = stage.clientWidth, H = stage.clientHeight;
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); renderer.render(scene, camera);
    const lp = lupaPose(), box = $('#lupa');
    if (!lp) { box.hidden = true; return; }
    box.hidden = false; const sp = box.querySelector('span'); if (sp._n !== lp.name) { sp._n = lp.name; sp.textContent = AL(lp.name); }
    const r = box.getBoundingClientRect(), c = renderer.domElement.getBoundingClientRect(), x = r.left - c.left + 2, y = c.bottom - r.bottom + 2, w = r.width - 4, h = r.height - 4;
    lupaCam.aspect = w / h; lupaCam.up.copy(lp.up); lupaCam.position.copy(lp.p); lupaCam.lookAt(lp.t); lupaCam.updateProjectionMatrix();
    STARS.visible = false; scene.fog.far = 1e5;
    renderer.setScissorTest(true); renderer.setScissor(x, y, w, h); renderer.setViewport(x, y, w, h); renderer.clear(); renderer.render(scene, lupaCam);
    renderer.setScissorTest(false); STARS.visible = true; scene.fog.far = FOGF();
  }
  let last = 0;
  function animate() {
    requestAnimationFrame(animate); const now = performance.now() / 1000, dt = Math.min(.05, now - last); last = now; tick++;
    step(dt); camUpdate(); draw(); STARS.position.copy(camera.position); render();
  }

  // ---------------- boshqaruv ----------------
  const PRE = ['a_', 'b_', 'c_', 'd_', 'e_', 'f_', 'g_', 'h_'];
  function setScene(i) {
    SCENE = i; G.forEach((g, k) => g.visible = k === i); hideLabels(PRE[i]);
    $$('#scenes .btn').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
    scene.fog.near = i === 7 ? 420 : 120; scene.fog.far = FOGF(); frame(i); paused = false; renderPanel();
  }
  function toggleFull() { const d = document; if (d.fullscreenElement) d.exitFullscreen && d.exitFullscreen(); else (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || (() => { })).call(d.documentElement); }
  function bindUI() {
    $('#scenes').innerHTML = NAMES.map((n, i) => `<button type="button" class="btn" data-s="${i}" aria-pressed="false">${AL(n)}</button>`).join('');
    $$('#scenes .btn').forEach(b => b.onclick = () => setScene(+b.dataset.s));
    $('#full').onclick = toggleFull;
    document.addEventListener('fullscreenchange', () => $('#full').classList.toggle('on', !!document.fullscreenElement));
    addEventListener('keydown', e => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.nodeName) && e.target.type !== 'range') return;
      const k = e.key;
      if (k >= '1' && k <= '8') setScene(+k - 1); else if (k === 'f' || k === 'F') toggleFull(); else if (k === 'r' || k === 'R') reset();
      else if (k === ' ' && e.target.nodeName !== 'BUTTON') { e.preventDefault(); if ([2, 5, 6, 7].includes(SCENE)) { if (S3.run || S6.run || (SCENE === 6 && S7.u < 1)) paused = !paused; else go(); } }
    });
  }

  // ---------------- ovozli namoyish ----------------
  let tourId = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function caption(t) { const c = $('#cap'); c._t = t; if (!t) { c.style.display = 'none'; return; } c.style.display = 'block'; c.textContent = AL(t); }
  // Ovoz: umumiy modul (js/f7.js) — oldindan yaratilgan MP3 (audio/model-1-1/<til>/), bo'lmasa o'sha tildagi qurilma ovozi; subtitr doim chiqadi
  async function say(t, id) {
    caption(t); const t0 = performance.now();
    const r = window.F7V ? await F7V.say(t, 'model-1-1') : 'none';
    if (id !== tourId) throw 0;
    const rest = Math.max(2500, AL(t).length * 62) - (performance.now() - t0);
    if (r !== 'end' && rest > 0) await wait(rest);
    if (id !== tourId) throw 0;
  }
  const TOUR = [
    [0, () => { S1.edge = false; S1.eye = 0; S1.L = 12.7; upd1(); }, 'Chizg‘ich bilan uzunlikni o‘lchaymiz. Qalam boshi nol belgisiga qo‘yilgan, ko‘z shkalaga tik qaraydi. Lupada uchining qarshisida 12 santimetr va 7 millimetr: 12,7 santimetr.'],
    [0, () => { S1.eye = 35; }, 'Endi ko‘zni qiya tuting. Lupadagi ko‘rsatish siljiydi — bu paralaks xatosi. Shuning uchun shkalaga doim tik qaraymiz.'],
    [0, () => { S1.eye = 0; S1.edge = true; upd1(); }, 'Endi qalamni chizg‘ich chetidan qo‘ydik. Chet nol belgisidan oldinda, shuning uchun natija haqiqiydan kichik chiqadi. Jism boshi doim nol belgisiga qo‘yiladi.'],
    [1, () => { S2.N = 500; S2.t = .1; upd2(); }, 'Bitta varaq juda yupqa. 500 varaqni birga o‘lchaymiz: 5 santimetr, ya’ni 50 millimetr. 50 ni 500 ga bo‘lsak, bitta varaq 0,1 millimetr chiqadi.'],
    [2, () => { S3.u = 0; upd3(); go(); }, 'Egri chiziq uzunligini ip bilan o‘lchaymiz: ipni chiziq bo‘ylab yotqizib, so‘ng to‘g‘rilab chizg‘ichga qo‘yamiz.'],
    [3, () => { }, 'Brusokning hajmi uning uzunligi, eni va balandligi ko‘paytmasiga teng: V teng a ko‘paytirilgan b ko‘paytirilgan c.'],
    [4, () => { S5.eye = 0; }, 'Menzurkada suv sirti botiq — bu menisk. Ko‘zni menisk sathiga keltirib, uning pastki qismi bo‘yicha o‘qiymiz.'],
    [5, () => { S6.d = 0; upd6(); go(); }, 'Noto‘g‘ri shakldagi toshni suvga botiramiz. Sath ko‘tariladi. Tosh hajmi keyingi va boshlang‘ich ko‘rsatishlar ayirmasiga teng.'],
    [6, () => { reset(); go(); }, 'Yog‘och suvda suzadi, shuning uchun uni po‘lat cho‘ktirgich bilan birga botiramiz va cho‘ktirgichning hajmini ayiramiz.'],
    [7, () => { S8.u = 0; S8.run = true; upd8(); }, 'Bir kubik metrni bir litrli kublar bilan to‘ldiramiz. Bir qatlamda yuzta kub, qatlamlar o‘nta: jami ming litr. Demak, bir kubik metr ming litrga, bir litr esa ming kubik santimetrga teng.']
  ];
  async function tour() {
    const id = ++tourId;
    try { for (const [s, fn, t] of TOUR) { if (id !== tourId) return; setScene(s); fn(); renderPanel(); await wait(900); await say(t, id); await wait(600); } } catch (e) { /* to‘xtatildi */ }
    if (id === tourId) { caption(''); tourEnd(); }
  }
  const tourEnd = () => { if (window.parent !== window) try { window.parent.postMessage({ m3d: 'tourend' }, location.origin === 'null' ? '*' : location.origin); } catch (e) { } };
  function stopTour() { tourId++; caption(''); if (window.F7V) F7V.stop(); }
  addEventListener('f7:voice', () => { if (tourId) { stopTour(); tourEnd(); } });
  // til almashsa: sahna nomlari, panel, HUD, yorliqlar va lupa yozuvi yangi tilda
  addEventListener('f7:lang', () => {
    if (!READY) return;
    $$('#scenes .btn').forEach((b, i) => { b.textContent = AL(NAMES[i]); });
    renderer.domElement.setAttribute('aria-label', AL('3D sahna: sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring'));
    $('#hud')._h = null; const sp = $('#lupa span'); if (sp) sp._n = null;
    renderPanel(); const c = $('#cap'); if (c.style.display === 'block' && c._t) c.textContent = AL(c._t);
  });
  addEventListener('message', e => {
    if (e.source !== window.parent || (location.origin !== 'null' && e.origin !== location.origin)) return;
    const d = e.data; if (!d || typeof d !== 'object') return;
    if (d.m3d === 'tour' && READY) tour(); else if (d.m3d === 'stop') stopTour();
    else if (d.m3d === 'scene' && READY && SCN.includes(d.s)) { stopTour(); setScene(SCN.indexOf(d.s)); }
  });

  function init() {
    try {
      if (!window.THREE) throw new Error('three.js yuklanmadi');
      initThree(); bindUI(); upd1(); upd2(); upd3geom(); upd4(); upd5(); upd6(); upd7(); upd8();
      const want = SCN.indexOf(decodeURIComponent((location.hash || '').slice(1)));
      const i = want >= 0 ? want : 0, [t, r, th, ph] = FR[i];
      CAM.t.copy(t); CAM.r = r * 1.8; CAM.th = th - .8; CAM.ph = .7; setScene(i);
    } catch (err) {
      console.error(err); const L = $('#loader'); L.textContent = AL('3D modelni ishga tushirib bo‘lmadi. Brauzeringiz WebGL’ni qo‘llab-quvvatlashini tekshiring.'); return;
    }
    $('#loader').style.opacity = 0; setTimeout(() => { const l = $('#loader'); if (l) l.remove(); }, 900);
    last = performance.now() / 1000; animate(); READY = true;
    addEventListener('hashchange', () => { const i = SCN.indexOf(decodeURIComponent(location.hash.slice(1))); if (i >= 0) setScene(i); });
    if (window.parent !== window) try { window.parent.postMessage({ m3d: 'ready' }, location.origin === 'null' ? '*' : location.origin); } catch (e) { }
  }
  (window.F7I ? F7I.ready : Promise.resolve()).then(init);
})();
