/* «Interaktiv model: vaqtni o‘lchash (3D)» — 1.3-mavzu.
   Yetti sahna bitta 3D olamda (1 birlik = 1 m), darslik ketma-ketligida:
   1 100 m yugurish: elektron taymer va qo‘l sekundomeri · 2 kurantlar (analog soat) · 3 yorug‘lik darvozasi ·
   4 laboratoriya mayatnigi (20 ta tebranish) · 5 davr va ip uzunligi (grafik) · 6 Gyuygens mayatnikli soati · 7 yuqori tezlikdagi video kadrlari.
   Fizika: mayatnik θ'' = −(g/L)·sinθ − cθ' (RK4, kichik qadamlar); aravacha qiya yo‘lda a = g·sinα − μg·cosα; erkin tushish.
   Ota sahifadan postMessage: {m3d:'tour'} — ovozli namoyish, {m3d:'stop'} — to‘xtatish, {m3d:'scene', s:'mayatnik'} — sahnani ochish. */
(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const AL = s => window.YAF_ALIF ? YAF_ALIF.A(String(s)) : String(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f = (v, d = 1) => { let s = (+v).toFixed(d); if (/^-0(\.0*)?$/.test(s)) s = s.slice(1); s = s.replace('-', '−'); if (Math.abs(v) >= 10000) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return window.F7I && F7I.lang === 'en' ? s : s.replace('.', ','); };
  const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.').replace('−', '-'));
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const rnd = (a, b, st) => { const v = a + Math.random() * (b - a); return st ? Math.round(v / st) * st : v; };
  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const G0 = 9.81, DEG = Math.PI / 180;

  const SCN = ['sprint', 'analog', 'darvoza', 'mayatnik', 'uzunlik', 'gyuygens', 'kadr'];
  const NAMES = ['1 · 100 m yugurish', '2 · Kurantlar', '3 · Yorug‘lik darvozasi', '4 · Mayatnik', '5 · Davr va uzunlik', '6 · Mayatnikli soat', '7 · Video kadrlari'];
  const P = { slow: 1 };
  const S1 = { T: 10.4, st: 0, t: 0, x: 0, gun: 0, hand: 0, hOn: false, hDone: false, elT: null };
  const S2 = { h: 10, m: 9, s: 0, run: false };
  const S3 = { d: .5, ang: 6, st: 0, x: 0, v: 0, t: 0, t1: null, t2: null, hand: 0, hOn: false, hDone: false };
  const S4 = { L: .64, A: 10, th: 0, w: 0, run: false, sw: 0, swOn: false, swDone: false, cnt: 0, prev: 0 };
  const S5 = { L: 1, th: 0, w: 0, meas: false, t: 0, cnt: 0, prev: 0, pts: [], Tq: 2 };
  const S6 = { L: .994, th: .1, w: 0, sim: 0, clk: 0, ph: 0, half: 0 };
  const S7 = { fps: 30, run: false, t: 0 };
  const OBJ = { S1, S2, S3, S4, S5, S6, S7 };
  let SCENE = 0, paused = false, READY = false;

  // ---------------- three.js ----------------
  const stage = $('#stage');
  let renderer, scene, camera, lupaCam, SUN, STARS, HEMI, FLOOR, SKY, DUSK, DAY = false; // 1-sahna — kunduzgi stadion
  const G = SCN.map(() => new THREE.Group());
  const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
  const cast = m => { m.castShadow = m.receiveShadow = true; return m; };
  const box = (w, h, d, m) => cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
  const cyl = (r1, r2, h, m, seg = 24) => cast(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m));
  const sph = (r, m, seg = 24) => cast(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), m));
  function rodBetween(a, b, r, m) { const d = b.clone().sub(a), c = cyl(r, r, d.length(), m, 8); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return c; }
  const MAXA = () => renderer.capabilities.getMaxAnisotropy();
  function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
  const woodTex = (base = '#9a6634', rep = 1) => {
    const t = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const y = (i * 37) % h; x.strokeStyle = `rgba(${i % 3 ? '60,35,15' : '255,230,190'},${.06 + (i % 5) * .025})`; x.lineWidth = 1 + (i % 3); x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= w; k += 16) x.lineTo(k, y + 3 * Math.sin(k * .03 + i)); x.stroke(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
  };
  const WOOD = () => std(0xffffff, { map: woodTex(), roughness: .7 });
  const BRASS = () => std(0xc9922e, { metalness: .85, roughness: .28 });
  const STEEL = () => std(0xb8c2cc, { metalness: .8, roughness: .3 });

  // raqamli ekran (kanvas teksturasi)
  function makeDisplay(w, h, col = '#4ade80', bg = '#06140c', font = 'JetBrains Mono') {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    let last = null;
    const set = txt => {
      if (txt === last) return; last = txt; const x = cv.getContext('2d');
      x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = col; x.font = `700 ${Math.round(cv.height * .62)}px "${font}", monospace`;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cv.width / 2, cv.height * .54); tex.needsUpdate = true;
    };
    set(''); return { mesh, set };
  }
  const sec2 = v => f(Math.max(0, v), 2);

  function initThree() {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false;
    stage.prepend(renderer.domElement); renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('aria-label', AL('3D sahna: sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring'));
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x050a18); scene.fog = new THREE.Fog(0x050a18, 60, 400);
    camera = new THREE.PerspectiveCamera(40, 1, .02, 4000);
    lupaCam = new THREE.PerspectiveCamera(26, 1.47, .02, 200);
    HEMI = new THREE.HemisphereLight(0xbfd6ff, 0x0b1020, .85); scene.add(HEMI);
    const sun = SUN = new THREE.DirectionalLight(0xfff1d6, .95); sun.position.set(-12, 30, 16); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 120 }); scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(0x9fb6ff, .35); fill.position.set(12, 8, 20); scene.add(fill);
    const sg = new THREE.BufferGeometry(), sp = [];
    for (let i = 0; i < 1800; i++) { const u = Math.random() * 2 * Math.PI, v = Math.random() * 2 - 1, r = 1600; sp.push(r * Math.cos(u) * Math.sqrt(1 - v * v), r * Math.abs(v) * .9 + 40, r * Math.sin(u) * Math.sqrt(1 - v * v)); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    STARS = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fb6e8, size: 2.4, sizeAttenuation: false, fog: false })); scene.add(STARS);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std(0x0b1426, { roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.002; fl.receiveShadow = true; scene.add(fl); FLOOR = [fl];
    const g1 = new THREE.GridHelper(400, 200, 0x22365a, 0x16243f); g1.position.y = .001; scene.add(g1); FLOOR.push(g1);
    SKY = canvasTex(4, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fd6'); gr.addColorStop(.6, '#8ec3ef'); gr.addColorStop(1, '#dcefff'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    DUSK = canvasTex(4, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1f4d'); gr.addColorStop(.45, '#1f4f9a'); gr.addColorStop(.8, '#5d86c4'); gr.addColorStop(1, '#e8a86a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    G.forEach(g => scene.add(g));
    build1(); build2(); build3(); build4(); build5(); build6(); build7(); loadAthletes();
    resize(); new ResizeObserver(resize).observe(stage);
    bindOrbit();
  }
  function resize() {
    const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(3, Math.max(2, devicePixelRatio || 1)));
    renderer.setSize(w, h); camera.aspect = w / h; viewOffset();
  }
  function viewOffset() {
    const W = stage.clientWidth, H = stage.clientHeight, r = $('#side').getBoundingClientRect(), c = stage.getBoundingClientRect();
    const right = r.left > c.left + W * .4 && r.top < c.top + H * .5;
    const ox = right ? (c.right - r.left + 12) / 2 : 0;
    camera.setViewOffset(W, H, ox, 0, W, H); camera.updateProjectionMatrix();
  }

  // ---------------- orbit (inersiya bilan) ----------------
  const CAM = { t: V3(0, 0, 0), r: 10, th: .2, ph: 1, vth: 0, vph: 0, drag: false };
  let fly = null, follow = false; const PHMAX = () => SCENE === 1 ? 1.95 : 1.52; // 2-sahnada pastdan minoraga qarash mumkin
  function bindOrbit() {
    const el = renderer.domElement, pts = new Map(); let pd = null;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); CAM.drag = true; fly = null; });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const pr = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(pd / d); pd = d; return; }
      CAM.vth = -(e.clientX - pr[0]) * .006; CAM.vph = -(e.clientY - pr[1]) * .005; CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .12, PHMAX());
    });
    const up = e => { pts.delete(e.pointerId); pd = null; if (!pts.size) CAM.drag = false; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); }, { passive: false });
  }
  function zoom(k) { fly = null; CAM.r = clamp(CAM.r * k, .4, 160); }
  function camUpdate() {
    if (fly) {
      const u = clamp((performance.now() / 1000 - fly.t0) / 1.3, 0, 1), e = ease(u);
      CAM.t.lerpVectors(fly.ft, fly.tt, e); CAM.r = fly.fr + (fly.tr - fly.fr) * e; CAM.th = fly.fth + (fly.tth - fly.fth) * e; CAM.ph = fly.fph + (fly.tph - fly.fph) * e;
      if (u >= 1) fly = null;
    } else if (!CAM.drag) { CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .12, PHMAX()); CAM.vth *= .9; CAM.vph *= .9; }
    const s = Math.sin(CAM.ph);
    camera.position.set(CAM.t.x + CAM.r * s * Math.sin(CAM.th), CAM.t.y + CAM.r * Math.cos(CAM.ph), CAM.t.z + CAM.r * s * Math.cos(CAM.th));
    camera.lookAt(CAM.t);
  }
  const FR = [[V3(-50.3, .75, .1), 5.2, .85, 1.42], [V3(-.9, 2.54, 14.48), 6.8, .042, 1.775], [V3(-.12, .9, -.05), 1.95, -.6, 1.3], [V3(-.05, 1.3, 0), 2.6, .2, 1.4],
    [V3(-.05, 1.6, 0), 3.4, .25, 1.4], [V3(0, 1.35, 0), 3.8, .3, 1.42], [V3(.4, 1.1, .4), 4.4, .5, 1.4]];
  function frame(i) {
    const [t, r, th, ph] = FR[i], k = innerWidth < 760 ? 1.3 : 1;
    let tth = th; while (tth - CAM.th > Math.PI) tth -= 2 * Math.PI; while (CAM.th - tth > Math.PI) tth += 2 * Math.PI;
    fly = { t0: performance.now() / 1000, ft: CAM.t.clone(), tt: t.clone(), fr: CAM.r, tr: r * k, fth: CAM.th, tth, fph: CAM.ph, tph: ph };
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

  // ---------------- odam (protsedural, bo‘g‘imli; balandligi ≈ 1,75 m) ----------------
  // Anatomik shakl: tana, son va boldir — aylanma (lathe) profil; yuz: ko‘z oqi va qorachig‘i, qosh, lab; kiyim: yeng, yoqa, kamar, poyabzal tagi
  const lathe = (pts, m, seg = 20) => cast(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), m));
  const TORSO = [[.001, -.06], [.135, -.05], [.15, .04], [.14, .14], [.128, .24], [.142, .36], [.163, .46], [.168, .52], [.14, .57], [.07, .61], [.001, .615]];
  const THIGH = [[.001, .02], [.072, 0], [.078, -.08], [.07, -.24], [.056, -.38], [.05, -.44], [.001, -.45]];
  const SHIN = [[.001, .02], [.05, 0], [.056, -.1], [.05, -.2], [.036, -.36], [.032, -.43], [.001, -.44]];
  const ARMU = [[.001, .04], [.052, .02], [.055, -.07], [.044, -.27], [.04, -.29], [.001, -.3]];
  const ARMF = [[.001, .02], [.04, 0], [.042, -.07], [.03, -.23], [.027, -.25], [.001, -.26]];
  function makeHuman(o = {}) {
    const skin = std(o.skin || 0xd9a37a, { roughness: .72 }), shirt = std(o.shirt || 0x2563eb, { roughness: .85 }), pants = std(o.pants || 0x1e293b, { roughness: .88 });
    const shoe = std(o.shoe || 0xf1f5f9, { roughness: .55 }), sole = std(0xf8fafc, { roughness: .8 }), hair = std(o.hair || 0x1c1917, { roughness: .95 });
    const shortsM = std(o.shortsC || 0x111827, { roughness: .85 }), legM = o.shorts ? skin : pants, armM = o.long ? shirt : skin;
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = .95;
    const J = {};
    const joint = (parent, x, y, z, name) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); J[name] = j; return j; };
    // tana: ko‘krak, bel, son-bo‘g‘imi; ko‘ylak yoki sport mayka
    const torso = new THREE.Group(); body.add(torso); J.torso = torso;
    const tr = lathe(TORSO, shirt, 24); tr.scale.z = .64; torso.add(tr);
    if (o.vest) { // mayka: yelka ochiq — yelka teri rangida
      [-1, 1].forEach(k => { const d = sph(.055, skin, 14); d.scale.set(1.1, .85, 1); d.position.set(.16 * k, .525, 0); torso.add(d); });
    } else {
      const col = cyl(.075, .085, .05, shirt, 18); col.scale.z = .8; col.position.y = .585; torso.add(col); // yoqa
      [-1, 1].forEach(k => { const d = sph(.06, shirt, 14); d.scale.set(1.1, .8, 1); d.position.set(.16 * k, .525, 0); torso.add(d); });
    }
    const hipM = o.shorts ? shortsM : pants;
    const pel = lathe([[.001, .06], [.14, .06], [.152, 0], [.15, -.08], [.12, -.13], [.001, -.14]], hipM, 22); pel.scale.z = .68; pel.position.y = .02; torso.add(pel);
    if (o.num) { const bib = new THREE.Mesh(new THREE.PlaneGeometry(.17, .13), std(0xffffff, { map: canvasTex(128, 100, (x, w, h) => { x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.fillStyle = '#0f172a'; x.font = '700 66px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.num, w / 2, h / 2 + 4); }), roughness: .9 })); bib.position.set(0, .33, .1); bib.rotation.x = -.08; torso.add(bib); }
    // bo‘yin va bosh: kalla, jag‘, quloq, burun, ko‘zlar, qosh, lab, soch
    const neck = cyl(.048, .055, .11, skin, 14); neck.position.y = .64; torso.add(neck);
    const head = new THREE.Group(); head.position.y = .79; torso.add(head); J.head = head;
    const sk = sph(.1, skin, 28); sk.scale.set(.88, 1.02, .98); sk.position.y = .015; head.add(sk);
    const jaw = sph(.085, skin, 22); jaw.scale.set(.86, .8, .92); jaw.position.set(0, -.045, .022); head.add(jaw);
    const nose = sph(.016, skin, 10); nose.scale.set(.8, 1.3, 1.1); nose.position.set(0, -.012, .096); head.add(nose);
    const white = std(0xf8fafc, { roughness: .35 }), iris = std(o.eyes || 0x3b2416, { roughness: .3 }), browM = std(o.hair || 0x1c1917, { roughness: .9 });
    [-1, 1].forEach(k => {
      const e = sph(.016, white, 12); e.scale.set(1.2, .8, .6); e.position.set(.034 * k, .018, .084); head.add(e);
      const ir = sph(.0085, iris, 10); ir.position.set(.034 * k, .018, .093); head.add(ir);
      const br = box(.032, .006, .008, browM); br.position.set(.035 * k, .04, .09); br.rotation.z = -.12 * k; head.add(br);
      const ear = sph(.024, skin, 10); ear.scale.set(.45, 1, .75); ear.position.set(.088 * k, .005, -.005); head.add(ear);
    });
    const lip = sph(.018, std(0xb4636b, { roughness: .6 }), 12); lip.scale.set(1.5, .45, .6); lip.position.set(0, -.052, .088); head.add(lip);
    // soch: qisqa — tepada va ensada qalpoq + peshona chizig‘i; uzun — orqaga tushgan soch va dumcha
    const hc = sph(.106, hair, 26, ); hc.scale.set(.92, o.longHair ? .95 : .72, 1.02); hc.position.set(0, o.longHair ? .03 : .05, -.014); head.add(hc);
    const back = sph(.1, hair, 20); back.scale.set(.9, .85, .7); back.position.set(0, -.005, -.04); head.add(back);
    if (o.longHair) { const lh = lathe([[.001, .02], [.085, 0], [.09, -.12], [.07, -.22], [.001, -.24]], hair, 16); lh.scale.z = .55; lh.position.set(0, -.02, -.055); head.add(lh); }
    if (o.cap) { const cm = std(o.cap, { roughness: .8 }), c = sph(.112, cm, 22); c.scale.set(.95, .6, 1.03); c.position.y = .05; head.add(c);
      const v = cyl(.09, .09, .008, cm, 22); v.scale.set(1, 1, .75); v.position.set(0, .04, .1); v.rotation.x = .12; head.add(v); }
    // qo‘l: yelka → tirsak → kaft (barmoqlar va bosh barmoq)
    [-1, 1].forEach(k => {
      const s = k < 0 ? 'L' : 'R';
      const sh = joint(torso, .19 * k, .52, 0, 'sh' + s);
      const ua = lathe(ARMU, o.vest ? skin : (o.long ? shirt : skin), 14); sh.add(ua);
      if (!o.long && !o.vest) { const sl = lathe([[.04, .06], [.064, .02], [.066, -.07], [.062, -.15], [.058, -.152]], shirt, 14); sl.material = shirt.clone(); sl.material.side = THREE.DoubleSide; sh.add(sl); } // kalta yeng
      const el = joint(sh, 0, -.29, 0, 'el' + s);
      const fa = lathe(ARMF, armM, 14); el.add(fa); el.add(sph(.035, armM, 12)); // tirsak
      if (o.long) { const cf = cyl(.031, .031, .03, shirt, 12); cf.position.y = -.235; el.add(cf); }
      const hand = new THREE.Group(); hand.position.y = -.27; el.add(hand); J['hand' + s] = hand;
      const palm = sph(.044, skin, 14); palm.scale.set(.95, 1.2, .5); palm.position.y = -.035; hand.add(palm);
      const fing = sph(.038, skin, 12); fing.scale.set(.9, 1.15, .45); fing.position.set(0, -.085, .006); hand.add(fing);
      const th = sph(.014, skin, 8); th.scale.set(1, 2.2, 1); th.position.set(-.03 * k, -.045, .022); th.rotation.z = .5 * k; hand.add(th);
      // oyoq: son → tizza → boldir → poyabzal
      const hp = joint(body, .085 * k, 0, 0, 'hip' + s);
      hp.add(lathe(THIGH, legM, 16));
      if (o.shorts) { const sc = lathe([[.088, .02], [.09, -.1], [.086, -.2], [.001, -.201]], shortsM, 16); hp.add(sc); }
      const kn = joint(hp, 0, -.44, 0, 'kn' + s);
      kn.add(lathe(SHIN, legM, 16)); kn.add(sph(.047, legM, 14)); // tizza
      if (o.socks) { const so = cyl(.036, .034, .08, std(o.socks), 12); so.position.y = -.39; kn.add(so); }
      const ft = new THREE.Group(); ft.position.set(0, -.45, 0); kn.add(ft);
      const up = sph(.055, shoe, 16); up.scale.set(.72, .6, 1.75); up.position.set(0, -.005, .04); ft.add(up);
      const sl2 = box(.075, .02, .2, sole); sl2.position.set(0, -.03, .04); ft.add(sl2);
    });
    g.userData.J = J; return g;
  }
  // yugurish sikli: ph — faza (rad)
  function runPose(h, ph, amp = 1) {
    const J = h.userData.J, s = Math.sin(ph), c = Math.cos(ph);
    J.torso.rotation.x = .22 * amp;
    J.hipL.rotation.x = -.9 * s * amp; J.hipR.rotation.x = .9 * s * amp;
    J.knL.rotation.x = (1.1 + .9 * Math.max(0, c)) * amp * (s > 0 ? 1 : .35); J.knR.rotation.x = (1.1 + .9 * Math.max(0, -c)) * amp * (s < 0 ? 1 : .35);
    J.shL.rotation.x = .9 * s * amp; J.shR.rotation.x = -.9 * s * amp; J.elL.rotation.x = -1.4 * amp; J.elR.rotation.x = -1.4 * amp;
    h.children[0].position.y = .95 - .06 * amp + .05 * Math.abs(c) * amp;
  }
  function standPose(h) { const J = h.userData.J; ['hipL', 'hipR', 'knL', 'knR', 'shL', 'shR', 'elL', 'elR'].forEach(k => J[k].rotation.set(0, 0, 0)); J.torso.rotation.set(0, 0, 0); J.shL.rotation.z = -.08; J.shR.rotation.z = .08; h.children[0].position.y = .95; }

  // qo‘l sekundomeri (3D)
  function makeStopwatch(r = .035) {
    const g = new THREE.Group(), b = cyl(r, r, r * .5, std(0x334155, { metalness: .4, roughness: .4 }), 32); b.rotation.x = Math.PI / 2; g.add(b);
    const crown = cyl(r * .18, r * .18, r * .35, STEEL(), 12); crown.position.y = r * 1.12; g.add(crown);
    const d = makeDisplay(r * 1.4, r * .62); d.mesh.position.z = r * .26; g.add(d.mesh);
    return { g, set: d.set };
  }

  // stadion tribunasi
  function buildStands(g) {
    const ROWS = 7, N = 64, X0 = -55, DX = 1.72, RH = .42, RD = .9, Z0 = -4.4;
    const conc = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#8b939e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '40,44,52' : '230,234,240'},${Math.random() * .12})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(30, 1);
    const cm = std(0xffffff, { map: conc, roughness: .95 });
    for (let k = 0; k < ROWS; k++) { const s = box(112, RH * (k + 1), RD, cm); s.position.set(0, RH * (k + 1) / 2, Z0 - k * RD); g.add(s); }
    const wall = box(112, RH * (ROWS + 1) + 1.2, .4, cm); wall.position.set(0, (RH * (ROWS + 1) + 1.2) / 2, Z0 - ROWS * RD - .1); g.add(wall);
    // o‘tish yo‘laklari (zinalar) — har 16 o‘rindiqda
    const AIS = [16, 32, 48];
    const stepM = std(0xd6d3d1, { roughness: .9 });
    AIS.forEach(i => { for (let k = 0; k < ROWS; k++) { const st = box(1.2, RH / 2, RD / 2, stepM); st.position.set(X0 + i * DX, RH * (k + 1) + RH / 4, Z0 - k * RD - RD / 4); g.add(st); } });
    // o‘rindiqlar va tomoshabinlar
    const seats = [], ppl = [];
    for (let k = 0; k < ROWS; k++) for (let i = 0; i < N; i++) { if (AIS.includes(i)) continue; const x = X0 + i * DX, y = RH * (k + 1), z = Z0 - k * RD - .2; seats.push([x, y, z, k]); if (Math.random() < .86) ppl.push([x, y, z, k, i]); }
    const I = (geo, n, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const W = std(0xffffff, { roughness: .8 }), dm = new THREE.Object3D(), C = new THREE.Color();
    const put = (m, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, col) => { dm.position.set(x, y, z); dm.rotation.set(rx, ry, rz); dm.scale.set(sx, sy, sz); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); if (col != null) m.setColorAt(i, C.set(col)); };
    // o‘rindiq: o‘tirg‘ich va suyanchiq (bitta geometriya)
    const sg = new THREE.BoxGeometry(.46, .06, .42), bg = new THREE.BoxGeometry(.46, .38, .05); bg.translate(0, .2, -.2);
    const SC = [0x1d4ed8, 0x1d4ed8, 0xf8fafc, 0x16a34a];
    const lg = new THREE.BoxGeometry(.07, .38, .07); lg.translate(0, -.2, -.05);
    [sg, bg].forEach(geo => { const m = I(geo, seats.length, std(0xffffff, { roughness: .45 })); seats.forEach(([x, y, z, k], n) => put(m, n, x, y + .4, z, 0, 0, 0, 1, 1, 1, SC[Math.floor(k / 2) % 4])); m.instanceColor.needsUpdate = true; });
    const lM = I(lg, seats.length, STEEL()); seats.forEach(([x, y, z], n) => put(lM, n, x, y + .4, z));
    // o‘tirgan odam: tana (lathe), bosh, soch, son, boldir, qo‘l, poyabzal
    const n = ppl.length, torsoGeo = new THREE.LatheGeometry(TORSO.map(([r, y]) => new THREE.Vector2(r, y)), 14);
    const tM = I(torsoGeo, n, W), hM = I(new THREE.SphereGeometry(.1, 14, 10), n, W), hrM = I(new THREE.SphereGeometry(.106, 14, 10), n, W);
    const thM = I(new THREE.LatheGeometry(THIGH.map(([r, y]) => new THREE.Vector2(r, y)), 10), 2 * n, W), shM = I(new THREE.LatheGeometry(SHIN.map(([r, y]) => new THREE.Vector2(r, y)), 10), 2 * n, W);
    const aM = I(new THREE.LatheGeometry(ARMU.map(([r, y]) => new THREE.Vector2(r, y)), 10), 2 * n, W), faM = I(new THREE.LatheGeometry(ARMF.map(([r, y]) => new THREE.Vector2(r, y)), 10), 2 * n, W);
    const ftM = I(new THREE.SphereGeometry(.06, 10, 8), 2 * n, W);
    const SHIRT = [0xdc2626, 0x2563eb, 0xf59e0b, 0x16a34a, 0xf8fafc, 0x7c3aed, 0x0ea5e9, 0xbe185d, 0x334155, 0xfacc15], PANTS = [0x1e293b, 0x1e3a8a, 0x3f3f46, 0x78716c, 0x0f172a];
    const SKIN = [0xd9a37a, 0x8d5a3b, 0xe8c4a0, 0xc68a5e, 0xf1d1b5], HAIR = [0x1c1917, 0x3b2416, 0x52525b, 0x7c4a1e, 0x0a0a0a];
    ppl.forEach(([x, y, z, k, i], j) => {
      const sy = y + .45, ry = rnd(-.25, .25), sk = SKIN[(i * 7 + k) % 5], cheer = (i * 3 + k * 5) % 11 === 0, lean = rnd(-.05, .12);
      put(tM, j, x, sy, z - .02, lean, ry, 0, 1, 1, .64, SHIRT[(i * 13 + k * 7) % 10]);
      put(hM, j, x + Math.sin(ry) * .02, sy + .8, z + .02, 0, ry, 0, .88, 1.02, .98, sk);
      put(hrM, j, x, sy + .84, z, 0, ry, 0, .92, .72 + ((i + k) % 3) * .1, 1.02, HAIR[(i + 2 * k) % 5]);
      [-1, 1].forEach((s, q) => {
        const pc = PANTS[(i + k) % 5];
        put(thM, 2 * j + q, x + .085 * s, sy, z, -Math.PI / 2 + .05, 0, 0, 1, 1, 1, pc); // son oldinga
        put(shM, 2 * j + q, x + .09 * s, sy - .02, z + .43, .05, 0, 0, 1, 1, 1, pc); // boldir pastga
        put(ftM, 2 * j + q, x + .09 * s, sy - .46, z + .5, 0, 0, 0, .75, .55, 1.9, (i + k) % 3 ? 0xf1f5f9 : 0x111827);
        if (cheer) { put(aM, 2 * j + q, x + .19 * s, sy + .52, z, 0, 0, Math.PI - .35 * s, 1, 1, 1, sk); put(faM, 2 * j + q, x + .29 * s, sy + .8, z, 0, 0, Math.PI - .1 * s, 1, 1, 1, sk); }
        else { put(aM, 2 * j + q, x + .19 * s, sy + .52, z, -.25, 0, .1 * s, 1, 1, 1, sk); put(faM, 2 * j + q, x + .2 * s, sy + .23, z + .075, -1.25, 0, 0, 1, 1, 1, sk); }
      });
    });
    [tM, hM, hrM, thM, shM, aM, faM, ftM].forEach(m => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    CROWD = { ppl, old: [tM, hM, hrM, thM, shM, aM, faM, ftM], g }; // sportchi.glb yuklangach haqiqiy tanalar bilan almashtiriladi
    // old panjara va ayvon (po‘lat fermalar)
    const rail = [], top = Z0 + RD / 2 + .1, hT = RH + 1.0;
    for (let x = -56; x <= 56; x += 2) rail.push([[x, RH, top], [x, hT, top]]);
    rail.push([[-56, hT, top], [56, hT, top]], [[-56, RH + .5, top], [56, RH + .5, top]]);
    g.add(rodsMesh(rail, .025, STEEL()));
    const zb = Z0 - ROWS * RD - .1, roofY = RH * (ROWS + 1) + 4.6, tr = [];
    for (let x = -54; x <= 54; x += 9) { tr.push([[x, 0, zb - .4], [x, roofY, zb - .4]], [[x, roofY, zb - .4], [x, roofY - .6, Z0 + 1.2]], [[x, roofY - 1.6, zb - .4], [x, roofY - .6, Z0 + 1.2]]); }
    tr.push([[-54, roofY, zb - .4], [54, roofY, zb - .4]], [[-54, roofY - .6, Z0 + 1.2], [54, roofY - .6, Z0 + 1.2]]);
    g.add(rodsMesh(tr, .09, std(0xe5e7eb, { metalness: .6, roughness: .35 })));
    const roof = box(112, .08, Math.abs(zb - .4 - Z0 - 1.2), std(0xcbd5e1, { metalness: .3, roughness: .5, transparent: true, opacity: .55 })); roof.position.set(0, roofY - .25, (zb - .4 + Z0 + 1.2) / 2); roof.rotation.x = Math.atan2(.6, Math.abs(zb - .4 - Z0 - 1.2)); roof.castShadow = false; g.add(roof);
  }
  // juft nuqtalar orasidagi sterjenlar (bitta InstancedMesh)
  function rodsMesh(pairs, r, m) {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 8), m, pairs.length), dm = new THREE.Object3D(), up = V3(0, 1, 0);
    pairs.forEach(([a, b], i) => { const A = V3(...a), B = V3(...b), d = B.clone().sub(A); dm.position.copy(A).add(B).multiplyScalar(.5); dm.quaternion.setFromUnitVectors(up, d.clone().normalize()); dm.scale.set(1, d.length(), 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); });
    im.castShadow = true; return im;
  }

  // ---------------- realistik sportchi (assets/3d/sportchi.glb — CC0, MakeHuman/Anny asosidagi skeletli tana) ----------------
  // Kiyim alohida mesh emas: tana bo‘laklari (bosh, tana, son, boldir, oyoq…) uchlari rangini dam holatidagi koordinataga qarab bo‘yaymiz.
  let ATH = null, CROWD = null;
  const v3 = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
  // k: skin, hair, vest|top (ko‘ylak rangi), sleeve ('vest' | 'short' | 'long'), shorts|pants, shoe, num, longHair, bag, cap
  function paintAthlete(o, k) {
    const C = new THREE.Color(), skin = new THREE.Color(k.skin), hair = new THREE.Color(k.hair || 0x16110d), top = new THREE.Color(k.vest != null ? k.vest : k.top), sleeve = k.vest != null ? 'vest' : (k.sleeve || 'short');
    const bot = new THREE.Color(k.shorts != null ? k.shorts : k.pants), longP = k.shorts == null, shoe = new THREE.Color(k.shoe), sole = new THREE.Color(k.sole || 0xf4f4f5), sock = new THREE.Color(0xf8fafc);
    const g = o.geometry = o.geometry.clone(), P = g.attributes.position, col = new Float32Array(P.count * 3), part = o.name.replace('body_', '');
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(x); let c = skin;
      if (part === 'head') { const back = z > -.035 + (1.70 - y) * .35; if (y > 1.738 || (back && y > (k.longHair ? 1.55 : 1.585)) || (y > 1.69 && ax > .06 && z > -.08)) c = hair; }
      else if (part === 'torso') { const arm = ax > .155 && y > 1.33, neck = y > 1.43 - (ax < .09 ? .02 + (ax < .06 ? .05 : 0) : -.03) && ax < .13;
        if (sleeve === 'vest') { c = arm || neck ? skin : top; if (y > 1.45 && ax > .1) c = skin; } else c = y > 1.5 && ax < .085 && z < .02 ? skin : top; }
      else if (part.startsWith('upperarm')) c = sleeve === 'long' || (sleeve === 'short' && y > 1.33) ? top : skin;
      else if (part.startsWith('forearm')) c = sleeve === 'long' && y > 1.115 ? top : skin;
      else if (part === 'pelvis') c = sleeve !== 'vest' && y > .995 ? top : bot; // ko‘ylak etagi shim ustiga tushadi
      else if (part.startsWith('thigh')) c = longP || y > .76 ? bot : skin;
      else if (part.startsWith('shin')) c = longP ? bot : (y < .17 ? sock : skin);
      else if (part.startsWith('foot')) c = y < .028 ? sole : (y > .1 ? (longP ? bot : sock) : shoe);
      C.copy(c); col.set([C.r, C.g, C.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, skinning: true, roughness: .55, metalness: 0, clearcoat: k.vest != null ? .3 : .08, clearcoatRoughness: .45 }); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
  }
  // dam holatidagi (dunyo) nuqtani suyak koordinatasiga o‘tkazib, unga mesh biriktirish
  function attachAt(bone, mesh, wx, wy, wz) { mesh.position.copy(bone.worldToLocal(V3(wx, wy, wz))); bone.add(mesh); return mesh; }
  function makePerson(k) { return makeAthlete(k); }
  function makeAthlete(k) {
    const m = THREE.SkeletonUtils.clone(ATH.scene), B = {}; m.traverse(o => { if (o.isBone) B[o.name] = o; if (o.isMesh) paintAthlete(o, k); });
    const rest = {}; for (const n in B) rest[n] = [B[n].position.clone(), B[n].quaternion.clone()];
    m.updateMatrixWorld(true);
    // soch hajmi: boshga qalpoqsimon soch, uzun sochga «dum» (ponytail)
    const hm = std(k.hair || 0x16110d, { roughness: .62 });
    const capG = new THREE.SphereGeometry(.104, 24, 14, 0, Math.PI * 2, 0, Math.PI * (k.longHair ? .66 : .6));
    const hc = attachAt(B.head, new THREE.Mesh(capG, hm), 0, k.longHair ? 1.7 : 1.694, -.045); hc.rotation.x = k.longHair ? .55 : .42; if (k.longHair) hc.scale.set(.95, 1, 1.05); else hc.scale.set(.9, .93, .98); hc.castShadow = true;
    if (k.longHair) {
      const cu = new THREE.CatmullRomCurve3([V3(0, 1.735, .045), V3(0, 1.68, .095), V3(0, 1.58, .11), V3(0, 1.47, .1), V3(0, 1.4, .085)].map(v => B.head.worldToLocal(v)));
      const tg = new THREE.TubeGeometry(cu, 24, .034, 10), tp = tg.attributes.position; // uchiga qarab ingichkalashadi
      for (let i = 0; i < tp.count; i++) { const u = Math.floor(i / 11) / 24, w = 1 - .65 * u * u, c = cu.getPointAt(Math.min(u, 1)); tp.setXYZ(i, c.x + (tp.getX(i) - c.x) * w, c.y + (tp.getY(i) - c.y) * w, c.z + (tp.getZ(i) - c.z) * w); }
      tg.computeVertexNormals(); const pt = new THREE.Mesh(tg, hm); pt.castShadow = true; B.head.add(pt);
      attachAt(B.head, new THREE.Mesh(new THREE.TorusGeometry(.03, .011, 8, 16), std(0x111111)), 0, 1.705, .088).rotation.x = 1.1;
    }
    if (k.cap) { const cm = std(k.cap, { roughness: .7 }); const cc = attachAt(B.head, new THREE.Mesh(new THREE.SphereGeometry(.108, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cm), 0, 1.725, -.045); cc.scale.set(.96, .8, 1.06);
      const br = attachAt(B.head, new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .01, 20, 1, false, Math.PI / 2, Math.PI), cm), 0, 1.728, -.13); br.scale.set(1, 1, .9); }
    if (k.bag) { // yelkadan osilgan sumka: tasma o‘ng yelkadan, sumka son yonida
      const bm = std(k.bag, { roughness: .5 });
      const cu = new THREE.CatmullRomCurve3([V3(.1, 1.505, -.06), V3(.115, 1.52, .02), V3(.15, 1.4, .1), V3(.2, 1.18, .09), V3(.225, 1.04, .03)].map(v => B.spine_03.worldToLocal(v)));
      const st = new THREE.Mesh(new THREE.TubeGeometry(cu, 20, .007, 6), bm); st.scale.z = 1; B.spine_03.add(st);
      const bag = attachAt(B.pelvis, box(.07, .2, .26, bm), .24, .98, -.02); bag.castShadow = true;
    }
    // ko‘krak va orqadagi raqam
    if (k.num) { const tex = canvasTex(160, 120, (x, w, h) => { x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#94a3b8'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); x.fillStyle = '#0f172a'; x.font = '800 92px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k.num, w / 2, h / 2 + 6); });
      [[-1, 0], [1, Math.PI]].forEach(([sz, ry]) => { const bib = new THREE.Mesh(new THREE.PlaneGeometry(.17, .13), std(0xffffff, { map: tex, roughness: .85, side: THREE.DoubleSide })); bib.position.set(0, .1, sz * .125 + .03); bib.rotation.y = ry; B.spine_03.add(bib); }); }
    const box0 = new THREE.Group(); box0.add(m); if (k.num) m.rotation.y = -Math.PI / 2; // sportchi: model −Z ga qaragan → +X (yugurish yo‘nalishi)
    const mixer = new THREE.AnimationMixer(m), clip = n => mixer.clipAction(ATH.animations.find(a => a.name === n));
    box0.userData.real = { m, B, rest, mixer, run: clip('run'), stand: clip('idle'), walk: clip('walk'), pose: clip('pose_stand'), mode: '' };
    return box0;
  }
  // qo‘lni dunyo yo‘nalishlari bo‘yicha qo‘yish (model koordinatasida: oldinga −Z, o‘ngga +X)
  function armTo(h, sd, up, fore, hand) {
    const R = h.userData.real, B = R.B, m = R.m; h.updateMatrixWorld(true); const dirW = d => d.clone().transformDirection(m.matrixWorld);
    aim(B['upperarm_' + sd], B['lowerarm_' + sd], dirW(up)); aim(B['lowerarm_' + sd], B['hand_' + sd], dirW(fore)); aim(B['hand_' + sd], B['middle_metacarpal_' + sd], dirW(hand || fore));
  }
  function standStill(h) { const R = h.userData.real; R.mixer.stopAllAction(); R.pose.play(); R.mixer.setTime(.01); R.mode = 'pose'; }
  // har kadrda yangilanadigan odamlar: { h, sc (sahna), f(dt) }
  const LIVE = [];
  // suyakni dunyo yo‘nalishiga burish: dam holatidagi «suyak → bola suyak» yo‘nalishi w ga tushadi
  function aim(b, child, w) { b.parent.getWorldQuaternion(q0).invert(); v3.copy(w).normalize().applyQuaternion(q0); b.quaternion.setFromUnitVectors(child.position.clone().normalize(), v3); b.updateMatrixWorld(true); }
  // tekislikdagi ikki bo‘g‘inli IK: son a, boldir b; tizza oldinga (−Z, model koordinatasi)
  function ik2(H, A, a, b) { const d = Math.min(H.distanceTo(A), a + b - 1e-3), u = A.clone().sub(H).normalize(), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const r = s => { const c = Math.cos(s * al), sn = Math.sin(s * al); return V3(u.x, u.y * c - u.z * sn, u.y * sn + u.z * c); }, k1 = r(1), k2 = r(-1), kd = k1.z < k2.z ? k1 : k2; return H.clone().add(kd.multiplyScalar(a)); }
  // «Diqqat!» holati: qo‘llar start chizig‘ida, son yelkadan baland, old tizza ≈ 90°
  function setPose(h) {
    const R = h.userData.real, B = R.B, m = R.m; R.mixer.stopAllAction(); R.mode = 'set';
    for (const n in R.rest) { B[n].position.copy(R.rest[n][0]); B[n].quaternion.copy(R.rest[n][1]); }
    const toW = p => m.localToWorld(p.clone()), dirW = d => d.clone().transformDirection(m.matrixWorld);
    h.updateMatrixWorld(true);
    B.pelvis.position.set(0, .82, -.12); B.pelvis.rotation.set(-1.9, 0, 0); B.neck_01.rotation.x = .25; B.head.rotation.x = .2; m.updateMatrixWorld(true);
    for (let it = 0; it < 2; it++) { // yelka balandligini qo‘l uzunligiga moslash
      const sh = m.worldToLocal(B.upperarm_l.getWorldPosition(new THREE.Vector3()));
      B.pelvis.position.y += .64 - sh.y; m.updateMatrixWorld(true);
    }
    ['l', 'r'].forEach(sd => { const dn = dirW(V3(sd === 'l' ? .05 : -.05, -1, -.06)); aim(B['upperarm_' + sd], B['lowerarm_' + sd], dn); aim(B['lowerarm_' + sd], B['hand_' + sd], dn); aim(B['hand_' + sd], B['middle_metacarpal_' + sd], dirW(V3(sd === 'l' ? .15 : -.15, -1, -.25))); });
    [['l', V3(-.11, .13, .02)], ['r', V3(.11, .16, .32)]].forEach(([sd, A]) => { // old (chap) oyoq oldinroq kolodkada
      const th = B['thigh_' + sd], H = m.worldToLocal(th.getWorldPosition(new THREE.Vector3())); A.x = H.x;
      const K = ik2(H, A, B['calf_' + sd].position.length(), B['foot_' + sd].position.length());
      aim(th, B['calf_' + sd], dirW(K.clone().sub(H))); aim(B['calf_' + sd], B['foot_' + sd], dirW(A.clone().sub(K))); aim(B['foot_' + sd], B['ball_' + sd], dirW(V3(0, -.75, -.66)));
    });
  }
  function runAthlete(h, dist, moving) {
    const R = h.userData.real;
    if (moving) { if (R.mode !== 'run') { R.mixer.stopAllAction(); for (const n in R.rest) { R.B[n].position.copy(R.rest[n][0]); R.B[n].quaternion.copy(R.rest[n][1]); } R.run.play(); R.mode = 'run'; }
      R.mixer.setTime((dist / 4.3) * R.run.getClip().duration); }
    else if (R.mode !== 'stand') { R.mixer.stopAllAction(); for (const n in R.rest) { R.B[n].position.copy(R.rest[n][0]); R.B[n].quaternion.copy(R.rest[n][1]); } R.stand.play(); R.mode = 'stand'; R.mixer.setTime(.5); }
  }

  // ---------------- haqiqiy tomoshabinlar: o‘tirgan tana bir marta CPU’da «pishiriladi», soddalashtiriladi va InstancedMesh bo‘ladi ----------------
  // shortcut: vertex clustering (katak 2 cm) — oddiy, lekin yuz detallari yo‘qoladi; yaqin kamera kerak bo‘lsa, katakni kichraytiring.
  function bakePose(cheer) {
    const m = THREE.SkeletonUtils.clone(ATH.scene), B = {}; m.traverse(o => { if (o.isBone) B[o.name] = o; });
    m.updateMatrixWorld(true);
    B.pelvis.position.y += .105 - B.thigh_l.getWorldPosition(v3).y; m.updateMatrixWorld(true); // son bo‘g‘imi o‘rindiqdan 10 sm yuqori
    B.spine_02.rotation.x = cheer ? -.05 : .12; m.updateMatrixWorld(true);
    ['l', 'r'].forEach(sd => {
      const s = sd === 'l' ? 1 : -1, w = s * .045; // model −Z ga qaragan; chap tomon −X
      aim(B['thigh_' + sd], B['calf_' + sd], V3(-w * 2.5, -.12, -1)); aim(B['calf_' + sd], B['foot_' + sd], V3(-w, -1, -.12)); aim(B['foot_' + sd], B['ball_' + sd], V3(0, -.35, -1));
      if (cheer) { aim(B['upperarm_' + sd], B['lowerarm_' + sd], V3(-s * .55, 1, -.15)); aim(B['lowerarm_' + sd], B['hand_' + sd], V3(-s * .2, 1, -.1)); aim(B['hand_' + sd], B['middle_metacarpal_' + sd], V3(-s * .1, 1, 0)); }
      else { aim(B['upperarm_' + sd], B['lowerarm_' + sd], V3(-s * .12, -1, -.3)); aim(B['lowerarm_' + sd], B['hand_' + sd], V3(s * .25, -.35, -1)); aim(B['hand_' + sd], B['middle_metacarpal_' + sd], V3(s * .3, -.5, -1)); }
    });
    m.updateMatrixWorld(true);
    // guruhlar: 0 — kiyim (ko‘ylak), 1 — shim+poyabzal, 2 — teri (bosh, bo‘yin, bilak, kaft)
    const G = [[], [], []], v = new THREE.Vector3();
    m.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const part = o.name.replace('body_', ''), gi = /torso|upperarm/.test(part) ? 0 : /pelvis|thigh|shin|foot/.test(part) ? 1 : 2;
      o.skeleton.update(); const P = o.geometry.attributes.position, pos = [], col = [];
      for (let i = 0; i < P.count; i++) {
        o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld); pos.push(-v.x, v.y, -v.z); // π ga burilgan: tribunadan yo‘lakka (+Z) qaraydi
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let c = 1;
        if (part === 'head' && (y > 1.738 || (z > -.035 + (1.70 - y) * .35 && y > 1.585) || (y > 1.69 && Math.abs(x) > .06 && z > -.08))) c = .16; // soch
        if (part.startsWith('foot')) c = y < .028 ? 2.2 : .45; // tagcharm och, poyabzal to‘q
        col.push(c, c, c);
      }
      const idx = o.geometry.index ? Array.from(o.geometry.index.array) : [...Array(P.count).keys()];
      G[gi].push({ pos, col, idx });
    });
    return G.map(parts => simplify(parts, .02));
  }
  function simplify(parts, cell) {
    const map = new Map(), P = [], Cc = [], N = [], I = [];
    parts.forEach(({ pos, col, idx }) => {
      const id = new Int32Array(pos.length / 3);
      for (let i = 0; i < id.length; i++) {
        const k = Math.round(pos[3 * i] / cell) + ',' + Math.round(pos[3 * i + 1] / cell) + ',' + Math.round(pos[3 * i + 2] / cell);
        let j = map.get(k); if (j === undefined) { j = N.length; map.set(k, j); N.push(0); P.push(0, 0, 0); Cc.push(0, 0, 0); }
        N[j]++; for (let a = 0; a < 3; a++) { P[3 * j + a] += pos[3 * i + a]; Cc[3 * j + a] += col[3 * i + a]; } id[i] = j;
      }
      for (let t = 0; t < idx.length; t += 3) { const a = id[idx[t]], b = id[idx[t + 1]], c = id[idx[t + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
    });
    for (let j = 0; j < N.length; j++) for (let a = 0; a < 3; a++) { P[3 * j + a] /= N[j]; Cc[3 * j + a] /= N[j]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc.map(c => Math.min(c, 1)), 3));
    g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function buildCrowd() {
    if (!CROWD) return;
    const { ppl, old, g } = CROWD, poses = [bakePose(false), bakePose(true)], dm = new THREE.Object3D(), C = new THREE.Color();
    const SHIRT = [0xdc2626, 0x2563eb, 0xf59e0b, 0x16a34a, 0xf8fafc, 0x7c3aed, 0x0ea5e9, 0xbe185d, 0x334155, 0xfacc15, 0xf8fafc, 0x1e293b], PANTS = [0x1e293b, 0x1e3a8a, 0x3f3f46, 0x78716c, 0x0f172a, 0x334155];
    const SKIN = [0xc99673, 0x8d5a3b, 0xd8b08c, 0xb97c55, 0xe0b896];
    const sets = [ppl.filter(p => (p[4] * 3 + p[3] * 5) % 11 !== 0), ppl.filter(p => (p[4] * 3 + p[3] * 5) % 11 === 0)];
    sets.forEach((L, vi) => poses[vi].forEach((geo, gi) => {
      const im = new THREE.InstancedMesh(geo, std(0xffffff, { vertexColors: true, roughness: gi === 2 ? .6 : .85 }), L.length); im.castShadow = true; im.receiveShadow = true;
      L.forEach(([x, y, z, k, i], j) => {
        dm.position.set(x, y + .43, z - .12); dm.rotation.set(0, ((i * 37 + k * 11) % 9 - 4) * .04, 0); const sc = .9 + ((i * 7 + k * 3) % 6) * .025; dm.scale.set(sc, sc, sc); dm.updateMatrix(); im.setMatrixAt(j, dm.matrix);
        im.setColorAt(j, C.set(gi === 0 ? SHIRT[(i * 13 + k * 7) % SHIRT.length] : gi === 1 ? PANTS[(i + k) % PANTS.length] : SKIN[(i * 7 + k) % 5]));
      });
      im.instanceColor.needsUpdate = true; g.add(im);
    }));
    old.forEach(m => { g.remove(m); m.geometry.dispose(); });
  }
  function loadAthletes() {
    if (!THREE.GLTFLoader || !THREE.SkeletonUtils) return; // eski brauzer: protsedural odamlar qoladi
    new THREE.GLTFLoader().load('assets/3d/sportchi.glb', gl => {
      ATH = gl;
      const K = [[J1, 'run', { vest: 0xfacc15, shorts: 0x1e2a5a, skin: 0xc68a5e, shoe: 0x16a34a, num: '4' }], ...J1.others.map((o, i) => [o, 'h', [{ vest: 0xf8fafc, shorts: 0x111827, skin: 0xb98260, shoe: 0xf8fafc, num: '1' }, { vest: 0x1d4ed8, shorts: 0x1d4ed8, skin: 0xa86f4c, shoe: 0xe5e7eb, num: '2' }, { vest: 0x15803d, shorts: 0x166534, skin: 0x5b3a26, shoe: 0xf8fafc, num: '3' }][i]])];
      K.forEach(([o, key, k]) => { const old = o[key], h = makeAthlete(k); old.parent.add(h); old.parent.remove(old); h.userData.J = old.userData.J; o[key] = h; });
      // starter (to‘pponcha bilan) va murabbiy (sekundomer bilan)
      const swap = (old, k) => { const h = makePerson(k); h.position.copy(old.position); h.rotation.copy(old.rotation); h.rotation.y += Math.PI; /* eski odam +Z ga, yangisi −Z ga qaragan */ old.parent.add(h); old.parent.remove(old); return h; };
      J1.starter = swap(J1.starter, { top: 0xf8fafc, sleeve: 'long', pants: 0x111827, shoe: 0x111827, skin: 0xd6a27c, hair: 0x52525b, cap: 0xdc2626 });
      { const h = J1.starter, B = h.userData.real.B; standStill(h); armTo(h, 'l', V3(-.12, -1, .02), V3(-.06, -1, -.06)); armTo(h, 'r', V3(.25, 1, -.1), V3(.08, 1, -.15));
        const pist = box(.03, .11, .15, std(0x1f2937, { metalness: .6 })); pist.position.set(0, -.07, -.04); B.hand_r.add(pist); h.userData.J = { handR: B.hand_r }; }
      J1.coach = swap(J1.coach, { top: 0x0f766e, sleeve: 'long', pants: 0x1f2937, shoe: 0x374151, skin: 0xc9936d, hair: 0x27272a });
      { const h = J1.coach, B = h.userData.real.B; standStill(h); armTo(h, 'l', V3(-.12, -1, .02), V3(-.06, -1, -.06)); armTo(h, 'r', V3(.15, -.9, -.35), V3(-.55, .35, -.75), V3(-.6, .1, -.8)); B.neck_01.rotation.x = -.2;
        J1.sw.g.parent.remove(J1.sw.g); J1.sw.g.position.set(0, -.08, -.03); J1.sw.g.rotation.set(-Math.PI / 2 + .3, 0, 0); B.hand_r.add(J1.sw.g); }
      J2.people.forEach(P => { const h = swap(P.h, P.k); P.h = h; h.scale.setScalar(P.sc || 1);
        const R = h.userData.real;
        if (P.walk) { R.walk.play(); R.mode = 'walk'; R.walk.time = Math.random(); LIVE.push({ h, sc: 1, f: dt => { P.a += dt * P.walk / P.r; h.position.set(P.r * Math.cos(P.a), 0, P.r * Math.sin(P.a)); h.rotation.y = -P.a + (P.walk > 0 ? Math.PI : 0); R.mixer.update(dt); } }); }
        else { R.stand.play(); R.mode = 'stand'; R.mixer.setTime(Math.random() * 3);
          const qn = R.rest.neck_01[1], qh = R.rest.head[1], ql = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), P.look || 0), qk = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), P.look ? .2 : 0);
          LIVE.push({ h, sc: 1, f: dt => { R.B.neck_01.quaternion.copy(qn); R.B.head.quaternion.copy(qh); R.mixer.update(dt); R.B.neck_01.quaternion.multiply(qk); R.B.head.quaternion.multiply(ql); if (P.arm) armTo(h, ...P.arm); } }); }
      });
      buildCrowd(); upd1();
    }, undefined, e => console.warn('sportchi.glb', e));
  }

  // ---------------- 1-sahna: 100 m yugurish ----------------
  const J1 = { x0: -50, x1: 50, tau: 1.3 };
  const J1x0b = () => J1.x0 - .3;
  function build1() {
    const g = G[0];
    const trackTex = canvasTex(1024, 256, (x, w, h) => {
      x.fillStyle = '#74291f'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,200,160'},${Math.random() * .08})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.fillStyle = '#f8fafc'; for (let k = 0; k <= 4; k++) x.fillRect(0, k * (h - 6) / 4, w, 6);
    });
    trackTex.wrapS = THREE.RepeatWrapping; trackTex.repeat.set(10, 1);
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(120, 5), std(0xffffff, { map: trackTex, roughness: .95 })); tr.rotation.x = -Math.PI / 2; tr.position.set(0, .004, 0); tr.receiveShadow = true; g.add(tr);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(130, 30), std(0x2f6b2f, { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, .001, 0); grass.receiveShadow = true; g.add(grass);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), std(0x4f7d35, { roughness: 1 })); field.rotation.x = -Math.PI / 2; field.position.y = -.004; field.receiveShadow = true; g.add(field);
    { // tribuna ortidagi daraxtlar qatori (instanced)
      const n = 46, tg = new THREE.IcosahedronGeometry(1, 1), tm = new THREE.InstancedMesh(tg, std(0xffffff, { roughness: .95 }), n), d = new THREE.Object3D(), C = new THREE.Color();
      for (let i = 0; i < n; i++) { d.position.set(-95 + i * 4.2 + rnd(-1, 1), rnd(4, 6), -48 - rnd(0, 10)); d.scale.set(rnd(3, 4.5), rnd(3.5, 5), rnd(3, 4.5)); d.updateMatrix(); tm.setMatrixAt(i, d.matrix); tm.setColorAt(i, C.setHSL(.3 + rnd(-.03, .03), .45, rnd(.22, .32))); }
      g.add(tm); }
    [[J1.x0, 0xf8fafc], [J1.x1, 0xf8fafc]].forEach(([x, c]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(.12, 5), std(c)); l.rotation.x = -Math.PI / 2; l.position.set(x, .006, 0); g.add(l); });
    for (let k = 10; k < 100; k += 10) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.05, .5), std(0xf8fafc)); l.rotation.x = -Math.PI / 2; l.position.set(J1.x0 + k, .006, 2.3); g.add(l); }
    // start kolodkalari (har yo‘lakda: rels va ikki tayanch) va yo‘lak raqamlari
    const LZ = [-1.875, -.625, .625, 1.875], bm = std(0x94a3b8, { metalness: .7, roughness: .35 }), pm = std(0x1d4ed8, { roughness: .6 });
    const teeth = [];
    LZ.forEach((z, i) => {
      // start kolodkasi: tishli alyuminiy rels, ikki qiya tayanch (ko‘k rezina qoplama), metall tirgaklar
      const r = box(.95, .035, .1, bm); r.position.set(J1.x0 - .8, .018, z); g.add(r);
      for (let k = 0; k < 14; k++) teeth.push([J1.x0 - 1.22 + k * .06, z]);
      [[J1.x0 - .62, z - .11], [J1.x0 - .93, z + .11]].forEach(([x, zz]) => {
        const pd = new THREE.Group(); pd.position.set(x, .02, zz); g.add(pd);
        const plate = box(.025, .2, .13, bm); plate.position.set(0, .085, 0); plate.rotation.z = .78; pd.add(plate);
        const pad = box(.012, .18, .12, pm); pad.position.set(-.017, .093, 0); pad.rotation.z = .78; pd.add(pad);
        const st = box(.02, .1, .1, bm); st.position.set(.07, .05, 0); pd.add(st);
        const ft = box(.16, .02, .13, bm); ft.position.set(.0, .0, 0); pd.add(ft);
      });
      const nt = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#74291f'; x.fillRect(0, 0, w, h); x.fillStyle = '#f8fafc'; x.font = '700 100px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), w / 2, h / 2 + 6); });
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), std(0xffffff, { map: nt, roughness: .95 })); nm.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); nm.position.set(J1.x0 - 1.6, .007, z); g.add(nm);
    });
    { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, .02, .1), bm, teeth.length), d = new THREE.Object3D(); teeth.forEach(([x, z], i) => { d.position.set(x, .04, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); g.add(im); }
    // tribuna: beton zinapoyalar, plastik o‘rindiqlar, o‘tirgan tomoshabinlar (InstancedMesh — telefonda ham yengil), panjara, ayvon
    buildStands(g);
    // reklama to‘siqlari va yoritish machtalari
    const adTex = canvasTex(1024, 64, (x, w, h) => { const T = ['100 m', '200 m', '400 m', '800 m', '1500 m']; for (let i = 0; i < 5; i++) { x.fillStyle = ['#1d4ed8', '#0f766e', '#b91c1c', '#7c3aed', '#ca8a04'][i]; x.fillRect(i * w / 5, 0, w / 5, h); x.fillStyle = '#f8fafc'; x.font = '700 34px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T[i], (i + .5) * w / 5, h / 2 + 2); } });
    adTex.wrapS = THREE.RepeatWrapping; adTex.repeat.set(6, 1);
    const ad = box(112, .8, .08, std(0xffffff, { map: adTex, roughness: .6, emissive: 0x111111 })); ad.position.set(0, .4, -3.3); g.add(ad);
    [-58, 58].forEach(x => { const m = new THREE.Group(); m.position.set(x, 0, -14); g.add(m);
      const ms = cyl(.35, .55, 26, std(0x9aa4b2, { metalness: .6, roughness: .4 }), 12); ms.position.y = 13; m.add(ms);
      const fr = box(4.2, 2.6, .3, std(0x334155, { metalness: .5 })); fr.position.set(0, 26.5, .3); fr.rotation.x = -.35; m.add(fr);
      const lamp = std(0xfffbe6, { emissive: 0xfff3c4, emissiveIntensity: 1 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const l = cyl(.28, .28, .1, lamp, 14); l.rotation.x = Math.PI / 2 - .35; l.position.set(-1.5 + i, 25.75 + j * .75, .5 + j * .25); m.add(l); } });
    // elektron tablo
    const tb = box(6, 2.2, .3, std(0x0b1220, { metalness: .3 })); tb.position.set(42, 5.2, -4); g.add(tb);
    const pl = cyl(.12, .12, 4.2, STEEL()); pl.position.set(42, 2.1, -4.2); g.add(pl);
    J1.board = makeDisplay(5.4, 1.7, '#fbbf24', '#0b1220'); J1.board.mesh.position.set(42, 5.2, -3.84); g.add(J1.board.mesh);
    // marra darvozasi (nur)
    [-2.6, 2.6].forEach(z => { const p = box(.12, 1.4, .12, std(0x475569)); p.position.set(J1.x1, .7, z); g.add(p); const led = box(.13, .1, .13, std(z < 0 ? 0xef4444 : 0x0ea5e9, { emissive: z < 0 ? 0x7f1d1d : 0x0c4a6e })); led.position.set(J1.x1, 1.25, z); g.add(led); });
    J1.beam = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 5.2, 6), new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: .7 })); J1.beam.rotation.x = Math.PI / 2; J1.beam.position.set(J1.x1, 1.25, 0); g.add(J1.beam);
    // sportchi, start beruvchi, murabbiy
    J1.run = makeHuman({ shirt: 0x16a34a, vest: true, shorts: true, shortsC: 0x111827, skin: 0x8d5a3b, shoe: 0xf97316, socks: 0xf8fafc, num: '7' }); J1.run.rotation.y = Math.PI / 2; g.add(J1.run);
    // raqib sportchilar (boshqa yo‘laklarda)
    J1.others = [[-1.875, 0xdc2626, 0xe8c4a0, '3', 0x2563eb], [-.625, 0x1d4ed8, 0xc68a5e, '5', 0xfacc15], [1.875, 0xf59e0b, 0x5b3a26, '9', 0x16a34a]].map(([z, c, sk, n, sh]) => {
      const h = makeHuman({ shirt: c, vest: true, shorts: true, shortsC: 0x0f172a, skin: sk, shoe: sh, socks: 0xf8fafc, num: n, hair: 0x1c1917 }); h.rotation.y = Math.PI / 2; g.add(h); return { h, z, dT: 0 }; });
    J1.starter = makeHuman({ shirt: 0xf8fafc, pants: 0x111827, long: true, skin: 0xe0ac7e, hair: 0x52525b, cap: 0xdc2626 }); J1.starter.position.set(J1.x0 + 1.5, 0, 3.6); J1.starter.rotation.y = -2.5; g.add(J1.starter);
    standPose(J1.starter); J1.starter.userData.J.shR.rotation.set(0, 0, 2.7);
    const pist = box(.04, .12, .16, std(0x1f2937, { metalness: .6 })); pist.position.set(0, -.32, .05); J1.starter.userData.J.elR.add(pist);
    J1.smoke = sph(.15, new THREE.MeshStandardMaterial({ color: 0xe5e7eb, transparent: true, opacity: 0 }), 12); g.add(J1.smoke);
    J1.coach = makeHuman({ shirt: 0x0f766e, pants: 0x1f2937, long: true, skin: 0xe0ac7e, hair: 0x27272a }); J1.coach.position.set(J1.x1 + 3, 0, 3.4); J1.coach.rotation.y = -1.9; g.add(J1.coach);
    standPose(J1.coach); const CJ = J1.coach.userData.J; CJ.shR.rotation.set(-1.0, 0, .25); CJ.elR.rotation.x = -1.2;
    J1.sw = makeStopwatch(.04); J1.sw.g.position.set(0, -.3, .03); J1.sw.g.rotation.x = -Math.PI / 2 + .3; CJ.elR.add(J1.sw.g);
  }
  const vmax1 = (T = S1.T) => 100 / (T - J1.tau * (1 - Math.exp(-T / J1.tau)));
  const x1At = (t, T = S1.T) => t <= 0 ? 0 : vmax1(T) * (t - J1.tau * (1 - Math.exp(-t / J1.tau)));
  function crouch(h) { const J = h.userData.J; standPose(h); J.torso.rotation.x = .9; J.hipL.rotation.x = -1.4; J.knL.rotation.x = 1.9; J.hipR.rotation.x = -.6; J.knR.rotation.x = 1.6; J.shL.rotation.x = -1.2; J.shR.rotation.x = -1.2; h.children[0].position.y = .55; }
  function pose1(h, t, T, z) { const xr = S1.st >= 2 ? Math.min(x1At(t, T), 104) : 0; h.position.set(J1.x0 - .35 + xr, 0, z);
    if (h.userData.real) { h.position.x = S1.st >= 2 ? J1.x0 - .25 + xr : J1.x0 - .62; if (S1.st >= 2) runAthlete(h, xr, xr < 104); else if (h.userData.real.mode !== 'set') setPose(h); return; }
    if (S1.st >= 2 && xr < 104) runPose(h, xr / 2.1 * Math.PI, clamp(.5 + t, .5, 1)); else if (S1.st >= 2) runPose(h, 0, .2); else crouch(h); }
  function upd1() {
    const t = S1.t;
    pose1(J1.run, t, S1.T, .62); J1.others.forEach(o => pose1(o.h, t, S1.T + o.dT, o.z));
    const el = S1.st >= 2 ? (S1.elT != null ? S1.elT : t) : 0;
    J1.board.set(sec2(el)); J1.sw.set(sec2(S1.hand));
    J1.beam.material.opacity = S1.elT != null && t - S1.elT < .4 ? .15 : .7;
  }
  function step1(dt) {
    if (S1.st === 1) { S1.gun -= dt; if (S1.gun <= 0) { S1.st = 2; S1.t = 0; fire1(); renderPanel(); } }
    else if (S1.st === 2) {
      S1.t += dt;
      if (S1.elT == null && x1At(S1.t) + .25 >= 100) { S1.elT = S1.T - (.25 / vmax1()); S1.elT = Math.round(S1.elT * 100) / 100; renderPanel(); }
      if (S1.t > S1.T + 4) { S1.st = 3; renderPanel(); }
    }
    if (S1.hOn) S1.hand += dt;
    const sm = J1.smoke.material; if (sm.opacity > 0) { sm.opacity = Math.max(0, sm.opacity - dt * .8); J1.smoke.scale.multiplyScalar(1 + dt * 1.5); J1.smoke.position.y += dt * .3; }
    if (S1.st >= 2 && !CAM.drag && !fly) { const tx = J1.x0 + Math.min(x1At(S1.t), 102); CAM.t.x += (tx - CAM.t.x) * Math.min(1, dt * 3); }
    upd1();
  }
  function fire1() { const p = V3(0, 0, 0); J1.starter.userData.J.handR.getWorldPosition(p); J1.smoke.position.copy(p).add(V3(0, .15, 0)); J1.smoke.scale.setScalar(1); J1.smoke.material.opacity = .9; }
  function go1() {
    if (S1.st === 0) { S1.st = 1; S1.gun = rnd(1.6, 3.2); J1.others.forEach(o => o.dT = rnd(-.25, .6)); S1.hand = 0; S1.hOn = false; S1.hDone = false; S1.elT = null; }
    else if (S1.st === 3 || S1.st === 2) reset1();
    renderPanel();
  }
  function reset1() { Object.assign(S1, { st: 0, t: 0, hand: 0, hOn: false, hDone: false, elT: null }); frame(0); upd1(); }
  function press1() {
    if (S1.hDone) return;
    if (!S1.hOn) { if (S1.st === 0) return; S1.hOn = true; } else { S1.hOn = false; S1.hDone = true; S1.hand = Math.round(S1.hand * 100) / 100; }
    renderPanel();
  }

  // ---------------- 2-sahna: kurantlar (analog soat) ----------------
  const J2 = { faces: [], people: [] };
  function dialTex(sub) {
    return canvasTex(512, 512, (x, w) => {
      const c = w / 2; x.fillStyle = '#f8f5ec'; x.beginPath(); x.arc(c, c, c - 4, 0, 7); x.fill();
      x.strokeStyle = '#a16207'; x.lineWidth = 18; x.beginPath(); x.arc(c, c, c - 12, 0, 7); x.stroke();
      x.strokeStyle = '#1e293b';
      for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * Math.PI, L = i % 5 ? 14 : 34; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(c + (c - 30) * Math.sin(a), c - (c - 30) * Math.cos(a)); x.lineTo(c + (c - 30 - L) * Math.sin(a), c - (c - 30 - L) * Math.cos(a)); x.stroke(); }
      const R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; x.fillStyle = '#1e293b'; x.font = '600 52px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      R.forEach((s, i) => { const a = i / 12 * 2 * Math.PI; x.fillText(s, c + (c - 110) * Math.sin(a), c - (c - 110) * Math.cos(a)); });
      if (sub) { x.strokeStyle = '#64748b'; x.lineWidth = 3; x.beginPath(); x.arc(c, c + 120, 56, 0, 7); x.stroke(); for (let i = 0; i < 60; i += 5) { const a = i / 60 * 2 * Math.PI; x.beginPath(); x.moveTo(c + 56 * Math.sin(a), c + 120 - 56 * Math.cos(a)); x.lineTo(c + 46 * Math.sin(a), c + 120 - 46 * Math.cos(a)); x.stroke(); } }
    });
  }
  function makeHands(r, z, col = 0x0f172a) {
    const m = std(col, { metalness: .4, roughness: .4 }), hg = new THREE.Group(), mg = new THREE.Group();
    const h = box(r * .07, r * .55, r * .02, m); h.position.y = r * .22; hg.add(h);
    const mm = box(r * .045, r * .82, r * .02, m); mm.position.y = r * .34; mg.add(mm);
    hg.position.z = z; mg.position.z = z + r * .025; const cap = cyl(r * .06, r * .06, r * .04, m, 16); cap.rotation.x = Math.PI / 2; cap.position.z = z + r * .05;
    return { hg, mg, cap };
  }
  function build2() {
    // tosh bloklar (ashlar) teksturasi, granit plitkalar
    const ashlar = (rx, ry) => { const t = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#efe7d6'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const o = r % 2 ? 32 : 0; x.fillStyle = `hsl(40,${20 + Math.random() * 10}%,${84 + Math.random() * 6}%)`; x.fillRect(c * 64 + o + 2, r * 32 + 2, 60, 28); } x.strokeStyle = 'rgba(120,100,70,.35)'; x.lineWidth = 2; for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(0, r * 32); x.lineTo(w, r * 32); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    const g = G[1], warm = { emissive: 0x24180a, emissiveIntensity: 1 }, stone = std(0xffffff, { map: ashlar(3, 4), roughness: .85, ...warm }), stone2 = std(0xffffff, { map: ashlar(2, 7), roughness: .85, ...warm }), trim = std(0xe2d8c3, { roughness: .7, ...warm });
    const tile = canvasTex(256, 256, (x, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r + c) % 2 ? '#a8a29e' : '#c7c2bb'; x.fillRect(c * 64, r * 64, 64, 64); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .08})`; x.fillRect(c * 64 + Math.random() * 64, r * 64 + Math.random() * 64, 2, 2); } } x.strokeStyle = '#78716c'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(12, 12);
    const pave = new THREE.Mesh(new THREE.CircleGeometry(24, 64), std(0xffffff, { map: tile, roughness: .9 })); pave.rotation.x = -Math.PI / 2; pave.position.y = .003; pave.receiveShadow = true; g.add(pave);
    const lawn = new THREE.Mesh(new THREE.RingGeometry(24, 300, 64), std(0x3f6b2a, { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.y = .002; g.add(lawn);
    // asos: ravoqli to‘rt tomon
    const base = box(5.4, 3.4, 5.4, stone); base.position.y = 1.7; g.add(base);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; for (let i = -1; i <= 1; i++) { const ar = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.3), std(0x2a2520)); ar.position.set(Math.sin(a) * 2.71 + Math.cos(a) * i * 1.55, 1.25, Math.cos(a) * 2.71 - Math.sin(a) * i * 1.55); ar.rotation.y = a; g.add(ar); const top = new THREE.Mesh(new THREE.CircleGeometry(.55, 20, 0, Math.PI), std(0x2a2520)); top.position.copy(ar.position).add(V3(0, 1.15, 0)); top.rotation.y = a; g.add(top);
      const fr = new THREE.Mesh(new THREE.TorusGeometry(.62, .07, 8, 24, Math.PI), trim); fr.position.copy(top.position); fr.rotation.y = a; cast(fr); g.add(fr); [-1, 1].forEach(q => { const pl = box(.14, 2.3, .14, trim); pl.position.copy(ar.position).add(V3(Math.cos(a) * .62 * q, 0, -Math.sin(a) * .62 * q)); pl.rotation.y = a; g.add(pl); }); } }
    const c1 = box(5.8, .35, 5.8, trim); c1.position.y = 3.55; g.add(c1);
    const shaft = box(4.2, 6.2, 4.2, stone2); shaft.position.y = 6.8; g.add(shaft);
    [3.2, 3.85, 10.35].forEach((y, i) => { const m = box(i === 1 ? 4.55 : 5.0 - i * .1, .14, i === 1 ? 4.55 : 5.0 - i * .1, trim); m.position.y = y; g.add(m); }); // karniz bo‘g‘inlari
    for (let i = 0; i < 4; i++) { const p = box(.35, 6.2, .35, trim); p.position.set((i & 1 ? 1 : -1) * 2.1, 6.8, (i & 2 ? 1 : -1) * 2.1); g.add(p); }
    const c2 = box(4.8, .35, 4.8, trim); c2.position.y = 10.05; g.add(c2);
    // to‘rt siferblat
    const tex = dialTex(false);
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, fg = new THREE.Group(); fg.rotation.y = a; fg.position.y = 8.2; g.add(fg);
      const face = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 })); face.position.z = 2.12; fg.add(face);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.62, .09, 10, 64), BRASS()); ring.position.z = 2.12; fg.add(ring);
      const H = makeHands(1.6, 2.15); fg.add(H.hg, H.mg, H.cap); J2.faces.push(H);
    }
    // yuqori ravoqli ayvon (belvedere), panjara va to‘rt qiyali tom — Toshkent kurantlari kabi
    const glow = std(0xffd9a0, { emissive: 0xffb860, emissiveIntensity: .45, roughness: .8 });
    const core = box(3.1, 1.9, 3.1, glow); core.position.y = 11.2; g.add(core); // ichkaridan yoritilgan
    const par = box(4.9, .3, 4.9, trim); par.position.y = 10.37; g.add(par);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let i = -2; i <= 2; i++) { const c = cyl(.085, .1, 1.45, trim, 12); c.position.set(sa * 2.05 + ca * i * .86, 11.25, ca * 2.05 - sa * i * .86); g.add(c); }
      for (let i = -1.5; i <= 1.5; i++) { const ar = new THREE.Mesh(new THREE.TorusGeometry(.43, .07, 8, 20, Math.PI), trim); ar.position.set(sa * 2.05 + ca * i * .86, 11.98, ca * 2.05 - sa * i * .86); ar.rotation.y = a; g.add(ar); }
      for (let i = -11; i <= 11; i++) { const b = cyl(.035, .045, .32, trim, 6); b.position.set(sa * 2.42 + ca * i * .2, 10.68, ca * 2.42 - sa * i * .2); g.add(b); } // balyustrada
      const rail = box(4.8, .06, .09, trim); rail.position.set(sa * 2.42, 10.86, ca * 2.42); rail.rotation.y = a; g.add(rail);
    }
    for (let i = 0; i < 4; i++) { const pr = box(.42, 1.9, .42, stone2); pr.position.set((i & 1 ? 1 : -1) * 2.05, 11.25, (i & 2 ? 1 : -1) * 2.05); g.add(pr); }
    const ent = box(4.9, .45, 4.9, trim); ent.position.y = 12.42; g.add(ent);
    const ent2 = box(5.2, .12, 5.2, trim); ent2.position.y = 12.7; g.add(ent2);
    const roof = cast(new THREE.Mesh(new THREE.ConeGeometry(3.1, 3.0, 4), std(0x3b3f4a, { metalness: .35, roughness: .5 }))); roof.rotation.y = Math.PI / 4; roof.position.y = 14.26; g.add(roof);
    const sp = cyl(.05, .1, 1.6, BRASS(), 12); sp.position.y = 16.4; g.add(sp); const ball = sph(.2, BRASS()); ball.position.y = 15.85; g.add(ball);
    // poya naqshlari (girih) — siferblat ostida va ustida
    const gir = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e9dfca'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,120,80,.8)'; x.lineWidth = 3;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const cx = c * 64 + 32, cy = r * 64 + 32; x.beginPath(); for (let k = 0; k <= 8; k++) { const an = k * Math.PI / 4, rr = k % 2 ? 14 : 28; x.lineTo(cx + rr * Math.cos(an), cy + rr * Math.sin(an)); } x.stroke(); x.strokeRect(cx - 32, cy - 32, 64, 64); } });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; [[5.0, 1.6]].forEach(([y, hh]) => { const pn = new THREE.Mesh(new THREE.PlaneGeometry(3.4, hh), std(0xffffff, { map: gir, roughness: .85 })); pn.position.set(Math.sin(a) * 2.115, y, Math.cos(a) * 2.115); pn.rotation.y = a; g.add(pn); }); }
    // kechki yoritish: minora poyasini pastdan yorituvchi prožektorlar
    [[3.6, 3.6], [-3.6, 3.6], [3.6, -3.6], [-3.6, -3.6]].forEach(([x, z]) => { const L = new THREE.SpotLight(0xffb96a, .9, 26, .55, .6, 1.2); L.position.set(x, .3, z); L.target.position.set(x * .2, 9, z * .2); g.add(L, L.target); });
    // daraxtlar (chinorlar): shoxli tana, tabiiy barg to‘dalari
    const lt = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#7a8f5a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const l = 25 + Math.random() * 45; x.fillStyle = `hsl(${85 + Math.random() * 30},${35 + Math.random() * 25}%,${l}%)`; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 4, 2 + Math.random() * 2, Math.random() * 3, 0, 7); x.fill(); } });
    const leaf = [0x9fd08a, 0xb5dc95, 0x8cc47c, 0xc4e0a0].map(c => std(c, { map: lt, bumpMap: lt, bumpScale: .04, roughness: .85 })), bark = std(0x5b4030, { roughness: 1 });
    const lg = new THREE.IcosahedronGeometry(1, 4), lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const k = 1 + .14 * Math.sin(lp.getX(i) * 7) * Math.cos(lp.getZ(i) * 6); lp.setXYZ(i, lp.getX(i) * k, lp.getY(i) * k * .85, lp.getZ(i) * k); } lg.computeVertexNormals();
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 2 * Math.PI + rnd(-.1, .1), r = rnd(14, 19), tg = new THREE.Group(); tg.position.set(r * Math.cos(a), 0, r * Math.sin(a)); tg.rotation.y = rnd(0, 6); g.add(tg);
      const hgt = rnd(6, 8.5), tr = cyl(.2, .34, hgt * .55, bark, 10); tr.position.y = hgt * .27; tg.add(tr);
      for (let k = 0; k < 3; k++) { const br = rodBetween(V3(0, hgt * .5, 0), V3(Math.cos(k * 2.1) * 1.4, hgt * .72, Math.sin(k * 2.1) * 1.4), .09, bark); tg.add(br); }
      for (let k = 0; k < 9; k++) { const sc = rnd(1.1, 1.9), b = cast(new THREE.Mesh(lg, leaf[(k + i) % 4])); b.scale.setScalar(sc); const an = k / 9 * 6.28; b.position.set(Math.cos(an) * rnd(.6, 1.7), hgt * .68 + rnd(0, 1.9), Math.sin(an) * rnd(.6, 1.7)); tg.add(b); }
    }
    // skameykalar va chiroq ustunlari
    const iron = std(0x1f2937, { metalness: .6, roughness: .45 }), slat = std(0xffffff, { map: woodTex('#8a5a2b'), roughness: .75 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI + .5, r = 9.5, bg = new THREE.Group(); bg.position.set(r * Math.cos(a), 0, r * Math.sin(a)); bg.rotation.y = -a - Math.PI / 2; g.add(bg);
      for (let k = 0; k < 3; k++) { const sl = box(1.8, .04, .12, slat); sl.position.set(0, .45, -.15 + k * .14); bg.add(sl); }
      for (let k = 0; k < 2; k++) { const sl = box(1.8, .12, .035, slat); sl.position.set(0, .62 + k * .16, -.24); sl.rotation.x = -.15; bg.add(sl); }
      [-.8, .8].forEach(x => { const lg2 = box(.06, .45, .4, iron); lg2.position.set(x, .22, -.05); bg.add(lg2); const bk = box(.06, .45, .05, iron); bk.position.set(x, .68, -.27); bg.add(bk); });
      const la = i / 6 * 2 * Math.PI + 1.05, lp2 = new THREE.Group(); lp2.position.set(10.5 * Math.cos(la), 0, 10.5 * Math.sin(la)); g.add(lp2);
      const po = cyl(.06, .09, 3.8, iron, 10); po.position.y = 1.9; lp2.add(po); const bs = cyl(.16, .2, .3, iron, 12); bs.position.y = .15; lp2.add(bs);
      const lmp = sph(.24, std(0xfff7d6, { emissive: 0xffd58a, emissiveIntensity: 1.6, roughness: .3 }), 16); lmp.position.y = 4.0; lp2.add(lmp); if (i % 2 === 0) { const pl = new THREE.PointLight(0xffc27a, .9, 12, 1.6); pl.position.y = 3.8; lp2.add(pl); } const hat = cyl(.05, .3, .14, iron, 12); hat.position.y = 4.25; lp2.add(hat);
    }
    // odamlar: kurantga qarab turgan juftlik (old planda), o‘tkinchilar, bola bilan ota-ona
    const face = (x, z) => Math.atan2(x, z); // yangi odam (−Z ga qaragan) minoraga qarashi uchun burchak
    [{ x: -.15, z: 17.6, k: { top: 0xbe185d, pants: 0x1f2a44, shoe: 0x1f1f1f, skin: 0xd6a27c, hair: 0x1c120c, longHair: true, bag: 0x1a1a1a }, look: .38, sc: .95 },
     { x: .5, z: 17.4, k: { top: 0x121a2e, pants: 0x2f4a6d, shoe: 0x2b2b2b, skin: 0xb57f58, hair: 0x111111 }, look: .32 },
     { x: -6.2, z: -4, k: { top: 0x0e7490, pants: 0x1e293b, shoe: 0xf1f5f9, skin: 0xd9a37a, hair: 0x3b2416, longHair: true }, look: .3 },
     { x: -5.5, z: -4.4, k: { top: 0x334155, sleeve: 'long', pants: 0x44403c, shoe: 0x111827, skin: 0x8d5a3b, hair: 0x0a0a0a }, look: .3 },
     { x: -6.8, z: -3.5, k: { top: 0xef4444, pants: 0x1e3a8a, shoe: 0xf1f5f9, skin: 0xd9a37a, hair: 0x1c1917 }, look: .45, sc: .62 },
     { x: 5.6, z: 6.2, k: { top: 0xf59e0b, pants: 0x1e293b, shoe: 0x7c2d12, skin: 0xe0b896, hair: 0x3b2416 }, look: .3 },
     { r: 9.2, a: 2.2, walk: 1.15, k: { top: 0x7e22ce, pants: 0x6b21a8, shoe: 0x111827, skin: 0xc68a5e, hair: 0x111111, longHair: true, bag: 0x7c2d12 } },
     { r: 10.8, a: 1.3, walk: -1.25, k: { top: 0xf8fafc, pants: 0x1e293b, shoe: 0x111827, skin: 0xc99673, hair: 0x1c1917 } },
     { r: 11.4, a: 1.55, walk: -1.2, k: { top: 0x15803d, pants: 0x3f3f46, shoe: 0xf1f5f9, skin: 0x8d5a3b, hair: 0x0a0a0a } },
     { r: 8.6, a: 4.4, walk: 1.1, k: { top: 0xdc2626, pants: 0x1e293b, shoe: 0xf8fafc, skin: 0xe0b896, hair: 0x7c4a1e, longHair: true } }].forEach((P, i) => {
      const k = P.k, x = P.walk ? P.r * Math.cos(P.a) : P.x, z = P.walk ? P.r * Math.sin(P.a) : P.z;
      const h = makeHuman({ shirt: k.top, long: k.sleeve === 'long', longHair: k.longHair, skin: k.skin, pants: k.pants, hair: k.hair, shoe: k.shoe }); // zaxira (glb yuklanmasa)
      standPose(h); h.scale.setScalar(P.sc || 1); h.position.set(x, 0, z); h.rotation.y = face(x, z) - Math.PI; h.userData.J.head.rotation.x = P.walk ? 0 : -.35;
      if (P.walk) { runPose(h, .9, .35); h.rotation.y = -P.a + (P.walk > 0 ? Math.PI : 0) - Math.PI; h.userData.J.head.rotation.x = 0; }
      g.add(h); P.h = h; J2.people.push(P); });
  }
  function upd2() {
    const hh = S2.h % 12 + S2.m / 60 + S2.s / 3600, mm = S2.m + S2.s / 60;
    J2.faces.forEach(H => { H.hg.rotation.z = -hh / 12 * 2 * Math.PI; H.mg.rotation.z = -mm / 60 * 2 * Math.PI; });
  }
  function step2(dt) { if (!S2.run) return; S2.s += dt * 60; while (S2.s >= 60) { S2.s -= 60; S2.m++; } while (S2.m >= 60) { S2.m -= 60; S2.h = S2.h % 12 + 1; } upd2(); }

  // ---------------- maktab fizika laboratoriyasi xonasi (3–7-sahnalar foni) ----------------
  // zb — orqa devor z koordinatasi. Derazalar chapda, ko‘k shkaflar va asboblar o‘ngda, o‘rtada oq doska.
  let ROOMTEX = null;
  function roomTex() {
    if (ROOMTEX) return ROOMTEX;
    const floor = canvasTex(512, 512, (x, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { x.fillStyle = `hsl(35,${8 + Math.random() * 4}%,${70 + Math.random() * 6}%)`; x.fillRect(c * 128, r * 128, 128, 128); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '60,50,40' : '255,255,255'},${Math.random() * .12})`; x.fillRect(c * 128 + Math.random() * 128, r * 128 + Math.random() * 128, 2, 2); } } x.strokeStyle = 'rgba(90,80,70,.35)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } });
    floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(6, 6);
    const view = canvasTex(512, 512, (x, w, h) => { // deraza ortidagi manzara: osmon, daraxtlar, qarama-qarshi bino
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc9ef'); gr.addColorStop(.55, '#e3f1fb'); gr.addColorStop(1, '#f4efe0'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#d9d2c4'; x.fillRect(300, 190, 212, 200); x.fillStyle = '#b9c6d2'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) x.fillRect(318 + i * 48, 210 + j * 58, 30, 38);
      for (let i = 0; i < 70; i++) { const cx = Math.random() * w, cy = 250 + Math.random() * 200, r = 30 + Math.random() * 50; x.fillStyle = `hsla(${95 + Math.random() * 25},${35 + Math.random() * 20}%,${35 + Math.random() * 20}%,.85)`; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, w, h); });
    const board = canvasTex(512, 320, (x, w, h) => { x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1e3a8a'; x.lineWidth = 4; x.font = '600 34px Inter, Arial'; x.fillStyle = '#1e3a8a';
      x.fillText('v = s / t', 40, 70); x.fillText('t = t₂ − t₁', 40, 130); x.fillStyle = '#b91c1c'; x.fillText('T = 2π√(L/g)', 40, 200); x.strokeStyle = '#475569'; x.beginPath(); x.moveTo(300, 260); x.lineTo(300, 60); x.moveTo(300, 260); x.lineTo(480, 260); x.stroke(); x.strokeStyle = '#16a34a'; x.beginPath(); x.moveTo(300, 260); x.quadraticCurveTo(400, 240, 470, 90); x.stroke(); });
    return ROOMTEX = { floor, view, board };
  }
  function makeRoom(g, zb, opt = {}) {
    const T = roomTex(), W = 10, D = 9, H = 3.3, x0 = -W / 2, x1 = W / 2, zf = zb + D;
    const wallM = std(0xeee9df, { roughness: .95 }), white = std(0xf5f5f4, { roughness: .6 }), blue = std(0x2f5f8f, { roughness: .55 }), top = std(0xcfd4d8, { roughness: .4 }), chrome = std(0xd1d5db, { metalness: .8, roughness: .25 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xffffff, { map: T.floor, roughness: .7 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .001, zb + D / 2); fl.receiveShadow = true; g.add(fl);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xf4f4f2, { roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, zb + D / 2); g.add(ceil);
    for (let i = -1; i <= 1; i++) for (let j = 1; j <= 3; j++) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshBasicMaterial({ color: 0xffffff })); lp.rotation.x = Math.PI / 2; lp.position.set(i * 2.6, H - .01, zb + j * 2.2); g.add(lp); }
    const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallM); m.position.set(x, H / 2, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
    wall(W, 0, zb, 0); wall(W, 0, zf, Math.PI); wall(D, x0, zb + D / 2, Math.PI / 2); wall(D, x1, zb + D / 2, -Math.PI / 2);
    const skirt = (w, x, z, ry) => { const b = box(w, .1, .02, std(0x6b7280, { roughness: .7 })); b.position.set(x, .05, z); b.rotation.y = ry; g.add(b); };
    skirt(W, 0, zb + .01, 0); skirt(D, x0 + .01, zb + D / 2, Math.PI / 2);
    // derazalar (orqa devorning chap qismi va chap devor): yorug‘ manzara, oq romlar, tokcha
    const win = (cx, cz, ry, w = 1.3, h = 1.55, y = 1.0) => {
      const wg = new THREE.Group(); wg.position.set(cx, 0, cz); wg.rotation.y = ry; g.add(wg);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T.view })); v.position.set(0, y + h / 2, .005); wg.add(v);
      [[w + .1, .07, 0, y + h + .03], [w + .1, .07, 0, y - .03], [.07, h, -w / 2 - .02, y + h / 2], [.07, h, w / 2 + .02, y + h / 2], [.045, h, 0, y + h / 2], [w, .045, 0, y + h * .68]].forEach(([a, b, x, yy]) => { const f = box(a, b, .06, white); f.position.set(x, yy, .03); wg.add(f); });
      const sill = box(w + .3, .04, .25, white); sill.position.set(0, y - .07, .12); wg.add(sill);
      wg.traverse(o => { o.castShadow = false; }); return wg;
    };
    win(-3.9, zb, 0); win(-2.35, zb, 0);
    const pot = cyl(.1, .075, .17, std(0xc2410c, { roughness: .8 }), 16); pot.position.set(-3.55, 1.04, zb + .14); g.add(pot); // tokchadagi gul
    const lm = std(0x3f8f3a, { roughness: .7 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, lf = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 6), lm); lf.scale.set(.45, .22, 1); lf.position.set(-3.55 + Math.cos(a) * .1, 1.2 + (i % 3) * .05, zb + .14 + Math.sin(a) * .1); lf.rotation.set(rnd(-.6, .6), -a, rnd(.3, .9)); g.add(lf); }
    // oq doska (o‘rtada)
    if (opt.board !== false) { const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), std(0xffffff, { map: T.board, roughness: .35 })); bd.position.set(-.1, 1.75, zb + .015); g.add(bd); const bf = box(1.86, .04, .05, chrome); bf.position.set(-.1, 1.18, zb + .03); g.add(bf); }
    // o‘ngda: pastki ko‘k shkaflar, ish stoli, ustida oynali osma shkaflar va asboblar
    const bx = 2.55, bw = 3.6, bz = zb + .32;
    const cab = box(bw, .84, .6, blue); cab.position.set(bx, .44, bz); g.add(cab);
    const plinth = box(bw, .08, .56, std(0x1f2937)); plinth.position.set(bx, .04, bz); g.add(plinth);
    for (let i = 0; i < 6; i++) { const dx = bx - bw / 2 + (i + .5) * bw / 6; const ln = box(.006, .78, .005, std(0x1e3a5f)); ln.position.set(dx + bw / 12, .45, bz + .302); g.add(ln); const hd = box(.012, .14, .02, chrome); hd.position.set(dx + (i % 2 ? -.2 : .2), .62, bz + .31); g.add(hd); }
    const wt = box(bw + .04, .04, .66, top); wt.position.set(bx, .88, bz + .02); g.add(wt);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: .22, roughness: .05, metalness: 0 });
    const uc = box(bw, .9, .02, std(0xe7e5e4, { roughness: .7 })); uc.position.set(bx, 2.15, zb + .01); g.add(uc); // orqa panel
    [[bw, .03, .36, bx, 1.715], [bw, .03, .36, bx, 2.585], [bw - .04, .02, .32, bx, 2.15]].forEach(([a, b, c, x, y]) => { const sh = box(a, b, c, white); sh.position.set(x, y, zb + .18); g.add(sh); });
    for (let i = 0; i <= 4; i++) { const sd = box(.03, .9, .36, white); sd.position.set(bx - bw / 2 + i * bw / 4, 2.15, zb + .18); g.add(sd); }
    for (let i = 0; i < 4; i++) { const cx = bx - bw / 2 + (i + .5) * bw / 4; [[bw / 4, .05, 0, .43], [bw / 4, .05, 0, -.43]].forEach(([a, b, dx, dy]) => { const fr = box(a, b, .02, white); fr.position.set(cx + dx, 2.15 + dy, zb + .37); g.add(fr); }); const kn = box(.012, .08, .02, chrome); kn.position.set(cx + (i % 2 ? -1 : 1) * (bw / 8 - .05), 1.9, zb + .39); g.add(kn); }
    for (let i = 0; i < 4; i++) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(bw / 4 - .05, .82), glass); gl.position.set(bx - bw / 2 + (i + .5) * bw / 4, 2.15, zb + .38); g.add(gl); }
    const bk = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: .45, roughness: .1 });
    for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { const r = rnd(.03, .05), hh = rnd(.08, .16), b = cyl(r, r, hh, bk, 12); b.castShadow = false; b.position.set(bx - bw / 2 + .15 + i * .24, 1.73 + k * .435 + hh / 2, zb + .2); g.add(b); }
    // ish stolidagi asboblar: shtativ, Uimshurst mashinasi, osma sharchalar ramkasi, kolbalar
    const ax = bx - 1.2, az = bz;
    const sb = box(.22, .02, .14, std(0x1f2937)); sb.position.set(ax, .91, az); g.add(sb); const sr = cyl(.008, .008, .6, chrome, 10); sr.position.set(ax - .06, 1.2, az); g.add(sr);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.06, .006, 8, 20), chrome); ring.rotation.x = Math.PI / 2; ring.position.set(ax + .03, 1.25, az); g.add(ring);
    const wx = bx - .3, wb = box(.4, .04, .2, std(0x7c2d12, { roughness: .6 })); wb.position.set(wx, .92, az); g.add(wb);
    [-.04, .04].forEach(dz => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .006, 40), std(0x1f2937, { roughness: .3 })); d.rotation.x = Math.PI / 2; d.position.set(wx, 1.13, az + dz); g.add(d); });
    [-.15, .15].forEach(dx => { const c = cyl(.008, .008, .3, std(0x93c5fd, { transparent: true, opacity: .7 }), 8); c.position.set(wx + dx, 1.08, az + .08); g.add(c); const bl = sph(.02, chrome, 12); bl.position.set(wx + dx, 1.24, az + .08); g.add(bl); });
    const fx = bx + .75; [[-.15, 0], [.15, 0]].forEach(([dx]) => { const p = cyl(.008, .008, .4, chrome, 8); p.position.set(fx + dx, 1.1, az); g.add(p); });
    const tb = cyl(.008, .008, .3, chrome, 8); tb.rotation.z = Math.PI / 2; tb.position.set(fx, 1.3, az); g.add(tb);
    const fb = box(.36, .02, .14, std(0x1f2937)); fb.position.set(fx, .91, az); g.add(fb);
    for (let i = 0; i < 3; i++) { const st = cyl(.0012, .0012, .22, std(0xe5e7eb), 4); st.position.set(fx - .07 + i * .07, 1.19, az); g.add(st); const bl = sph(.022, chrome, 14); bl.position.set(fx - .07 + i * .07, 1.07, az); g.add(bl); }
    for (let i = 0; i < 3; i++) { const fl2 = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), bk); fl2.position.set(bx + 1.45 + i * .02, .96, az - .1 + i * .12); g.add(fl2); }
    // oyna oldidagi radiator
    const rad = box(2.6, .5, .08, white); rad.castShadow = false; rad.position.set(-3.15, .5, zb + .1); g.add(rad);
    for (let i = 0; i < 24; i++) { const fin = box(.02, .46, .1, white); fin.castShadow = false; fin.position.set(-4.4 + i * .108, .5, zb + .12); g.add(fin); }
    return g;
  }
  // ---------------- 3-sahna: yorug‘lik darvozasi ----------------
  const J3 = { L: 1.4, top: .92 };
  function build3() {
    const g = G[2]; makeRoom(g, -2.4);
    // laboratoriya stoli
    const tt = box(2.4, .05, 1, std(0xffffff, { map: woodTex('#b07a45', 1), roughness: .6 })); tt.position.y = .78; g.add(tt);
    [[-1.1, -.42], [1.1, -.42], [-1.1, .42], [1.1, .42]].forEach(([x, z]) => { const l = box(.06, .76, .06, std(0x334155, { metalness: .5 })); l.position.set(x, .38, z); g.add(l); });
    // qiya yo‘l (alyuminiy profil) — burchakka qarab aylanadi
    J3.trk = new THREE.Group(); J3.trk.position.set(-.7, J3.top, 0); g.add(J3.trk);
    const brushed = canvasTex(1024, 64, (x, w, h) => { x.fillStyle = '#c9d0d8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '90,100,110'},${Math.random() * .25})`; x.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 200, 1); } });
    const alu = std(0xffffff, { map: brushed, metalness: .55, roughness: .38 });
    const rail = box(J3.L, .05, .14, alu); rail.position.set(J3.L / 2, -.0125, 0); J3.trk.add(rail);
    const scl = canvasTex(4096, 128, (x, w, h) => { x.fillStyle = '#cfd6de'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2937'; x.font = '600 34px Inter, Arial'; x.textAlign = 'center';
      for (let mm = 0; mm <= 1400; mm++) { const X = 30 + mm / 1400 * (w - 60), L = mm % 100 === 0 ? 60 : mm % 10 === 0 ? 40 : mm % 5 === 0 ? 26 : 16; if (mm % 2 && mm % 5) continue; x.fillRect(X - 1, 0, 2, L); if (mm % 100 === 0) x.fillText(String(mm / 10), X, 100); } x.textAlign = 'left'; x.fillText('cm', 50, 100); });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(J3.L, .05), std(0xffffff, { map: scl, metalness: .3, roughness: .5 })); sp.position.set(J3.L / 2, -.0125, .0705); J3.trk.add(sp);
    // rostlanadigan oyoqchalar (yo‘lning ikki uchida)
    [.06, J3.L - .06].forEach(x => { const br = box(.05, .012, .2, alu); br.position.set(x, -.043, 0); J3.trk.add(br); [-.09, .09].forEach(z => { const sc = cyl(.005, .005, .05, STEEL(), 8); sc.position.set(x, -.065, z); J3.trk.add(sc); const ft = cyl(.018, .018, .01, std(0x111827, { roughness: .8 }), 16); ft.position.set(x, -.09, z); J3.trk.add(ft); const kn = cyl(.012, .012, .008, std(0x111827), 12); kn.position.set(x, -.051, z); J3.trk.add(kn); }); });
    [-.075, .075].forEach(z => { const lip = box(J3.L, .03, .01, std(0xaab4c0, { metalness: .35, roughness: .45 })); lip.position.set(J3.L / 2, .02, z); J3.trk.add(lip); });
    for (let i = 0; i <= 14; i++) { const mk = box(.002, .002, .03, std(0x111827)); mk.position.set(i * .1, .014, .05); J3.trk.add(mk); }
    J3.sup = cyl(.012, .012, 1, STEEL(), 12); g.add(J3.sup); const sb = box(.16, .02, .12, std(0x1f2937, { metalness: .4 })); sb.position.set(-.7, .815, 0); g.add(sb);
    // aravacha
    J3.cart = new THREE.Group(); J3.trk.add(J3.cart);
    // dinamika aravachasi: alyuminiy shassi, qizil korpus, rezina g‘ildiraklar, prujinali bufer, bayroqcha (to‘suvchi kartochka)
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-.08, 0); sh.lineTo(.08, 0); sh.lineTo(.08, .03); sh.quadraticCurveTo(.08, .045, .065, .045); sh.lineTo(-.065, .045); sh.quadraticCurveTo(-.08, .045, -.08, .03); sh.lineTo(-.08, 0); return sh; })(), { depth: .09, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }), std(0xdc2626, { metalness: .25, roughness: .35 }));
    body.position.set(0, .026, -.045); cast(body); J3.cart.add(body);
    const plate = box(.15, .004, .085, std(0xcbd5e1, { metalness: .8, roughness: .3 })); plate.position.y = .077; J3.cart.add(plate);
    [-.045, .045].forEach(x => { const ax = cyl(.003, .003, .11, STEEL(), 8); ax.rotation.x = Math.PI / 2; ax.position.set(x, .026, 0); J3.cart.add(ax);
      [-.05, .05].forEach(z => { const ty = new THREE.Mesh(new THREE.TorusGeometry(.016, .0065, 10, 24), std(0x1f2328, { roughness: .9 })); ty.position.set(x, .026, z); cast(ty); J3.cart.add(ty);
        const hb = cyl(.012, .012, .012, std(0xe5e7eb, { metalness: .7, roughness: .3 }), 16); hb.rotation.x = Math.PI / 2; hb.position.set(x, .026, z); J3.cart.add(hb); }); });
    const pl = cyl(.004, .004, .03, STEEL(), 8); pl.rotation.z = Math.PI / 2; pl.position.set(.095, .045, 0); J3.cart.add(pl);
    const spr = new THREE.Mesh(new THREE.TorusGeometry(.007, .0012, 6, 12), STEEL()); for (let i = 0; i < 5; i++) { const r = spr.clone(); r.rotation.y = Math.PI / 2; r.position.set(.085 + i * .004, .045, 0); J3.cart.add(r); }
    const mast = box(.006, .045, .006, std(0x111827)); mast.position.set(0, .1, 0); J3.cart.add(mast);
    const card = box(.1, .05, .003, std(0x111827, { roughness: .8 })); card.position.set(0, .14, 0); J3.cart.add(card);
    // ikki darvoza
    J3.gates = [0, 1].map(k => {
      // fotodarvoza: U-shakldagi qora plastik korpus, bir oyog‘ida nurlantirgich (LED), ikkinchisida qabul qilgich; ushlagich sterjen
      const gg = new THREE.Group(); J3.trk.add(gg);
      const fm = std(0x1f2937, { roughness: .45 }), ac = std(0xf59e0b, { roughness: .5 });
      const a = box(.04, .22, .04, fm); a.position.set(0, .11, -.115); const b = box(.04, .22, .04, fm); b.position.set(0, .11, .115); const c = box(.04, .04, .27, fm); c.position.set(0, .23, 0);
      const strip = box(.041, .012, .2, ac); strip.position.set(0, .236, 0);
      const ch = std(0xd1d5db, { metalness: .85, roughness: .25 });
      [-1, 1].forEach(q => { for (let i = 0; i < 3; i++) { const sc = cyl(.0035, .0035, .002, ch, 8); sc.rotation.z = Math.PI / 2; sc.position.set(-.021, .04 + i * .07, q * .115); gg.add(sc); }
        const sh = cyl(.004, .004, .03, ch, 8); sh.rotation.x = Math.PI / 2; sh.position.set(0, .012, q * .15); gg.add(sh); const kn = cyl(.014, .014, .014, std(0x111827, { roughness: .6 }), 14); kn.rotation.x = Math.PI / 2; kn.position.set(0, .012, q * .168); gg.add(kn); });
      const sock = cyl(.008, .008, .02, std(0x111827), 12); sock.position.set(0, .26, -.08); gg.add(sock);
      const eye = new THREE.Mesh(new THREE.TorusGeometry(.009, .003, 8, 16), std(0x0b0b0b)); eye.position.set(0, .1, -.094); gg.add(eye); const eye2 = eye.clone(); eye2.position.z = .094; gg.add(eye2);
      const led = cyl(.006, .006, .006, std(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 1 }), 12); led.rotation.x = Math.PI / 2; led.position.set(0, .1, -.094);
      const rx = cyl(.008, .008, .006, std(0x0f172a, { metalness: .8, roughness: .1 }), 12); rx.rotation.x = Math.PI / 2; rx.position.set(0, .1, .094);
      const rod = new THREE.Object3D();
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.0015, .0015, .19, 6), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: .8 })); beam.rotation.x = Math.PI / 2; beam.position.y = .1;
      gg.add(a, b, c, strip, led, rx, rod, beam); gg.userData.beam = beam; return gg;
    });
    // elektron taymer (yo‘ldan o‘ngda, alohida quti)
    const n0 = g.children.length;
    const tm = box(.32, .14, .16, std(0x1e293b, { metalness: .3, roughness: .45 })); tm.position.set(.55, .87, -.3); g.add(tm);
    const bez = box(.3, .1, .004, std(0x0b1220)); bez.position.set(.55, .875, -.221); g.add(bez);
    [[0x22c55e, .48], [0xef4444, .55], [0x2563eb, .62]].forEach(([c, x]) => { const bt = cyl(.013, .013, .012, std(c, { roughness: .35 }), 16); bt.position.set(x, .946, -.3); g.add(bt); });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const sc = cyl(.004, .004, .002, STEEL(), 8); sc.rotation.x = Math.PI / 2; sc.position.set(.55 + a * .145, .875 + b * .055, -.219); g.add(sc); });
    [-1, 1].forEach(q => { const so = cyl(.008, .008, .006, std(0xfacc15, { metalness: .8 }), 12); so.rotation.z = Math.PI / 2; so.position.set(.55 + .163 * q, .86, -.3); g.add(so); });
    [[.42, -.24], [.68, -.24], [.42, -.36], [.68, -.36]].forEach(([x, z]) => { const ft = cyl(.012, .012, .01, std(0x111827), 10); ft.position.set(x, .8, z); g.add(ft); });
    J3.disp = makeDisplay(.26, .08); J3.disp.mesh.position.set(.55, .875, -.219); g.add(J3.disp.mesh);
    g.children.slice(n0).forEach(o => o.position.add(V3(.45, 0, -.05)));
    J3.cables = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), std(0x111111, { roughness: .5 })); m.castShadow = true; g.add(m); return m; }); J3.ckey = '';
    J3.sw = makeStopwatch(.04); J3.sw.g.position.set(.9, .83, .25); J3.sw.g.rotation.x = -Math.PI / 2 + .25; g.add(J3.sw.g);
  }
  const g1x = () => .25, g2x = () => .25 + S3.d;
  const acc3 = () => G0 * (Math.sin(S3.ang * DEG) - .004 * Math.cos(S3.ang * DEG));
  function upd3() {
    const a = S3.ang * DEG; J3.trk.rotation.z = -a; // chapdan o‘ngga pastlaydi
    J3.sup.scale.y = Math.max(.02, (J3.top - .8) + 0); J3.sup.position.set(-.7, .8 + (J3.top - .8) / 2, 0);
    J3.trk.position.y = J3.top;
    J3.gates[0].position.x = g1x(); J3.gates[1].position.x = g2x();
    const ck = S3.d + ':' + S3.ang; if (ck !== J3.ckey) { J3.ckey = ck; J3.trk.updateMatrixWorld(true); // kabellar darvozadan taymerga
      J3.cables.forEach((m, k) => { const p0 = J3.gates[k].localToWorld(V3(0, .27, -.08)), p3 = V3(.95 + k * .1, .84, -.27), mid = p0.clone().lerp(p3, .5);
        const cu = new THREE.CatmullRomCurve3([p0, p0.clone().add(V3(0, .08, -.03)), V3(mid.x, Math.max(p0.y, .9) + .02, mid.z - .12), V3(mid.x + .05, .812, -.38 + k * .03), p3.clone().add(V3(-.05, -.02, 0)), p3]);
        m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(cu, 48, .0035, 6); }); }
    J3.cart.position.x = .08 + S3.x;
    const show = S3.t2 != null ? S3.t2 - S3.t1 : S3.t1 != null ? S3.t - S3.t1 : 0;
    J3.disp.set(f(show, 3) + ' s'); J3.sw.set(sec2(S3.hand));
    J3.gates.forEach((gg, k) => { const gx = k ? g2x() : g1x(), on = Math.abs(.08 + S3.x - gx) < .06; gg.userData.beam.material.opacity = on ? .12 : .8; });
  }
  function step3(dt) {
    if (S3.st !== 1) { if (S3.hOn) S3.hand += dt; return; }
    const n = 8, h = dt / n;
    for (let i = 0; i < n; i++) {
      const ox = S3.x; S3.v += acc3() * h; S3.x += S3.v * h; S3.t += h;
      const front = .08 + .05; // kartochka oldi
      [g1x(), g2x()].forEach((gx, k) => { if (ox + front < gx && S3.x + front >= gx) { const tc = S3.t - h * (S3.x + front - gx) / (S3.x - ox); if (k === 0) S3.t1 = tc; else { S3.t2 = tc; renderPanel(); } } });
      if (S3.x > J3.L - .3) { S3.x = J3.L - .3; S3.v = 0; S3.st = 2; renderPanel(); break; }
    }
    if (S3.hOn) S3.hand += dt;
    upd3();
  }
  const t3 = () => S3.t2 - S3.t1;
  function go3() { if (S3.st === 0) { S3.st = 1; S3.x = 0; S3.v = 0; S3.t = 0; S3.t1 = S3.t2 = null; S3.hand = 0; S3.hOn = false; S3.hDone = false; } else reset3(); renderPanel(); }
  function reset3() { Object.assign(S3, { st: 0, x: 0, v: 0, t: 0, t1: null, t2: null, hand: 0, hOn: false, hDone: false }); upd3(); }
  function press3() { if (S3.hDone) return; if (!S3.hOn) S3.hOn = true; else { S3.hOn = false; S3.hDone = true; S3.hand = Math.round(S3.hand * 100) / 100; } renderPanel(); }

  // ---------------- mayatnik qurilmasi (4- va 5-sahnalar uchun umumiy) ----------------
  function makeLabPendulum(g, H) {
    const o = {};
    const tt = box(1.6, .05, .8, std(0xffffff, { map: woodTex('#b07a45', 1), roughness: .6 })); tt.position.y = .78; g.add(tt);
    [[-.72, -.32], [.72, -.32], [-.72, .32], [.72, .32]].forEach(([x, z]) => { const l = box(.05, .76, .05, std(0x334155, { metalness: .5 })); l.position.set(x, .38, z); g.add(l); });
    const base = box(.34, .04, .22, std(0x1f2937, { metalness: .4, roughness: .4 })); base.position.set(-.3, .825, -.2); g.add(base);
    const rod = cyl(.012, .012, H, STEEL(), 14); rod.position.set(-.3, .8 + H / 2, -.2); g.add(rod);
    const boss = box(.05, .05, .05, std(0x334155, { metalness: .6 })); boss.position.set(-.3, .8 + H - .05, -.2); g.add(boss);
    const arm = cyl(.009, .009, .5, STEEL(), 12); arm.rotation.z = Math.PI / 2; arm.position.set(-.06, .8 + H - .05, -.2); g.add(arm);
    // yog‘och qisqichlar
    const wm = std(0xffffff, { map: woodTex('#9a6634', 1), roughness: .7 });
    o.py = .8 + H - .08; o.px = 0; o.pz = -.2;
    [-1, 1].forEach(k => { const c = box(.03, .07, .05, wm); c.position.set(o.px + k * .017, o.py + .005, o.pz); g.add(c); });
    o.pend = new THREE.Group(); o.pend.position.set(o.px, o.py - .03, o.pz); g.add(o.pend);
    o.str = cyl(.0012, .0012, 1, std(0xf1f5f9), 6); o.pend.add(o.str);
    o.bob = sph(.028, BRASS(), 28); o.pend.add(o.bob);
    const hook = cyl(.003, .003, .015, BRASS(), 8); o.hook = hook; o.pend.add(hook);
    // transportir (orqada)
    const pt = canvasTex(512, 256, (x, w, h) => {
      x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(226,232,240,.18)'; x.beginPath(); x.moveTo(w / 2, 0); x.arc(w / 2, 0, w / 2 - 4, 0, Math.PI); x.fill();
      x.strokeStyle = '#e2e8f0'; x.fillStyle = '#e2e8f0'; x.font = '600 16px Inter'; x.textAlign = 'center';
      for (let d = -40; d <= 40; d++) { const a = d * DEG, L = d % 10 ? (d % 5 ? 10 : 18) : 26; x.lineWidth = d % 10 ? 1 : 2; x.beginPath(); x.moveTo(w / 2 + (w / 2 - 8) * Math.sin(a), (w / 2 - 8) * Math.cos(a)); x.lineTo(w / 2 + (w / 2 - 8 - L) * Math.sin(a), (w / 2 - 8 - L) * Math.cos(a)); x.stroke(); if (d % 10 === 0) x.fillText(Math.abs(d) + '°', w / 2 + (w / 2 - 48) * Math.sin(a), (w / 2 - 48) * Math.cos(a) + 5); }
    });
    o.prot = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false })); o.prot.position.set(o.px, o.py - .03 - .09, o.pz - .03); g.add(o.prot);
    return o;
  }
  function setPend(o, L, th) {
    o.pend.rotation.z = th; o.str.scale.y = L - .028; o.str.position.y = -(L - .028) / 2; o.bob.position.y = -L; o.hook.position.y = -L + .03;
  }
  // mayatnik tenglamasi (kichik so‘nish bilan)
  const accP = (L, c) => (th, w) => -G0 / L * Math.sin(th) - c * w;
  function rk4(y, v, dt, A) {
    const k1v = A(y, v), k1y = v;
    const k2v = A(y + k1y * dt / 2, v + k1v * dt / 2), k2y = v + k1v * dt / 2;
    const k3v = A(y + k2y * dt / 2, v + k2v * dt / 2), k3y = v + k2v * dt / 2;
    const k4v = A(y + k3y * dt, v + k3v * dt), k4y = v + k3v * dt;
    return [y + dt * (k1y + 2 * k2y + 2 * k3y + k4y) / 6, v + dt * (k1v + 2 * k2v + 2 * k3v + k4v) / 6];
  }
  // aniq davr (katta amplitudada ham): T = 4√(L/g)·K(sin(θ₀/2))
  function periodOf(L, A) { const k = Math.sin(A * DEG / 2); let a = 1, b = Math.sqrt(1 - k * k); for (let i = 0; i < 8; i++) { const an = (a + b) / 2; b = Math.sqrt(a * b); a = an; } return 2 * Math.PI * Math.sqrt(L / G0) / a; }

  // ---------------- 4-sahna: laboratoriya mayatnigi ----------------
  const J4 = {};
  function build4() {
    const g = G[3]; makeRoom(g, -2.4); J4.p = makeLabPendulum(g, 1.0);
    J4.sw = makeStopwatch(.05); J4.sw.g.position.set(.45, .83, .15); J4.sw.g.rotation.x = -Math.PI / 2 + .35; g.add(J4.sw.g);
    // o‘quvchi qo‘li (sekundomer ushlab)
  }
  function upd4() { setPend(J4.p, S4.L, S4.th); J4.sw.set(sec2(S4.sw)); }
  function step4(dt) {
    if (S4.run) {
      const n = 30, h = dt / n, A = accP(S4.L, .0);
      for (let i = 0; i < n; i++) { const o = S4.th; [S4.th, S4.w] = rk4(S4.th, S4.w, h, A); if (S4.swOn && o < 0 && S4.th >= 0) S4.cnt += .5; if (S4.swOn && o > 0 && S4.th <= 0) S4.cnt += .5; }
    }
    if (S4.swOn) S4.sw += dt;
    upd4();
  }
  const T4 = () => periodOf(S4.L, S4.A);
  function release4() { S4.th = S4.A * DEG; S4.w = 0; S4.run = true; renderPanel(); }
  function press4() {
    if (!S4.run) { const fb = $('#ansFb'); if (fb) { fb.className = 'fb hint'; fb.textContent = AL('Avval mayatnikni qo‘yib yuboring.'); } return; }
    if (S4.swDone) { S4.sw = 0; S4.swDone = false; S4.cnt = 0; }
    if (!S4.swOn) { S4.swOn = true; S4.cnt = 0; } else { S4.swOn = false; S4.swDone = true; S4.sw = Math.round(S4.sw * 100) / 100; }
    renderPanel();
  }
  function reset4() { Object.assign(S4, { th: S4.A * DEG, w: 0, run: false, sw: 0, swOn: false, swDone: false, cnt: 0 }); upd4(); }

  // ---------------- 5-sahna: davr va ip uzunligi ----------------
  const J5 = {};
  function build5() {
    const g = G[4]; makeRoom(g, -2.4); J5.p = makeLabPendulum(g, 1.75);
    // pastki yorug‘lik darvozasi
    J5.gate = new THREE.Group(); g.add(J5.gate);
    const fm = std(0x1f2937); [[-.06], [.06]].forEach(([z]) => { const p = box(.015, .12, .015, fm); p.position.set(0, .06, z); J5.gate.add(p); });
    const top = box(.015, .015, .135, fm); top.position.y = .12; J5.gate.add(top);
    J5.beam = new THREE.Mesh(new THREE.CylinderGeometry(.0012, .0012, .12, 6), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: .8 })); J5.beam.rotation.x = Math.PI / 2; J5.beam.position.y = .06; J5.gate.add(J5.beam);
    const tm = box(.22, .1, .12, std(0x0f172a, { metalness: .3 })); tm.position.set(.45, .855, .15); g.add(tm);
    J5.disp = makeDisplay(.18, .06); J5.disp.mesh.position.set(.45, .86, .211); g.add(J5.disp.mesh);
  }
  function upd5() {
    setPend(J5.p, S5.L, S5.th);
    J5.gate.position.set(J5.p.px, J5.p.py - .03 - S5.L - .06, J5.p.pz); J5.gate.visible = J5.gate.position.y > .82;
    J5.disp.set(S5.meas ? f(S5.t, 2) : S5.pts.length ? f(S5.pts[S5.pts.length - 1][1] * 20, 2) : '0,00');
  }
  function step5(dt) {
    const k = S5.meas ? 6 : 1, n = 30 * k, h = dt * k / n, A = accP(S5.L, 0);
    for (let i = 0; i < n; i++) {
      const o = S5.th; [S5.th, S5.w] = rk4(S5.th, S5.w, h, A);
      if (S5.meas) { S5.t += h; if (o < 0 && S5.th >= 0) { S5.cnt++; if (S5.cnt > 20) { S5.meas = false; const tt = S5.t; S5.pts.push([S5.L, tt / 20]); S5.t = tt; renderPanel(); break; } } }
    }
    J5.beam.material.opacity = Math.abs(S5.th) < .03 ? .12 : .8;
    upd5();
  }
  function meas5() { S5.th = 8 * DEG; S5.w = 0; S5.meas = false; // muvozanatdan o‘tgan paytdan boshlab 20 tebranish
    let th = S5.th, w = 0; const A = accP(S5.L, 0); for (let i = 0; i < 4000; i++) { const o = th; [th, w] = rk4(th, w, .0005, A); if (o > 0 && th <= 0) break; } S5.th = th; S5.w = w;
    // musbat yo‘nalishda o‘tishni sanash uchun: endi manfiy tomonga ketyapti; birinchi musbat o‘tish — 0-tebranish
    let t0 = 0; for (let i = 0; i < 8000; i++) { const o = th; [th, w] = rk4(th, w, .0005, A); t0 += .0005; if (o < 0 && th >= 0) break; } S5.th = th; S5.w = w; S5.t = 0; S5.cnt = 1; S5.meas = true; renderPanel();
  }

  // ---------------- 6-sahna: Gyuygens mayatnikli soati ----------------
  const J6 = {};
  function gearGeo(r, n, d) { const sh = new THREE.Shape(); for (let i = 0; i < n; i++) { const a0 = i / n * 2 * Math.PI, a1 = (i + .55) / n * 2 * Math.PI, a2 = (i + 1) / n * 2 * Math.PI; sh.lineTo(r * Math.cos(a0), r * Math.sin(a0)); sh.lineTo(r * 1.13 * Math.cos(a0 + .2 / n * 6.28), r * 1.13 * Math.sin(a0 + .2 / n * 6.28)); sh.lineTo(r * Math.cos(a1), r * Math.sin(a1)); sh.lineTo(r * Math.cos(a2), r * Math.sin(a2)); } const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
  function build6() {
    const g = G[5], wd = std(0xffffff, { map: woodTex('#6b3416', 1), roughness: .55 }), wd2 = std(0xffffff, { map: woodTex('#7c3f1a', 2), roughness: .5 });
    makeRoom(g, -.42, { board: false });
    // korpus: poydevor, tana (oynali eshik), boshcha
    const plinth = box(.62, .3, .34, wd); plinth.position.set(0, .15, 0); g.add(plinth);
    const part = (w, h, d, x, y, z, m = wd2) => { const b = box(w, h, d, m); b.position.set(x, y, z); g.add(b); };
    part(.5, 1.3, .03, 0, .95, -.125); part(.03, 1.3, .28, -.235, .95, 0); part(.03, 1.3, .28, .235, .95, 0); // orqa va yon devorlar
    part(.5, .14, .03, 0, .37, .125); part(.5, .06, .03, 0, 1.57, .125); part(.09, 1.3, .03, -.205, .95, .125); part(.09, 1.3, .03, .205, .95, .125); // old rama
    const back = new THREE.Mesh(new THREE.PlaneGeometry(.44, 1.26), std(0x2a1608, { roughness: .9 })); back.position.set(0, .95, -.108); g.add(back);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(.32, 1.1), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .1, roughness: .05, depthWrite: false })); glass.position.set(0, .99, .13); glass.renderOrder = 3; g.add(glass);
    const hood = box(.6, .62, .34, wd); hood.position.set(0, 1.91, 0); g.add(hood);
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .34, 32, 1, false, -Math.PI / 2, Math.PI), wd); crest.rotation.x = Math.PI / 2; crest.rotation.z = Math.PI / 2; crest.position.set(0, 2.22, 0); crest.scale.set(1, 1, .5); g.add(crest);
    [-1, 1].forEach(k => { const c = cyl(.025, .025, .6, BRASS(), 12); c.position.set(.27 * k, 1.91, .17); g.add(c); });
    // siferblat va millar
    J6.face = new THREE.Mesh(new THREE.CircleGeometry(.22, 64), new THREE.MeshStandardMaterial({ map: dialTex(true), roughness: .5 })); J6.face.position.set(0, 1.93, .172); g.add(J6.face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.225, .012, 10, 64), BRASS()); ring.position.set(0, 1.93, .172); g.add(ring);
    J6.H = makeHands(.22, .175); [J6.H.hg, J6.H.mg, J6.H.cap].forEach(m => { m.position.x = 0; m.position.y = 1.93; g.add(m); });
    J6.sec = new THREE.Group(); J6.sec.position.set(0, 1.93 - .22 * 120 / 256, .178); g.add(J6.sec); { const s = box(.003, .06, .002, std(0xdc2626)); s.position.y = .024; J6.sec.add(s); }
    // ankerli yurgizish mexanizmi (eshikchada ko‘rinadi): g‘ildirak va anker
    J6.wheel = cast(new THREE.Mesh(gearGeo(.06, 30, .008), BRASS())); J6.wheel.position.set(0, 1.46, -.05); g.add(J6.wheel);
    J6.anchor = new THREE.Group(); J6.anchor.position.set(0, 1.54, -.03); g.add(J6.anchor);
    { const am = BRASS(), bar = box(.14, .012, .01, am); J6.anchor.add(bar); [-1, 1].forEach(k => { const p = box(.01, .05, .01, am); p.position.set(.065 * k, -.025, 0); p.rotation.z = -.35 * k; J6.anchor.add(p); }); }
    // mayatnik: latun tayoqcha va linza-yuk
    J6.pend = new THREE.Group(); J6.pend.position.set(0, 1.54, .03); g.add(J6.pend);
    J6.rod = box(.008, 1, .004, BRASS()); J6.pend.add(J6.rod);
    J6.bob = cyl(.07, .07, .018, BRASS(), 40); J6.bob.rotation.x = Math.PI / 2; J6.pend.add(J6.bob);
    // og‘irliklar (zanjirda)
    [-1, 1].forEach(k => { const w = cyl(.03, .03, .22, BRASS(), 20); w.position.set(.13 * k, 1.1 + k * .08, -.06); g.add(w); const ch = cyl(.002, .002, .4, std(0x9ca3af, { metalness: .8 }), 6); ch.position.set(.13 * k, 1.41 + k * .04, -.06); g.add(ch); });
    // aniq raqamli soat (taqqoslash uchun)
    const ref = box(.34, .12, .06, std(0x0f172a)); ref.position.set(.9, 1.7, -.37); g.add(ref);
    J6.ref = makeDisplay(.3, .09, '#38bdf8', '#020617'); J6.ref.mesh.position.set(.9, 1.7, -.338); g.add(J6.ref.mesh);
  }
  const T6 = () => 2 * Math.PI * Math.sqrt(S6.L / G0);
  const gain6 = () => 3600 * (2 / T6() - 1); // 1 soatda shoshish, s (musbat — shoshadi)
  function hhmmss(s) { s = Math.max(0, s); const h = Math.floor(s / 3600) % 12 || 12, m = Math.floor(s / 60) % 60, ss = Math.floor(s % 60); return `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; }
  function upd6() {
    J6.rod.scale.y = S6.L - .03; J6.rod.position.y = -(S6.L - .03) / 2; J6.bob.position.y = -S6.L; J6.pend.rotation.z = S6.th;
    J6.anchor.rotation.z = S6.th * 1.6;
    const c = 10 * 3600 + 8 * 60 + S6.clk; const hh = (c / 3600) % 12, mm = (c / 60) % 60, ss = c % 60;
    J6.H.hg.rotation.z = -hh / 12 * 2 * Math.PI; J6.H.mg.rotation.z = -mm / 60 * 2 * Math.PI; J6.sec.rotation.z = -Math.floor(ss) / 60 * 2 * Math.PI;
    J6.wheel.rotation.z = -S6.half * 2 * Math.PI / 60;
    J6.ref.set(hhmmss(10 * 3600 + 8 * 60 + S6.sim));
  }
  function step6(dt) {
    const n = 20, h = dt / n, A = accP(S6.L, 0);
    for (let i = 0; i < n; i++) {
      const o = S6.th; [S6.th, S6.w] = rk4(S6.th, S6.w, h, A); S6.sim += h;
      if ((o < 0 && S6.th >= 0) || (o > 0 && S6.th <= 0)) { S6.half++; S6.clk += 1; } // har yarim tebranishda sekund mili 1 qadam
    }
    upd6();
  }
  function reset6() { S6.th = 6 * DEG; S6.w = 0; S6.sim = 0; S6.clk = 0; S6.half = 0; upd6(); }

  // ---------------- 7-sahna: video kadrlari ----------------
  const J7 = { H: 2.0, ghosts: [] };
  function build7() {
    const g = G[6]; makeRoom(g, -1.6, { board: false });
    // metrli reyka
    const rt = canvasTex(128, 2048, (x, w, h) => {
      x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.fillStyle = '#111827'; x.font = '600 40px Inter'; x.textAlign = 'left';
      for (let i = 0; i <= 200; i++) { const y = h - i / 200 * h, L = i % 10 ? (i % 5 ? 30 : 50) : 80; x.fillRect(0, y - 1.5, L, 3); if (i % 10 === 0 && i) x.fillText(String(i), 84, y + 14); }
      for (let i = 0; i < 20; i += 2) { x.fillStyle = 'rgba(220,38,38,.12)'; x.fillRect(0, h - (i + 1) * h / 20, w, h / 20); }
    });
    const st = box(.12, J7.H, .02, std(0xffffff, { map: rt })); st.position.set(-.15, J7.H / 2, -.05); g.add(st);
    const em = cyl(.03, .03, .06, std(0x7f1d1d, { roughness: .5 }), 18); em.position.set(.05, J7.H + .025, 0); g.add(em); g.add(rodBetween(V3(.05, 2.2, -.1), V3(.05, J7.H + .05, 0), .006, STEEL())); // elektromagnit: sharchani qo‘yib yuboradi
    const coil = cyl(.032, .032, .03, std(0xb45309, { metalness: .7, roughness: .35 }), 18); coil.position.set(.05, J7.H + .03, 0); g.add(coil);
    // yuqoridagi ushlagich
    const post = cyl(.015, .015, 2.25, STEEL(), 12); post.position.set(.3, 1.125, -.1); g.add(post);
    const arm = cyl(.01, .01, .3, STEEL(), 10); arm.rotation.z = Math.PI / 2; arm.position.set(.15, 2.2, -.1); g.add(arm);
    const bs = box(.4, .03, .3, std(0x1f2937)); bs.position.set(.3, .015, -.1); g.add(bs);
    J7.ball = sph(.045, std(0xf97316, { roughness: .45 }), 32); g.add(J7.ball);
    const gm = new THREE.MeshStandardMaterial({ color: 0xf97316, transparent: true, opacity: .35, depthWrite: false });
    for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), gm); s.visible = false; g.add(s); J7.ghosts.push(s); }
    // kamera shtativda
    const cam = new THREE.Group(); cam.position.set(1.3, 1.1, 1.7); cam.rotation.y = Math.atan2(-1.25, -1.7); g.add(cam);
    // tezkor videokamera: korpus, ushlagich (grip), obyektiv halqalari, LCD ekran, yozish chirog‘i
    const bm = std(0x18181b, { roughness: .55 }), rb = std(0x27272a, { roughness: .9 });
    const bd = box(.17, .11, .09, bm); cam.add(bd);
    const grip = box(.045, .11, .1, rb); grip.position.set(.075, -.005, .005); cam.add(grip);
    const top = box(.07, .03, .06, bm); top.position.set(-.02, .068, 0); cam.add(top);
    const ringT = canvasTex(256, 32, (x, w, h) => { x.fillStyle = '#18181b'; x.fillRect(0, 0, w, h); x.fillStyle = '#3f3f46'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 3, h); });
    const lens = cyl(.042, .045, .13, std(0x09090b, { metalness: .4, roughness: .35 }), 32); lens.rotation.x = Math.PI / 2; lens.position.set(-.01, 0, .11); cam.add(lens);
    const fr = cyl(.048, .048, .035, std(0xffffff, { map: ringT, roughness: .8 }), 32); fr.rotation.x = Math.PI / 2; fr.position.set(-.01, 0, .1); cam.add(fr);
    const rr = new THREE.Mesh(new THREE.TorusGeometry(.044, .003, 6, 32), std(0xdc2626)); rr.position.set(-.01, 0, .155); cam.add(rr);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.036, 32), std(0x1e3a8a, { metalness: .9, roughness: .05 })); gl.position.set(-.01, 0, .176); cam.add(gl);
    const hood = cyl(.055, .046, .03, bm, 24); hood.rotation.x = Math.PI / 2; hood.position.set(-.01, 0, .19); cam.add(hood);
    J7.rec = sph(.008, std(0xef4444, { emissive: 0xb91c1c }), 10); J7.rec.position.set(-.06, .045, .046); cam.add(J7.rec);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.1, .065), std(0x0ea5e9, { emissive: 0x075985 })); scr.position.set(-.015, 0, -.049); scr.rotation.y = Math.PI; cam.add(scr);
    const sb = box(.108, .073, .002, std(0x09090b)); sb.position.set(-.015, 0, -.047); cam.add(sb);
    const dial = cyl(.014, .014, .008, std(0x3f3f46, { metalness: .6 }), 16); dial.position.set(.045, .06, -.02); cam.add(dial);
    const head = cyl(.03, .04, .05, std(0x374151, { metalness: .5 }), 12); head.position.set(1.3, 1.02, 1.7); g.add(head);
    const ph = rodBetween(V3(1.3, 1.03, 1.7), V3(1.62, .98, 1.95), .008, std(0x18181b)); g.add(ph); // panorama dastagi
    const col = cyl(.016, .016, .25, STEEL(), 10); col.position.set(1.3, .88, 1.7); g.add(col);
    const legM = std(0x374151, { metalness: .5 });
    [0, 2.1, 4.2].forEach(a => { const l = rodBetween(V3(1.3 + .38 * Math.sin(a), 0, 1.7 + .38 * Math.cos(a)), V3(1.3, 1.0, 1.7), .011, legM); g.add(l); });
  }
  const yAt7 = t => J7.H - .05 - .5 * G0 * t * t;
  const tFall7 = () => Math.sqrt(2 * (J7.H - .1) / G0);
  function upd7() {
    const t = Math.min(S7.t, tFall7()); J7.ball.position.set(.05, Math.max(.05, yAt7(t)), 0);
    const dtf = 1 / S7.fps, n = Math.floor(t / dtf + 1e-9);
    J7.ghosts.forEach((s, i) => { s.visible = i <= n && i < J7.ghosts.length; if (s.visible) s.position.set(.05, Math.max(.05, yAt7(i * dtf)), 0); });
    J7.rec.visible = S7.run && (Math.floor(S7.t * 4) % 2 === 0);
  }
  function step7(dt) { if (!S7.run) return; S7.t += dt * .25; if (S7.t >= tFall7()) { S7.t = tFall7(); S7.run = false; renderPanel(); } upd7(); }
  const n7 = () => Math.floor(tFall7() * S7.fps + 1e-9) + 1;

  // ---------------- lupa ----------------
  function lupaPose() {
    if (SCENE === 0 && S1.st >= 2) return { t: V3(42, 5.2, -3.8), p: V3(42, 5.2, 6), up: V3(0, 1, 0), name: 'Lupa · elektron tablo' };
    if (SCENE === 1) return { t: V3(0, 8.2, 2.15), p: V3(0, 8.2, 9.5), up: V3(0, 1, 0), name: 'Lupa · siferblat' };
    if (SCENE === 2) return { t: V3(1.0, .875, -.26), p: V3(1.0, .9, .45), up: V3(0, 1, 0), name: 'Lupa · elektron taymer' };
    if (SCENE === 3) return { t: J4.sw.g.getWorldPosition(V3(0, 0, 0)), p: J4.sw.g.getWorldPosition(V3(0, 0, 0)).add(V3(0, .3, .2)), up: V3(0, 1, 0), name: 'Lupa · sekundomer' };
    if (SCENE === 5) return { t: V3(0, 1.93, .17), p: V3(0, 1.93, 1.5), up: V3(0, 1, 0), name: 'Lupa · siferblat' };
    return null;
  }

  // ---------------- savollar va tekshiruv ----------------
  function Q() {
    switch (SCENE) {
      case 0: return !S1.hDone || S1.elT == null ? { q: '«▶ Start» ni bosing. O‘q uzilganda sekundomerni yoqing, sportchi marradan o‘tganda to‘xtating (tugma yoki Probel).', u: 's', v: 0, lock: true, hint: '' }
        : { q: 'Sekundomeringiz elektron taymerdan necha sekundga farq qildi?', u: 's', v: Math.abs(S1.hand - S1.elT), tol: .011, hint: `Farq = |qo‘l sekundomeri − elektron taymer| = |${sec2(S1.hand)} − ${sec2(S1.elT)}|.` };
      case 1: return { q: 'Kurantlar soat necha bo‘lganini ko‘rsatyapti? (masalan, 10:09)', time: true, u: '', v: 0, hint: 'Qisqa mil — soat, uzun mil — minut. Uzun mil bir kichik bo‘limdan keyingisiga 1 minutda o‘tadi. Lupadan foydalaning.' };
      case 2: return S3.t2 == null ? { q: '«▶ Qo‘yib yuborish» ni bosing va aravacha ikkala darvozadan o‘tishini kuting.', u: 's', v: 0, lock: true, hint: '' }
        : { q: 'Aravacha darvozalar orasini necha sekundda o‘tdi? Elektron taymerdan o‘qing.', u: 's', v: Math.round(t3() * 1000) / 1000, tol: .0015, hint: 'Taymer ekrani (lupada) birinchi va ikkinchi nur to‘silishi orasidagi vaqtni ko‘rsatadi.' };
      case 3: return !S4.swDone ? { q: 'Mayatnikni qo‘yib yuboring, so‘ng sekundomer bilan 20 ta tebranish vaqtini o‘lchang.', u: 's', v: 0, lock: true, hint: '' }
        : { q: 'O‘lchashingiz bo‘yicha mayatnik davri necha sekund?', u: 's', v: T4(), tol: Math.max(.03, .025 * T4()), hint: `T = t : N. Sekundomer ${sec2(S4.sw)} s ni ko‘rsatdi; nechta tebranishni sanadingiz?` };
      case 4: return S5.pts.length < 3 ? { q: 'Kamida 3 xil uzunlikda davrni o‘lchang («⚡ 20 tebranishni o‘lchash»).', u: 'm', v: 0, lock: true, hint: '' }
        : { q: `Grafikdan foydalanib, davri ${f(S5.Tq, 1)} s bo‘lgan mayatnik uzunligini toping.`, u: 'm', v: G0 * (S5.Tq / 2 / Math.PI) ** 2, tol: .04 * G0 * (S5.Tq / 2 / Math.PI) ** 2 + .01, hint: 'Vertikal o‘qda shu davrni toping, chiziqqacha gorizontal, so‘ng pastga — gorizontal o‘qdagi uzunlikni o‘qing. Yoki o‘lchangan nuqtalar orasidan baholang.' };
      case 5: return { q: 'Shu mayatnik bilan soat 1 soatda necha sekund shoshadi (+) yoki orqada qoladi (−)?', u: 's', v: gain6(), tol: Math.max(1, Math.abs(gain6()) * .04), hint: `Soat har yarim tebranishda 1 s qo‘shadi, ya’ni bir davrda 2 s. Davr T = ${f(T6(), 4)} s. 1 soatda: 3600 × (2 : T − 1).` };
      default: return S7.t < tFall7() ? { q: '«▶ Yozib olish» ni bosing va kadrlarni kuzating.', u: 's', v: 0, lock: true, hint: '' }
        : { q: 'Ketma-ket ikki kadr orasidagi vaqt necha sekund?', u: 's', v: 1 / S7.fps, tol: .0005 + .01 / S7.fps, hint: `Δt = 1 s : ${S7.fps}.` };
    }
  }
  function check() {
    const q = Q(), inp = $('#ansIn'), fb = $('#ansFb'); if (!inp || q.lock) return;
    let ok;
    if (q.time) {
      const m = inp.value.match(/(\d{1,2})\s*[:.,]\s*(\d{1,2})/);
      if (!m) { fb.className = 'fb hint'; fb.textContent = AL('Vaqtni «soat:minut» shaklida yozing (masalan, 10:09).'); return; }
      const a = (+m[1] % 12) * 60 + +m[2], b = (S2.h % 12) * 60 + S2.m + S2.s / 60, d = Math.abs(((a - b) % 720 + 1080) % 720 - 360);
      ok = d <= 1.01;
    } else {
      const a = num(inp.value);
      if (!isFinite(a)) { fb.className = 'fb hint'; fb.textContent = AL('Son kiriting (masalan, 1,42).'); return; }
      ok = Math.abs(a - q.v) <= q.tol + 1e-9;
    }
    fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = AL(ok ? `To‘g‘ri! ${extra()}` : `Hali emas. ${q.hint}`);
  }
  function extra() {
    switch (SCENE) {
      case 0: return `Elektron taymer ${sec2(S1.elT)} s, sizniki ${sec2(S1.hand)} s. Farq — reaksiya vaqti: start va marrada qo‘l biroz kech bosadi.`;
      case 1: return `Kurantlar ${S2.h}:${String(S2.m).padStart(2, '0')} ni ko‘rsatyapti. Analog soat bilan vaqtni minut aniqligida o‘qiymiz.`;
      case 2: return `Darvozalar orasi ${f(S3.d, 2)} m. Nurni aravachadagi kartochka to‘sadi — qo‘l ishtirok etmaydi.`;
      case 3: return `Aniq davr: T = ${f(T4(), 3)} s. Shu vaqtda ${f(S4.cnt, 1)} ta tebranish bo‘ldi.`;
      case 4: return `Mayatnik uzunligi 4 marta ortsa, davr 2 marta ortadi: T ≈ 2 · √L (L — metrda).`;
      case 5: return gain6() > 0 ? 'Soat shoshayapti: yukni pastga surib, mayatnikni uzaytiring.' : gain6() < 0 ? 'Soat orqada qolyapti: yukni yuqoriga surib, mayatnikni qisqartiring.' : 'Soat aniq yuryapti!';
      default: return `Butun tushish ≈ ${f(tFall7(), 2)} s; unda ${n7()} ta kadr bor.`;
    }
  }

  // ---------------- panel ----------------
  const dec = st => st < 1 ? (st < .01 ? 3 : st < .1 ? 2 : 1) : 0;
  function slider(id, lab, min, max, step, o, key, unit) { const v = OBJ[o][key]; return `<label class="lbl" for="${id}">${AL(lab)}<b id="${id}V">${f(v, dec(step))}${unit ? ' ' + AL(unit) : ''}</b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" data-o="${o}" data-k="${key}" data-u="${unit}">`; }
  const slowSeg = () => `<div class="lbl" style="margin-top:10px">${AL('Animatsiya tezligi')}</div><div class="seg">${[.25, .5, 1].map(v => `<button type="button" class="btn${P.slow === v ? ' on' : ''}" data-slow="${v}">${f(v, 2).replace(/0+$/, '').replace(/[,.]$/, '')}×</button>`).join('')}</div>`;
  const swBtn = (on, done, again) => done && !again ? `<button class="go sec" type="button" disabled>${AL('⏱ Sekundomer to‘xtatildi')}</button>`
    : `<button class="go" type="button" data-sw style="background:${on ? '#f43f5e' : '#22c55e'}">${AL(on ? '⏱ Sekundomerni to‘xtatish (Probel)' : done ? '⏱ Qayta o‘lchash (Probel)' : '⏱ Sekundomerni yoqish (Probel)')}</button>`;
  function askCard() {
    const q = Q();
    const inner = q.lock ? '' : `<div class="ans"><input id="ansIn" inputmode="${q.time ? 'text' : 'decimal'}" autocomplete="off" aria-label="${AL(q.q)}" placeholder="${q.time ? '10:09' : AL('javob') + (q.u ? ', ' + AL(q.u) : '')}"><button class="btn" type="button" id="ansGo">${AL('Tekshirish')}</button></div>`;
    return `<div class="card"><h4>${AL('O‘zingiz o‘lchang')}</h4><p style="margin-top:0">${AL(q.q)}</p>${inner}<div class="fb" id="ansFb" aria-live="polite"></div></div>`;
  }
  function graph5() {
    const W = 300, H = 170, x0 = 34, y0 = 146, sx = (W - x0 - 10) / 1.6, sy = (y0 - 10) / 2.6, X = L => x0 + L * sx, Y = T => y0 - T * sy;
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${AL('T(L) grafigi')}"><rect width="${W}" height="${H}" fill="#0b1326" rx="8"/>`;
    for (let k = 1; k <= 8; k++) s += `<line x1="${X(k * .2)}" y1="${y0}" x2="${X(k * .2)}" y2="10" stroke="#1e2a44"/><text x="${X(k * .2)}" y="${y0 + 13}" fill="#aeb9d0" font-size="9" text-anchor="middle">${f(k * .2, 1)}</text>`;
    for (let k = 1; k <= 5; k++) s += `<line x1="${x0}" y1="${Y(k * .5)}" x2="${W - 10}" y2="${Y(k * .5)}" stroke="#1e2a44"/><text x="${x0 - 4}" y="${Y(k * .5) + 3}" fill="#aeb9d0" font-size="9" text-anchor="end">${f(k * .5, 1)}</text>`;
    s += `<line x1="${x0}" y1="${y0}" x2="${W - 8}" y2="${y0}" stroke="#94a3b8"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="8" stroke="#94a3b8"/>`;
    s += `<text x="${W - 10}" y="${H - 2}" fill="#aeb9d0" font-size="9" text-anchor="end">${AL('L, m')}</text><text x="${x0 + 4}" y="16" fill="#aeb9d0" font-size="9">${AL('T, s')}</text>`;
    if (S5.pts.length >= 3) { let p = ''; for (let i = 0; i <= 64; i++) { const L = i / 40; p += `${X(L).toFixed(1)},${Y(2 * Math.PI * Math.sqrt(L / G0)).toFixed(1)} `; } s += `<polyline points="${p}" fill="none" stroke="#22b8cf" stroke-width="1.6" opacity=".8"/>`; }
    S5.pts.forEach(([L, T]) => { s += `<circle cx="${X(L).toFixed(1)}" cy="${Y(T).toFixed(1)}" r="3.6" fill="#f5c45e" stroke="#78350f"/>`; });
    return s + '</svg>';
  }
  function renderPanel() {
    const el = $('#side'); let h = '';
    if (SCENE === 0) h = `<div class="kicker">${AL('1-sahna · sekundomer va elektron taymer')}</div><h2>${AL('100 m yugurish')}</h2>
      <p>${AL('Start to‘pponchasi o‘q uzganda elektron taymer ishga tushadi va sportchi marradagi nurni to‘sganda to‘xtaydi. Siz esa murabbiy kabi qo‘l sekundomeri bilan o‘lchaysiz. Natijalarni solishtiring!')}</p>
      <div class="card"><h4>${AL('Poyga')}</h4>${slider('s1t', 'Sportchi natijasi (sozlash)', 9.58, 13, .01, 'S1', 'T', 's')}
      <button class="go" type="button" data-go>${AL(S1.st === 0 ? '▶ Start (Tayyor… Diqqat…)' : '↺ Qaytadan')}</button>${swBtn(S1.hOn, S1.hDone)}${slowSeg()}</div>`;
    else if (SCENE === 1) h = `<div class="kicker">${AL('2-sahna · analog soat')}</div><h2>${AL('Toshkent kurantlari')}</h2>
      <p>${AL('Analog soatda millar siferblat bo‘ylab aylanadi. Qisqa mil soatni, uzun mil minutni ko‘rsatadi. Siferblat 60 ta kichik bo‘limga bo‘lingan: uzun mil bir bo‘limni 1 minutda o‘tadi. Shuning uchun analog soat bilan vaqtni minut aniqligida o‘qiymiz.')}</p>
      <div class="card"><h4>${AL('Soat')}</h4><button class="go" type="button" data-new>${AL('⟳ Boshqa vaqt')}</button><button class="go sec" type="button" data-go>${AL(S2.run ? '⏸ To‘xtatish' : '▶ Soat yursin (60× tez)')}</button></div>`;
    else if (SCENE === 2) h = `<div class="kicker">${AL('3-sahna · elektron vaqt o‘lchagich')}</div><h2>${AL('Yorug‘lik darvozasi')}</h2>
      <p>${AL('Aravachadagi qora kartochka birinchi darvoza nurini to‘sganda taymer yoqiladi, ikkinchisini to‘sganda to‘xtaydi. Taymer sekundning mingdan bir ulushini ko‘rsatadi. Qo‘l sekundomeri bilan ham o‘lchab, solishtiring.')}</p>
      <div class="card"><h4>${AL('Tajriba')}</h4>${slider('s3d', 'Darvozalar orasi', .2, .8, .05, 'S3', 'd', 'm')}${slider('s3a', 'Yo‘lning qiyaligi', 2, 12, .5, 'S3', 'ang', '°')}
      <button class="go" type="button" data-go>${AL(S3.st === 0 ? '▶ Qo‘yib yuborish' : '↺ Qaytadan')}</button>${swBtn(S3.hOn, S3.hDone)}${slowSeg()}</div>`;
    else if (SCENE === 3) h = `<div class="kicker">${AL('4-sahna · qisqa vaqt oralig‘i')}</div><h2>${AL('Mayatnikning 20 ta tebranishi')}</h2>
      <p>${AL('Sharcha chetki holatdan o‘tganda sekundomerni yoqing va «nol» deng. Har safar shu holatga qaytganda sanang: bir, ikki, … «yigirma»da to‘xtating. Davr T = t : 20.')}</p>
      <div class="fml">T = t / N</div>
      <div class="card"><h4>${AL('Mayatnik')}</h4>${slider('s4l', 'Ip uzunligi L', .3, 1, .01, 'S4', 'L', 'm')}${slider('s4a', 'Og‘ish burchagi', 4, 25, 1, 'S4', 'A', '°')}
      <button class="go" type="button" data-go>${AL(S4.run ? '↺ To‘xtatish va qaytarish' : '▶ Qo‘yib yuborish')}</button>${swBtn(S4.swOn, S4.swDone, true)}${slowSeg()}</div>`;
    else if (SCENE === 4) h = `<div class="kicker">${AL('5-sahna · tajriba va grafik')}</div><h2>${AL('Davr ip uzunligiga bog‘liqmi?')}</h2>
      <p>${AL('Ip uzunligini o‘zgartiring va 20 ta tebranishni pastdagi yorug‘lik darvozasi bilan o‘lchang. Har bir o‘lchash grafikka nuqta bo‘lib tushadi. Kamida uchta nuqtadan so‘ng silliq chiziq chiziladi.')}</p>
      <div class="fml">T = t / 20</div>
      <div class="card"><h4>${AL('Mayatnik')}</h4>${slider('s5l', 'Ip uzunligi L', .2, 1.6, .05, 'S5', 'L', 'm')}
      <button class="go" type="button" data-go>${AL(S5.meas ? '… o‘lchanmoqda' : '⚡ 20 tebranishni o‘lchash')}</button><button class="go sec" type="button" data-clear>${AL('🗑 Grafikni tozalash')}</button></div>
      <div class="card"><h4>${AL('T(L) grafigi')}</h4>${graph5()}${S5.pts.length ? `<table class="u" style="margin-top:6px"><tr><th>${AL('L, m')}</th><th>${AL('t (20 ta), s')}</th><th>${AL('T, s')}</th></tr>${S5.pts.map(([L, T]) => `<tr><td>${f(L, 2)}</td><td>${f(T * 20, 2)}</td><td>${f(T, 3)}</td></tr>`).join('')}</table>` : ''}</div>`;
    else if (SCENE === 5) h = `<div class="kicker">${AL('6-sahna · Gyuygens, 1656')}</div><h2>${AL('Mayatnikli soat')}</h2>
      <p>${AL('Mayatnik har yarim tebranishda anker orqali tishli g‘ildirakni bir tish buradi — sekund mili 1 qadam yuradi. Aniq yurish uchun davr 2 s bo‘lishi kerak. Yukni surib (uzunlikni o‘zgartirib), soatni aniq raqamli soat bilan solishtiring.')}</p>
      <div class="fml">${AL('1 soatda farq = 3600 × (2 : T − 1)')}</div>
      <div class="card"><h4>${AL('Mayatnik')}</h4>${slider('s6l', 'Mayatnik uzunligi L', .95, 1.04, .001, 'S6', 'L', 'm')}<button class="go sec" type="button" data-go>${AL('↺ Soatlarni tenglashtirish')}</button></div>`;
    else h = `<div class="kicker">${AL('7-sahna · sekundning ulushlari')}</div><h2>${AL('Yuqori tezlikdagi video')}</h2>
      <p>${AL('Kamera erkin tushayotgan sharchani yozadi. Har bir kadrdagi holati xira «iz» bo‘lib qoladi. Sekundiga kadrlar soni qancha ko‘p bo‘lsa, kadrlar orasidagi vaqt shuncha qisqa va harakat shuncha batafsil ko‘rinadi. Yozuv 4 marta sekinlashtirib ko‘rsatiladi.')}</p>
      <div class="fml">Δt = 1 s / n</div>
      <div class="card"><h4>${AL('Kamera')}</h4><div class="seg">${[10, 24, 30, 60].map(v => `<button type="button" class="btn${S7.fps === v ? ' on' : ''}" data-fps="${v}">${v} ${AL('kadr/s')}</button>`).join('')}</div>
      <button class="go" type="button" data-go>${AL(S7.run ? '⏸ Pauza' : S7.t >= tFall7() ? '↺ Qaytadan yozish' : '▶ Yozib olish')}</button></div>`;
    el.innerHTML = h + askCard() + `<p class="note">${AL('Sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring. Klavishlar: 1–7 sahna, Probel — sekundomer, R — qaytadan, F — to‘liq ekran.')}</p>`;
    $$('input[type=range]', el).forEach(e => e.oninput = () => {
      const v = +e.value; OBJ[e.dataset.o][e.dataset.k] = v; $('#' + e.id + 'V').textContent = f(v, dec(+e.step)) + (e.dataset.u ? ' ' + AL(e.dataset.u) : '');
      onParam(e.dataset.o);
    });
    $$('[data-slow]', el).forEach(b => b.onclick = () => { P.slow = +b.dataset.slow; renderPanel(); });
    $$('[data-fps]', el).forEach(b => b.onclick = () => { S7.fps = +b.dataset.fps; S7.t = 0; S7.run = false; upd7(); renderPanel(); });
    const sw = $('[data-sw]', el); if (sw) sw.onclick = pressSW;
    const cl = $('[data-clear]', el); if (cl) cl.onclick = () => { S5.pts = []; renderPanel(); };
    const g = $('[data-go]', el); if (g) g.onclick = go;
    const n = $('[data-new]', el); if (n) n.onclick = () => { S2.h = Math.floor(rnd(1, 12.99)); S2.m = Math.floor(rnd(0, 59.99)); S2.s = 0; upd2(); renderPanel(); };
    const ag = $('#ansGo'); if (ag) { ag.onclick = check; $('#ansIn').onkeydown = e => { if (e.key === 'Enter') check(); }; }
    viewOffset();
  }
  function onParam(o) {
    if (o === 'S1') { reset1(); } else if (o === 'S3') { reset3(); } else if (o === 'S4') { reset4(); } else if (o === 'S5') { S5.meas = false; S5.th = 0; S5.w = 0; upd5(); }
    else if (o === 'S6') { upd6(); }
    const fb = $('#ansFb'); if (fb) fb.className = 'fb';
  }
  function pressSW() { if (SCENE === 0) press1(); else if (SCENE === 2) press3(); else if (SCENE === 3) press4(); }
  function go() {
    paused = false;
    if (SCENE === 0) go1(); else if (SCENE === 1) { S2.run = !S2.run; renderPanel(); }
    else if (SCENE === 2) go3();
    else if (SCENE === 3) { if (S4.run) reset4(); else release4(); renderPanel(); }
    else if (SCENE === 4) { if (!S5.meas) meas5(); }
    else if (SCENE === 5) { reset6(); }
    else { if (S7.t >= tFall7()) { S7.t = 0; S7.run = true; } else S7.run = !S7.run; renderPanel(); }
  }
  function reset() {
    if (SCENE === 0) reset1(); else if (SCENE === 2) reset3(); else if (SCENE === 3) reset4(); else if (SCENE === 4) { S5.pts = []; S5.meas = false; } else if (SCENE === 5) reset6(); else if (SCENE === 6) { S7.t = 0; S7.run = false; upd7(); }
    renderPanel();
  }

  // ---------------- har kadr ----------------
  function step(dt) {
    if (paused) return; const k = dt * P.slow;
    LIVE.forEach(L => { if (L.sc === SCENE) L.f(dt); });
    if (SCENE === 0) step1(k); else if (SCENE === 1) step2(dt); else if (SCENE === 2) step3(k); else if (SCENE === 3) step4(k); else if (SCENE === 4) step5(dt); else if (SCENE === 5) step6(dt); else step7(dt);
  }
  function draw() {
    const c = '#5fe8ff', w = '#e8ecf4', y = '#f5c45e';
    if (SCENE === 0) {
      label('a_s', 'start', w, V3(J1.x0, .3, 2.9)); label('a_f', 'marra · nur', y, V3(J1.x1, 1.6, 2.6)); label('a_b', 'elektron tablo', c, V3(42, 6.6, -3.8)); label('a_c', 'murabbiy', w, V3(J1.x1 + 3, 2.05, 3.4));
      const st = S1.st === 0 ? 'Start kutilmoqda' : S1.st === 1 ? 'Tayyor… Diqqat…' : S1.elT == null ? 'Yugurish davom etmoqda' : 'Marra!';
      hud(`<div class="k">100 m · ${st}</div>Elektron taymer: <b>${S1.st >= 2 ? sec2(S1.elT != null ? S1.elT : S1.t) : '0,00'} s</b> · sizning sekundomer: <b>${sec2(S1.hand)} s</b>${S1.hDone && S1.elT != null ? ` · farq <b>${sec2(Math.abs(S1.hand - S1.elT))} s</b>` : ''}`);
    } else if (SCENE === 1) {
      label('b_t', 'kurantlar', w, V3(0, 15.4, 0));
      hud(`<div class="k">Analog soat · aniqlik ≈ 1 minut</div>${S2.run ? 'Soat 60 marta tez yurmoqda' : 'Vaqtni siferblatdan o‘qing (lupa)'}`);
    } else if (SCENE === 2) {
      const tr = J3.trk; label('c_1', '1-darvoza', w, tr.localToWorld(V3(g1x(), .26, 0))); label('c_2', '2-darvoza', w, tr.localToWorld(V3(g2x(), .26, 0))); label('c_t', 'elektron taymer', c, V3(.55, 1.0, -.3));
      hud(`<div class="k">Yorug‘lik darvozasi · d = ${f(S3.d, 2)} m</div>Taymer: <b>${S3.t2 != null ? '?' : S3.t1 != null ? 'ishlayapti…' : 'kutmoqda'}</b> · sekundomeringiz: <b>${sec2(S3.hand)} s</b>`);
    } else if (SCENE === 3) {
      label('d_s', 'shoqul', y, J4.p.bob.getWorldPosition(V3(0, 0, 0)).add(V3(.07, 0, 0))); label('d_c', 'yog‘och qisqichlar', w, V3(J4.p.px + .05, J4.p.py + .08, J4.p.pz));
      hud(`<div class="k">Mayatnik · L = ${f(S4.L, 2)} m, α = ${f(S4.A, 0)}°</div>Sekundomer: <b>${sec2(S4.sw)} s</b>${S4.swDone ? ' · endi T = t : N ni hisoblang' : S4.swOn ? ' · sanang!' : ''}`);
    } else if (SCENE === 4) {
      hud(`<div class="k">Davr va uzunlik · L = ${f(S5.L, 2)} m</div>${S5.meas ? `O‘lchanmoqda (6× tez): ${Math.max(0, S5.cnt - 1)} / 20 tebranish` : `O‘lchangan nuqtalar: <b>${S5.pts.length}</b>`}`);
    } else if (SCENE === 5) {
      label('f_r', 'aniq raqamli soat', c, V3(.9, 1.84, -.37)); label('f_p', 'mayatnik', y, V3(.12, 1.0, .2));
      hud(`<div class="k">Mayatnikli soat · L = ${f(S6.L, 3)} m, T = ${f(T6(), 3)} s</div>Mayatnikli soat: <b>${hhmmss(10 * 3600 + 8 * 60 + S6.clk)}</b> · aniq soat: <b>${hhmmss(10 * 3600 + 8 * 60 + S6.sim)}</b>`);
    } else {
      label('g_c', 'kamera', w, V3(1.3, 1.3, 1.7)); label('g_r', 'metrli reyka', w, V3(-.15, 2.1, -.05));
      hud(`<div class="k">${S7.fps} kadr/s · yozuv 4× sekinlashtirilgan</div>Kadrlar: <b>${Math.floor(Math.min(S7.t, tFall7()) * S7.fps + 1e-9) + 1}</b> · Δt = <b>?</b>`);
    }
  }
  const FOGF = () => SCENE <= 1 ? 400 : 120;
  function render() {
    const W = stage.clientWidth, H = stage.clientHeight;
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); renderer.render(scene, camera);
    const lp = lupaPose(), bx = $('#lupa');
    if (!lp) { bx.hidden = true; return; }
    bx.hidden = false; const sp = bx.querySelector('span'); if (sp._n !== lp.name) { sp._n = lp.name; sp.textContent = AL(lp.name); }
    const r = bx.getBoundingClientRect(), c = renderer.domElement.getBoundingClientRect(), x = r.left - c.left + 2, yy = c.bottom - r.bottom + 2, w = r.width - 4, h = r.height - 4;
    lupaCam.aspect = w / h; lupaCam.up.copy(lp.up); lupaCam.position.copy(lp.p); lupaCam.lookAt(lp.t); lupaCam.updateProjectionMatrix();
    STARS.visible = false; scene.fog.far = 1e5;
    renderer.setScissorTest(true); renderer.setScissor(x, yy, w, h); renderer.setViewport(x, yy, w, h); renderer.clear(); renderer.render(scene, lupaCam);
    renderer.setScissorTest(false); STARS.visible = !DAY && SCENE > 1; scene.fog.far = FOGF();
  }
  let last = 0;
  function animate() {
    requestAnimationFrame(animate); const now = performance.now() / 1000, dt = Math.min(.05, now - last); last = now;
    step(dt); camUpdate(); draw(); STARS.position.copy(camera.position); render();
  }

  // ---------------- boshqaruv ----------------
  const PRE = ['a_', 'b_', 'c_', 'd_', 'e_', 'f_', 'g_'];
  function setScene(i) {
    SCENE = i; G.forEach((g, k) => g.visible = k === i); hideLabels(PRE[i]);
    $$('#scenes .btn').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
    scene.fog.near = i <= 1 ? 60 : 20; scene.fog.far = FOGF(); frame(i); paused = false; renderPanel();
    const dusk = i === 1; DAY = i === 0 || dusk; // 1-sahna kunduz, 2-sahna — kechki shom
    scene.background = i === 0 ? SKY : dusk ? DUSK : new THREE.Color(0x050a18); scene.fog.color.set(i === 0 ? 0xcfe3f5 : dusk ? 0x3a5283 : 0x050a18); STARS.visible = !DAY; FLOOR.forEach(o => o.visible = !DAY);
    HEMI.color.set(i === 0 ? 0xdbeafe : dusk ? 0x8fa8d8 : 0xbfd6ff); HEMI.groundColor.set(i === 0 ? 0x5a6b3a : dusk ? 0x2a2216 : 0x0b1020); HEMI.intensity = i === 0 ? 1.0 : dusk ? .6 : .85;
    SUN.color.set(dusk ? 0xffb070 : 0xfff1d6); SUN.intensity = dusk ? .55 : .95; camera.fov = dusk ? 62 : 40; camera.updateProjectionMatrix();
    const lab = i >= 2; DAY = true; STARS.visible = false; FLOOR.forEach(o => o.visible = false); // 3–7: kunduzgi maktab laboratoriyasi
    if (lab) { scene.background = new THREE.Color(0xe9eef2); scene.fog.color.set(0xe9eef2); HEMI.color.set(0xfff6e8); HEMI.groundColor.set(0x8a7d6b); HEMI.intensity = .95;
      SUN.color.set(0xffe6bd); SUN.intensity = 1.0; SUN.position.set(-3.2, 4.2, -5.5); }
    else SUN.position.set(-12, 30, 16);
    const sc = SUN.shadow.camera, e = lab ? 3.5 : 30; Object.assign(sc, { left: -e, right: e, top: e, bottom: -e }); sc.updateProjectionMatrix();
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
      if (k >= '1' && k <= '7') setScene(+k - 1); else if (k === 'f' || k === 'F') toggleFull(); else if (k === 'r' || k === 'R') reset();
      else if (k === ' ' && e.target.nodeName !== 'BUTTON') { e.preventDefault(); if ([0, 2, 3].includes(SCENE)) pressSW(); else go(); }
    });
  }

  // ---------------- ovozli namoyish ----------------
  let tourId = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function caption(t) { const c = $('#cap'); c._t = t; if (!t) { c.style.display = 'none'; return; } c.style.display = 'block'; c.textContent = AL(t); }
  async function say(t, id) {
    caption(t); const t0 = performance.now();
    const r = window.F7V ? await F7V.say(t, 'model-1-3') : 'none';
    if (id !== tourId) throw 0;
    const rest = Math.max(2500, AL(t).length * 62) - (performance.now() - t0);
    if (r !== 'end' && rest > 0) await wait(rest);
    if (id !== tourId) throw 0;
  }
  const TOUR = [
    [0, () => { reset1(); S1.T = 9.58; go1(); setTimeout(() => { if (SCENE === 0 && S1.st >= 1) { S1.hOn = true; } }, 3500); }, 'Yuz metrga yugurish. Start to‘pponchasi o‘q uzgan zahoti elektron taymer ishga tushadi va sportchi marradagi nurni to‘sganda to‘xtaydi. Murabbiyning qo‘l sekundomeri esa har doim biroz kech yoqiladi.'],
    [1, () => { S2.h = 10; S2.m = 9; S2.s = 0; S2.run = false; upd2(); }, 'Bu analog soat — Toshkent kurantlari. Qisqa mil soatni, uzun mil minutni ko‘rsatadi. Hozir soat o‘ndan to‘qqiz minut o‘tdi. Analog soat bilan vaqtni minut aniqligida o‘qiymiz.'],
    [2, () => { reset3(); go3(); }, 'Yorug‘lik darvozasida aravacha nurni to‘sgan paytda elektron taymer yoqiladi, ikkinchi darvozada esa to‘xtaydi. Inson qo‘li ishtirok etmagani uchun natija sekundning mingdan bir ulushigacha aniq.'],
    [3, () => { S4.L = .64; S4.A = 10; reset4(); release4(); }, 'Laboratoriya mayatnigi. Bir to‘liq tebranish — chetdan chetga borib, yana qaytish. Bitta tebranish juda qisqa, shuning uchun yigirmata tebranish vaqtini o‘lchab, yigirmaga bo‘lamiz. Sekundomer xatosi ham yigirma marta kichrayadi.'],
    [4, () => { S5.pts = [[.25, periodOf(.25, 8)], [1, periodOf(1, 8)]]; S5.L = .5; meas5(); }, 'Ip uzunligini o‘zgartirib, davrni o‘lchaymiz va grafik chizamiz. Uzunlik to‘rt marta ortsa, davr ikki marta ortadi. Davri bir sekund bo‘lgan mayatnik uzunligi taxminan yigirma besh santimetr.'],
    [5, () => { S6.L = .994; reset6(); }, 'Gyuygens mayatnikli soati. Mayatnik har yarim tebranishda tishli g‘ildirakni bir tishga buradi va sekund mili bir qadam yuradi. Soat shoshsa, yukni pastga surib, mayatnikni uzaytiramiz.'],
    [6, () => { S7.fps = 30; S7.t = 0; S7.run = true; }, 'Yuqori tezlikdagi kamera harakatni kadrlarga bo‘ladi. Sekundiga o‘ttiz kadrda ikki kadr orasidagi vaqt sekundning o‘ttizdan bir ulushiga teng. Kadrlarni sanab, harakat vaqtini topish mumkin.']
  ];
  async function tour() {
    const id = ++tourId;
    try { for (const [s, fn, t] of TOUR) { if (id !== tourId) return; setScene(s); fn(); renderPanel(); await wait(900); await say(t, id); await wait(600); } } catch (e) { /* to‘xtatildi */ }
    if (id === tourId) { caption(''); tourEnd(); }
  }
  const tourEnd = () => { if (window.parent !== window) try { window.parent.postMessage({ m3d: 'tourend' }, location.origin === 'null' ? '*' : location.origin); } catch (e) { } };
  function stopTour() { tourId++; caption(''); if (window.F7V) F7V.stop(); }
  addEventListener('f7:voice', () => { if (tourId) { stopTour(); tourEnd(); } });
  addEventListener('f7:lang', () => {
    if (!READY) return;
    $$('#scenes .btn').forEach((b, i) => { b.textContent = AL(NAMES[i]); });
    renderer.domElement.setAttribute('aria-label', AL('3D sahna: sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring'));
    $('#hud')._h = null; const sp = $('#lupa span'); if (sp) sp._n = null;
    for (const k in lbs) lbs[k].textContent = '';
    upd1(); upd3(); upd4(); upd5(); upd6(); // ekranlarda o‘nli belgi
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
      initThree(); bindUI(); upd1(); upd2(); reset3(); reset4(); upd5(); reset6(); upd7();
      const want = SCN.indexOf(decodeURIComponent((location.hash || '').slice(1)));
      const i = want >= 0 ? want : 0, [t, r, th] = FR[i];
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
