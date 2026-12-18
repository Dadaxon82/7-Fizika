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
  let renderer, scene, camera, lupaCam, STARS;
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
    scene.add(new THREE.HemisphereLight(0xbfd6ff, 0x0b1020, .85));
    const sun = new THREE.DirectionalLight(0xfff1d6, .95); sun.position.set(-12, 30, 16); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 120 }); scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(0x9fb6ff, .35); fill.position.set(12, 8, 20); scene.add(fill);
    const sg = new THREE.BufferGeometry(), sp = [];
    for (let i = 0; i < 1800; i++) { const u = Math.random() * 2 * Math.PI, v = Math.random() * 2 - 1, r = 1600; sp.push(r * Math.cos(u) * Math.sqrt(1 - v * v), r * Math.abs(v) * .9 + 40, r * Math.sin(u) * Math.sqrt(1 - v * v)); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    STARS = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fb6e8, size: 2.4, sizeAttenuation: false, fog: false })); scene.add(STARS);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std(0x0b1426, { roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.002; fl.receiveShadow = true; scene.add(fl);
    const g1 = new THREE.GridHelper(400, 200, 0x22365a, 0x16243f); g1.position.y = .001; scene.add(g1);
    G.forEach(g => scene.add(g));
    build1(); build2(); build3(); build4(); build5(); build6(); build7();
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
  let fly = null, follow = false;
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
  function zoom(k) { fly = null; CAM.r = clamp(CAM.r * k, .4, 160); }
  function camUpdate() {
    if (fly) {
      const u = clamp((performance.now() / 1000 - fly.t0) / 1.3, 0, 1), e = ease(u);
      CAM.t.lerpVectors(fly.ft, fly.tt, e); CAM.r = fly.fr + (fly.tr - fly.fr) * e; CAM.th = fly.fth + (fly.tth - fly.fth) * e; CAM.ph = fly.fph + (fly.tph - fly.fph) * e;
      if (u >= 1) fly = null;
    } else if (!CAM.drag) { CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .12, 1.52); CAM.vth *= .9; CAM.vph *= .9; }
    const s = Math.sin(CAM.ph);
    camera.position.set(CAM.t.x + CAM.r * s * Math.sin(CAM.th), CAM.t.y + CAM.r * Math.cos(CAM.ph), CAM.t.z + CAM.r * s * Math.cos(CAM.th));
    camera.lookAt(CAM.t);
  }
  const FR = [[V3(-44, 1.2, 0), 14, .55, 1.2], [V3(0, 7, 0), 30, .3, 1.32], [V3(0, .95, 0), 2.4, .25, 1.12], [V3(-.05, 1.3, 0), 2.6, .2, 1.4],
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
  function makeHuman(o = {}) {
    const skin = std(o.skin || 0xd9a37a, { roughness: .75 }), shirt = std(o.shirt || 0x2563eb, { roughness: .8 }), pants = std(o.pants || 0x1e293b, { roughness: .85 });
    const shoe = std(o.shoe || 0xf1f5f9, { roughness: .6 }), hair = std(o.hair || 0x1c1917, { roughness: .9 });
    const legM = o.shorts ? skin : pants, armM = o.long ? shirt : skin;
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = .95;
    const J = {};
    const limb = (parent, x, y, z, len, r1, r2, m, name) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); const c = cyl(r1, r2, len, m, 14); c.position.y = -len / 2; j.add(c); const k = sph(r2 * 1.02, m, 12); k.position.y = -len; j.add(k); J[name] = j; return j; };
    // tana
    const torso = new THREE.Group(); body.add(torso); J.torso = torso;
    const ch = cyl(.165, .135, .5, shirt, 20); ch.position.y = .3; ch.scale.z = .68; torso.add(ch);
    const sh = sph(.165, shirt, 20); sh.scale.set(1, .45, .68); sh.position.y = .55; torso.add(sh);
    const hips = cyl(.14, .15, .16, o.shorts ? std(o.shortsC || 0x111827) : pants, 20); hips.scale.z = .7; hips.position.y = .02; torso.add(hips);
    if (o.num) { const bib = new THREE.Mesh(new THREE.PlaneGeometry(.16, .13), new THREE.MeshBasicMaterial({ map: canvasTex(128, 104, (x, w, h) => { x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.fillStyle = '#0f172a'; x.font = '700 70px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.num, w / 2, h / 2 + 4); }) })); bib.position.set(0, .33, .118); torso.add(bib); }
    // bosh
    const neck = cyl(.045, .05, .1, skin, 12); neck.position.y = .64; torso.add(neck);
    const head = new THREE.Group(); head.position.y = .79; torso.add(head); J.head = head;
    const hd = sph(.105, skin, 24); hd.scale.set(.9, 1.08, 1); head.add(hd);
    const hr = sph(.112, hair, 24); hr.scale.set(.93, o.longHair ? 1.05 : .78, 1.02); hr.position.set(0, o.longHair ? .0 : .035, -.012); head.add(hr);
    if (o.longHair) { const tail = cyl(.08, .06, .22, hair, 12); tail.position.set(0, -.1, -.06); head.add(tail); }
    const fc = sph(.1, skin, 20); fc.scale.set(.86, 1, .9); fc.position.set(0, -.01, .018); head.add(fc);
    const eyeM = std(0x111111, { roughness: .3 });
    [-1, 1].forEach(k => { const e = sph(.012, eyeM, 8); e.position.set(.035 * k, .01, .098); head.add(e); const ear = sph(.022, skin, 8); ear.scale.set(.5, 1, .8); ear.position.set(.095 * k, 0, 0); head.add(ear); });
    const nose = cyl(.004, .018, .04, skin, 8); nose.rotation.x = Math.PI / 2; nose.position.set(0, -.02, .11); head.add(nose);
    if (o.cap) { const c = sph(.115, std(o.cap), 20); c.scale.set(.95, .55, 1.02); c.position.y = .05; head.add(c); const v = cyl(.1, .1, .01, std(o.cap), 20); v.scale.z = .6; v.position.set(0, .03, .1); head.add(v); }
    // qo‘llar (yelka → tirsak) va oyoqlar (son → tizza)
    [-1, 1].forEach(k => {
      const s = k < 0 ? 'L' : 'R';
      const ua = limb(torso, .2 * k, .54, 0, .29, .05, .042, shirt, 'sh' + s);
      const fa = limb(ua, 0, -.29, 0, .25, .04, .034, armM, 'el' + s);
      const hand = sph(.045, skin, 12); hand.scale.set(.8, 1.1, .6); hand.position.y = -.3; fa.add(hand); J['hand' + s] = hand;
      const th = limb(body, .09 * k, 0, 0, .44, .075, .055, legM, 'hip' + s); if (o.shorts) { const sc = cyl(.08, .074, .18, std(o.shortsC || 0x111827), 14); sc.position.y = -.08; th.add(sc); }
      const sn = limb(th, 0, -.44, 0, .43, .052, .04, legM, 'kn' + s);
      const ft = box(.09, .07, .24, shoe); ft.position.set(0, -.46, .06); sn.add(ft);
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

  // ---------------- 1-sahna: 100 m yugurish ----------------
  const J1 = { x0: -50, x1: 50, tau: 1.3 };
  function build1() {
    const g = G[0];
    const trackTex = canvasTex(1024, 256, (x, w, h) => {
      x.fillStyle = '#9a3412'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,200,160'},${Math.random() * .08})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.fillStyle = '#f8fafc'; for (let k = 0; k <= 4; k++) x.fillRect(0, k * (h - 6) / 4, w, 6);
    });
    trackTex.wrapS = THREE.RepeatWrapping; trackTex.repeat.set(10, 1);
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(120, 5), std(0xffffff, { map: trackTex, roughness: .95 })); tr.rotation.x = -Math.PI / 2; tr.position.set(0, .004, 0); tr.receiveShadow = true; g.add(tr);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(130, 30), std(0x2f6b2f, { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, .001, 0); grass.receiveShadow = true; g.add(grass);
    [[J1.x0, 0xf8fafc], [J1.x1, 0xf8fafc]].forEach(([x, c]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(.12, 5), std(c)); l.rotation.x = -Math.PI / 2; l.position.set(x, .006, 0); g.add(l); });
    for (let k = 10; k < 100; k += 10) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.05, .5), std(0xf8fafc)); l.rotation.x = -Math.PI / 2; l.position.set(J1.x0 + k, .006, 2.3); g.add(l); }
    // start kolodkasi
    const blk = box(.35, .12, .3, std(0x64748b, { metalness: .5 })); blk.position.set(J1.x0 - .3, .06, .62); g.add(blk);
    // tribuna
    const stand = new THREE.Group(); g.add(stand);
    for (let k = 0; k < 6; k++) { const s = box(110, .45, 1.1, std(k % 2 ? 0x334155 : 0x3f4b63)); s.position.set(0, .22 + k * .45, -6 - k * 1.1); stand.add(s); }
    const SEAT = [0xdc2626, 0x2563eb, 0xf59e0b, 0x16a34a].map(c => std(c, { roughness: .9 })), SKIN = [0xd9a37a, 0x8d5a3b, 0xe8c4a0].map(c => std(c, { roughness: .8 })), HAIR = [0x1c1917, 0x3b2416, 0x52525b].map(c => std(c, { roughness: .9 }));
    for (let k = 0; k < 6; k++) for (let i = 0; i < 70; i++) if (Math.random() < .55) { const x = -54 + i * 1.55 + rnd(-.2, .2), y = .7 + k * .45, z = -6 - k * 1.1, sm = SEAT[(i + k) % 4];
      const p = cyl(.15, .19, .5, sm, 10); p.scale.z = .7; p.position.set(x, y, z); stand.add(p); const sh = sph(.16, sm, 10); sh.scale.set(1.15, .5, .75); sh.position.set(x, y + .24, z); stand.add(sh);
      const hd = sph(.11, SKIN[i % 3], 10); hd.position.set(x, y + .42, z); stand.add(hd); const hr = sph(.115, HAIR[(i + k) % 3], 10); hr.scale.y = .7; hr.position.set(x, y + .45, z - .01); stand.add(hr);
      if ((i + k) % 5 === 0) { const ar = cyl(.04, .04, .5, sm, 6); ar.position.set(x + .18, y + .45, z); ar.rotation.z = -.3; stand.add(ar); } }
    // elektron tablo
    const tb = box(6, 2.2, .3, std(0x0b1220, { metalness: .3 })); tb.position.set(42, 5.2, -4); g.add(tb);
    const pl = cyl(.12, .12, 4.2, STEEL()); pl.position.set(42, 2.1, -4.2); g.add(pl);
    J1.board = makeDisplay(5.4, 1.7, '#fbbf24', '#0b1220'); J1.board.mesh.position.set(42, 5.2, -3.84); g.add(J1.board.mesh);
    // marra darvozasi (nur)
    [-2.6, 2.6].forEach(z => { const p = box(.12, 1.4, .12, std(0x475569)); p.position.set(J1.x1, .7, z); g.add(p); const led = box(.13, .1, .13, std(z < 0 ? 0xef4444 : 0x0ea5e9, { emissive: z < 0 ? 0x7f1d1d : 0x0c4a6e })); led.position.set(J1.x1, 1.25, z); g.add(led); });
    J1.beam = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 5.2, 6), new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: .7 })); J1.beam.rotation.x = Math.PI / 2; J1.beam.position.set(J1.x1, 1.25, 0); g.add(J1.beam);
    // sportchi, start beruvchi, murabbiy
    J1.run = makeHuman({ shirt: 0x16a34a, shorts: true, shortsC: 0x111827, skin: 0x8d5a3b, shoe: 0xf97316, num: '7' }); J1.run.rotation.y = Math.PI / 2; g.add(J1.run);
    J1.starter = makeHuman({ shirt: 0xf8fafc, pants: 0x111827, long: true, skin: 0xe0ac7e, hair: 0x52525b, cap: 0xdc2626 }); J1.starter.position.set(J1.x0 + 1.5, 0, 3.6); J1.starter.rotation.y = -2.5; g.add(J1.starter);
    standPose(J1.starter); J1.starter.userData.J.shR.rotation.set(0, 0, 2.7);
    const pist = box(.04, .12, .16, std(0x1f2937, { metalness: .6 })); pist.position.set(0, -.32, .05); J1.starter.userData.J.elR.add(pist);
    J1.smoke = sph(.15, new THREE.MeshStandardMaterial({ color: 0xe5e7eb, transparent: true, opacity: 0 }), 12); g.add(J1.smoke);
    J1.coach = makeHuman({ shirt: 0x0f766e, pants: 0x1f2937, long: true, skin: 0xe0ac7e, hair: 0x27272a }); J1.coach.position.set(J1.x1 + 3, 0, 3.4); J1.coach.rotation.y = -1.9; g.add(J1.coach);
    standPose(J1.coach); const CJ = J1.coach.userData.J; CJ.shR.rotation.set(-1.0, 0, .25); CJ.elR.rotation.x = -1.2;
    J1.sw = makeStopwatch(.04); J1.sw.g.position.set(0, -.3, .03); J1.sw.g.rotation.x = -Math.PI / 2 + .3; CJ.elR.add(J1.sw.g);
  }
  const vmax1 = () => 100 / (S1.T - J1.tau * (1 - Math.exp(-S1.T / J1.tau)));
  const x1At = t => t <= 0 ? 0 : vmax1() * (t - J1.tau * (1 - Math.exp(-t / J1.tau)));
  function upd1() {
    const t = S1.t, xr = S1.st >= 2 ? Math.min(x1At(t), 104) : 0;
    J1.run.position.set(J1.x0 - .35 + xr, 0, .62);
    if (S1.st >= 2 && xr < 104) runPose(J1.run, xr / 2.1 * Math.PI, clamp(.5 + t, .5, 1)); else if (S1.st >= 2) { runPose(J1.run, 0, .2); }
    else { // start holati
      const J = J1.run.userData.J; standPose(J1.run); J.torso.rotation.x = .9; J.hipL.rotation.x = -1.4; J.knL.rotation.x = 1.9; J.hipR.rotation.x = -.6; J.knR.rotation.x = 1.6; J.shL.rotation.x = -1.2; J.shR.rotation.x = -1.2; J1.run.children[0].position.y = .55;
    }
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
  function fire1() { const p = V3(0, 0, 0); J1.starter.userData.J.elR.children[2].getWorldPosition(p); J1.smoke.position.copy(p).add(V3(0, .15, 0)); J1.smoke.scale.setScalar(1); J1.smoke.material.opacity = .9; }
  function go1() {
    if (S1.st === 0) { S1.st = 1; S1.gun = rnd(1.6, 3.2); S1.hand = 0; S1.hOn = false; S1.hDone = false; S1.elT = null; }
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
  const J2 = { faces: [] };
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
    const g = G[1], stone = std(0xf1ebdd, { roughness: .85 }), trim = std(0xe2d8c3, { roughness: .8 });
    const pave = new THREE.Mesh(new THREE.CircleGeometry(18, 48), std(0x9ca3af, { roughness: .95 })); pave.rotation.x = -Math.PI / 2; pave.position.y = .003; pave.receiveShadow = true; g.add(pave);
    const lawn = new THREE.Mesh(new THREE.RingGeometry(18, 40, 48), std(0x3f6b2a, { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.y = .002; g.add(lawn);
    // asos: ravoqli to‘rt tomon
    const base = box(5.4, 3.4, 5.4, stone); base.position.y = 1.7; g.add(base);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; for (let i = -1; i <= 1; i++) { const ar = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.3), std(0x3f3a34)); ar.position.set(Math.sin(a) * 2.71 + Math.cos(a) * i * 1.55, 1.25, Math.cos(a) * 2.71 - Math.sin(a) * i * 1.55); ar.rotation.y = a; g.add(ar); const top = new THREE.Mesh(new THREE.CircleGeometry(.55, 20, 0, Math.PI), std(0x3f3a34)); top.position.copy(ar.position).add(V3(0, 1.15, 0)); top.rotation.y = a; g.add(top); } }
    const c1 = box(5.8, .35, 5.8, trim); c1.position.y = 3.55; g.add(c1);
    const shaft = box(4.2, 6.2, 4.2, stone); shaft.position.y = 6.8; g.add(shaft);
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
    // gumbaz va shpil
    const drum = cyl(1.9, 2.1, 1.1, trim, 32); drum.position.y = 10.75; g.add(drum);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(0x0e7490, { metalness: .3, roughness: .4 })); dome.position.y = 11.3; dome.scale.y = 1.25; cast(dome); g.add(dome);
    const sp = cyl(.06, .12, 2.2, BRASS(), 12); sp.position.y = 14.8; g.add(sp); const ball = sph(.28, BRASS()); ball.position.y = 14.2; g.add(ball);
    // daraxtlar (chinorlar) va odamlar
    const leaf = [0x166534, 0x15803d, 0x14532d].map(c => std(c, { roughness: .9, flatShading: true }));
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 2 * Math.PI + rnd(-.1, .1), r = rnd(13, 19), tg = new THREE.Group(); tg.position.set(r * Math.cos(a), 0, r * Math.sin(a)); g.add(tg);
      const hgt = rnd(5, 8), tr = cyl(.22, .32, hgt * .55, std(0x6b4423, { roughness: 1 }), 10); tr.position.y = hgt * .27; tg.add(tr);
      for (let k = 0; k < 5; k++) { const b = cast(new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(1.4, 2.2), 1), leaf[k % 3])); b.position.set(rnd(-1.3, 1.3), hgt * .6 + rnd(0, 1.8), rnd(-1.3, 1.3)); tg.add(b); }
    }
    [[3.6, 4.4, 0xbe185d, true], [4.4, 4.0, 0x334155, false], [-5, 3, 0xf59e0b, false]].forEach(([x, z, c, lh]) => { const h = makeHuman({ shirt: c, long: !lh, longHair: lh, skin: 0xe0ac7e }); standPose(h); h.position.set(x, 0, z); h.rotation.y = Math.atan2(-x, -z) + Math.PI; h.userData.J.head.rotation.x = -.35; g.add(h); });
  }
  function upd2() {
    const hh = S2.h % 12 + S2.m / 60 + S2.s / 3600, mm = S2.m + S2.s / 60;
    J2.faces.forEach(H => { H.hg.rotation.z = -hh / 12 * 2 * Math.PI; H.mg.rotation.z = -mm / 60 * 2 * Math.PI; });
  }
  function step2(dt) { if (!S2.run) return; S2.s += dt * 60; while (S2.s >= 60) { S2.s -= 60; S2.m++; } while (S2.m >= 60) { S2.m -= 60; S2.h = S2.h % 12 + 1; } upd2(); }

  // ---------------- 3-sahna: yorug‘lik darvozasi ----------------
  const J3 = { L: 1.4, top: .92 };
  function build3() {
    const g = G[2];
    // laboratoriya stoli
    const tt = box(2.4, .05, 1, std(0xffffff, { map: woodTex('#b07a45', 1), roughness: .6 })); tt.position.y = .78; g.add(tt);
    [[-1.1, -.42], [1.1, -.42], [-1.1, .42], [1.1, .42]].forEach(([x, z]) => { const l = box(.06, .76, .06, std(0x334155, { metalness: .5 })); l.position.set(x, .38, z); g.add(l); });
    // qiya yo‘l (alyuminiy profil) — burchakka qarab aylanadi
    J3.trk = new THREE.Group(); J3.trk.position.set(-.7, J3.top, 0); g.add(J3.trk);
    const rail = box(J3.L, .025, .14, std(0xd6dde6, { metalness: .35, roughness: .45 })); rail.position.x = J3.L / 2; J3.trk.add(rail);
    [-.075, .075].forEach(z => { const lip = box(J3.L, .03, .01, std(0xaab4c0, { metalness: .35, roughness: .45 })); lip.position.set(J3.L / 2, .02, z); J3.trk.add(lip); });
    for (let i = 0; i <= 14; i++) { const mk = box(.002, .002, .03, std(0x111827)); mk.position.set(i * .1, .014, .05); J3.trk.add(mk); }
    J3.sup = box(.04, 1, .04, std(0x475569, { metalness: .5 })); g.add(J3.sup);
    // aravacha
    J3.cart = new THREE.Group(); J3.trk.add(J3.cart);
    const bd = box(.16, .05, .1, std(0xdc2626, { metalness: .2, roughness: .45 })); bd.position.y = .05; J3.cart.add(bd);
    const card = box(.1, .06, .004, std(0x111827)); card.position.set(0, .105, 0); J3.cart.add(card);
    [[-.055, -.055], [.055, -.055], [-.055, .055], [.055, .055]].forEach(([x, z]) => { const w = cyl(.018, .018, .012, std(0x1f2328, { roughness: .9 }), 18); w.rotation.x = Math.PI / 2; w.position.set(x, .03, z); J3.cart.add(w); const hb = cyl(.009, .009, .016, STEEL(), 10); hb.rotation.x = Math.PI / 2; hb.position.copy(w.position); J3.cart.add(hb); });
    // ikki darvoza
    J3.gates = [0, 1].map(k => {
      const gg = new THREE.Group(); J3.trk.add(gg);
      const fm = std(0x1f2937, { roughness: .5 });
      const a = box(.02, .2, .02, fm); a.position.set(0, .1, -.11); const b = box(.02, .2, .02, fm); b.position.set(0, .1, .11); const c = box(.02, .02, .24, fm); c.position.set(0, .2, 0);
      const led = box(.022, .02, .02, std(0xef4444, { emissive: 0x991b1b })); led.position.set(0, .1, -.1);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.0015, .0015, .2, 6), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: .8 })); beam.rotation.x = Math.PI / 2; beam.position.y = .1;
      gg.add(a, b, c, led, beam); gg.userData.beam = beam; return gg;
    });
    // elektron taymer
    const tm = box(.32, .14, .16, std(0x0f172a, { metalness: .3 })); tm.position.set(.55, .87, -.3); g.add(tm);
    J3.disp = makeDisplay(.26, .08); J3.disp.mesh.position.set(.55, .875, -.219); g.add(J3.disp.mesh);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(.4, .84, -.3), V3(0, .81, -.35), V3(-.3, .9, -.2)]), 20, .004, 6), std(0x111827)); g.add(wire);
    J3.sw = makeStopwatch(.04); J3.sw.g.position.set(.9, .83, .25); J3.sw.g.rotation.x = -Math.PI / 2 + .25; g.add(J3.sw.g);
  }
  const g1x = () => .25, g2x = () => .25 + S3.d;
  const acc3 = () => G0 * (Math.sin(S3.ang * DEG) - .004 * Math.cos(S3.ang * DEG));
  function upd3() {
    const a = S3.ang * DEG; J3.trk.rotation.z = -a; // chapdan o‘ngga pastlaydi
    J3.sup.scale.y = Math.max(.02, (J3.top - .8) + 0); J3.sup.position.set(-.7, .8 + (J3.top - .8) / 2, 0);
    J3.trk.position.y = J3.top;
    J3.gates[0].position.x = g1x(); J3.gates[1].position.x = g2x();
    J3.cart.position.x = .08 + S3.x;
    const show = S3.t2 != null ? S3.t2 - S3.t1 : S3.t1 != null ? S3.t - S3.t1 : 0;
    J3.disp.set(f(show, 3)); J3.sw.set(sec2(S3.hand));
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
    const g = G[3]; J4.p = makeLabPendulum(g, 1.0);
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
    const g = G[4]; J5.p = makeLabPendulum(g, 1.75);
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
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), std(0xffffff, { map: (() => { const t = woodTex('#8a5a30', 1); t.repeat.set(4, 3); return t; })(), roughness: .8 })); floor.rotation.x = -Math.PI / 2; floor.position.y = .003; floor.receiveShadow = true; g.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), std(0xe7dccb, { roughness: .95 })); wall.position.set(0, 1.6, -.4); wall.receiveShadow = true; g.add(wall);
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
    const g = G[6];
    // metrli reyka
    const rt = canvasTex(128, 2048, (x, w, h) => {
      x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.fillStyle = '#111827'; x.font = '600 40px Inter'; x.textAlign = 'left';
      for (let i = 0; i <= 200; i++) { const y = h - i / 200 * h, L = i % 10 ? (i % 5 ? 30 : 50) : 80; x.fillRect(0, y - 1.5, L, 3); if (i % 10 === 0 && i) x.fillText(String(i), 84, y + 14); }
      for (let i = 0; i < 20; i += 2) { x.fillStyle = 'rgba(220,38,38,.12)'; x.fillRect(0, h - (i + 1) * h / 20, w, h / 20); }
    });
    const st = box(.12, J7.H, .02, std(0xffffff, { map: rt })); st.position.set(-.15, J7.H / 2, -.05); g.add(st);
    // yuqoridagi ushlagich
    const post = cyl(.015, .015, 2.25, STEEL(), 12); post.position.set(.3, 1.125, -.1); g.add(post);
    const arm = cyl(.01, .01, .3, STEEL(), 10); arm.rotation.z = Math.PI / 2; arm.position.set(.15, 2.2, -.1); g.add(arm);
    const bs = box(.4, .03, .3, std(0x1f2937)); bs.position.set(.3, .015, -.1); g.add(bs);
    J7.ball = sph(.045, std(0xf97316, { roughness: .45 }), 32); g.add(J7.ball);
    const gm = new THREE.MeshStandardMaterial({ color: 0xf97316, transparent: true, opacity: .35, depthWrite: false });
    for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), gm); s.visible = false; g.add(s); J7.ghosts.push(s); }
    // kamera shtativda
    const cam = new THREE.Group(); cam.position.set(1.3, 1.1, 1.7); cam.rotation.y = Math.atan2(-1.25, -1.7); g.add(cam);
    const bd = box(.18, .12, .1, std(0x111827, { roughness: .4 })); cam.add(bd);
    const lens = cyl(.045, .05, .12, std(0x1f2937, { metalness: .5, roughness: .3 }), 24); lens.rotation.x = Math.PI / 2; lens.position.z = .1; cam.add(lens);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.038, 24), std(0x1e3a8a, { metalness: .9, roughness: .1 })); gl.position.z = .161; cam.add(gl);
    J7.rec = sph(.01, std(0xef4444, { emissive: 0xb91c1c }), 10); J7.rec.position.set(.06, .07, .02); cam.add(J7.rec);
    const hood = cyl(.06, .05, .04, std(0x111827), 24); hood.rotation.x = Math.PI / 2; hood.position.z = .175; cam.add(hood);
    const vf = box(.05, .05, .07, std(0x1f2937)); vf.position.set(-.06, .08, -.04); cam.add(vf);
    const hdl = box(.14, .02, .03, std(0x374151)); hdl.position.set(0, .085, .02); cam.add(hdl);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.08, .055), std(0x0ea5e9, { emissive: 0x075985 })); scr.position.set(.0, 0, -.051); scr.rotation.y = Math.PI; cam.add(scr);
    const head = cyl(.03, .04, .05, std(0x374151, { metalness: .5 }), 12); head.position.set(1.3, 1.02, 1.7); g.add(head);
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
    if (SCENE === 2) return { t: V3(.55, .875, -.21), p: V3(.55, .9, .5), up: V3(0, 1, 0), name: 'Lupa · elektron taymer' };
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
    renderer.setScissorTest(false); STARS.visible = true; scene.fog.far = FOGF();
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
