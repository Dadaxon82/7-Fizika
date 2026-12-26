/* Interaktiv 3D modellar uchun umumiy dvigatel (2.1-mavzudan boshlab barcha model-N-N.js fayllari shu yerga tayanadi).
   Model fayli M3D({ page, scenes: [...], tour: [...] }) ni chaqiradi. 1 birlik = 1 m (sahna «k» masshtabi bilan boshqacha bo‘lishi mumkin).
   Matnlar uch tilda bitta joyda: ['o‘zbekcha', 'русский', 'English'] — tr() joriy tilni tanlaydi; o‘zbekcha matn yangi alifboga o‘tkaziladi.
   Sahna: { key, name, title, text, fml, env, cam:[x,y,z,r,th,ph], P:{…}, ctl:[…], build(s), reset(s), step(dt,s), view(s), hud(s), labels(s,L), plot(s), q(s) }
   Sahna { hid: 1 } — faqat masalalarda ochiladi (ro‘yxatda ko‘rinmaydi).
   tour: [{ s, P, say:[uz,ru,en] }] — sahnani ochib ishga tushiradi; qadamli ko‘rinishi: { s?, P?, cam?, go:0|1, until:s=>bool, show:[…], say }:
   until bajarilganda jarayon kutib turadi, ovoz (yoki subtitr vaqti) tugagach keyingi qadamga o‘tiladi. s bo‘lmasa, sahna davom etadi.
   Ota sahifadan postMessage: {m3d:'tour'|'stop'|'scene', s} va {m3d:'masala', id, giv, say} (data/masala-N-N.json). Tekshirish: har sahnada fizika step() da SI birliklarida hisoblanadi. */
(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const lang = () => (window.F7I && F7I.lang) || 'uz';
  const A = s => window.YAF_ALIF ? YAF_ALIF.A(String(s)) : String(s);
  const X = (uz, ru, en) => { const l = lang(); return l === 'ru' ? ru : l === 'en' ? en : A(uz); };
  const tr = a => a == null ? '' : typeof a === 'function' ? tr(a()) : Array.isArray(a) ? (a.length === 1 ? A(a[0]) : X(...a)) : String(a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
  // son yozuvi: EN — nuqta, UZ/RU — vergul; minglar ajratiladi
  const f = (v, d = 1) => { let s = (+v).toFixed(d); if (/^-0([.]0*)?$/.test(s)) s = s.slice(1); s = s.replace('-', '−'); if (Math.abs(v) >= 10000) s = s.replace(/\B(?=(\d{3})+(?!\d))(?<![.]\d*)/g, ' '); return lang() === 'en' ? s : s.replace('.', ','); };
  // birliklar uch tilda va hisob satri: eq('v = 6 : 3 = 2 m/s') → RU «м/с», EN «÷»
  const U = Object.fromEntries('m м|s с|km км|cm см|mm мм|min мин|h ч|ms мс|m/s м/с|km/h км/ч|km/s км/с|cm/s см/с|m/s² м/с²|kg кг|g г|t т|N Н|kN кН|J Дж|kJ кДж|MJ МДж|GJ ГДж|TJ ТДж|W Вт|kW кВт|MW МВт|Pa Па|kPa кПа|MPa МПа|N/m Н/м|N/cm Н/см|N/kg Н/кг|N·m Н·м|kN·m кН·м|kW·h кВт·ч|N/m² Н/м²|N·s Н·с|kg·m/s кг·м/с|kg/m³ кг/м³|g/cm³ г/см³|m² м²|m³ м³|cm² см²|mm² мм²|cm³ см³|l л'.split('|').map(x => { const [a, b] = x.split(' '); return [a, [a, b, a]]; }));
  const UR = new RegExp('(^|[\\d\\s(>])(' + Object.keys(U).sort((a, b) => b.length - a.length).map(x => x.replace(/[/·]/g, '\\$&')).join('|') + ')(?![\\w²³/·’‘=]|\\s*[=(])', 'g');
  const eq = s => { const l = lang(); return l === 'ru' ? String(s).replace(UR, (m, a, b) => a + U[b][1]) : l === 'en' ? String(s).replace(/(\S) : (?=\S)/g, '$1 ÷ ') : String(s); };
  const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.').replace('−', '-'));
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
  // RK4: y — son massivi, D(y,t) → hosila
  const rk4 = (y, t, h, D) => { const n = y.length, ad = (a, b, k) => a.map((v, i) => v + b[i] * k), k1 = D(y, t), k2 = D(ad(y, k1, h / 2), t + h / 2), k3 = D(ad(y, k2, h / 2), t + h / 2), k4 = D(ad(y, k3, h), t + h); const o = new Array(n); for (let i = 0; i < n; i++) o[i] = y[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); return o; };

  let CFG, SC = 0, scene, camera, renderer, SUN, HEMI, SKY, STARS, READY = false, paused = false, slow = 1, TR = null, MAS = null, FLAT = false, VIS = true, QL = 1, ATH = null, ENVMAP = null;
  const stage = $('#stage'), TICK = [];

  /* ================= Materiallar va oddiy shakllar ================= */
  // ranglar sRGB dan chiziqli fazoga o‘tkaziladi (chiqish sRGB) — aks holda sahna oqarib ketadi
  const lin = m => { if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); if (m.map) m.map.encoding = THREE.sRGBEncoding; return m; };
  const std = (c, o = {}) => lin(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .65, envMapIntensity: .45 }, o)));
  const paint = (c, o = {}) => lin(new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .35, metalness: .3, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .8 }, o)));
  const metal = (c = 0xb8c0cc, r = .3) => std(c, { metalness: .85, roughness: r, envMapIntensity: .9 });
  const glass = (o = .35, c = 0x9fc4dd) => lin(new THREE.MeshPhysicalMaterial({ color: c, roughness: .05, metalness: .1, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }));
  const cast = m => { m.castShadow = m.receiveShadow = true; return m; };
  const at = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); return m; };
  const box = (w, h, d, m) => cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
  const cyl = (r1, r2, h, m, n = 28) => cast(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m));
  const sph = (r, m, n = 28) => cast(new THREE.Mesh(new THREE.SphereGeometry(r, n, Math.round(n * .7)), m));
  const grp = (...c) => { const g = new THREE.Group(); c.forEach(x => x && g.add(x)); return g; };
  const rod = (a, b, r, m, n = 12) => { const A1 = V3(...a), B1 = V3(...b), d = B1.clone().sub(A1), c = cyl(r, r, 1, m, n); c.position.copy(A1).add(B1).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); c.scale.y = d.length(); c.userData.set = (p, q) => { const e = q.clone().sub(p); c.position.copy(p).add(q).multiplyScalar(.5); c.scale.y = Math.max(1e-4, e.length()); c.quaternion.setFromUnitVectors(V3(0, 1, 0), e.normalize()); }; return c; };
  const lathe = (pts, m, n = 32) => cast(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n), m));
  const extr = (pts, d, m, bev = .03) => { const s = new THREE.Shape(); pts.forEach((p, i) => p.length === 5 ? s.absarc(p[0], p[1], p[2], 0, PI, false) : i ? s.lineTo(...p) : s.moveTo(...p)); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 18 }); g.translate(0, 0, -(d / 2 - bev)); return cast(new THREE.Mesh(g, m)); };
  function canvasTex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
  }
  const speck = (x, w, h, n, cols, s = 2, a = .3) => { for (let i = 0; i < n; i++) { x.globalAlpha = rnd(0, a); x.fillStyle = cols[Math.floor(rnd(0, cols.length))]; x.fillRect(rnd(0, w), rnd(0, h), rnd(.5, s), rnd(.5, s)); } x.globalAlpha = 1; };
  // ko‘ndalang kesimlar bo‘yicha sirt: st = [[x, pastki y, balandlik, kenglik], …] (poyezd, samolyot, kema tanasi)
  function loft(st, m, n = 36, pw = 2.6) {
    const pos = [], idx = [], uv = []; st.forEach(([x, y0, h, w], i) => { for (let k = 0; k <= n; k++) { const t = k / n * 2 * PI, c = Math.cos(t), s = Math.sin(t); pos.push(x, y0 + h / 2 + h / 2 * Math.sign(s) * Math.pow(Math.abs(s), 2 / pw), w / 2 * Math.sign(c) * Math.pow(Math.abs(c), 2 / pw)); uv.push(i / (st.length - 1), k / n); } });
    for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * (n + 1) + k, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); m.side = THREE.DoubleSide; return cast(new THREE.Mesh(g, m));
  }
  // raqamli ekran
  function display(w, h, col = '#4ade80', bg = '#06140c') {
    const c = document.createElement('canvas'); c.width = 320; c.height = Math.round(320 * h / w); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); let last = null;
    const set = s => { s = String(s); if (s === last) return; last = s; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = col; let z = c.height * .62; x.font = `700 ${z}px "JetBrains Mono",monospace`; const tw = x.measureText(s).width; if (tw > 296) { z *= 296 / tw; x.font = `700 ${z}px "JetBrains Mono",monospace`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, c.width / 2, c.height * .54); t.needsUpdate = true; }; set(''); return { mesh: m, set };
  }
  // yozuvli tekislik
  const sign = (txt, w, h, bg = '#1d4ed8', fg = '#fff') => { const t = canvasTex(512, Math.round(512 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; let z = H * .62; x.font = `700 ${z}px Inter,Arial`; const tw = x.measureText(txt).width; if (tw > W * .9) { z *= W * .9 / tw; x.font = `700 ${z}px Inter,Arial`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H * .54); }); return cast(new THREE.Mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, { map: t, roughness: .6 }))); };

  /* ================= Hayotiy obyektlar ================= */
  const TX = {}; // teksturalar bir marta chiziladi
  const once = (k, fn) => TX[k] || (TX[k] = fn());
  const asphaltT = () => once('asph', () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#4a4d52'; x.fillRect(0, 0, w, h); speck(x, w, h, 14000, ['#2b2d31', '#6e7278', '#8b8f96', '#1c1d20'], 2.4, .5); }));
  const grassT = () => once('grass', () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#54803a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const X0 = rnd(0, w), Y0 = rnd(0, h); x.strokeStyle = ['#638f40', '#456c2e', '#729c4a', '#3b5e28', '#7d9a55'][i % 5]; x.globalAlpha = rnd(.2, .7); x.lineWidth = rnd(.6, 1.5); x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 + rnd(-2.5, 2.5), Y0 - rnd(3, 9)); x.stroke(); } x.globalAlpha = 1; }));
  const woodT = () => once('wood', () => canvasTex(1024, 256, (x, w, h) => { x.fillStyle = '#b98650'; x.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { x.globalAlpha = rnd(.05, .3); x.strokeStyle = ['#8a5a2b', '#d6a56b', '#6f4520'][i % 3]; x.lineWidth = rnd(.5, 2.6); const y = rnd(0, h), a = rnd(1, 6), p = rnd(0, 6); x.beginPath(); for (let u = 0; u <= w; u += 24) x.lineTo(u, y + a * Math.sin(u / 120 + p)); x.stroke(); } x.globalAlpha = 1; }));
  const tex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return c; };
  function wheel(r = .33, w = .22) {
    const g = grp(), ty = std(0x17181b, { roughness: .92 });
    const t = lathe([[r * .62, -w / 2], [r * .93, -w / 2], [r, -w * .3], [r, w * .3], [r * .93, w / 2], [r * .62, w / 2]], ty, 40); t.rotation.x = PI / 2; g.add(t);
    const rim = cyl(r * .64, r * .64, w * .82, metal(0x9aa3ae, .35), 32); rim.rotation.x = PI / 2; g.add(rim);
    [1, -1].forEach(z => { for (let i = 0; i < 5; i++) { const s = box(r * .13, r * .56, .012, metal(0xdfe4ea, .22)); const h = grp(s); s.position.y = r * .31; h.rotation.z = i * PI * .4; h.position.z = z * w * .42; g.add(h); } const c = cyl(r * .13, r * .13, .02, metal(0x5b6470), 16); c.rotation.x = PI / 2; c.position.z = z * w * .44; g.add(c); });
    return g;
  }
  const lamp = (w, h, d, c, i = .8) => box(w, h, d, std(c, { emissive: c, emissiveIntensity: i, roughness: .3 }));
  function car(c = 0xc81e1e, o = {}) {
    const g = grp(), pm = paint(c), dk = std(0x111317, { roughness: .5 }), gm = std(0x0d1620, { roughness: .08, metalness: .6, envMapIntensity: 1.4 }), W = 1.78;
    const xr = -1.32, xf = 1.34, R = .38;
    g.add(extr([[-2.12, .36], [-2.16, .7], [-2.08, .96], [-1.62, 1.02], [.92, .99], [1.75, .86], [2.1, .7], [2.14, .42], [2.06, .28], [xf + R, .28], [xf, .33, R, 0, PI], [xf - R, .28], [xr + R, .28], [xr, .33, R, 0, PI], [xr - R, .28], [-2.06, .28]], W, pm, .07));
    g.add(extr([[-1.62, 1.0], [-1.02, 1.42], [.12, 1.45], [.98, .98]], 1.5, gm, .05)); // oynalar
    g.add(extr([[-1.1, 1.4], [-.98, 1.475], [.1, 1.5], [.24, 1.43]], 1.46, pm, .04)); // tom
    [-1, 1].forEach(z => {
      [[-1.55, 1.0, -1.02, 1.44], [-.36, 1.0, -.36, 1.46], [.95, .98, .16, 1.46]].forEach(([a, b, c1, d]) => g.add(rod([a, b, z * .765], [c1, d, z * .735], .032, pm, 8)));
      [-.38, .78].forEach(x => { const l = box(.012, .55, .01, dk); at(l, x, .68, z * (W / 2 + .002)); g.add(l); });
      [-.55, .55].forEach(x => g.add(at(box(.16, .025, .03, metal(0xd5dbe3, .2)), x - .2, .86, z * (W / 2 + .01))));
      const mir = sph(.09, pm, 14); mir.scale.set(.7, .75, 1.3); at(mir, .82, 1.04, z * .98); g.add(mir);
      g.add(at(lamp(.06, .13, .36, 0xfff7dd, .55), 2.07, .7, z * .62)); g.add(at(lamp(.05, .14, .34, 0xb91c1c, .5), -2.13, .8, z * .64));
      g.add(at(box(2.1, .06, .03, dk), 0, .32, z * (W / 2 + .005)));
    });
    g.add(at(box(.05, .16, 1.05, dk), 2.13, .52, 0), at(box(.02, .12, .5, std(0xf8fafc)), 2.16, .42, 0), at(box(.02, .12, .5, std(0xf8fafc)), -2.18, .62, 0));
    const wh = []; [[xr, 1], [xr, -1], [xf, 1], [xf, -1]].forEach(([x, z]) => { const w = wheel(.33, .22); at(w, x, .33, z * .8); g.add(w); wh.push(w); });
    if (o.police) { const b = box(.3, .1, 1.1, std(0x1d4ed8, { emissive: 0x2563eb, emissiveIntensity: .9 })); at(b, -.4, 1.55, 0); g.add(b); const r = lamp(.31, .101, .5, 0xdc2626, .9); at(r, -.4, 1.55, .3); g.add(r); [-1, 1].forEach(z => g.add(at(box(2.6, .16, .012, std(0x1d4ed8)), -.1, .62, z * (W / 2 + .012)))); }
    g.userData = { wh, r: .33, len: 4.3 }; return g;
  }
  const roll = (g, x) => g.userData.wh.forEach(w => { w.rotation.z = -x / g.userData.r; });
  function winStrip(L, h, n, o = {}) { // oynalar qatori
    const t = canvasTex(2048, 128, (x, w, H) => { x.fillStyle = o.bg || '#1b2733'; x.fillRect(0, 0, w, H); const s = w / n; for (let i = 0; i < n; i++) { const gr = x.createLinearGradient(0, 0, s, H); gr.addColorStop(0, '#5b7a94'); gr.addColorStop(.5, '#22384b'); gr.addColorStop(1, '#0f1c28'); x.fillStyle = gr; x.fillRect(i * s + s * .06, H * .08, s * .88, H * .84); x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(i * s + s * .2, H * .08); x.lineTo(i * s + s * .4, H * .08); x.lineTo(i * s + s * .25, H * .92); x.lineTo(i * s + s * .08, H * .92); x.fill(); } });
    return new THREE.Mesh(new THREE.PlaneGeometry(L, h), new THREE.MeshPhysicalMaterial({ map: t, roughness: .12, metalness: .3, clearcoat: .6, envMapIntensity: .7 }));
  }
  function bus(c = 0x16803d, txt = '51') {
    const g = grp(), pm = paint(c, { metalness: .1 }), wt = paint(0xf4f6f8, { metalness: .05 }), L = 11, W = 2.5, dk = std(0x15181c);
    g.add(at(extr([[-L / 2, .4], [-L / 2, 1.3], [L / 2, 1.3], [L / 2 + .06, .4], [4 + .5, .4], [4, .45, .5, 0, PI], [3.5, .4], [-2.3, .4], [-2.8, .45, .5, 0, PI], [-3.3, .4]], W, pm, .06)));
    g.add(extr([[-L / 2, 1.28], [-L / 2 + .05, 2.85], [-L / 2 + .25, 3.05], [L / 2 - .3, 3.05], [L / 2 - .05, 2.8], [L / 2, 1.28]], W, wt, .08));
    [-1, 1].forEach(z => { const s = winStrip(L - .5, 1.05, 8); at(s, -.05, 2.02, z * (W / 2 + .012)); if (z < 0) s.rotation.y = PI; g.add(s); });
    [2.1, -1.2, -4.4].forEach(x => { const d = at(box(1.15, 2.1, .02, std(0x1f2b36, { roughness: .15, metalness: .5 })), x + .4, 1.55, W / 2 + .025); g.add(d, at(box(.03, 2.1, .03, metal()), x + .4, 1.55, W / 2 + .035)); });
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), std(0x13202c, { roughness: .06, metalness: .6 })); fr.rotation.y = PI / 2; at(fr, L / 2 + .02, 1.95, 0); g.add(fr);
    const sg = sign(txt, 1.5, .3, '#111', '#fbbf24'); sg.rotation.y = PI / 2; at(sg, L / 2 + .04, 2.85, 0); g.add(sg);
    [-1, 1].forEach(z => g.add(at(lamp(.06, .18, .4, 0xfff7dd, .6), L / 2 + .06, .8, z * .9), at(lamp(.05, .3, .2, 0xb91c1c, .6), -L / 2 - .06, 1.1, z * 1.05)));
    g.add(at(box(4, .25, 1.6, wt), -1, 3.2, 0));
    const wh = []; [[4, 1], [4, -1], [-2.8, 1], [-2.8, -1]].forEach(([x, z]) => { const w = wheel(.47, .3); at(w, x, .47, z * 1.08); g.add(w); wh.push(w); });
    g.userData = { wh, r: .47, len: L }; return g;
  }
  function train(n = 3, o = {}) { // tezyurar poyezd: bosh vagon burunli, old tomoni +x; uzunligi n·25 m
    const g = grp(), wt = paint(0xf3f5f7, { metalness: .1 }), bl = paint(o.c || 0x0b63b0, { metalness: .15 }), dk = std(0x23272d, { roughness: .7 }), L = 25;
    for (let k = 0; k < n; k++) {
      const v = grp(); v.position.x = -k * (L + .5);
      const st = k ? [[-L / 2, .9, 3, 2.9], [L / 2, .9, 3, 2.9]] : [[-L / 2, .9, 3, 2.9], [L / 2 - 8, .9, 3, 2.9], [L / 2 - 6, .9, 2.85, 2.88], [L / 2 - 4, .88, 2.4, 2.75], [L / 2 - 2.2, .85, 1.85, 2.45], [L / 2 - .8, .82, 1.35, 1.9], [L / 2 - .1, .85, .95, 1.2], [L / 2 + .15, 1.0, .5, .5]];
      v.add(loft(st, wt, 40, 5)); if (k) v.add(at(box(.05, 2.8, 2.7, dk), L / 2, 2.4, 0)); v.add(at(box(.05, 2.8, 2.7, dk), -L / 2, 2.4, 0));
      const wl = k ? L - 1.5 : L - 9, wx = k ? 0 : -4.2;
      [-1, 1].forEach(z => { const s = winStrip(wl, .85, k ? 14 : 9); at(s, wx, 2.75, z * 1.455); if (z < 0) s.rotation.y = PI; v.add(s); v.add(at(box(k ? L : L - 7, .4, .02, bl), k ? 0 : -3.5, 1.6, z * 1.455)); v.add(at(box(.9, 2, .03, std(0xc9d1da)), k ? L / 2 - 1.4 : -L / 2 + 1.4, 2.2, z * 1.46)); });
      if (!k) { const w = loft([[L / 2 - 5.6, 2.55, 1.05, 2.3], [L / 2 - 4.4, 2.35, .98, 2.25], [L / 2 - 3.1, 2.1, .6, 1.9]], std(0x0c141c, { roughness: .08, metalness: .6 }), 24, 3); w.position.y = .1; v.add(w); [-1, 1].forEach(z => v.add(at(lamp(.4, .12, .3, 0xfff7dd, .9), L / 2 - .9, 1.55, z * .72))); }
      v.add(at(box(L - 8, .5, 2.4, dk), 0, .72, 0));
      [-L / 2 + 3.4, L / 2 - (k ? 3.4 : 6)].forEach(x => { v.add(at(box(3, .35, 2.1, dk), x, .62, 0)); [-1.2, 1.2].forEach(d => [-1, 1].forEach(z => { const w = cyl(.45, .45, .13, metal(0x6b7280, .4), 28); w.rotation.x = PI / 2; at(w, x + d, .45, z * .76); v.add(w); })); });
      if (k === 1) { v.add(rod([0, 3.9, 0], [1.2, 4.7, 0], .04, dk), rod([1.2, 4.7, 0], [.1, 5.4, 0], .03, dk), at(box(.15, .05, 1.6, dk), .1, 5.42, 0)); }
      g.add(v);
    }
    g.userData = { wh: [], r: .45, len: n * (L + .5) }; return g;
  }
  function rail(x0, x1, z = 0) { // temir yo‘l: shag‘al, shpal, rels
    const g = grp(), L = x1 - x0, bal = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#8b857b'; x.fillRect(0, 0, w, h); speck(x, w, h, 6000, ['#5d584f', '#b5afa4', '#6f6a61', '#d1ccc2'], 7, .8); }, [L / 5, 1]);
    const b = box(L, .22, 3.6, std(0xffffff, { map: bal, roughness: 1 })); at(b, (x0 + x1) / 2, .02, z); g.add(b);
    const n = Math.min(1500, Math.round(L / .65)), im = new THREE.InstancedMesh(new THREE.BoxGeometry(.26, .16, 2.5), std(0xa9a69e, { roughness: .95 }), n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { d.position.set(x0 + (i + .5) * L / n, .14, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.receiveShadow = true; g.add(im);
    [-1, 1].forEach(s => g.add(at(box(L, .04, .07, metal(0xcdd3da, .25)), (x0 + x1) / 2, .3, z + s * .75), at(box(L, .1, .03, std(0x6b4a38, { metalness: .4 })), (x0 + x1) / 2, .24, z + s * .75)));
    return g;
  }
  function plane(c = 0x0b63b0, four) { // yo‘lovchi samolyoti, uzunligi ≈ 38 m, burni +x
    const g = grp(), wt = paint(0xf6f8fa, { metalness: .15 }), bl = paint(c), gy = metal(0xaeb7c2, .4);
    g.add(loft([[-19, 3.9, .3, .3], [-15, 2.9, 1.9, 1.6], [-10, 2.05, 3.45, 3.3], [-6, 1.8, 3.9, 3.8], [11, 1.8, 3.9, 3.8], [14.5, 1.85, 3.5, 3.5], [16.8, 2.05, 2.6, 2.6], [18.2, 2.4, 1.6, 1.6], [18.9, 2.85, .5, .5]], wt, 44, 2));
    [-1, 1].forEach(z => { const w = new THREE.Mesh(new THREE.PlaneGeometry(24, .42), std(0xffffff, { map: canvasTex(2048, 36, (x, W, H) => { x.fillStyle = '#f6f8fa'; x.fillRect(0, 0, W, H); for (let i = 0; i < 38; i++) { x.fillStyle = '#16212c'; x.beginPath(); x.ellipse((i + .5) * W / 38, H / 2, 11, 13, 0, 0, 2 * PI); x.fill(); } }), roughness: .3 })); at(w, 1, 4.25, z * 1.905); if (z < 0) w.rotation.y = PI; w.rotation.x = -z * .16 * (z < 0 ? -1 : 1); g.add(w);
      g.add(at(box(30, .3, .02, bl), -.5, 3.55, z * 1.915));
      const wing = (xr0, xr1, xt0, xt1, y0, y1, z0, z1, t, m) => { const p = [[xr0, y0 - t, z0], [xr1, y0, z0], [xt1, y1, z1], [xt0, y1 - t * .3, z1], [xr0, y0 + t, z0], [xr1, y0 + .02, z0], [xt1, y1 + .02, z1], [xt0, y1 + t * .3, z1]], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); q.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 3, 7, 0, 7, 4, 1, 5, 6, 1, 6, 2, 3, 2, 6, 3, 6, 7]); const n = q.toNonIndexed(); n.computeVertexNormals(); m.side = THREE.DoubleSide; return cast(new THREE.Mesh(n, m)); };
      g.add(wing(5, -2.5, -4.4, -6, 2.5, 4, z * 1.5, z * 17, .28, std(0xdde3ea, { roughness: .4, metalness: .3 })), wing(-13.5, -16.8, -17, -18.4, 4.2, 4.6, z * .7, z * 6, .15, std(0xdde3ea, { roughness: .4, metalness: .3 })));
      const e = grp(); const nac = lathe([[.9, 0], [1.08, .25], [1.12, 1.4], [.85, 3], [.6, 3.6]], wt, 32); nac.material.side = THREE.DoubleSide; nac.rotation.z = PI / 2; e.add(nac); const fan = cyl(.88, .88, .05, std(0x2b3138, { metalness: .6 }), 24); fan.rotation.z = PI / 2; at(fan, -.35, 0, 0); e.add(fan); const sp = cyl(.02, .22, .4, std(0xe5e7eb), 16); sp.rotation.z = -PI / 2; at(sp, -.15, 0, 0); e.add(sp); at(e, 4.3, 1.65, z * 5.8); g.add(e, at(box(2, .9, .16, gy), 2.3, 2.4, z * 5.8)); if (four) g.add(at(e.clone(), 1.4, 2.05, z * 10.6), at(box(2, .8, .16, gy), -.6, 2.8, z * 10.6));
      [0, .55].forEach(d => { const w = cyl(.5, .5, .3, std(0x17181b, { roughness: .9 }), 24); w.rotation.x = PI / 2; at(w, -1.2, .5, z * (2.3 + d)); g.add(w); }); g.add(rod([-1.2, .5, z * 2.6], [-1.2, 2.3, z * 2.4], .12, gy)); });
    g.add(extr([[-13.4, 5.4], [-16.8, 10.6], [-18.7, 10.6], [-17.4, 5]], .3, bl, .08));
    const ck = loft([[14.6, 4.45, .75, 2.4], [15.9, 4.05, .8, 2.1], [16.9, 3.75, .5, 1.6]], std(0x0c141c, { roughness: .08, metalness: .6 }), 20, 3); g.add(ck);
    const nw = cyl(.38, .38, .3, std(0x17181b), 20); nw.rotation.x = PI / 2; at(nw, 14.2, .38, 0); g.add(nw, rod([14.2, .38, 0], [14.2, 2.2, 0], .09, gy)); g.userData = { wh: [], r: .5, len: 38 }; return g;
  }
  // barglari alfa-teksturali daraxtlar: joylar [[x, z, masshtab], …]
  function trees(list) {
    const g = grp(), leafT = once('leaf', () => canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 230; i++) { const a = rnd(0, 6.28), r = Math.sqrt(rnd(0, 1)) * 112, X0 = w / 2 + r * Math.cos(a), Y0 = h / 2 + r * Math.sin(a); x.save(); x.translate(X0, Y0); x.rotate(rnd(0, 6.28)); x.fillStyle = ['#3f7a2a', '#558f35', '#2f6220', '#6ba544', '#47822d'][i % 5]; x.beginPath(); x.ellipse(0, 0, rnd(7, 13), rnd(3, 5.5), 0, 0, 6.28); x.fill(); x.strokeStyle = 'rgba(20,50,10,.5)'; x.lineWidth = .8; x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); x.stroke(); x.restore(); } }));
    const P = [], N = [], U = [], q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, y = 1 - 2 * (i + .5) / 90, r = Math.sqrt(1 - y * y), k = rnd(.62, 1), c = V3(r * Math.cos(a) * 2.1 * k, 4.6 + y * 1.9 * k, r * Math.sin(a) * 2.1 * k), n = c.clone().sub(V3(0, 4, 0)).normalize(), s = rnd(.75, 1.15); e.set(rnd(-1, 1), rnd(0, 6.28), rnd(-1, 1)); q.setFromEuler(e);
      const v = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a1, b]) => V3(a1, b, 0).applyQuaternion(q).add(c)); [0, 1, 2, 0, 2, 3].forEach(j => { P.push(v[j].x, v[j].y, v[j].z); N.push(n.x, n.y, n.z); U.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); }); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const lm = new THREE.InstancedMesh(lg, std(0xffffff, { map: leafT, alphaTest: .45, side: THREE.DoubleSide, roughness: .85 }), list.length), tg = new THREE.CylinderGeometry(.1, .2, 3.4, 9), tm = new THREE.InstancedMesh(tg, std(0x6b5442, { roughness: 1 }), list.length), d = new THREE.Object3D(), C = new THREE.Color();
    list.forEach(([x, z, s = 1], i) => { d.position.set(x, 0, z); d.rotation.set(0, rnd(0, 6.28), 0); d.scale.set(s, s * rnd(.9, 1.15), s); d.updateMatrix(); lm.setMatrixAt(i, d.matrix); lm.setColorAt(i, C.setHSL(.27 + rnd(-.03, .03), .25, rnd(.72, .95))); d.position.y = 1.7 * s; d.updateMatrix(); tm.setMatrixAt(i, d.matrix); });
    lm.castShadow = tm.castShadow = true; g.add(lm, tm); return g;
  }
  const row = (x0, x1, dx, z, s = 1) => { const a = []; for (let x = x0; x <= x1; x += dx) a.push([x + rnd(-dx * .3, dx * .3), z + rnd(-1.6, 1.6), s * rnd(.8, 1.25)]); return a; };
  // bulut: yumshoq oq sharlar to‘plami
  const cloud = (k = 1) => { const m = std(0xffffff, { roughness: 1, transparent: true, opacity: .9, emissive: 0x9fb4c8, emissiveIntensity: .25 }), g = grp(); for (let i = 0; i < 11; i++) { const b = sph(rnd(1.2, 2.6) * k, m, 14); b.castShadow = false; b.scale.y = .6; at(b, (i - 5) * 1.15 * k, rnd(-.3, .7) * k, rnd(-1.4, 1.4) * k); g.add(b); } return g; };
  function road(x0, x1, w = 8, o = {}) {
    const g = grp(), L = x1 - x0, m = new THREE.Mesh(new THREE.PlaneGeometry(L, w), std(o.c || 0xffffff, { map: tex(asphaltT(), L / 4, w / 4), roughness: .95 })); m.rotation.x = -PI / 2; m.receiveShadow = true; at(m, (x0 + x1) / 2, .03, 0); g.add(m);
    if (!o.plain) { const n = Math.floor(L / 9), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(3, .14), std(0xf5f5f0), n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { d.position.set(x0 + 4 + i * 9, .045, 0); d.rotation.x = -PI / 2; d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.receiveShadow = true; g.add(im); }
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.PlaneGeometry(L, .14), std(0xf5f5f0)); e.rotation.x = -PI / 2; at(e, (x0 + x1) / 2, .045, s * (w / 2 - .3)); g.add(e); });
    g.children.forEach((o, i) => { Object.assign(o.material, { polygonOffset: true, polygonOffsetFactor: i ? -4 : -2, polygonOffsetUnits: i ? -4 : -2 }); }); // uzoqdan maysa bilan miltillamasin
    return g;
  }
  function track(x0, x1, lanes = 6, o = {}) { // qizil tartan, oq chiziqlar
    const g = grp(), L = x1 - x0, w = lanes * 1.22, t = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#a23c2b'; x.fillRect(0, 0, W, H); speck(x, W, H, 12000, ['#7f2d1f', '#b9523b', '#933423', '#c4664e'], 3, .5); }, [L / 4, w / 4]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L, w), std(0xffffff, { map: t, roughness: .95 })); m.rotation.x = -PI / 2; m.receiveShadow = true; at(m, (x0 + x1) / 2, .02, 0); g.add(m);
    for (let i = 0; i <= lanes; i++) { const e = new THREE.Mesh(new THREE.PlaneGeometry(L, .05), std(0xf8fafc)); e.rotation.x = -PI / 2; at(e, (x0 + x1) / 2, .03, -w / 2 + i * 1.22); g.add(e); } g.userData.w = w; return g;
  }
  function house(w, h, d, c = 0xd8cbb6) { const fl = Math.max(1, Math.round(h / 3)), nx = Math.max(2, Math.round(w / 3)); const t = canvasTex(1024, 512, (x, W, H) => { x.fillStyle = '#' + c.toString(16).padStart(6, '0'); x.fillRect(0, 0, W, H); speck(x, W, H, 4000, ['#fff', '#8a7f6e'], 3, .15); for (let i = 0; i < nx; i++) for (let j = 0; j < fl; j++) { const sx = W / nx, sy = H / fl, X0 = i * sx + sx * .26, Y0 = j * sy + sy * .24; x.fillStyle = '#f1ede4'; x.fillRect(X0 - 5, Y0 - 5, sx * .48 + 10, sy * .5 + 10); const gr = x.createLinearGradient(X0, Y0, X0 + sx * .48, Y0 + sy * .5); gr.addColorStop(0, '#7da0ba'); gr.addColorStop(1, '#1e3346'); x.fillStyle = gr; x.fillRect(X0, Y0, sx * .48, sy * .5); x.fillStyle = '#f1ede4'; x.fillRect(X0 + sx * .23, Y0, 5, sy * .5); } }); const m = std(0xffffff, { map: t, roughness: .9 }), r = std(0x8b5a44, { roughness: .95 }); const b = cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, r, r, m, m])); b.position.y = h / 2; const g = grp(b); g.add(at(box(w + .5, .3, d + .5, std(0xb7a48b)), 0, h + .1, 0)); return g; }
  function mountains(R = 1500, h = 150) { const n = 160, P = [], I = [], C = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, H = h * (.45 + .3 * Math.abs(Math.sin(a * 7 + 1)) + .25 * Math.abs(Math.sin(a * 17)) + .12 * Math.sin(a * 41)); [[1, -5, .5, .62, .6], [.99, H * .6, .5, .6, .74], [.985, H, .9, .94, .99]].forEach(([k, y, r, g, b]) => { P.push(R * k * Math.cos(a), y, R * k * Math.sin(a)); C.push(r * r, g * g, b * b); }); } for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); }
  // laboratoriya stoli (usti y = 0)
  function table(L = 3, W = .9, x = 0) { const g = grp(), m = std(0xffffff, { map: tex(woodT(), 2, 1), roughness: .5 }); g.add(at(box(L, .05, W, m), x, -.025, 0)); const s = std(0x3f4753, { metalness: .5, roughness: .45 }); [-1, 1].forEach(a => [-1, 1].forEach(b => g.add(at(box(.06, .85, .06, s), x + a * (L / 2 - .1), -.47, b * (W / 2 - .08))))); g.add(at(box(L - .2, .08, .03, s), x, -.1, W / 2 - .08)); return g; }
  function ruler(L, o = {}) { const cm = o.cm || 10, w = o.w || .05, t = canvasTex(4096, 96, (x, W, H) => { x.fillStyle = '#f2dfae'; x.fillRect(0, 0, W, H); x.fillStyle = '#1c1c22'; const n = Math.round(L * 100); for (let i = 0; i <= n; i++) { const big = i % cm === 0, l = big ? H * .5 : i % 5 === 0 ? H * .34 : H * .2; x.fillRect(i / n * (W - 2), 0, big ? 3 : 1.4, l); if (big && i < n) { x.font = '600 34px Inter,Arial'; x.fillText(String(o.m ? f(i / 100, 1) : i), i / n * W + 5, H * .92); } } }); const s = std(0xd9c48e); const m = cast(new THREE.Mesh(new THREE.BoxGeometry(L, .006, w), [s, s, std(0xffffff, { map: t }), s, s, s])); m.position.set(L / 2, .003, 0); return grp(m); }
  function gate(o = {}) { // nurli darcha (P shaklida), nur y = .1 balandlikda, z bo‘ylab
    const g = grp(), m = std(0x20242b, { roughness: .45 }), h = o.h || .2, w = o.w || .16; g.add(at(box(.03, h, .03, m), 0, h / 2, -w / 2), at(box(.03, h, .03, m), 0, h / 2, w / 2), at(box(.03, .03, w + .03, m), 0, h, 0), at(box(.09, .012, w + .08, m), 0, .006, 0));
    const b = cyl(.0025, .0025, w, new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: .85 }), 8); b.castShadow = false; b.rotation.x = PI / 2; at(b, 0, .1, 0); g.add(b, at(sph(.006, new THREE.MeshBasicMaterial({ color: 0xff3b3b }), 10), 0, .1, w / 2 - .015)); const led = sph(.007, new THREE.MeshBasicMaterial({ color: 0x22c55e }), 10); at(led, 0, h + .018, 0); g.add(led);
    g.userData.cut = v => { b.material.opacity = v ? .12 : .85; led.material.color.setHex(v ? 0xf59e0b : 0x22c55e); }; return g;
  }
  function timer(w = .26) { const g = grp(), d = display(w * .74, w * .26); g.add(at(box(w, w * .44, w * .5, std(0x2b3445, { roughness: .4, metalness: .3 })), 0, w * .22, 0)); at(d.mesh, 0, w * .25, w * .251); g.add(d.mesh); [-.3, 0, .3].forEach((x, i) => { const b = cyl(w * .04, w * .04, .01, std([0x22c55e, 0xf59e0b, 0xdc2626][i]), 16); b.rotation.x = PI / 2; at(b, x * w, w * .07, w * .252); g.add(b); }); g.userData.set = d.set; return g; }
  function cart(c = 0x2563eb, o = {}) { // laboratoriya aravachasi, uzunligi .16 m
    const g = grp(), L = o.L || .16; g.add(at(extr([[-L / 2, .02], [-L / 2, .045], [-L / 2 + .012, .055], [L / 2 - .02, .055], [L / 2, .04], [L / 2, .02]], .085, paint(c, { metalness: .2 }), .006)));
    const wh = []; [[-L * .32, 1], [-L * .32, -1], [L * .32, 1], [L * .32, -1]].forEach(([x, z]) => { const w = wheel(.018, .012); at(w, x, .018, z * .046); g.add(w); wh.push(w); });
    if (o.card) { const cd = box(o.card, .075, .003, std(o.cc || 0xf59e0b, { roughness: .8 })); at(cd, 0, .095, 0); g.add(cd); g.userData.cardM = cd; } if (o.load) g.add(at(box(.07, .03, .06, metal(0x9aa3ae)), 0, .072, 0));
    Object.assign(g.userData, { wh, r: .018, len: L }); return g;
  }
  function arrow(c = 0xf5c45e, r = .03) { const g = grp(), m = std(c, { emissive: c, emissiveIntensity: .35, roughness: .4 }), s = cyl(r, r, 1, m, 14), h = cyl(0, r * 2.6, r * 6, m, 18); g.add(s, h); g.traverse(o => { o.castShadow = false; }); g.userData.set = (p, d, len) => { len = Math.max(0, len); g.visible = len > r * 2; if (!g.visible) return; const hl = Math.min(r * 6, len * .5); g.position.copy(p); g.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); s.scale.y = len - hl; s.position.y = (len - hl) / 2; h.scale.setScalar(hl / (r * 6)); h.position.y = len - hl / 2; }; return g; }

  /* ================= Odam (assets/3d/sportchi.glb, CC0) ================= */
  const v3 = () => V3(), q0 = new THREE.Quaternion();
  function dress(o, k) { // kiyim — uchlar rangi, dam holatidagi koordinata bo‘yicha (model-vaqt.js dagi usul)
    const C = c => new THREE.Color(c).convertSRGBToLinear(), skin = C(k.skin || 0xc98f66), hair = C(k.hair || 0x16110d), top = C(k.top == null ? 0x2563eb : k.top), bot = C(k.bot == null ? 0x1f2937 : k.bot), shoe = C(k.shoe || 0xe5e7eb), sole = C(0xf4f4f5), sock = C(0xf8fafc), sl = k.sleeve || 'short', longP = !k.shorts;
    const g = o.geometry = o.geometry.clone(), P = g.attributes.position, col = new Float32Array(P.count * 3), part = o.name.replace('body_', '');
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(x); let c = skin;
      if (part === 'head') { const back = z > -.035 + (1.70 - y) * .35; if (y > 1.738 || (back && y > (k.longHair ? 1.55 : 1.585)) || (y > 1.69 && ax > .06 && z > -.08)) c = hair; }
      else if (part === 'torso') { const arm = ax > .155 && y > 1.33, neck = y > 1.43 - (ax < .09 ? .02 + (ax < .06 ? .05 : 0) : -.03) && ax < .13; if (sl === 'vest') { c = arm || neck ? skin : top; if (y > 1.45 && ax > .1) c = skin; } else c = y > 1.5 && ax < .085 && z < .02 ? skin : top; }
      else if (part.startsWith('upperarm')) c = sl === 'long' || (sl === 'short' && y > 1.33) ? top : skin;
      else if (part.startsWith('forearm')) c = sl === 'long' && y > 1.115 ? top : skin;
      else if (part === 'pelvis') c = sl !== 'vest' && y > .995 ? top : bot;
      else if (part.startsWith('thigh')) c = longP || y > .76 ? bot : skin;
      else if (part.startsWith('shin')) c = longP ? bot : (y < .17 ? sock : skin);
      else if (part.startsWith('foot')) c = y < .028 ? sole : (y > .1 ? (longP ? bot : sock) : shoe);
      col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); o.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, skinning: true, envMapIntensity: .4, roughness: .6, clearcoat: .1, clearcoatRoughness: .5 }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  }
  // odam +x ga qarab turadi; bo‘yi ≈ 1,78 m
  function person(k = {}) {
    const m = THREE.SkeletonUtils.clone(ATH.scene), B = {}; m.traverse(o => { if (o.isBone) B[o.name] = o; }); m.traverse(o => { if (o.isMesh) dress(o, k); });
    const rest = {}; for (const n in B) rest[n] = [B[n].position.clone(), B[n].quaternion.clone()]; m.updateMatrixWorld(true);
    const put = (b, mesh, x, y, z) => { mesh.position.copy(B[b].worldToLocal(V3(x, y, z))); B[b].add(mesh); return mesh; };
    const hm = std(k.hair || 0x16110d, { roughness: .62 }), hc = put('head', new THREE.Mesh(new THREE.SphereGeometry(.104, 24, 14, 0, PI * 2, 0, PI * (k.longHair ? .66 : .6)), hm), 0, k.longHair ? 1.7 : 1.694, -.045); hc.rotation.x = k.longHair ? .55 : .42; k.longHair ? hc.scale.set(.95, 1, 1.05) : hc.scale.set(.9, .93, .98); hc.castShadow = true;
    if (k.longHair) { const cu = new THREE.CatmullRomCurve3([V3(0, 1.735, .045), V3(0, 1.68, .095), V3(0, 1.58, .11), V3(0, 1.47, .1), V3(0, 1.4, .085)].map(v => B.head.worldToLocal(v))), pt = new THREE.Mesh(new THREE.TubeGeometry(cu, 24, .03, 10), hm); pt.castShadow = true; B.head.add(pt); }
    if (k.helmet) { const cm = paint(k.helmet, { metalness: .05 }), h = put('head', new THREE.Mesh(new THREE.SphereGeometry(.128, 24, 14, 0, PI * 2, 0, PI * .56), cm), 0, 1.7, -.035); h.scale.set(.95, .95, 1.1); h.castShadow = true; }
    const g = grp(m); m.rotation.y = -PI / 2; const mixer = new THREE.AnimationMixer(m), clip = n => mixer.clipAction(ATH.animations.find(a => a.name === n));
    const R = { m, B, rest, mixer, run: clip('run'), idle: clip('idle'), walk: clip('walk'), pose: clip('pose_stand'), mode: '' }; g.userData.R = R;
    const home = () => { mixer.stopAllAction(); for (const n in rest) { B[n].position.copy(rest[n][0]); B[n].quaternion.copy(rest[n][1]); } };
    const mode = n => { if (R.mode !== n) { home(); R[n].play(); R.mode = n; } };
    g.userData.run = d => { mode('run'); mixer.setTime(Math.abs(d) / 4.3 * R.run.getClip().duration); };
    g.userData.walk = d => { mode('walk'); mixer.setTime(Math.abs(d) / 1.45 * R.walk.getClip().duration); };
    g.userData.stand = (t = .5) => { mode('idle'); mixer.setTime(t); };
    g.userData.still = () => { home(); R.pose.play(); mixer.setTime(.01); R.mode = 'still'; g.updateMatrixWorld(true); };
    // suyaklarni yo‘nalish bo‘yicha burish: yo‘nalishlar odam koordinatasida (x — oldinga, y — tepaga, z — o‘ngga)
    const aim = (b, ch, d) => { const w = V3(d[0], d[1], d[2]).normalize().transformDirection(g.matrixWorld); B[b].parent.getWorldQuaternion(q0).invert(); w.applyQuaternion(q0); B[b].quaternion.setFromUnitVectors(B[ch].position.clone().normalize(), w); B[b].updateMatrixWorld(true); };
    g.userData.arm = (s, u, l, h) => { g.updateMatrixWorld(true); aim('upperarm_' + s, 'lowerarm_' + s, u); aim('lowerarm_' + s, 'hand_' + s, l || u); aim('hand_' + s, 'middle_metacarpal_' + s, h || l || u); };
    g.userData.leg = (s, u, l, ft) => { g.updateMatrixWorld(true); aim('thigh_' + s, 'calf_' + s, u); aim('calf_' + s, 'foot_' + s, l || u); aim('foot_' + s, 'ball_' + s, ft || [1, -.35, 0]); };
    // qo‘l yoki oyoqni dunyo nuqtasiga yetkazish: ikki bo‘g‘imli teskari kinematika, pole — tirsak/tizza yo‘nalishi (odam koordinatasida)
    const ik = (a, b, c, T, pole) => { g.updateMatrixWorld(true); const W = n => B[n].getWorldPosition(V3()), A = W(a), M = W(b), C = c.map(W), l1 = A.distanceTo(M), l2 = M.distanceTo(C[0]) + (C[1] ? C[0].distanceTo(C[1]) : 0), d = T.clone().sub(A), L = clamp(d.length(), Math.abs(l1 - l2) + .01, (l1 + l2) * .999); d.normalize(); const k = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), p = V3(...pole).transformDirection(g.matrixWorld); p.addScaledVector(d, -p.dot(d)).normalize(); const u = d.clone().multiplyScalar(k).addScaledVector(p, Math.sqrt(1 - k * k)), l = A.clone().addScaledVector(d, L).sub(A).addScaledVector(u, -l1), iv = g.matrixWorld.clone().invert(); return [u, l].map(v => v.transformDirection(iv).toArray()); };
    g.userData.reach = (s, T, pole = [-.2, -1, 0]) => g.userData.arm(s, ...ik('upperarm_' + s, 'lowerarm_' + s, ['hand_' + s, 'middle_metacarpal_' + s], T, pole));
    g.userData.foot = (s, T, ft, pole = [1, 0, 0]) => g.userData.leg(s, ...ik('thigh_' + s, 'calf_' + s, ['foot_' + s], T, pole), ft);
    g.userData.bend = (b, x, y = 0, z = 0) => { B[b].rotation.set(x, y, z); g.updateMatrixWorld(true); }; // spine_01/02/03, neck_01, head: x — oldinga egilish manfiy
    g.userData.hand = (s) => { g.updateMatrixWorld(true); return B['middle_metacarpal_' + s].getWorldPosition(V3()); };
    g.userData.pelvis = (x, y, z) => { B.pelvis.position.set(z, y, -x); g.updateMatrixWorld(true); };
    g.userData.stand(rnd(0, 2)); return g;
  }

  /* ================= Sahna, yorug‘lik, osmon ================= */
  /* WebGL bo‘lmasa: o‘sha sahna va o‘sha fizika, har jism qutisi 2D kanvasda (rassom algoritmi) chiziladi */
  function flat() {
    const c = document.createElement('canvas'), g = c.getContext('2d'), FC = [[0, 1, 3, 2, -1, 0, 0], [4, 6, 7, 5, 1, 0, 0], [0, 4, 5, 1, 0, -1, 0], [2, 3, 7, 6, 0, 1, 0], [0, 2, 6, 4, 0, 0, -1], [1, 5, 7, 3, 0, 0, 1]], col = new THREE.Color(); let t0 = 0;
    return { domElement: c, flat: 1, capabilities: { getMaxAnisotropy: () => 1 }, shadowMap: {}, setPixelRatio() { }, setSize(w, h) { c.width = w; c.height = h; }, render(sc, cam) {
      if (performance.now() - t0 < 60) return; t0 = performance.now(); const W = c.width, H = c.height, env = S().env, day = env === 'day', V = cam.matrixWorldInverse, Q = []; cam.updateMatrixWorld(); V.copy(cam.matrixWorld).invert(); sc.updateMatrixWorld();
      const hz = V3(cam.position.x, 0, cam.position.z).add(cam.getWorldDirection(V3()).setY(0).normalize().multiplyScalar(3000)).project(cam), hy = clamp((1 - hz.y) / 2 * H, 0, H); g.fillStyle = day ? '#a9cfee' : env === 'lab' ? '#d3dadd' : '#0a1224'; g.fillRect(0, 0, W, H); if (day) { g.fillStyle = '#7da35a'; g.fillRect(0, hy, W, H); }
      S().g.traverseVisible(o => {
        if (!o.isMesh || !o.geometry || !o.material) return; const G = o.geometry; if (!G.boundingBox) G.computeBoundingBox(); const b = G.boundingBox, m = Array.isArray(o.material) ? o.material[0] : o.material, M = o.matrixWorld.clone().premultiply(V), P = []; for (let i = 0; i < 8; i++) P.push(V3(i & 4 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 1 ? b.max.z : b.min.z).applyMatrix4(M));
        col.copy(m.color || col.set(0x888888)); if (m.map && col.getHex() === 0xffffff) col.set(0x9aa3ad); const hsl = {}; col.getHSL(hsl); const op = m.transparent ? Math.max(.12, m.opacity) : 1; if (op < .15) return;
        if (G.type === 'SphereGeometry' && (G.parameters.thetaLength || PI) === PI) { const c = V3().applyMatrix4(M), R = G.parameters.radius * M.getMaxScaleOnAxis(); if (c.z > -cam.near - R) return; const v = c.clone().applyMatrix4(cam.projectionMatrix); Q.push([c.length(), null, m.map && env === 'space' ? '#2f6fb5' : `hsla(${hsl.h * 360},${hsl.s * 100}%,${clamp(Math.sqrt(hsl.l) * 90, 6, 92)}%,${op})`, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, R * cam.projectionMatrix.elements[5] / -c.z * H / 2]); return; }
        FC.forEach(f => { let q = f.slice(0, 4).map(i => P[i]); const e = q[1].clone().sub(q[0]), k = q[3].clone().sub(q[0]), n = e.cross(k); if (n.lengthSq() < 1e-14 || n.dot(q[0]) > 0) return; const o2 = []; q.forEach((a, i) => { const d = q[(i + 1) % 4], ia = a.z < -cam.near, id = d.z < -cam.near; if (ia) o2.push(a); if (ia !== id) o2.push(a.clone().lerp(d, (-cam.near - a.z) / (d.z - a.z))); }); if (o2.length < 3) return; const z = q.reduce((a, v) => a + v.length(), 0) / 4; Q.push([z, o2.map(v => { v = v.clone().applyMatrix4(cam.projectionMatrix); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }), `hsla(${hsl.h * 360},${hsl.s * 100}%,${clamp(Math.sqrt(hsl.l) * 100 * (f[5] ? 1 : f[4] ? .72 : .86), 6, 92)}%,${op})`]); });
      });
      Q.sort((a, b) => b[0] - a[0]).forEach(([, p, k, x, y, R]) => { g.fillStyle = g.strokeStyle = k; g.beginPath(); if (!p) { g.arc(x, y, R, 0, 2 * PI); g.fill(); return; } p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.lineWidth = .6; g.stroke(); });
    } };
  }
  function initThree() {
    try { if (/[?&]2d\b/.test(location.search) || window.M3D_2D) throw 0; renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { renderer = flat(); FLAT = true; } renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    stage.prepend(renderer.domElement); renderer.domElement.tabIndex = 0;
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(40, 1, .02, 6000);
    HEMI = new THREE.HemisphereLight(0xffffff, 0x445, .7); SUN = new THREE.DirectionalLight(0xfff1d6, 1.6); SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048); SUN.shadow.bias = -.0004; SUN.shadow.normalBias = .02; scene.add(HEMI, SUN, SUN.target);
    const pos = [], n = 1800; for (let i = 0; i < n; i++) { const u = rnd(0, 2 * PI), v = rnd(-1, 1); pos.push(3000 * Math.cos(u) * Math.sqrt(1 - v * v), 3000 * v, 3000 * Math.sin(u) * Math.sqrt(1 - v * v)); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); STARS = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xb6c8f0, size: 2.2, sizeAttenuation: false, fog: false })); scene.add(STARS);
    // osmon gumbazi: gradient va yumshoq bulutlar
    const st = canvasTex(2048, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h * .52); g.addColorStop(0, '#2f6fbf'); g.addColorStop(.6, '#7fb2e2'); g.addColorStop(1, '#dcebf5'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const cx = rnd(0, w), cy = rnd(h * .2, h * .43), sc = rnd(.5, 1.5); for (let k = 0; k < 26; k++) { const X0 = cx + rnd(-120, 120) * sc, Y0 = cy + rnd(-16, 16) * sc, r = rnd(14, 46) * sc, q = x.createRadialGradient(X0, Y0, 0, X0, Y0, r); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.beginPath(); x.arc(X0, Y0, r, 0, 6.3); x.fill(); } } });
    SKY = new THREE.Mesh(new THREE.SphereGeometry(2800, 48, 24), new THREE.MeshBasicMaterial({ map: st, side: THREE.BackSide, fog: false, toneMapped: false })); scene.add(SKY);
    // aks yorug‘lik xaritasi (bo‘yoq va metall uchun)
    const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5f93cc'); g.addColorStop(.46, '#eef5fb'); g.addColorStop(.52, '#8a8f86'); g.addColorStop(1, '#3a3f38'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) })));
    if (FLAT) return;
    const pm = new THREE.PMREMGenerator(renderer); ENVMAP = pm.fromScene(es, .02).texture; scene.environment = ENVMAP;
  }
  function ground(kind) {
    if (kind === 'day') { const m = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), std(0xffffff, { map: tex(grassT(), 900, 900), roughness: 1, envMapIntensity: .3 })); m.rotation.x = -PI / 2; m.receiveShadow = true; m.position.y = -.01; return grp(m, mountains()); }
    if (kind === 'lab') { const g = grp(), t = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#c9c4ba'; x.fillRect(0, 0, w, h); speck(x, w, h, 5000, ['#a9a498', '#e6e2da', '#8d887d'], 3, .35); x.strokeStyle = '#9d988d'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); }, [24, 24]); const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), std(0xffffff, { map: t, roughness: .7 })); fl.rotation.x = -PI / 2; fl.position.y = -.9; fl.receiveShadow = true; g.add(fl); const w = new THREE.Mesh(new THREE.PlaneGeometry(24, 6), std(0xe4e9ec, { roughness: .95 })); at(w, 0, 2.1, -2.6); w.receiveShadow = true; g.add(w, at(box(24, .12, .05, std(0x8a9199)), 0, -.84, -2.57)); const bd = sign('F = m·a      v = s / t      E = m·g·h', 3.4, 1.15, '#1f4d3a', '#e9f3ec'); at(bd, 0, 1.35, -2.56); g.add(bd, at(box(3.6, 1.35, .04, std(0x8a5a2b)), 0, 1.35, -2.59)); return g; }
    if (kind === 'night') { const g = grp(), m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std(0x0b1426, { roughness: 1 })); m.rotation.x = -PI / 2; m.receiveShadow = true; const h = new THREE.GridHelper(400, 400, 0x22365a, 0x16243f); h.position.y = .003; g.add(m, h); return g; }
    return grp();
  }
  const GR = {};
  function setEnv(s) {
    const e = s.env || 'night', day = e === 'day', lab = e === 'lab'; if (!GR[e]) { GR[e] = ground(e); scene.add(GR[e]); } for (const k in GR) GR[k].visible = k === e && s.ground !== false;
    SKY.visible = day; STARS.visible = !day && !lab; scene.background = new THREE.Color(day ? 0xdcebf5 : lab ? 0xd3dadd : 0x050a18).convertSRGBToLinear(); scene.fog = day ? new THREE.Fog(0xb4cde0, s.fog || 350, (s.fog || 350) * 6) : lab ? null : e === 'space' ? null : new THREE.Fog(0x050a18, 40, 300);
    HEMI.color.setHex(day ? 0xdcebff : lab ? 0xffffff : 0xbfd6ff); HEMI.groundColor.setHex(day ? 0x6f7f55 : lab ? 0x9a948a : 0x0b1020); HEMI.intensity = day ? .42 : lab ? .45 : .5; SUN.intensity = day ? 2.05 : lab ? 1.7 : 2; scene.environment = e === 'space' ? null : ENVMAP;
    const r = s.sh || (lab ? 2.5 : 25), c = SUN.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: .1, far: r * 6 }); c.updateProjectionMatrix(); SUN.userData.off = V3(-.5, 1, .65).multiplyScalar(r * 1.8);
  }

  /* ================= Kamera (inersiya bilan) ================= */
  const CAM = { t: V3(), r: 10, th: .3, ph: 1.2, vth: 0, vph: 0, drag: false, o: V3() }; let fly = null;
  function bindOrbit() {
    const el = renderer.domElement, pts = new Map(); let pd = null;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); CAM.drag = true; fly = null; });
    el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const pr = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(pd / d); pd = d; return; } CAM.vth = -(e.clientX - pr[0]) * .006; CAM.vph = -(e.clientY - pr[1]) * .005; CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .08, phMax()); });
    const up = e => { pts.delete(e.pointerId); pd = null; if (!pts.size) CAM.drag = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); }, { passive: false });
    el.addEventListener('keydown', e => { const k = { ArrowLeft: [-.06, 0], ArrowRight: [.06, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[e.key]; if (k) { e.preventDefault(); fly = null; CAM.th += k[0]; CAM.ph = clamp(CAM.ph + k[1], .08, phMax()); } else if (e.key === '+' || e.key === '=') zoom(1 / 1.1); else if (e.key === '-') zoom(1.1); });
  }
  const S = () => CFG.scenes[SC], phMax = () => S().phMax || 1.55;
  function zoom(k) { fly = null; const r0 = S().cam[3]; CAM.r = clamp(CAM.r * k, r0 * .2, r0 * 5); }
  function camUpdate() {
    if (fly) { const u = clamp((performance.now() / 1000 - fly.t0) / 1.2, 0, 1), e = ease(u); CAM.t.lerpVectors(fly.ft, fly.tt, e); ['r', 'th', 'ph'].forEach(k => { CAM[k] = fly.f[k] + (fly.to[k] - fly.f[k]) * e; }); if (u >= 1) fly = null; }
    else if (!CAM.drag) { CAM.th += CAM.vth; CAM.ph = clamp(CAM.ph + CAM.vph, .08, phMax()); CAM.vth *= .9; CAM.vph *= .9; }
    const s = S(), fo = s.follow ? s.follow(s) : null; CAM.o.set(0, 0, 0); if (fo) CAM.o.copy(fo); const T = CAM.t.clone().add(CAM.o), q = Math.sin(CAM.ph), R = CAM.r * (s.zoom ? s.zoom(s) : 1);
    camera.position.set(T.x + R * q * Math.sin(CAM.th), T.y + R * Math.cos(CAM.ph), T.z + R * q * Math.cos(CAM.th)); if (s.ground !== false && (s.env === 'day' || s.env === 'night') && camera.position.y < .15) camera.position.y = .15; camera.lookAt(T); const nr = Math.max(.02, R * .012); if (Math.abs(nr - camera.near) > nr * .2) { camera.near = nr; camera.updateProjectionMatrix(); }
    SUN.target.position.copy(T); SUN.position.copy(T).add(SUN.userData.off); SKY.position.set(T.x, 0, T.z); if (GR.day) GR.day.children[1].position.set(T.x, 0, T.z); STARS.position.copy(camera.position);
  }
  function frame(now) { const c = S().cam, k = innerWidth < 760 ? 1.35 : 1, to = { r: c[3] * k, th: c[4], ph: c[5] }; if (now) { CAM.t.set(c[0], c[1], c[2]); Object.assign(CAM, to); fly = null; return; } while (to.th - CAM.th > PI) to.th -= 2 * PI; while (CAM.th - to.th > PI) to.th += 2 * PI; fly = { t0: performance.now() / 1000, ft: CAM.t.clone(), tt: V3(c[0], c[1], c[2]), f: { r: CAM.r, th: CAM.th, ph: CAM.ph }, to }; }
  function resize() { const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(3, Math.max(2, devicePixelRatio || 1)) * QL * (window.M3D_LOW ? .5 : 1)); renderer.setSize(w, h); camera.aspect = w / h; viewOffset(); }
  function viewOffset() { TOP = $('.top').getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 6; const W = stage.clientWidth, H = stage.clientHeight, r = $('#side').getBoundingClientRect(), c = stage.getBoundingClientRect(), right = r.left > c.left + W * .4 && r.top < c.top + H * .5; camera.setViewOffset(W, H, right ? (c.right - r.left + 12) / 2 : 0, 0, W, H); camera.updateProjectionMatrix(); }

  /* ================= Yorliqlar: chizig‘i obyektga tegib turadi, bir-birini yopmaydi ================= */
  const lbs = {}; let LQ = [], TOP = 60;
  const L = (id, txt, pos, col = '#e8ecf4') => LQ.push([id, txt, pos, col]);
  // masala rejimida faqat shartda bor sonlar ko‘rinadi: javob yoki begona son chiqib qolmasin
  const sonlar = t => [...String(t).replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').matchAll(/(\d+(?:[.,]\d+)?)\s*([a-zA-Zа-яА-Я°%][a-zA-Zа-яА-Я/·²³]*)?/g)].map(m => [+m[1].replace(',', '.'), m[2] || '']), bor = (a, b) => a[0] === b[0] && (!a[1] || !b[1] || a[1] === b[1]);
  function drawLabels() {
    LQ = []; const s = S(); if (s.labels && !(MAS && MAS.nl)) s.labels(s, L); if (MAS) { const ok = sonlar(loc(MAS.var_ ? Object.values(MAS.now).map(x => x.join(' ')).join('; ') : MAS.h || '')); LQ = LQ.filter(q => sonlar(Array.isArray(q[1]) ? tr(q[1]) : q[1]).every(x => ok.some(y => bor(x, y)))); } const W = stage.clientWidth, H = stage.clientHeight, used = [], seen = new Set();
    const items = LQ.map(([id, txt, pos, col]) => { const v = pos.clone().project(camera); return { id, txt: Array.isArray(txt) ? tr(txt) : txt, col, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z }; }).filter(i => i.z < 1 && i.x > -40 && i.x < W + 40 && i.y > 0 && i.y < H + 20).sort((a, b) => b.y - a.y);
    for (const i of items) { let e = lbs[i.id]; if (!e) { e = lbs[i.id] = document.createElement('div'); e.className = 'lb pin'; $('#labels').appendChild(e); } if (e._t !== i.txt) { e._t = i.txt; e.textContent = i.txt; e._w = 0; } e.style.display = 'block'; e.style.color = i.col; if (!e._w) { e._w = e.offsetWidth; e._h = e.offsetHeight; }
      const x = clamp(i.x, e._w / 2 + 4, W - e._w / 2 - 4); let y = i.y - 16, n = 0; while (n++ < 12) { const h = used.find(u => Math.abs(u.x - x) < (u.w + e._w) / 2 + 4 && Math.abs(u.y - y) < (u.h + e._h) / 2 + 3); if (!h) break; y = h.y - (h.h + e._h) / 2 - 3; }
      y = Math.max(y, e._h + TOP); used.push({ x, y, w: e._w, h: e._h }); seen.add(i.id); e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--d', Math.max(0, i.y - y) + 'px'); e.style.setProperty('--x', (i.x - x) + 'px'); }
    for (const k in lbs) if (!seen.has(k)) lbs[k].style.display = 'none';
  }
  function hud() { const s = S(), h = MAS ? masHud() : K3.ex && K3.ex.on ? K3.ex.hud(s) : s.hud ? s.hud(s) : ''; const e = $('#hud'); if (e._h !== h) { e._h = h; e.innerHTML = h; e.hidden = !h; } }

  /* ================= Grafik (kanvas): o‘qlar, chiziqlar, yuza, qiyalik uchburchagi ================= */
  // p = { x:[0,max], y:[min,max], xl, yl, lines:[{pts,col,dash,w,fill}], dots:[{x,y,col,t}], tri:{a:[x,y],b:[x,y],t:[…]}, vline }
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  function drawPlot() {
    const s = S(); $$('#side canvas[data-plot]').forEach(c => { const p = K3.ex && K3.ex.on ? K3.ex.plot(s) : (s.plot || (() => null))(s, +c.dataset.plot); if (!p) return; const W = c.clientWidth || 300, H = c.clientHeight || 190, R = Math.min(3, Math.max(2, devicePixelRatio || 1)); if (c.width !== Math.round(W * R)) { c.width = Math.round(W * R); c.height = Math.round(H * R); } const g = c.getContext('2d'); g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H);
      const l = 46, r = 12, t = 20, b = 30, [x0, x1] = p.x, [y0, y1] = p.y, fx = v => l + (v - x0) / (x1 - x0) * (W - l - r), fy = v => H - b - (v - y0) / (y1 - y0) * (H - t - b); const sx = nice((x1 - x0) / 5), sy = nice((y1 - y0) / 5), dx = Math.max(0, -Math.floor(Math.log10(sx) + 1e-9)), dy = Math.max(0, -Math.floor(Math.log10(sy) + 1e-9));
      g.font = '10.5px "JetBrains Mono",monospace'; g.lineWidth = 1; g.strokeStyle = '#1d2b48'; g.fillStyle = '#93a1bd'; g.textAlign = 'center'; for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) { g.beginPath(); g.moveTo(fx(v), t); g.lineTo(fx(v), H - b); g.stroke(); g.fillText(p.xf ? p.xf(v) : f(v, dx), fx(v), H - b + 13); } g.textAlign = 'right'; for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) { g.beginPath(); g.moveTo(l, fy(v)); g.lineTo(W - r, fy(v)); g.stroke(); g.fillText(f(v, dy), l - 5, fy(v) + 3.5); }
      g.strokeStyle = '#8fa3c8'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(l, t - 6); g.lineTo(l, H - b); g.moveTo(l, fy(clamp(0, y0, y1))); g.lineTo(W - r, fy(clamp(0, y0, y1))); g.stroke(); g.fillStyle = '#f5c45e'; g.textAlign = 'left'; g.font = '600 11px Inter,sans-serif'; g.fillText(tr(p.yl), 4, 11); g.textAlign = 'right'; g.fillText(tr(p.xl), W - r, H - 3);
      g.save(); g.beginPath(); g.rect(l - 1, t - 8, W - l - r + 3, H - t - b + 9); g.clip();
      (p.lines || []).forEach(q => { if (q.pts.length < 2) return; if (q.fill) { g.fillStyle = q.fill; g.beginPath(); g.moveTo(fx(q.pts[0][0]), fy(Math.max(0, y0))); q.pts.forEach(([a, d]) => g.lineTo(fx(a), fy(d))); g.lineTo(fx(q.pts[q.pts.length - 1][0]), fy(Math.max(0, y0))); g.fill(); } g.strokeStyle = q.col || '#5fe8ff'; g.lineWidth = q.w || 2.2; g.setLineDash(q.dash || []); g.lineJoin = 'round'; g.beginPath(); q.pts.forEach(([a, d], i) => i ? g.lineTo(fx(a), fy(d)) : g.moveTo(fx(a), fy(d))); g.stroke(); g.setLineDash([]); }); g.restore();
      if (p.tri) { const { a, b: e, t: tt } = p.tri; g.strokeStyle = '#f472b6'; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(fx(a[0]), fy(a[1])); g.lineTo(fx(e[0]), fy(a[1])); g.lineTo(fx(e[0]), fy(e[1])); g.stroke(); g.setLineDash([]); g.fillStyle = '#f9a8d4'; g.font = '600 10.5px Inter,sans-serif'; if (tt) { g.textAlign = 'center'; g.fillText(tt[0], (fx(a[0]) + fx(e[0])) / 2, fy(a[1]) + (e[1] >= a[1] ? 12 : -5)); const lx = fx(e[0]) + 4 + g.measureText(tt[1]).width > W ? -4 : 4; g.textAlign = lx < 0 ? 'right' : 'left'; g.fillText(tt[1], fx(e[0]) + lx, (fy(a[1]) + fy(e[1])) / 2 + 3); } }
      (p.dots || []).forEach(d => { g.fillStyle = d.col || '#f5c45e'; g.beginPath(); g.arc(fx(d.x), fy(d.y), d.r || 4, 0, 6.3); g.fill(); if (d.t) { g.font = '700 11px Inter,sans-serif'; const w = g.measureText(tr(d.t)).width, rgt = fx(d.x) + 7 + w > W - r; g.textAlign = rgt ? 'right' : 'left'; g.fillText(tr(d.t), fx(d.x) + (rgt ? -7 : 7), fy(d.y) - 5); } }); });
  }
  // ustun diagramma: items [[nom, qiymat, rang, birlik, kasr]], umumiy maksimum
  const bars = (title, items, max) => `<div class="card"><h4>${tr(title)}</h4>${items.map(([n, v, c, u, d = 0]) => `<div class="bar"><span>${tr(n)}</span><i><em style="width:${clamp(Math.abs(v) / max * 100, 0, 100)}%;background:${c}"></em></i><b>${f(v, d)}${u ? ' ' + tr(u) : ''}</b></div>`).join('')}</div>`;
  function drawBars() { const e = $('#bars'), s = S(); if (e && s.bars) { const h = s.bars(s); if (e._h !== h) { e._h = h; e.innerHTML = h; } } }

  /* ================= Panel ================= */
  const dec = st => st >= 1 ? 0 : st >= .1 ? 1 : st >= .01 ? 2 : 3;
  function renderPanel() {
    const s = S(), el = $('#side'); if (MAS) { masBar(); return viewOffset(); } if (K3.ex && !TR && K3.ex.side(s, el)) { drawPlot(); return viewOffset(); }
    const P = s.P, ctl = (s.ctl || []).filter(c => !c.if || c.if(P)).map((c, i) => {
      if (c.seg) return `${c.lab ? `<div class="lbl">${tr(c.lab)}</div>` : ''}<div class="seg">${c.seg.map(([v, l], j) => `<button type="button" class="btn${P[c.k] === v ? ' on' : ''}" data-seg="${c.k}|${j}" aria-pressed="${P[c.k] === v}">${tr(l)}</button>`).join('')}</div>`;
      return `<label class="lbl" for="r${i}">${tr(c.lab)}<b id="r${i}V">${f(P[c.k], c.d == null ? dec(c.st) : c.d)}${c.u ? ' ' + tr(c.u) : ''}</b></label><input type="range" id="r${i}" min="${c.min}" max="${c.max}" step="${c.st}" value="${P[c.k]}" data-k="${c.k}">`; }).join('');
    const q = s.q ? s.q(s) : null, qh = q ? `<div class="card"><h4>${X('O‘zingiz hisoblang', 'Вычислите сами', 'Work it out')}</h4><p style="margin-top:0">${tr(q.q)}</p>${q.opts ? `<div class="seg" style="flex-direction:column">${q.opts.map((o, i) => `<button type="button" class="btn" data-opt="${i}" style="white-space:normal;text-align:left;padding:7px 11px">${tr(o)}</button>`).join('')}</div>` : `<div class="ans"><input id="ansIn" inputmode="decimal" autocomplete="off" aria-label="${tr(q.q).replace(/<[^>]+>|"/g, '')}" placeholder="${X('javob', 'ответ', 'answer')}${q.u ? ', ' + tr(q.u) : ''}"><button class="btn" type="button" id="ansGo">${X('Tekshirish', 'Проверить', 'Check')}</button></div>`}<div class="fb" id="ansFb" aria-live="polite"></div></div>` : '';
    const n = s.plot ? (s.plots || 1) : 0, go = s.go === false ? '' : `<button class="go" type="button" data-go>${s.run ? (paused ? X('▶ Davom etish', '▶ Продолжить', '▶ Resume') : X('⏸ Pauza', '⏸ Пауза', '⏸ Pause')) : s.done ? X('↺ Qaytadan', '↺ Заново', '↺ Again') : tr(s.goLab || ['▶ Boshlash', '▶ Начать', '▶ Start'])}</button>`;
    el.innerHTML = `<div class="kicker">${X(SC + 1 + '-sahna', SC + 1 + '-я сцена', 'Scene ' + (SC + 1))}${s.kick ? ' · ' + tr(s.kick) : ''}</div><h2>${tr(s.title)}</h2><p>${tr(s.text)}</p>${s.fml ? `<div class="fml">${tr(s.fml)}</div>` : ''}
      <div class="card"><h4>${X('Boshqaruv', 'Управление', 'Controls')}</h4>${ctl}${go}${s.go === false ? '' : `<div class="lbl" style="margin-top:10px">${X('Animatsiya tezligi', 'Скорость анимации', 'Animation speed')}</div><div class="seg">${[.25, .5, 1].concat(s.fast || []).map(v => `<button type="button" class="btn${slow === v ? ' on' : ''}" data-slow="${v}">${f(v, v < 1 ? (v === .25 ? 2 : 1) : 0)}×</button>`).join('')}</div>`}</div>
      ${n ? `<div class="card"><h4>${tr(s.plotT || ['Grafik', 'График', 'Graph'])}</h4>${Array.from({ length: n }, (_, i) => `<canvas data-plot="${i}" class="plot" role="img" aria-label="${X('Grafik', 'График', 'Graph')}"></canvas>`).join('')}</div>` : ''}<div id="bars"></div>${s.extra ? s.extra(s) : ''}${qh}
      <p class="note">${X('Sichqoncha bilan aylantiring, g‘ildirakcha bilan yaqinlashtiring. Klavishlar: 1–', 'Вращайте мышью, приближайте колёсиком. Клавиши: 1–', 'Drag to rotate, scroll to zoom. Keys: 1–')}${CFG.scenes.filter(z => !z.hid).length}${X(' sahna, Probel — boshlash/pauza, R — qaytadan, F — to‘liq ekran.', ' — сцены, пробел — пуск/пауза, R — заново, F — полный экран.', ' scenes, Space start/pause, R restart, F full screen.')}</p>`;
    $$('input[type=range]', el).forEach(e => { e.oninput = () => { const c = s.ctl.find(z => z.k === e.dataset.k); P[c.k] = +e.value; $('#' + e.id + 'V').textContent = f(P[c.k], c.d == null ? dec(c.st) : c.d) + (c.u ? ' ' + tr(c.u) : ''); if (!c.live) restart(false); if (s.view) s.view(s); }; e.onchange = () => { const id = e.id; renderPanel(); const z = $('#' + id); if (z) z.focus(); }; });
    $$('[data-seg]', el).forEach(b => { b.onclick = () => { const [k, j] = b.dataset.seg.split('|'), c = s.ctl.find(z => z.k === k); P[k] = c.seg[+j][0]; if (c.on) c.on(P, s); if (!c.live) restart(false); if (s.view) s.view(s); renderPanel(); }; });
    $$('[data-slow]', el).forEach(b => { b.onclick = () => { slow = +b.dataset.slow; renderPanel(); }; });
    $$('[data-opt]', el).forEach(b => { b.onclick = () => { const i = +b.dataset.opt, ok = i === q.ok; b.classList.add(ok ? 'yes' : 'no'); fb(ok, (ok ? X('To‘g‘ri! ', 'Верно! ', 'Correct! ') : X('Yana o‘ylab ko‘ring. ', 'Подумайте ещё. ', 'Think again. ')) + (ok ? tr(q.why) : q.hint ? tr(q.hint) : '')); }; });
    const g = $('[data-go]', el); if (g) g.onclick = go_; const ag = $('#ansGo');
    if (ag) { const chk = () => { const v = num($('#ansIn').value); if (isNaN(v)) return fb(null, X('Son kiriting.', 'Введите число.', 'Enter a number.')); const Q = s.q(s), ok = Math.abs(v - Q.a) <= Math.max(Math.abs(Q.a) * (Q.tol == null ? .02 : Q.tol), 1e-9) || +v.toFixed(Q.d == null ? 9 : Q.d) === +Q.a.toFixed(Q.d == null ? 9 : Q.d); fb(ok, ok ? X('To‘g‘ri! ', 'Верно! ', 'Correct! ') + tr(Q.why) : X('Hali emas. Yordam: ', 'Пока нет. Подсказка: ', 'Not yet. Hint: ') + tr(Q.hint || s.fml)); }; ag.onclick = chk; $('#ansIn').onkeydown = e => { if (e.key === 'Enter') chk(); }; }
    if (K3.ex && !TR) K3.ex.btn(s, el); drawBars(); viewOffset();
  }
  const fb = (ok, t) => { const e = $('#ansFb'); e.className = 'fb ' + (ok == null ? 'hint' : ok ? 'ok' : 'no'); e.innerHTML = t; };
  function restart(pan = true) { const s = S(); s.t = 0; s.run = s.done = false; paused = false; if (s.reset) s.reset(s); if (s.view) s.view(s); if (pan) renderPanel(); else { const g = $('[data-go]'); if (g) g.textContent = tr(s.goLab || ['▶ Boshlash', '▶ Начать', '▶ Start']); } }
  function go_() { const s = S(); if (s.go === false) return; if (s.run) paused = !paused; else { if (s.done || s.t > 0) restart(false); s.run = true; s.done = false; paused = false; if (s.start) s.start(s); } renderPanel(); }
  const stop_ = s => { s.run = false; s.done = true; if (s === S()) renderPanel(); };

  /* ================= Har kadr ================= */
  let last = 0, k15 = 0, fn_ = 0, fs_ = 0;
  function loop() {
    requestAnimationFrame(loop); const now = performance.now() / 1000, dt = Math.min(.05, now - last); last = now; const s = S();
    if (s.run && !paused) { const T = dt * slow * (s.ts ? (typeof s.ts === 'function' ? s.ts(s) : s.ts) : 1), n = Math.max(1, Math.ceil(T / (s.h || .01))), h = T / n; for (let i = 0; i < n && s.run; i++) { s.t += h; if (s.step(h, s) === false) stop_(s); else if (s.until && s.until(s)) { s.until = null; paused = true; break; } } if (s.view) s.view(s); }
    if (s.idle) s.idle(dt, s, now); TICK.forEach(fn => fn(dt)); if (!VIS || document.hidden) return; camUpdate(); drawLabels(); hud(); if ((k15 += dt) > .06) { k15 = 0; drawPlot(); drawBars(); } renderer.render(scene, camera);
    // zaif qurilma: 40 kadr o‘rtachasi 24 kadr/s dan past bo‘lsa, avval aniqlik, keyin soya kamayadi (fizika va o‘lchovlar o‘zgarmaydi)
    if (!FLAT && !window.M3D_FIX && dt < .5 && ++fn_ && (fs_ += dt) && fn_ >= 40) { const a = fs_ / fn_; fn_ = fs_ = 0; if (a > 1 / 24) { if (QL > .5) { QL = Math.max(.5, QL * .75); resize(); } else if (SUN.castShadow) { SUN.castShadow = false; } } }
  }
  function setScene(i, now) {
    SC = i; const s = S(); if (!s.g) { s.g = grp(); scene.add(s.g); s.t = 0; s.build(s, s.g); }
    CFG.scenes.forEach((z, k) => { if (z.g) z.g.visible = k === i; }); setEnv(s); $$('#scenes .btn').forEach(b => { const k = +b.dataset.s; b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); restart(); frame(now);
  }
  const toggleFull = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || (() => { })).call(d.documentElement); };
  const names = () => { $('#scenes').innerHTML = CFG.scenes.map((s, i) => s.hid ? '' : `<button type="button" class="btn${i === SC ? ' on' : ''}" data-s="${i}" aria-pressed="${i === SC}">${i + 1} · ${tr(s.name)}</button>`).join(''); $$('#scenes .btn').forEach(b => { b.onclick = () => { stopTour(); setScene(+b.dataset.s); }; }); renderer.domElement.setAttribute('aria-label', X('3D sahna: sichqoncha yoki strelkalar bilan aylantiring', '3D-сцена: вращайте мышью или стрелками', '3D scene: rotate with the mouse or arrow keys')); };
  function bindUI() {
    names(); $('#full').onclick = toggleFull; document.addEventListener('fullscreenchange', () => $('#full').classList.toggle('on', !!document.fullscreenElement));
    addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.nodeName) && e.target.type !== 'range') return; const k = e.key; if (k >= '1' && +k <= CFG.scenes.length && !CFG.scenes[+k - 1].hid && !MAS) { stopTour(); setScene(+k - 1); } else if (k === 'f' || k === 'F') toggleFull(); else if (k === 'r' || k === 'R') restart(); else if (k === ' ' && e.target.nodeName !== 'BUTTON') { e.preventDefault(); TR ? pauseTour() : go_(); } else if (k === 'Escape' && TR) { stopTour(); post({ m3d: 'tourend' }); } });
  }

  /* ================= Ovozli namoyish ================= */
  let tid = 0; const wait = ms => new Promise(r => setTimeout(r, ms)), ORG = () => location.origin === 'null' ? '*' : location.origin, post = m => { if (window.parent !== window) try { window.parent.postMessage(m, ORG()); } catch (e) { } };
  // namoyish: ovoz, subtitr, kamera va jarayon bitta qadamlar ro‘yxatidan boshqariladi; TR — joriy holat
  const wait_ = async ms => { while (ms > 0 && TR) { await wait(50); if (!TR || !TR.paused) ms -= 50; } }, flyTo = c => { const s = S(), o = s.cam; s.cam = c; frame(); s.cam = o; };
  function caption(t, show) {
    const c = $('#cap'); c._t = t; c._s = show; c.style.display = t ? 'block' : 'none'; if (document.body.classList.contains('touring') !== !!t) { document.body.classList.toggle('touring', !!t); viewOffset(); } if (!t) return;
    if (!c.firstChild) { c.innerHTML = '<div class="show"></div><p></p><div class="tb"><button type="button" class="btn" data-tb="prev">⏮</button><button type="button" class="btn" data-tb="pause"></button><button type="button" class="btn" data-tb="next">⏭</button><button type="button" class="btn" data-tb="stop">⏹</button><span></span></div>'; $$('[data-tb]', c).forEach(b => { b.onclick = () => ({ prev: () => jump(-1), next: () => jump(1), pause: pauseTour, stop: () => { stopTour(); post({ m3d: 'tourend' }); } })[b.dataset.tb](); }); }
    const sh = $('.show', c); sh.innerHTML = show ? eq(tr(show)) : ''; sh.hidden = !show; $('p', c).textContent = tr(t); const T = TR || {}, lb = { prev: X('Oldingi qadam', 'Предыдущий шаг', 'Previous step'), next: X('Keyingi qadam', 'Следующий шаг', 'Next step'), stop: X('To‘xtatish', 'Остановить', 'Stop'), pause: T.paused ? X('Davom etish', 'Продолжить', 'Resume') : X('Pauza', 'Пауза', 'Pause') };
    $$('[data-tb]', c).forEach(b => { b.title = lb[b.dataset.tb]; b.setAttribute('aria-label', b.title); }); $('[data-tb="pause"]', c).textContent = T.paused ? '▶' : '⏸'; $('.tb span', c).textContent = T.list ? `${T.i + 1} / ${T.list.length}` : '';
  }
  const autoGo = q => q.go == null ? !!q.s : !!q.go;
  function open_(q) { const i = CFG.scenes.findIndex(z => z.key === q.s); if (q.P) Object.assign(CFG.scenes[i].P, q.P); setScene(i); }
  function begin(q) { const s = S(); if (!autoGo(q) || s.go === false) return; if (s.done && !q.s) return; if (!s.run) go_(); paused = false; s.until = q.until || null; }
  async function tour(from = 0, list = CFG.tour) {
    const id = ++tid; if (K3.ex) K3.ex.on = false; TR = { list, i: from, paused: false }; let j = from; while (j > 0 && !list[j].s) j--; // o‘rtadan boshlansa, sahna oldingi qadamlar oxirigacha hisoblab keltiriladi
    for (; j < from; j++) { const q = list[j]; if (q.s) open_(q); begin(q); const s = S(), h = s.h || .01; for (let k = 0; k < 4e5 && s.run && !paused && q.until; k++) { s.t += h; if (s.step(h, s) === false) stop_(s); else if (s.until && s.until(s)) { s.until = null; paused = true; } } if (s.view) s.view(s); }
    try {
      for (let i = from; i < list.length; i++) {
        const q = list[i]; TR.i = i; if (q.s) open_(q); if (q.cam) flyTo(q.cam); await wait_(q.s ? 900 : 350); if (id !== tid) return; begin(q); caption(q.say, q.show);
        for (;;) { TR.re = 0; const r = window.F7V ? await F7V.say(q.say[0], MAS && VP || CFG.page, tr(q.say)) : 'none'; if (id !== tid) return; if (TR.paused || TR.re) { while (id === tid && TR.paused) await wait(60); if (id !== tid) return; continue; } if (r !== 'end') await wait_(Math.max(2500, tr(q.say).length * 62)); break; }
        const s = S(); while (id === tid && s.until && s.run) await wait(60); await wait_(q.rest == null ? 600 : q.rest); if (id !== tid) return;
      }
    } catch (e) { console.warn(e); }
    if (id === tid) endTour();
  }
  function endTour() { const list = TR && TR.list; tid++; TR = null; caption(null); CFG.scenes.forEach(z => { z.until = null; }); if (MAS) restart(); else if (list) { CFG.scenes.forEach((z, i) => Object.assign(z.P, P0[i])); const e = CFG.scenes.findIndex(z => z.exp); setScene(Math.max(0, e < 0 ? CFG.scenes.findIndex(z => z.key === list[0].s) : e)); if (K3.ex) K3.ex.start(); } post({ m3d: 'tourend' }); } // boshlang‘ich holat: o‘quvchi o‘zi bajaradi
  function pauseTour() { if (!TR) return; const c = $('#cap'); if (TR.paused) { TR.paused = false; paused = TR.was; if (window.F7V && F7V.resume) F7V.resume(); } else { TR.paused = true; TR.was = paused; paused = true; if (window.F7V) F7V.pause ? F7V.pause() : F7V.stop(); } caption(c._t, c._s); }
  function jump(d) { if (!TR) return; const l = TR.list, i = clamp(TR.i + d, 0, l.length - 1); if (window.F7V) F7V.stop(); tour(i, l); }
  function stopTour() { const on = !!TR; tid++; TR = null; caption(null); if (window.F7V) F7V.stop(); if (on) { CFG.scenes.forEach((z, i) => { z.until = null; if (!MAS) Object.assign(z.P, P0[i]); }); restart(); frame(); } }
  let P0 = [];

  /* ================= Masala rejimi: sahna masalaning o‘z sonlari bilan; topiladigan kattalik ko‘rsatilmaydi ================= */
  const DATA = {}; let VP = null; const ratio = (e, a, b) => e.split('*').reduce((r, p) => { const [n, ...d] = p.split('/'), q = k => a[k] && b[k] ? a[k][0] / b[k][0] : 1; return r * q(n) / d.reduce((x, k) => x * q(k), 1); }, 1);
  const loc = t => window.F7U ? F7U.loc(t) : t;
  const masHud = () => !MAS.var_ ? `<div class="k">${X('Masala sharti', 'Условие задачи', 'The problem')}</div>${loc(MAS.h || '')}` : `<div class="k">${X('Masala sharti', 'Условие задачи', 'The problem')}</div>${eq(Object.entries(MAS.now).map(([k, [v, u]]) => `${k.replace(/(\D)(\d)$/, '$1<sub>$2</sub>').replace(/^E([kp])/, 'E<sub>$1</sub>')} = <b>${numS(v)}</b>${loc('0 ' + u).slice(1)}`).join(' · '))}${MAS.find ? ` · ${MAS.find} = <b>?</b>` : ''}`, numS = v => { const a = Math.abs(v); if (a >= 1e6) { const p = Math.floor(Math.log10(a)); return `${f(v / 10 ** p, v / 10 ** p % 1 ? 1 : 0)}·10<sup>${p}</sup>`; } return f(v, Math.min(4, (String(+v.toPrecision(5)).split('.')[1] || '').length)); };
  function masBar() {
    const s = S(); let e = $('#mb'); if (!e) { e = document.createElement('div'); e.id = 'mb'; stage.appendChild(e); }
    e.innerHTML = `${s.go === false ? '' : `<button type="button" class="btn" data-go>${s.run ? (paused ? '▶' : '⏸') + ' ' + (paused ? X('Davom', 'Дальше', 'Resume') : X('Pauza', 'Пауза', 'Pause')) : '▶ ' + X('Harakat', 'Движение', 'Motion')}</button>`}<button type="button" class="btn" data-re aria-label="${X('Boshidan', 'Сначала', 'Restart')}">↺</button>${[.25, 1].map(v => `<button type="button" class="btn${slow === v ? ' on' : ''}" data-slow="${v}">${f(v, v < 1 ? 2 : 0)}×</button>`).join('')}`;
    const g = $('[data-go]', e); if (g) g.onclick = go_; $('[data-re]', e).onclick = () => { restart(); frame(); }; $$('[data-slow]', e).forEach(b => { b.onclick = () => { slow = +b.dataset.slow; masBar(); }; });
  }
  async function masala(d) {
    const F = /^\d-\d$/.test(d.f) ? d.f : CFG.page.slice(6); if (!DATA[F]) { const r = await fetch(`data/masala-${F}.json`); DATA[F] = await r.json(); } VP = 'model-' + F; const m = DATA[F][d.id]; // masala boshqa mavzu modelidagi sahnadan foydalanishi mumkin: matn va ovoz masala sahifasiniki
    if (!m) return; stopTour(); const g = d.giv || m.giv || {}, i = CFG.scenes.findIndex(z => z.key === m.s), P = JSON.parse(JSON.stringify(m.P || {}));
    Object.entries(m.pm || {}).forEach(([k, e]) => { const p = k.split('.'), l = p.pop(); let o = P; p.forEach(z => { o = o[z]; }); o[l] *= ratio(e, g, m.giv); }); MAS = { ...m, now: g, var_: !!d.giv }; document.body.classList.add('mas'); const sc = CFG.scenes[i]; if (sc.fresh && sc.g) { scene.remove(sc.g); sc.g = null; } Object.keys(sc.P).forEach(k => { delete sc.P[k]; }); Object.assign(sc.P, P0[i], P); setScene(i, true); resize();
    if (d.say) tour(0, m.say.map((t, k) => ({ s: k ? undefined : m.s, P: k ? undefined : P, go: k === 1 ? 1 : 0, say: t, rest: 400 })));
  }
  addEventListener('f7:voice', () => { if (TR) { stopTour(); post({ m3d: 'tourend' }); } });
  addEventListener('f7:lang', () => { if (!READY) return; names(); $('#hud')._h = null; const s = S(); if (s.view) s.view(s); renderPanel(); const c = $('#cap'); if (TR) { caption(c._t, c._s); TR.re = 1; if (window.F7V) F7V.stop(); } });
  addEventListener('message', e => { if (e.source !== window.parent || (location.origin !== 'null' && e.origin !== location.origin)) return; const d = e.data; if (!d || typeof d !== 'object' || !READY) return; if (d.m3d === 'tour') { if (TR) stopTour(); tour(); } else if (d.m3d === 'stop') stopTour(); else if (d.m3d === 'scene') { const i = CFG.scenes.findIndex(z => z.key === d.s); if (i >= 0) { stopTour(); setScene(i); } } else if (d.m3d === 'masala') masala(d).catch(e => console.warn(e)); });

  async function init() {
    try {
      if (!window.THREE) throw new Error('three.js yuklanmadi'); initThree();
      if (CFG.people !== false) ATH = await new Promise((ok, no) => new THREE.GLTFLoader().load('assets/3d/sportchi.glb', ok, undefined, no));
      P0 = CFG.scenes.map(z => ({ ...z.P })); if (location.hash === '#m') document.body.classList.add('mas'); if (innerWidth <= 760) stage.appendChild($('#cap')); if (window.IntersectionObserver) new IntersectionObserver(e => { VIS = e[e.length - 1].isIntersecting; }).observe(stage); if (FLAT) { const n = document.createElement('div'); n.id = 'flat'; n.textContent = X('WebGL yo‘q: soddalashtirilgan 2D ko‘rinish, hisob o‘sha', 'Нет WebGL: упрощённый 2D-вид, расчёт тот же', 'No WebGL: simplified 2D view, same physics'); stage.appendChild(n); }
      bindUI(); const find = () => CFG.scenes.findIndex(z => z.key === decodeURIComponent(location.hash.slice(1))); setScene(Math.max(0, find()), true); resize(); new ResizeObserver(resize).observe(stage); bindOrbit(); addEventListener('hashchange', () => { const i = find(); if (i >= 0) setScene(i); });
    } catch (err) { console.error(err); $('#loader').textContent = X('3D modelni ishga tushirib bo‘lmadi. Brauzeringiz WebGL’ni qo‘llab-quvvatlashini tekshiring.', 'Не удалось запустить 3D-модель. Проверьте, поддерживает ли браузер WebGL.', 'The 3D model could not start. Check that your browser supports WebGL.'); return; }
    $('#loader').style.opacity = 0; setTimeout(() => { const l = $('#loader'); if (l) l.remove(); }, 900); last = performance.now() / 1000; READY = true; loop(); post({ m3d: 'ready' });
  }
  const K3 = window.K3 = { U, eq, X, tr, f, clamp, rnd, rk4, V3, PI, std, paint, metal, glass, box, cyl, sph, grp, rod, at, lathe, extr, loft, cast, canvasTex, tex, woodT, asphaltT, grassT, display, sign, wheel, car, roll, bus, train, rail, plane, trees, row, cloud, road, track, house, table, ruler, gate, timer, cart, arrow, person, lamp, bars, winStrip, speck, hide: () => !!MAS, api: () => ({ tour, jump, pause: pauseTour, end: endTour, tr: () => TR, masala, restart, fly: flyTo, home: () => frame(), quality: () => QL, adv: T => { const s = S(), h = s.h || .01; for (let t = 0; t < T && s.run; t += h) { s.t += h; if (s.step(h, s) === false) stop_(s); } if (s.view) s.view(s); }, scene, camera, S, go: go_, set: setScene, CFG, stop: stop_, panel: renderPanel }) };
  /* ================= Bir necha mavzuda ishlatiladigan tayyor sahna va jismlar ================= */
  // parashyutchi (2.4, 3.3): o — almashtiriladigan maydonlar
  K3.chute = o => {
    const K = K3, G0 = 9.8, k = t => `<div class="k">${t}</div>`, ax = { xl: ['t, s', 't, с', 't, s'], yl: ['v, m/s', 'v, м/с', 'v, m/s'] }, vt = ['Tezlik–vaqt grafigi', 'График «скорость — время»', 'Speed–time graph'];
    return Object.assign({
      key: 'parashyut', name: ['Parashyutchi', 'Парашютист', 'Parachutist'], kick: ['o‘zgaruvchan tezlanish', 'переменное ускорение', 'changing acceleration'], title: ['Parashyutchi va urinma', 'Парашютист и касательная', 'A parachutist and the tangent'],
      text: ['Tezlik ortgan sari havo qarshiligi ham ortadi, tezlanish esa kamayadi. Pushti urinmaning qiyaligi shu paytdagi tezlanishni beradi. Parashyut ochilganda tezlik keskin kamayadi.', 'С ростом скорости растёт сопротивление воздуха, а ускорение уменьшается. Наклон розовой касательной даёт ускорение в данный момент. При раскрытии парашюта скорость резко падает.', 'As the speed grows, so does air resistance, and the acceleration falls. The gradient of the pink tangent gives the acceleration at that moment. When the parachute opens the speed drops sharply.'],
      fml: ['a = urinma qiyaligi', 'a = наклон касательной', 'a = gradient of the tangent'], env: 'day', ground: false, cam: [0, 1.6, 0, 15, .5, 1.42], sh: 14, fog: 900, ts: 2, fast: [4], h: .01, P: { to: 40, m: 80 },
      ctl: [{ k: 'to', lab: ['Parashyut ochilish payti', 'Момент раскрытия', 'Parachute opens at'], min: 15, max: 60, st: 5, u: U.s }, { k: 'm', lab: ['Massa', 'Масса', 'Mass'], min: 60, max: 110, st: 5, u: U.kg }],
      follow: s => V3(0, s.y, 0),
      build(s, g) {
        s.b = grp(); g.add(s.b); s.p = K.person({ top: 0xf97316, bot: 0x1e3a8a, sleeve: 'long', helmet: 0xf8fafc }); s.p.userData.still(); s.b.add(s.p); s.bag = box(.2, .42, .34, K.std(0x111827)); at(s.bag, -.2, 1.3, 0); s.p.add(s.bag);
        s.ch = grp(); const N = 12; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(3.6, 6, 14, i * 2 * PI / N, 2 * PI / N, 0, PI * .42), K.std(i % 2 ? 0xffffff : 0xdc2626, { side: THREE.DoubleSide, roughness: .8 })); K.cast(m); s.ch.add(m); const a = i * 2 * PI / N, r = 3.6 * Math.sin(PI * .42), y = 3.6 * Math.cos(PI * .42); s.ch.add(K.rod([r * Math.cos(a), y, r * Math.sin(a)], [0, -3.6, (i % 2 ? .2 : -.2)], .012, K.std(0xe5e7eb), 6)); } at(s.ch, 0, 5.1, 0); s.b.add(s.ch);
        s.cl = []; for (let i = 0; i < 12; i++) { const c = K.cloud(2.4); at(c, rnd(-60, 60), 0, -40 - rnd(0, 60)); c.userData.y = i * 32; g.add(c); s.cl.push(c); }
        const T = new THREE.Mesh(new THREE.CircleGeometry(2400, 48), K.std(0xffffff, { map: K.canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#6f9a4a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = ['#8bae55', '#5e8a3f', '#b7a65a', '#7d9f4f', '#4d7a38'][i % 5]; x.fillRect(rnd(0, w), rnd(0, h), rnd(20, 90), rnd(20, 90)); } x.strokeStyle = '#d6d3c8'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(rnd(0, w), 0); x.lineTo(rnd(0, w), h); x.stroke(); } }), roughness: 1 })); T.rotation.x = -PI / 2; g.add(T);
        s.w = K.arrow(0xf472b6, .06); s.d = K.arrow(0x5fe8ff, .06); g.add(s.w, s.d);
      },
      kd(s, t) { const o = Math.min(1, Math.max(0, (t - s.P.to) / 2.5)); return .235 + o * o * 27; },
      D(s) { return (y, t) => [-y[1], G0 - s.kd(s, t) * y[1] * Math.abs(y[1]) / s.P.m]; },
      reset(s) { s.S = [2500, 0]; s.y = 2500; s.v = 0; s.log = [[0, 0]]; s.ac = G0; },
      step(h, s) { s.S = rk4(s.S, s.t, h, s.D(s)); s.y = s.S[0]; s.v = s.S[1]; s.ac = s.D(s)(s.S, s.t)[1]; if (s.t - s.log[s.log.length - 1][0] > .25) s.log.push([s.t, s.v]); if (s.y <= 0) { s.y = 0; return false; } },
      view(s) { const o = Math.min(1, Math.max(0, (s.t - s.P.to) / 2.5)); s.b.position.y = s.y; s.ch.visible = o > .02; s.ch.scale.set(.15 + .85 * o, 1, .15 + .85 * o); const u = s.p.userData; if (o < .3 && s.y > 0) { s.p.rotation.z = -PI / 2 * (1 - o); s.p.position.set(-.9 * (1 - o), 1, 0); u.arm('l', [-.1, .35, -.9], [.6, .3, -.3]); u.arm('r', [-.1, .35, .9], [.6, .3, .3]); u.leg('l', [-.15, -.95, -.25], [-.6, -.7, -.1]); u.leg('r', [-.15, -.95, .25], [-.6, -.7, .1]); } else { s.p.rotation.z = 0; s.p.position.set(0, 0, 0); u.still(); if (s.y > 0) { u.arm('l', [.1, .9, -.35]); u.arm('r', [.1, .9, .35]); } }
        const w = s.P.m * G0, F = s.P.m * (G0 - s.ac); s.w.userData.set(V3(1.5, s.y + 1.1, .4), V3(0, -1, 0), 1.6); s.d.userData.set(V3(1.5, s.y + 1.2, .4), V3(0, 1, 0), Math.min(4, 1.6 * F / w)); s.F = F; const base = s.y; s.cl.forEach(c => { c.position.y = base + ((c.userData.y - base) % 384 + 384) % 384 - 192; c.visible = c.position.y > 180; }); },
      labels(s, L) { L('w', ['og‘irlik', 'сила тяжести', 'weight'], V3(1.5, s.y - .5, .4), '#f9a8d4'); if (s.F > 60) L('d', ['havo qarshiligi', 'сопротивление воздуха', 'air resistance'], V3(1.5, s.y + 1.2 + Math.min(4, 1.6 * s.F / s.P.m / G0), .4), '#5fe8ff'); },
      hud: s => k(X('Balandlik', 'Высота', 'Height')) + eq(`h = <b>${f(s.y, 0)} m</b> · v = <b>${f(s.v, 1)} m/s</b> · a = <b>${f(s.ac, 1)} m/s²</b> · t = <b>${f(s.t, 1)} s</b>`),
      plotT: vt, plot(s) { const a = s.ac, t = s.t, T = Math.max(60, Math.ceil(t / 20) * 20); return { x: [0, T], y: [0, 70], ...ax, lines: [{ pts: [...s.log, [t, s.v]], col: '#5fe8ff' }, { pts: [[t - 7, s.v - 7 * a], [t + 7, s.v + 7 * a]], col: '#f472b6', w: 1.8 }], dots: [{ x: t, y: s.v }] }; },
      q: () => ({ q: ['Tezlik o‘zgarmay qolganda parashyutchining tezlanishi nechaga teng?', 'Чему равно ускорение парашютиста, когда скорость перестала меняться?', 'What is the parachutist’s acceleration when the speed has stopped changing?'], a: 0, tol: 0, u: U['m/s²'], why: ['Havo qarshiligi og‘irlikka teng, urinma gorizontal: a = 0.', 'Сопротивление воздуха равно силе тяжести, касательная горизонтальна: a = 0.', 'Air resistance equals the weight and the tangent is horizontal, so a = 0.'], hint: ['Gorizontal urinmaning qiyaligi qancha?', 'Каков наклон горизонтальной касательной?', 'What is the gradient of a horizontal tangent?'] })
    }, o);
  };
  // Yer shari; T — faqat brauzerda yuklanadi
  K3.earth = r => { const T = new THREE.TextureLoader().load('img/3d/yer.jpg'); T.encoding = THREE.sRGBEncoding; const e = sph(r, new THREE.MeshPhongMaterial({ map: T, shininess: 12, specular: 0x222222 }), 64); e.receiveShadow = false; return grp(e, new THREE.Mesh(new THREE.SphereGeometry(r * 1.022, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6db7ff, transparent: true, opacity: .13, side: THREE.BackSide }))); };
  // sayyora sirtidan «orolcha»: kraterli yoki o‘tloqli disk
  K3.disc = (c, grass, r = 2) => { const t = grass ? tex(grassT(), 2, 2) : canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#' + c.toString(16).padStart(6, '0'); x.fillRect(0, 0, w, h); speck(x, w, h, 9000, ['#ffffff', '#000000', '#5b4a3a'], 4, .22); for (let j = 0; j < 22; j++) { const X0 = rnd(0, w), Y0 = rnd(0, h), q = rnd(6, 38); x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.arc(X0, Y0, q, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; x.stroke(); } }); return at(cyl(r, r * .85, .5, std(0xffffff, { map: t, roughness: 1 }), 48), 0, -.25, 0); };
  // kosmonavt kiyimi: odamga shlem va yuk xaltasi qo‘shadi
  K3.astronaut = (o = {}) => { const p = person(Object.assign({ top: 0xf8fafc, bot: 0xe5e7eb, sleeve: 'long' }, o)); p.userData.still(); const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 32, 20), glass(.28, 0xcfe8ff)); at(h, .02, 1.66, 0); p.add(h, at(box(.2, .5, .36, std(0xe5e7eb)), -.23, 1.22, 0), at(cyl(.13, .13, .05, metal(0xd1d5db)), 0, 1.47, 0)); return p; };
  // suv yuzasi: usti y = 0
  K3.water = (w, d) => { const t = canvasTex(1024, 1024, (x, W, H) => { x.fillStyle = '#2b6f8f'; x.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { x.globalAlpha = rnd(.04, .22); x.strokeStyle = ['#8fc7dc', '#174a63', '#cfe9f3', '#1d5a77'][i % 4]; x.lineWidth = rnd(1, 3.5); const X0 = rnd(0, W), Y0 = rnd(0, H), l = rnd(14, 60); x.beginPath(); x.moveTo(X0, Y0); x.quadraticCurveTo(X0 + l / 2, Y0 + rnd(-9, 9), X0 + l, Y0 + rnd(-3, 3)); x.stroke(); } }, [w / 14, d / 14]), m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(0xffffff, { map: t, roughness: .22, metalness: .1, envMapIntensity: .9 })); m.rotation.x = -PI / 2; m.receiveShadow = true; m.userData.map = t; return m; };
  // kema: L uzunlik, burni +x, suv chizig‘i y = 0. kind: 'tug' (shatakchi), 'cargo' (yuk kemasi), 'boat' (motorli qayiq)
  K3.ship = (L, kind = 'tug', c = 0xb91c1c) => {
    const g = grp(), W = L * (kind === 'cargo' ? .19 : .3), H = L * (kind === 'cargo' ? .085 : .12), wt = paint(0xf4f6f8, { metalness: .05 }), dk = std(0x1b2028, { roughness: .8 }), out = k => { const a = []; for (let i = 0; i <= 14; i++) { const u = i / 14; a.push([L * k * (-.5 + u), W / 2 * k * (u < .55 ? 1 - .12 * (1 - u / .55) : Math.sqrt(Math.max(0, 1 - ((u - .55) / .45) ** 2.1)))]); } return a.concat(a.slice(0, -1).reverse().map(([x, y]) => [x, -y])); }, slab = (k, y, h, m) => { const b = extr(out(k), h, m, .02 * L * .1); b.rotation.x = -PI / 2; b.position.y = y + h / 2; return b; };
    g.add(slab(.97, -H * .5, H * .62, std(0x7f1d1d, { roughness: .6 })), slab(1, H * .1, H * .9, paint(c, { metalness: .1 })), slab(1.012, H * .94, H * .1, dk), slab(.95, H * 1.02, H * .06, std(0x9a7b55, { roughness: .8 })));
    const y = H * 1.08, win = (l, h, x, yy, w) => { [-1, 1].forEach(z => { const s = winStrip(l, h, Math.max(2, Math.round(l / h))); at(s, x, yy, z * (w / 2 + .006 * L)); if (z < 0) s.rotation.y = PI; g.add(s); }); const f1 = winStrip(w * .9, h, 3); f1.rotation.y = PI / 2; at(f1, x + l / 2 + .024 * L, yy, 0); g.add(f1); };
    if (kind === 'tug') { g.add(at(box(L * .34, L * .1, W * .62, wt), L * .08, y + L * .05, 0), at(box(L * .2, L * .1, W * .5, wt), L * .12, y + L * .15, 0), at(box(L * .24, L * .012, W * .58, dk), L * .12, y + L * .206, 0), at(cyl(L * .035, L * .04, L * .16, paint(0xf59e0b)), -L * .05, y + L * .18, 0), at(cyl(L * .036, L * .036, L * .03, dk), -L * .05, y + L * .25, 0), rod([L * .1, y + L * .2, 0], [L * .1, y + L * .36, 0], L * .006, metal()), at(cyl(L * .025, L * .025, L * .05, dk), -L * .3, y + L * .025, 0)); win(L * .19, L * .05, L * .12, y + L * .16, W * .5); for (let i = -4; i < 3; i++) [-1, 1].forEach(z => { const t = new THREE.Mesh(new THREE.TorusGeometry(L * .025, L * .01, 10, 20), dk); at(t, i * L * .1, H * .7, z * W * (i < -2 ? .49 : .51)); g.add(t); }); }
    else if (kind === 'cargo') { g.add(at(box(L * .1, L * .13, W * .82, wt), -L * .38, y + L * .065, 0), at(box(L * .06, L * .03, W * .98, wt), -L * .37, y + L * .14, 0), at(cyl(L * .015, L * .018, L * .07, paint(0x1d4ed8)), -L * .43, y + L * .16, 0)); win(L * .055, L * .018, -L * .37, y + L * .142, W * .98); const CC = [0xc2410c, 0x1d4ed8, 0x15803d, 0xb91c1c, 0x64748b, 0xca8a04]; for (let i = 0; i < 9; i++) for (let j = -1; j < 2; j++) for (let k = 0; k < 1 + (i * 7 + j * 3 + 9) % 3; k++) { const b = box(L * .075, L * .026, W * .25, std(CC[(i * 5 + j * 2 + k + 4) % 6], { roughness: .7, metalness: .2 })); at(b, -L * .28 + i * L * .079, y + L * .013 + k * L * .0265, j * W * .27); g.add(b); } }
    else { g.add(at(box(L * .22, L * .06, W * .7, wt), L * .06, y + L * .03, 0)); const ws = box(L * .02, L * .12, W * .68, glass(.4)); ws.rotation.z = .5; at(ws, L * .14, y + L * .1, 0); g.add(ws); [-.06, -.24].forEach(x => g.add(at(box(L * .1, L * .05, W * .66, std(0xb45309, { roughness: .7 })), x * L, y + L * .025, 0), at(box(L * .025, L * .1, W * .66, std(0xb45309, { roughness: .7 })), x * L - L * .05, y + L * .07, 0))); g.add(at(box(L * .07, L * .17, W * .22, dk), -L * .5, y - L * .01, 0), at(box(L * .09, L * .06, W * .26, std(0xe5e7eb, { roughness: .3 })), -L * .5, y + L * .08, 0)); }
    g.userData = { W, H, len: L, y }; return g;
  };
  // prujina: osilish nuqtasi y = 0, pastga cho‘ziladi; userData.set(uzunlik) sim qalinligini buzmaydi
  K3.coil = (r, n, w, m) => {
    const M = n * 22, Q = 7, G = new THREE.BufferGeometry(), P = new Float32Array((M + 1) * (Q + 1) * 3), N = new Float32Array(P.length), I = []; for (let i = 0; i < M; i++) for (let j = 0; j < Q; j++) { const a = i * (Q + 1) + j, b = a + Q + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setIndex(I); m.side = THREE.DoubleSide; const o = cast(new THREE.Mesh(G, m)); o.frustumCulled = false;
    o.userData.set = l => { const e = .04 * M; for (let i = 0; i <= M; i++) { const a = i / 22 * 2 * PI, k = clamp(Math.min(i, M - i) / e, .02, 1), y = -l * i / M, c = Math.cos(a), q = Math.sin(a); for (let j = 0; j <= Q; j++) { const b = j / Q * 2 * PI, nr = Math.cos(b), ny = Math.sin(b), t = (i * (Q + 1) + j) * 3; P[t] = (r * k + w * nr) * c; P[t + 1] = y + w * ny; P[t + 2] = (r * k + w * nr) * q; N[t] = nr * c; N[t + 1] = ny; N[t + 2] = nr * q; } } G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true; }; o.userData.set(1); return o;
  };
  // shtativ: ustun x = 0, z = −.1; ilgak (0, h, 0) da
  K3.stand = (h, w = .3) => { const st = metal(0xb6bec9, .3), dk = std(0x27303c, { roughness: .5, metalness: .4 }); return grp(at(box(w, .02, .2, dk), 0, .01, -.06), at(cyl(.007, .007, h + .06, st), 0, h / 2 + .03, -.1), rod([0, h + .006, -.12], [0, h + .006, .02], .005, st), at(box(.03, .036, .03, dk), 0, h + .006, -.1)); };
  // tirqishli yuklar: ilgak y = 0; userData.n(k) — k ta 100 g disk
  K3.slots = (N, r = .021, t = .0105) => { const br = metal(0xc99a3f, .28), st = metal(0xb6bec9, .3), g = grp(rod([0, 0, 0], [0, -.05 - N * t * 1.12, 0], .0016, st), at(cyl(r * .9, r * .9, .004, st, 30), 0, -.052 - N * t * 1.12, 0)), d = Array.from({ length: N }, (_, i) => { const o = grp(cyl(r, r, t, br, 34), box(.003, t * 1.02, r, std(0x2b2115))); o.children[1].position.z = r * .55; o.children[1].scale.y = 1; at(o, 0, -.05 - N * t * 1.12 + t / 2 + i * t * 1.06, 0); o.rotation.y = i * 1.9; g.add(o); return o; }); g.userData = { n: k => d.forEach((o, i) => { o.visible = i < k; }), y: -.054 - N * t * 1.12 }; return g; };
  // energiya oqimi (Sankey) kartasi: E — kirgan, out = [[nom, qiymat, rang, foydalimi]]; strelka eni energiyaga proporsional (gen/boyit.py sankey bilan bir xil shakl)
  K3.sankey = (title, E, out, u = 'J', d = 0) => {
    const T = 64, y0 = 30, x0 = 82, r = 9, w = v => Math.max(.8, v / E * T), us = out.filter(o => o[3]), ws = out.filter(o => !o[3]).reverse(), o = [], tx = (x, y, a, c, n, v) => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}"><tspan>${tr(n)}</tspan><tspan x="${x}" dy="12" font-weight="700">${f(v, d)} ${tr(u)}</tspan></text>`;
    let y = y0; const xr = Math.max(188, x0 + 24 + ws.length * 78), sp = us.length > 1 ? 14 : 0; us.forEach((q, i) => { const h = w(q[1]), Y = y0 + (y - y0) + i * sp, m = (x0 + xr) / 2, hd = Math.max(5, h * .28); o.push(`<path fill="${q[2]}" d="M${x0} ${y}C${m} ${y} ${m} ${Y} ${xr} ${Y}V${Y - hd}L${xr + h / 2 + hd} ${Y + h / 2}L${xr} ${Y + h + hd}V${Y + h}C${m} ${Y + h} ${m} ${y + h} ${x0} ${y + h}Z"/>`, tx(xr + h / 2 + hd + 5, Y + h / 2 - 2, 'start', q[2], q[0], q[1])); y += h; });
    let b = y0 + T, xc = x0; const yb = y0 + T + 34; ws.forEach((q, i) => { const h = w(q[1]), a = b - h, hd = Math.max(5, h * .28); if (i) xc = Math.max(xc + 78, x0); const xi = xc + r, xo = xi + h; o.push(`<path fill="${q[2]}" d="M${x0} ${a}H${xc}A${r + h} ${r + h} 0 0 1 ${xo} ${b + r}V${yb}H${xo + hd}L${(xi + xo) / 2} ${yb + h / 2 + hd}L${xi - hd} ${yb}H${xi}V${b + r}A${r} ${r} 0 0 0 ${xc} ${b}H${x0}Z"/>`, tx((xi + xo) / 2, yb + h / 2 + hd + 13, 'middle', q[2], q[0], q[1])); b = a; });
    return `<div class="card"><h4>${tr(title)}</h4><svg viewBox="0 0 330 ${yb + 66}" width="100%" font-size="11" style="display:block"><rect x="4" y="${y0}" width="${x0 - 3.5}" height="${T}" fill="#f5c45e"/><text x="4" y="${y0 - 16}" fill="#f5c45e"><tspan>${X('kirgan', 'подведено', 'input')}</tspan><tspan x="4" dy="12" font-weight="700">${f(E, d)} ${tr(u)}</tspan></text>${o.join('')}</svg></div>`;
  };
  // bug‘ / tutun: yumshoq sprayt zarralar; userData.tick(dt, on)
  K3.puff = (n, o = {}) => { const t = canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), L = o.life || 2, g = grp(), a = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: o.c || 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending })); g.add(s); return { s, u: i / n * L, d: V3() }; }); g.userData.tick = (dt, on = true) => a.forEach(p => { p.u += dt; if (p.u > L) { p.u -= L; p.on = on; p.d.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(o.sp || .1); } const u = p.u / L, v = o.v || [0, 1, 0]; p.s.visible = !!p.on; p.s.material.opacity = (o.op || .3) * Math.sin(PI * Math.min(1, u * 1.02 + .02)); p.s.position.set((v[0] + p.d.x) * u * L, (v[1] + p.d.y) * u * L, (v[2] + p.d.z) * u * L); p.s.scale.setScalar((o.r0 || .02) + u * (o.r1 || .1)); }); return g; };
  // elektr tarmog‘i: quyosh paneli, transformator (sm=1 kuchaytiruvchi), tayanch, osilgan sim
  K3.solar = () => { const M = metal(0xaab2bd, .35), pt = canvasTex(1024, 640, (x, w, h) => { x.fillStyle = '#0a1f45'; x.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) { const q = x.createLinearGradient(i * w / 10, j * h / 6, (i + 1) * w / 10, (j + 1) * h / 6); q.addColorStop(0, '#12356f'); q.addColorStop(1, '#0b2450'); x.fillStyle = q; x.fillRect(i * w / 10 + 3, j * h / 6 + 3, w / 10 - 6, h / 6 - 6); x.strokeStyle = 'rgba(200,215,240,.5)'; x.lineWidth = 1.5; [.33, .66].forEach(u => { x.beginPath(); x.moveTo(i * w / 10 + 3, (j + u) * h / 6); x.lineTo((i + 1) * w / 10 - 3, (j + u) * h / 6); x.stroke(); }); } }); const p = grp(); [-1, 1].forEach(q => { const b = box(2.9, .06, 3.4, std(0xffffff, { map: pt, roughness: .12, metalness: .4 })); at(b, q * 1.5, 0, 0); p.add(b, at(box(2.98, .05, 3.48, M), q * 1.5, -.015, 0)); }); return p; };
  K3.trafo = sm => { const M = metal(0xaab2bd, .35), gy = std(0x7c8894, { roughness: .5, metalness: .35 }), cc = std(0xb7b3aa, { roughness: .95 }), pc = std(0xf1ece2, { roughness: .3 }); const t = grp(at(box(3.6, .25, 2.6, cc), 0, .12, 0), at(box(2, 1.6, 1.2, gy), 0, 1.15, 0), at(box(2.15, .1, 1.35, gy), 0, 1.98, 0)); for (let i = 0; i < 9; i++) [-1, 1].forEach(z => t.add(at(box(.05, 1.3, .32, gy), -.88 + i * .22, 1.1, z * .78))); const cn = cyl(.24, .24, 1.5, gy, 28); cn.rotation.z = PI / 2; at(cn, 0, 2.55, -.35); t.add(cn, rod([-.5, 2, -.35], [-.5, 2.4, -.35], .05, gy), rod([.5, 2, -.35], [.5, 2.4, -.35], .05, gy)); [-.6, 0, .6].forEach(q => { [[.35, sm > 0 ? .95 : .55]].forEach(([z, h]) => { t.add(at(cyl(.05, .05, h, pc, 16), q, 2.03 + h / 2, z)); for (let i = 0; i < Math.round(h / .13); i++) t.add(at(cyl(.11, .13, .05, pc, 24), q, 2.1 + i * .13, z)); t.add(at(sph(.06, M, 14), q, 2.06 + h, z)); }); }); return t; };
  // minora kran: HC — strela balandligi, m
  K3.crane = HC => {
    const yl = paint(0xf2b705), dk = metal(0x59626e, .4), cn = std(0xb7b3aa, { roughness: .95 }), tr = (A, B, w, n, m) => { const o = grp(), a = V3(...A), b = V3(...B), d = b.clone().sub(a).normalize(), u = Math.abs(d.y) > .5 ? V3(1, 0, 0) : V3(0, 1, 0), v = V3().crossVectors(d, u), C = (i, p, q) => a.clone().lerp(b, i / n).addScaledVector(u, p * w / 2).addScaledVector(v, q * w / 2).toArray(); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([p, q]) => o.add(rod(C(0, p, q), C(n, p, q), .11, m, 8))); for (let i = 0; i < n; i++) [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]].forEach(([p, q, r, t]) => o.add(rod(C(i, p, q), C(i + 1, r, t), .06, m, 6))); return o; };
      const g = grp(at(box(6, 1, 6, cn), 0, .5, 0)), s = {}, t = s.tw = grp(); g.add(t); t.add(tr([0, 1, 0], [0, HC, 0], 1.8, 17, yl)); const j = s.j = grp(); j.position.y = HC; t.add(j); j.add(at(cyl(1.3, 1.3, .7, dk), 0, .35, 0), tr([-15, 1.5, 0], [38, 1.5, 0], 1.3, 28, yl), tr([0, 2, 0], [0, 8.4, 0], 1.1, 4, yl), rod([0, 8.4, 0], [24, 2.1, 0], .06, dk), rod([0, 8.4, 0], [-13.5, 2.1, 0], .06, dk));
      const cb = grp(at(box(1.7, 2, 1.7, paint(0xf8fafc)), 0, 0, 0), at(box(1.3, 1, 1.74, glass(.6)), .24, .25, 0)); at(cb, 1.7, -.9, 1.4); j.add(cb); s.cw = grp(); [-.95, 0, .95].forEach(x => s.cw.add(at(box(.85, 2.4, 1.9, cn), x, -.35, 0))); s.cw.add(at(box(3, .25, 2.1, dk), 0, .95, 0)); j.add(s.cw); s.tr = at(box(1.6, .5, 1.5, dk), 0, .55, 0); j.add(s.tr); s.cb = [-.35, .35].map(z => { const c = cyl(.035, .035, 1, dk, 6); j.add(c); return { c, z }; });
      const ld = s.ld = grp(at(box(.7, .7, .8, paint(0xdc2626)), 0, 2.6, 0)); s.pn = Array.from({ length: 8 }, (_, i) => { const b = box(4.4, .26, 2.2, cn); at(b, 0, .13 + i * .3, 0); ld.add(b); return b; }); s.sl = [[-2, -1], [2, -1], [-2, 1], [2, 1]].map(([x, z]) => { const r = rod([0, 0, 0], [0, 1, 0], .03, dk, 6); ld.add(r); return { r, x, z }; }); j.add(ld);
    s.hang = (d, y, n) => { // yuk: minoradan d uzoqda, strelaga nisbatan y balandlikda, n ta plita
      at(s.tr, d, .55, 0); at(s.ld, d, y, 0); s.pn.forEach((o, i) => { o.visible = i < n; }); const tp = n * .3; s.ld.children[0].position.y = tp + 2.4; s.sl.forEach(({ r, x, z }) => { const A = V3(x, tp, z), B = V3(0, tp + 2.2, 0), q = B.clone().sub(A); r.position.copy(A).add(B).multiplyScalar(.5); r.scale.y = q.length(); r.quaternion.setFromUnitVectors(V3(0, 1, 0), q.normalize()); });
      s.cb.forEach(({ c, z }) => { const l = .4 - (y + tp + 2.6); at(c, d, .4 - l / 2, z); c.scale.y = l; }); };
    Object.assign(g.userData, s); return g; };
  K3.pylon = () => { const M = metal(0xaab2bd, .35), pc = std(0xf1ece2, { roughness: .3 }), UP = V3(0, 1, 0); const P = [], H = 10, w = y => .95 * (1 - y / H * .75); for (let i = 0; i < 8; i++) { const a = i * H / 8, b = (i + 1) * H / 8, p = w(a), q = w(b); [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([u, v], j, A) => { const [u2, v2] = A[(j + 1) % 4]; P.push([[u * p, a, v * p], [u * q, b, v * q]], [[u * p, a, v * p], [u2 * q, b, v2 * q]], [[u * q, b, v * q], [u2 * q, b, v2 * q]]); }); } [[8, 2.2], [9.4, 1.7]].forEach(([y, l]) => [-1, 1].forEach(v => P.push([[0, y, 0], [0, y, v * l]], [[0, y + .6, 0], [0, y, v * l]]))); const o = grp(); const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.04, .04, 1, 6), M, P.length), d = new THREE.Object3D(); P.forEach(([a, b], i) => { const p = V3(...a), q = V3(...b).sub(p); d.position.copy(p).addScaledVector(q, .5); d.scale.set(1, q.length(), 1); d.quaternion.setFromUnitVectors(UP, q.normalize()); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.castShadow = true; o.add(im); [[8, 2.2], [8, -2.2], [9.4, 1.7]].forEach(([y, z]) => { for (let i = 0; i < 4; i++) o.add(at(cyl(.09, .11, .06, pc, 18), 0, y - .15 - i * .12, z)); }); return o; };
  K3.wire = (a, b, sag, m = std(0x1f2937, { roughness: .6 }), r = .022) => { const c = []; for (let i = 0; i <= 24; i++) { const u = i / 24, p = V3(...a).lerp(V3(...b), u); p.y -= sag * 4 * u * (1 - u); c.push(p); } return cast(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 40, r, 7), m)); };
  window.M3D = cfg => { CFG = cfg; (window.F7I ? F7I.ready : Promise.resolve()).then(init); };
})();
