/* Fizika 7 — 3D sahnalar. Har bir sahna: ko'rinish (build/draw), bitta fizik model (reset/step yoki statik hisob),
   o'lchovlar (read), o'lchash asbobi qiymatlari (meas — laboratoriya tekshiruvi shu qiymatlar bilan ishlaydi), grafik va shkala (inset). */
(() => {
  'use strict';
  const L3 = window.L3, S = L3.S, A = L3.A, fmt = L3.fmt;
  const G = 9.8, RAD = Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const inkCol = () => css('--text') || '#e2e8f0';
  const dark = () => document.documentElement.dataset.theme !== 'light';
  const glass = () => L3.M(0xbfe3ff, { transparent: true, opacity: .22, roughness: .1, metalness: 0, depthWrite: false });
  const water = (c = 0x3b82f6, op = .55) => L3.M(c, { transparent: true, opacity: op, roughness: .2 });
  const show = (o, v) => { if (o) o.visible = !!v; };
  // Shkala yonidagi o'qish rasmi (inset) uchun umumiy chizma: shkala bo'lagi + ko'rsatkich
  const insetScale = (c, W, Hh, val, lo, hi, step, major, unit, opts = {}) => {
    c.fillStyle = dark() ? '#0f1b30' : '#f8fafc'; c.fillRect(0, 0, W, Hh);
    const ink = dark() ? '#e5edf7' : '#0f172a';
    const x0 = 30, len = W - 60, y0 = opts.y0 || 70;
    L3.scale(c, x0, y0, len, lo, hi, step, major, v => fmt(v, opts.dp || 0), false, ink);
    const f = (val - lo) / (hi - lo);
    if (opts.bar) { c.fillStyle = opts.bar; c.fillRect(x0 - 2, y0 - 26, Math.max(0, f * len) + 2, 12); }
    if (opts.pointer !== false) { c.strokeStyle = '#f43f5e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + f * len, y0 - 30); c.lineTo(x0 + f * len, y0 + 20); c.stroke(); }
    c.fillStyle = ink; c.font = '13px Inter, sans-serif'; c.textAlign = 'left';
    c.fillText(A(opts.cap || `Shkala yaqindan (bo‘lim qiymati ${fmt(step, opts.sdp || 1)} ${unit})`), 12, Hh - 14);
  };

  // =============== 1. O'lchash: chizg'ich va menzurka ===============
  const MZ_A = 100 / 18; // menzurka kesim yuzi, cm² (100 cm³ ↔ 18 cm)
  S.olchash = {
    title: 'Uzunlik va hajmni o‘lchash',
    tags: v => v.p.rej ? ['Masshtab o‘zgartirilgan (×5)', 'Menisk pastki qismi bo‘yicha o‘qiladi'] : ['Masshtab o‘zgartirilgan (×5)', 'Ko‘z shkalaga tik qarashi kerak'],
    ctl: {
      rej: { l: 'Rejim', opts: ['Chizg‘ich: sim uzunligi', 'Menzurka: siqib chiqarish usuli'] },
      L: { l: 'Sim uzunligi', min: 1, max: 14, st: .1, u: 'cm', dp: 1 },
      V0: { l: 'Boshlang‘ich suv hajmi', min: 20, max: 70, st: 1, u: 'cm³', dp: 0 },
      Vj: { l: 'Jism hajmi', min: 2, max: 25, st: 1, u: 'cm³', dp: 0 },
      botir: { l: 'Jism', opts: ['Suvdan tashqarida', 'Suvga botirilgan'] },
    },
    def: { rej: 0, L: 7.3, V0: 50, Vj: 12, botir: 0, ochiq: 1 },
    // menzurka rejimida butun menzurka (100 cm³ gacha) va stol ko‘rinsin
    cam: p => p.rej ? { t: [0, .7, 0], r: 2.4, th: .35, ph: 1.34 } : { t: [0, .35, 0], r: 2.6, th: .35, ph: 1.05 },
    build(v) {
      const g = v.o, S5 = .5; // 1 birlik = 20 cm → ×5
      g.k = S5;
      const tex = L3.canvasTex(2048, 256, (c, W, H) => {
        c.fillStyle = '#f5e7c4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3b2a12'; c.fillStyle = '#3b2a12'; c.font = 'bold 40px Inter, sans-serif'; c.textAlign = 'center';
        const px = (W - 80) / 15;
        for (let i = 0; i <= 150; i++) { const x = 40 + i * px / 10, l = i % 10 ? (i % 5 ? 40 : 70) : 110; c.lineWidth = i % 10 ? 3 : 5; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, l); c.stroke(); if (!(i % 10)) c.fillText(i / 10, x, 160); }
        c.font = '30px Inter, sans-serif'; c.fillText(A('cm'), W - 60, 230);
      });
      const rl = g.ruler = new THREE.Group();
      const body = L3.box(15.8 * .1 * S5 * 2, .02, .35, 0xf5e7c4);
      rl.add(body);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(15.8 * .1 * S5 * 2, .35), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 }));
      top.rotation.x = -Math.PI / 2; top.position.y = .011; rl.add(top);
      rl.position.set(0, .2, 0); v.root.add(rl);
      const desk = L3.box(3, .2, 1.4, L3.M(0xffffff, { map: L3.wood('#9a6a3c', 3), roughness: .7 })); desk.position.y = .1; v.root.add(desk);
      g.wire = L3.cyl(.012, .012, 1, 0xd97706, { metalness: .6, roughness: .3 }); g.wire.rotation.z = Math.PI / 2; v.root.add(g.wire);
      // menzurka
      const mz = g.mz = new THREE.Group(); v.root.add(mz);
      const R = Math.sqrt(MZ_A / Math.PI) * .1 * S5 * 2, Hc = 18 * .1 * S5 * 2 * .55;
      g.R = R; g.Hc = Hc; g.cmH = Hc / 18 * 1; // 1 cm suv balandligi → birlik
      const gl = L3.cyl(R + .01, R + .01, Hc + .1, glass(), null, 40); gl.position.y = .2 + (Hc + .1) / 2; mz.add(gl);
      const base = L3.cyl(R + .08, R + .1, .04, 0xcbd5e1); base.position.y = .22; mz.add(base);
      g.wat = L3.cyl(R, R, 1, water(), null, 40); mz.add(g.wat);
      const st = L3.canvasTex(256, 1024, (c, W, H) => {
        c.clearRect(0, 0, W, H); c.strokeStyle = '#0f172a'; c.fillStyle = '#0f172a'; c.font = 'bold 34px Inter, sans-serif';
        for (let i = 0; i <= 100; i++) { const y = H - 20 - i * (H - 40) / 100, l = i % 10 ? (i % 5 ? 40 : 60) : 90; c.lineWidth = i % 10 ? 3 : 5; c.beginPath(); c.moveTo(0, y); c.lineTo(l, y); c.stroke(); if (!(i % 10) && i) c.fillText(i, 100, y + 12); }
        c.fillText(A('cm³'), 100, 50);
      });
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(.22, Hc * (1024 / (1024 - 40)) ), new THREE.MeshBasicMaterial({ map: st, transparent: true }));
      sp.position.set(.11 - .02, .25 + Hc / 2 - .005, R + .02); g.scaleP = sp; mz.add(sp);
      g.stone = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), L3.M(0x78716c, { roughness: .9 })); g.stone.castShadow = true; mz.add(g.stone);
    },
    reset() { },
    draw(v) {
      const g = v.o, p = v.p, k = .1 * g.k * 2;
      show(g.ruler, !p.rej); show(g.wire, !p.rej); show(g.mz, p.rej);
      const x0 = -15.8 * k / 2 + .4 * k * 1;
      g.wire.scale.set(1, p.L * k, 1); g.wire.position.set(x0 + p.L * k / 2 - .02 * k * 0, .235, .02);
      const Vw = p.V0 + (p.botir ? p.Vj : 0), hw = Vw / MZ_A * (g.Hc / 18);
      g.wat.scale.set(1, hw, 1); g.wat.position.y = .25 + hw / 2;
      const rs = Math.cbrt(3 * p.Vj / (4 * Math.PI)) * g.Hc / 18 * .9;
      g.stone.scale.setScalar(Math.min(rs, g.R * .9));
      g.stone.position.set(p.botir ? 0 : .6, p.botir ? .25 + rs : .2 + rs, 0);
      if (v.p.ochiq) {
        if (p.rej) v.label('lv', `${fmt(Vw, 0)} cm³`, [g.R + .3, .25 + hw, 0]); else v.label('lv', `${fmt(p.L, 1)} cm`, [x0 + p.L * k, .32, 0]);
      } else v.label('lv', null);
    },
    meas: v => v.p.rej ? { V: v.p.V0 + (v.p.botir ? v.p.Vj : 0) } : { L: v.p.L },
    read(v) {
      const p = v.p; if (!p.ochiq) return [];
      return p.rej ? [['V0', 'Suv hajmi (jismsiz)', p.V0, 'cm³', 0], ['V1', 'Sath ko‘rsatkichi', p.V0 + (p.botir ? p.Vj : 0), 'cm³', 0], ['Vj', 'Jism hajmi V₁ − V₀', p.botir ? p.Vj : 0, 'cm³', 0]]
        : [['L', 'Sim uzunligi', p.L, 'cm', 1], ['Lmm', 'millimetrlarda', p.L * 10, 'mm', 0]];
    },
    inset(v, c, W, Hh) {
      const p = v.p;
      if (p.rej) { const Vw = p.V0 + (p.botir ? p.Vj : 0), lo = Math.floor(Vw / 10) * 10 - 10; insetScale(c, W, Hh, Vw, lo, lo + 30, 1, 5, 'cm³', { bar: '#3b82f699', cap: 'Menzurka shkalasi yaqindan (bo‘lim qiymati 1 cm³; menisk pastini o‘qing)' }); }
      else { const lo = Math.max(0, Math.floor(p.L) - 1); insetScale(c, W, Hh, p.L, lo, lo + 3, .1, 1, 'cm', { bar: '#d97706', cap: 'Chizg‘ich yaqindan (bo‘lim qiymati 1 mm)', sdp: 1 }); }
    },
    insetLabel: 'Asbob shkalasi yaqindan',
  };

  // =============== 2. Zichlik: tarozi, suv idishi, zichlik minorasi ===============
  const MATS = [['po‘kak', .25, 0xc8a46e], ['yog‘och (qarag‘ay)', .5, 0xb07a3e], ['muz', .92, 0xd7f3ff], ['plastmassa (PE)', .95, 0xf1f5f9], ['alyuminiy', 2.7, 0xb8c2cc], ['temir', 7.9, 0x6b7280], ['mis', 8.9, 0xc46b3c], ['qo‘rg‘oshin', 11.3, 0x4b5563], ['oltin', 19.3, 0xe5b93b]];
  const LAY = [['asal', 1.42, 0xd97706], ['suv', 1.0, 0x3b82f6], ['o‘simlik moyi', .92, 0xfacc15], ['kerosin', .8, 0xe2e8f0]];
  L3.MATS = MATS;
  S.zichlik = {
    title: 'Zichlik: massa va hajm',
    tags: v => [v.p.rej === 2 ? 'Suyuqliklar aralashmaydi deb olingan' : 'Masshtab o‘zgartirilgan', 'Tarozi aniqligi 0,1 g'],
    ctl: {
      rej: { l: 'Rejim', opts: ['Tarozi va chizg‘ich', 'Suvli idish: suzadimi?', 'Zichlik minorasi'] },
      mat: { l: 'Modda', opts: MATS.map(m => m[0]) },
      a: { l: 'Kub qirrasi', min: 1, max: 5, st: .1, u: 'cm', dp: 1 },
    },
    def: { rej: 0, mat: 4, a: 3, ochiq: 1 },
    cam: { t: [0, .5, 0], r: 3, th: .45, ph: 1.05 },
    build(v) {
      const g = v.o;
      const desk = L3.box(3.2, .2, 1.4, L3.M(0xffffff, { map: L3.wood('#9a6a3c', 3), roughness: .7 })); desk.position.y = .1; v.root.add(desk);
      const bal = g.bal = new THREE.Group(); v.root.add(bal); bal.position.x = -.7;
      const b = L3.box(.8, .16, .6, 0xe2e8f0); b.position.y = .28; bal.add(b);
      const pan = L3.cyl(.32, .32, .02, 0x94a3b8, { metalness: .7, roughness: .3 }); pan.position.y = .37; bal.add(pan);
      g.disp = L3.canvasTex(256, 96, (c, W, H, m) => { c.fillStyle = '#052e16'; c.fillRect(0, 0, W, H); c.fillStyle = '#4ade80'; c.font = 'bold 54px JetBrains Mono, monospace'; c.textAlign = 'right'; c.fillText(m == null ? '0,0' : fmt(m, 1), W - 60, 68); c.font = '30px Inter, sans-serif'; c.fillText('g', W - 18, 68); });
      const dp = new THREE.Mesh(new THREE.PlaneGeometry(.42, .16), new THREE.MeshBasicMaterial({ map: g.disp })); dp.position.set(0, .28, .301); bal.add(dp);
      g.cube = L3.box(1, 1, 1, 0xffffff); v.root.add(g.cube);
      // suv idishi
      const tk = g.tank = new THREE.Group(); v.root.add(tk); tk.position.x = .8;
      const gl = L3.box(1, .9, .7, glass()); gl.position.y = .65; tk.add(gl);
      g.tw = L3.box(.98, .7, .68, water()); g.tw.position.y = .2 + .35; tk.add(g.tw);
      // minora
      const mn = g.min = new THREE.Group(); v.root.add(mn); mn.position.x = .8;
      const R = .22; g.mR = R;
      const mg = L3.cyl(R + .01, R + .01, 1.3, glass()); mg.position.y = .2 + .65; mn.add(mg);
      LAY.forEach((l, i) => { const m = L3.cyl(R, R, .28, water(l[2], .7)); m.position.y = .2 + .14 + i * .28; mn.add(m); });
    },
    draw(v) {
      const g = v.o, p = v.p, mt = MATS[p.mat], k = .07, s = p.a * k;
      show(g.bal, p.rej === 0); show(g.tank, p.rej === 1); show(g.min, p.rej === 2);
      g.cube.material.color.setHex(mt[2]); g.cube.scale.setScalar(s);
      const m = mt[1] * p.a ** 3;
      g.disp._redraw(p.rej === 0 ? m : null);
      if (p.rej === 0) g.cube.position.set(-.7, .38 + s / 2, 0);
      else if (p.rej === 1) {
        const top = .2 + .7; const f = mt[1] / 1.0;
        g.cube.position.set(.8, f < 1 ? top - s * f + s / 2 : .2 + s / 2 + .01, 0);
      } else {
        const sm = Math.min(s, .25); g.cube.scale.setScalar(sm);
        let i = LAY.findIndex(l => mt[1] > l[1]); // birinchi zichroq bo'lmagan qatlam
        const y = i === 0 ? .2 + sm / 2 : i < 0 ? .2 + 4 * .28 + .0 - sm * .4 : .2 + i * .28;
        g.cube.position.set(.8, y, 0);
      }
      if (p.ochiq || p.rej) v.label('m', p.rej === 2 ? `${mt[0]}: ρ = ${fmt(mt[1], 2)} g/cm³` : `${mt[0]}`, [g.cube.position.x, g.cube.position.y + s / 2 + .08, 0]);
      else v.label('m', null);
      if (p.rej === 2) LAY.forEach((l, j) => v.label('l' + j, `${l[0]} ${fmt(l[1], 2)}`, [.8 - g.mR - .15, .2 + .14 + j * .28, 0], 'sm')); else LAY.forEach((l, j) => v.label('l' + j, null));
    },
    meas: v => { const mt = MATS[v.p.mat]; return { m: mt[1] * v.p.a ** 3, a: v.p.a }; },
    read(v) {
      const p = v.p, mt = MATS[p.mat], V = p.a ** 3, m = mt[1] * V;
      if (p.rej === 2) return [['rho', 'Jism zichligi', mt[1], 'g/cm³', 2]];
      const r = [['m', 'Tarozi ko‘rsatishi m', m, 'g', 1]];
      if (p.ochiq) r.push(['a', 'Kub qirrasi a', p.a, 'cm', 1], ['V', 'Hajm V = a³', V, 'cm³', 1], ['rho', 'Zichlik ρ = m/V', mt[1], 'g/cm³', 2], ['rhoSI', 'SI da', mt[1] * 1000, 'kg/m³', 0]);
      return r;
    },
    status: v => { const r = MATS[v.p.mat][1]; return v.p.rej === 1 ? (r < 1 ? `ρ = ${fmt(r, 2)} g/cm³ < 1,00 g/cm³ — jism suvda <b>suzadi</b>; hajmining ${fmt(r * 100, 0)} % qismi suv ostida.` : `ρ = ${fmt(r, 2)} g/cm³ > 1,00 g/cm³ — jism suvda <b>cho‘kadi</b>.`) : ''; },
    inset(v, c, W, Hh) { if (v.p.rej) return insetScale(c, W, Hh, 0, 0, 1, 1, 1, '', { pointer: false, cap: '' }) || (c.clearRect(0, 0, W, Hh)); const lo = Math.max(0, Math.floor(v.p.a) - 1); insetScale(c, W, Hh, v.p.a, lo, lo + 3, .1, 1, 'cm', { bar: '#94a3b8', cap: 'Kub qirrasi chizg‘ichda (bo‘lim qiymati 1 mm)' }); },
  };

  // =============== 3. Mayatnik va sekundomer ===============
  S.mayatnik = {
    title: 'Mayatnik va sekundomer',
    tags: ['Kichik burchakli tebranish', 'Ishqalanish hisobga olinmagan'],
    ctl: { L: { l: 'Ip uzunligi', min: .2, max: 2, st: .05, u: 'm', dp: 2 }, A: { l: 'Og‘dirish burchagi', min: 4, max: 20, st: 1, u: '°', dp: 0 } },
    def: { L: 1, A: 10, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [0, 1.3, 0], r: 4.2, th: .3, ph: 1.3 },
    T: p => 2 * Math.PI * Math.sqrt(p.L / G),
    buttons: [['⏱ Start / Stop', v => { v.sw.on = !v.sw.on; if (v.paused && v.sw.on) v.play(); }], ['⏱ Nol', v => { v.sw.on = false; v.sw.t = 0; }]],
    build(v) {
      const g = v.o;
      // hayotiy shtativ: og‘ir quyma asos, po‘lat sterjenlar, mufta, yog‘och qisqich, transportir
      const steel = L3.M(0xcbd5e1, { metalness: .85, roughness: .28 }), cast = L3.M(0x334155, { metalness: .5, roughness: .55 });
      const desk = L3.box(2.6, .08, 1.2, L3.M(0xffffff, { map: L3.wood('#9a6a3c', 3), roughness: .7 })); desk.position.set(-.1, -.04, 0); desk.receiveShadow = true; v.root.add(desk);
      const base = L3.box(.7, .07, .45, cast); base.position.set(-.9, .035, 0); v.root.add(base);
      [[-1.2, -.19], [-1.2, .19], [-.6, 0]].forEach(([x, z]) => { const f = L3.cyl(.035, .04, .025, 0x111827, { roughness: .9 }, 12); f.position.set(x, .012, z); v.root.add(f); });
      const post = L3.cyl(.02, .02, 2.66, steel, null, 16); post.position.set(-.9, 1.36, 0); v.root.add(post);
      const boss = L3.box(.09, .1, .09, cast); boss.position.set(-.9, 2.6, 0); v.root.add(boss);
      const scr = L3.cyl(.008, .008, .1, steel, null, 8); scr.rotation.x = Math.PI / 2; scr.position.set(-.9, 2.6, .07); v.root.add(scr);
      const arm = L3.cyl(.016, .016, 1.05, steel, null, 16); arm.rotation.z = Math.PI / 2; arm.position.set(-.4, 2.6, 0); v.root.add(arm);
      const wd = L3.M(0xffffff, { map: L3.wood('#b8864e'), roughness: .7 });
      [-.03, .03].forEach(z => { const c = L3.box(.07, .12, .022, wd); c.position.set(0, 2.57, z); v.root.add(c); });
      const pt = L3.canvasTex(256, 140, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(226,232,240,.18)'; c.beginPath(); c.arc(W / 2, 4, 120, 0, Math.PI); c.fill(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 1.5; c.stroke();
        for (let d = -60; d <= 60; d += 5) { const r = d * Math.PI / 180, l = d % 10 ? 8 : 15; c.beginPath(); c.moveTo(W / 2 + Math.sin(r) * 120, 4 + Math.cos(r) * 120); c.lineTo(W / 2 + Math.sin(r) * (120 - l), 4 + Math.cos(r) * (120 - l)); c.stroke(); } });
      const pro = new THREE.Mesh(new THREE.PlaneGeometry(.5, .27), new THREE.MeshBasicMaterial({ map: pt, transparent: true, side: THREE.DoubleSide })); pro.position.set(0, 2.43, .045); v.root.add(pro);
      g.piv = new THREE.Group(); g.piv.position.set(0, 2.57, 0); v.root.add(g.piv);
      g.str = L3.cyl(.005, .005, 1, 0xe5e7eb); g.piv.add(g.str);
      g.bob = L3.sph(.06, 0xd4a017, { metalness: .85, roughness: .25 }); g.piv.add(g.bob);
      { const hk = new THREE.Mesh(new THREE.TorusGeometry(.014, .004, 6, 14), L3.M(0x9ca3af, { metalness: .8, roughness: .3 })); hk.position.y = .07; g.bob.add(hk); }
      g.swT = L3.canvasTex(256, 96, (c, W, H, t, on) => { c.fillStyle = '#111827'; c.fillRect(0, 0, W, H); c.fillStyle = on ? '#f87171' : '#e5e7eb'; c.font = 'bold 52px JetBrains Mono, monospace'; c.textAlign = 'center'; c.fillText(fmt(t || 0, 2), W / 2, 66); });
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(.5, .19), new THREE.MeshBasicMaterial({ map: g.swT })); sw.position.set(.9, .23, .2); sw.rotation.y = -.3; v.root.add(sw);
      // sekundomer: dumaloq korpus, toj va tugmalar
      const swb = new THREE.Group(); swb.position.set(.9, .23, .17); swb.rotation.y = -.3; v.root.add(swb);
      const bd = L3.cyl(.2, .2, .06, 0x1f2937, { metalness: .3, roughness: .45 }, 40); bd.rotation.x = Math.PI / 2; bd.scale.set(1.45, 1, 1); swb.add(bd);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 8, 40), L3.M(0xcbd5e1, { metalness: .85, roughness: .25 })); rim.scale.set(1.45, 1, 1); rim.position.z = .03; swb.add(rim);
      const cr = L3.cyl(.025, .025, .06, 0xcbd5e1, { metalness: .85, roughness: .25 }, 12); cr.position.y = .23; swb.add(cr);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.04, .008, 6, 16), L3.M(0xcbd5e1, { metalness: .85, roughness: .25 })); ring.position.y = .29; swb.add(ring);
      [-1, 1].forEach(k => { const bt = L3.cyl(.018, .018, .05, k < 0 ? 0x22c55e : 0xef4444, null, 10); bt.position.set(k * .16, .19, 0); bt.rotation.z = -k * .6; swb.add(bt); });
      sw.position.z += .035;
    },
    reset(v) { v.sw = v.sw || { on: false, t: 0 }; v.sw.on = false; v.sw.t = 0; v.th = v.p.A * RAD; },
    step(v, dt) { if (v.sw.on) v.sw.t += dt; if (v.t > 300) v.done = true; },
    ang: v => v.p.A * RAD * Math.cos(2 * Math.PI * v.t / S.mayatnik.T(v.p)),
    draw(v) {
      const g = v.o, L = v.p.L, a = S.mayatnik.ang(v);
      g.piv.rotation.z = a; g.str.scale.set(1, L, 1); g.str.position.y = -L / 2; g.bob.position.y = -L;
      g.swT._redraw(v.sw.t, v.sw.on);
      v.label('sw', 'sekundomer', [.9, .58, .2], 'sm');
    },
    meas: v => ({ t: 20 * S.mayatnik.T(v.p), sw: v.sw.t }),
    truth: p => ({ t: 20 * S.mayatnik.T(p) }),
    read(v) {
      const T = S.mayatnik.T(v.p), r = [['sw', 'Sekundomer', v.sw.t, 's', 2], ['n', 'To‘liq tebranishlar soni (t = 0 dan)', Math.floor(v.t / T), '', 0]];
      if (v.p.ochiq) r.push(['T', 'Davr T (model)', T, 's', 2], ['t', 'Model vaqti', v.t, 's', 1]);
      return r;
    },
    graph: { title: 'og‘ish x(t)', xl: 't, s', y: ['x, cm'], dt: .03, xmax: () => 8, ymax: v => v.p.L * Math.sin(v.p.A * RAD) * 100, ymin: v => -v.p.L * Math.sin(v.p.A * RAD) * 100 },
    gy: v => [v.p.L * Math.sin(S.mayatnik.ang(v)) * 100],
  };

  // =============== 4. Harakat: aravacha, nurli darchalar, s(t) va v(t) ===============
  S.harakat = {
    title: 'Aravacha va nurli darchalar',
    tags: ['Masshtab 1:1 (metr)', 'Ishqalanish hisobga olinmagan'],
    ctl: { v0: { l: 'Boshlang‘ich tezlik v₀', min: 0, max: 2, st: .1, u: 'm/s', dp: 1 }, a: { l: 'Tezlanish a', min: -.6, max: 1, st: .05, u: 'm/s²', dp: 2 }, d: { l: 'Darchalar orasi d', min: .2, max: 2, st: .1, u: 'm', dp: 1 } },
    def: { v0: .5, a: .3, d: 1, x1: .4, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [0, .3, 0], r: 4.2, th: .25, ph: 1.15 },
    LEN: 3,
    phys: (p, t) => ({ s: p.v0 * t + p.a * t * t / 2, v: p.v0 + p.a * t }),
    build(v) {
      const g = v.o;
      const tr = L3.box(3.4, .05, .3, 0x94a3b8, { metalness: .5 }); tr.position.set(0, .2, 0); v.root.add(tr);
      [-1.6, 1.6].forEach(x => { const l = L3.box(.06, .2, .3, 0x475569); l.position.set(x, .1, 0); v.root.add(l); });
      g.cart = new THREE.Group(); v.root.add(g.cart);
      const body = L3.box(.22, .08, .16, 0x2563eb, { metalness: .3, roughness: .35 }); body.position.y = .3; g.cart.add(body);
      const flag = L3.box(.12, .1, .01, 0x111827); flag.position.set(0, .39, 0); g.cart.add(flag);
      [-.07, .07].forEach(x => [-.07, .07].forEach(z => { const w = L3.wheel(.03, .02); w.position.set(x, .25, z); g.cart.add(w); }));
      { const tp = L3.box(.2, .01, .14, 0xcbd5e1, { metalness: .8, roughness: .25 }); tp.position.y = .345; g.cart.add(tp); const bp = L3.box(.02, .05, .12, 0x111827, { roughness: .9 }); bp.position.set(.12, .3, 0); g.cart.add(bp); const bp2 = bp.clone(); bp2.position.x = -.12; g.cart.add(bp2); }
      g.gates = [0, 1].map(() => { const q = new THREE.Group(); [-.2, .2].forEach(z => { const p = L3.box(.04, .35, .04, 0x334155); p.position.set(0, .4, z); q.add(p); }); const top = L3.box(.04, .04, .44, 0x334155); top.position.y = .58; q.add(top); q.beam = L3.cyl(.006, .006, .4, 0xef4444, { emissive: 0xef4444, emissiveIntensity: .6 }); q.beam.rotation.x = Math.PI / 2; q.beam.position.y = .39; q.add(q.beam); v.root.add(q); return q; });
      g.tm = L3.canvasTex(256, 96, (c, W, H, t) => { c.fillStyle = '#111827'; c.fillRect(0, 0, W, H); c.fillStyle = '#fbbf24'; c.font = 'bold 50px JetBrains Mono, monospace'; c.textAlign = 'center'; c.fillText(fmt(t, 3), W / 2, 64); });
      const tmb = L3.box(.5, .2, .1, 0x1f2937); tmb.position.set(0, .12, .55); v.root.add(tmb);
      const tp = new THREE.Mesh(new THREE.PlaneGeometry(.44, .16), new THREE.MeshBasicMaterial({ map: g.tm })); tp.position.set(0, .12, .601); v.root.add(tp);
    },
    reset(v) { v.st = { s: 0, v: v.p.v0, t1: null, t2: null }; },
    step(v) {
      const p = v.p, st = v.st, f = S.harakat.phys(p, v.t);
      if (p.a < 0 && f.v <= 0) { st.v = 0; v.done = true; return; }
      st.s = f.s; st.v = f.v;
      if (st.t1 == null && st.s >= p.x1) st.t1 = v.t;
      if (st.t2 == null && st.s >= p.x1 + p.d) st.t2 = v.t;
      if (st.s >= S.harakat.LEN) v.done = true;
    },
    timer: v => v.st.t1 == null ? 0 : (v.st.t2 == null ? v.t : v.st.t2) - v.st.t1,
    draw(v) {
      const g = v.o, p = v.p, x0 = -1.5;
      g.cart.position.x = x0 + v.st.s;
      g.gates[0].position.x = x0 + p.x1; g.gates[1].position.x = x0 + Math.min(p.x1 + p.d, 3);
      g.gates.forEach((q, i) => { const xs = q.position.x, blk = Math.abs(g.cart.position.x - xs) < .06; q.beam.material.emissiveIntensity = blk ? 1.6 : .4; });
      g.tm._redraw(S.harakat.timer(v));
      v.label('g1', '1-darcha', [g.gates[0].position.x, .7, 0], 'sm'); v.label('g2', '2-darcha', [g.gates[1].position.x, .7, 0], 'sm');
      if (p.ochiq) v.label('v', `v = ${fmt(v.st.v, 2)} m/s`, [g.cart.position.x, .5, 0]); else v.label('v', null);
    },
    meas: v => ({ t: S.harakat.timer(v), d: v.p.d, s: v.st.s }),
    tAt: (p, x) => p.a ? (-p.v0 + Math.sqrt(p.v0 * p.v0 + 2 * p.a * x)) / p.a : x / p.v0,
    truth: p => { p = Object.assign({}, S.harakat.def, p); return { t: S.harakat.tAt(p, p.x1 + p.d) - S.harakat.tAt(p, p.x1) }; },
    read(v) {
      const r = [['tm', 'Taymer (darchalar orasi)', S.harakat.timer(v), 's', 3]];
      if (v.p.ochiq) r.push(['t', 'Vaqt t', v.t, 's', 2], ['s', 'Yo‘l s', v.st.s, 'm', 2], ['v', 'Tezlik v', v.st.v, 'm/s', 2], ['vo', 'O‘rtacha tezlik d/t (darchalar)', v.st.t2 != null ? v.p.d / (v.st.t2 - v.st.t1) : null, 'm/s', 2]);
      return r;
    },
    graph: { title: 's(t) va v(t)', xl: 't, s', y: ['s, m', 'v, m/s'], dt: .04, ymax: () => 1 },
    gy: v => [v.st.s, v.st.v],
  };

  // =============== 5. Tushish: og'irlik va havo qarshiligi ===============
  const MUHIT = [['Yer, havoda', 9.8, 1.2], ['Yer, vakuumda', 9.8, 0], ['Oy (havo yo‘q)', 1.6, 0], ['Mars (siyrak havo)', 3.7, .02], ['Yupiter (havosiz model)', 24.8, 0]];
  S.tushish = {
    title: 'Tushish: og‘irlik va havo qarshiligi',
    tags: ['Kuch strelkalari — shartli tasvir', 'Jism o‘lchami kattalashtirilgan'],
    ctl: { m: { l: 'Massa m', min: .05, max: 5, st: .05, u: 'kg', dp: 2 }, S: { l: 'Ko‘ndalang yuza S (parashyut)', min: .005, max: 1.5, st: .005, u: 'm²', dp: 3 }, mu: { l: 'Muhit', opts: MUHIT.map(x => x[0]) } },
    def: { m: .5, S: .02, mu: 0, H0: 40, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [0, 5.2, 0], r: 19, th: .35, ph: 1.45 },
    k: p => .5 * MUHIT[p.mu][2] * 1.0 * p.S,
    build(v) {
      const g = v.o;
      v.root.add(L3.truss([-2, 0, 0], 'y', 10, .3, 20, .015, L3.M(0xdc2626, { metalness: .4, roughness: .45 }))); { const bs = L3.box(.7, .1, .7, 0x9ca3af, { roughness: .95 }); bs.position.set(-2, .05, 0); v.root.add(bs); }
      for (let i = 0; i <= 40; i += 10) v.label('m' + i, `${i} m`, [-2.4, i / 4 + .25, 0], 'sm');
      g.obj = L3.sph(.25, 0xf97316); v.root.add(g.obj);
      g.par = new THREE.Group(); v.root.add(g.par); { // parashyut: rangli bo‘lakli gumbaz + stropalar
        const cn = new THREE.Mesh(new THREE.SphereGeometry(.72, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), L3.M(0xffffff, { side: THREE.DoubleSide, roughness: .8, map: L3.canvasTex(256, 16, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#f8fafc' : '#ef4444'; x.fillRect(i * w / 12, 0, w / 12 + 1, h); } }) })); cn.scale.y = .7; cn.position.y = -.15; cn.castShadow = true; g.par.add(cn);
        const rr = .72 * Math.sin(Math.PI / 2.6), ry = -.15 + .7 * .72 * Math.cos(Math.PI / 2.6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.par.add(L3.line([[rr * Math.cos(a), ry, rr * Math.sin(a)], [0, -.36, 0]], 0x475569)); } }
      g.aW = L3.arrow(0x22c55e); g.aD = L3.arrow(0xf43f5e); v.root.add(g.aW, g.aD);
    },
    reset(v) { v.st = { y: v.p.H0, v: 0 }; },
    step(v, dt) {
      const p = v.p, g = MUHIT[p.mu][1], k = S.tushish.k(p), st = v.st;
      const a = g - k * st.v * st.v / p.m; st.v += a * dt; st.y -= st.v * dt; st.a = a;
      if (st.y <= 0) { st.y = 0; v.done = true; }
    },
    draw(v) {
      const g = v.o, st = v.st, p = v.p, y = st.y / 4 + .25, gg = MUHIT[p.mu][1], k = S.tushish.k(p);
      g.obj.position.set(0, y, 0); g.par.visible = p.S > .3; g.par.position.set(0, y + .6, 0);
      const W = p.m * gg, D = k * st.v * st.v, sc = 1.6 / Math.max(W, 1e-6);
      L3.setArrow(g.aW, [0, y, .3], [0, -1, 0], W * sc); L3.setArrow(g.aD, [0, y, .3], [0, 1, 0], D * sc);
      v.label('W', `og‘irlik ${fmt(W, 2)} N`, [.6, y - .8, .3], 'sm'); v.label('D', D > .01 ? `qarshilik ${fmt(D, 2)} N` : null, [.6, y + .8, .3], 'sm');
    },
    meas: v => ({ v: v.st.v, t: v.t, h: v.st.y }),
    read(v) {
      const p = v.p, k = S.tushish.k(p), gg = MUHIT[p.mu][1];
      return [['t', 'Vaqt', v.t, 's', 2], ['h', 'Balandlik', v.st.y, 'm', 1], ['v', 'Tezlik', v.st.v, 'm/s', 2], ['W', 'Og‘irlik kuchi mg', p.m * gg, 'N', 2], ['D', 'Havo qarshiligi', k * v.st.v ** 2, 'N', 2], ['vt', 'Terminal tezlik (hisob)', k > 0 ? Math.sqrt(p.m * gg / k) : 'yo‘q (havo yo‘q)', 'm/s', 1]];
    },
    graph: { title: 'v(t)', xl: 't, s', y: ['v, m/s'], dt: .05, ymax: () => 5 },
    gy: v => [v.st.v],
  };

  // =============== 6. Kuch va harakat: brusok, natijaviy kuch, F = ma ===============
  S.kuch = {
    title: 'Brusokka ta’sir qiluvchi kuchlar',
    tags: ['Kuch strelkalari — shartli tasvir (1 N ≈ 5 cm)', 'g = 9,8 N/kg'],
    ctl: { m: { l: 'Massa m', min: .5, max: 10, st: .5, u: 'kg', dp: 1 }, F1: { l: 'O‘ngga tortish F₁', min: 0, max: 30, st: .5, u: 'N', dp: 1 }, F2: { l: 'Chapga tortish F₂', min: 0, max: 30, st: .5, u: 'N', dp: 1 }, mu: { l: 'Ishqalanish koeffitsiyenti μ', min: 0, max: .6, st: .05, u: '', dp: 2 } },
    def: { m: 2, F1: 6, F2: 0, mu: .1, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [0, .4, 0], r: 4.4, th: .3, ph: 1.12 },
    forces(p, vel) {
      const N = p.m * G, Fa = p.F1 - p.F2, fmax = p.mu * N;
      let f;
      if (Math.abs(vel) < 1e-6) f = Math.abs(Fa) <= fmax ? -Fa : -Math.sign(Fa) * fmax; else f = -Math.sign(vel) * fmax;
      return { N, Fa, f, Fn: Fa + f, a: (Fa + f) / p.m };
    },
    build(v) {
      const g = v.o;
      const tb = L3.box(6.4, .1, 1, L3.M(0xffffff, { map: L3.wood('#b8864e', 4), roughness: .7 })); tb.position.y = .05; v.root.add(tb);
      g.b = L3.box(.4, .26, .3, L3.M(0xffffff, { map: L3.wood('#c08a52'), roughness: .75 })); v.root.add(g.b); { const ey = new THREE.Mesh(new THREE.TorusGeometry(.035, .008, 8, 20), L3.M(0x9ca3af, { metalness: .8, roughness: .3 })); ey.position.set(.215, 0, 0); ey.rotation.y = Math.PI / 2; g.b.add(ey); const ey2 = ey.clone(); ey2.position.x = -.215; g.b.add(ey2); }
      g.a1 = L3.arrow(0x22c55e); g.a2 = L3.arrow(0xf59e0b); g.af = L3.arrow(0xf43f5e); g.aW = L3.arrow(0xa78bfa); g.aN = L3.arrow(0x38bdf8); g.aR = L3.arrow(0xffffff);
      v.root.add(g.a1, g.a2, g.af, g.aW, g.aN, g.aR);
    },
    reset(v) { v.st = { x: 0, v: 0 }; v.st.F = S.kuch.forces(v.p, 0); },
    step(v, dt) {
      const st = v.st, F = S.kuch.forces(v.p, st.v);
      const v1 = st.v + F.a * dt;
      if (st.v !== 0 && Math.sign(v1) !== Math.sign(st.v) && Math.abs(F.Fa) <= v.p.mu * F.N) st.v = 0; else st.v = v1;
      st.x += st.v * dt; st.F = S.kuch.forces(v.p, st.v);
      if (Math.abs(st.x) > 2.9 || v.t > 30) v.done = true;
    },
    draw(v) {
      const g = v.o, st = v.st, p = v.p, F = st.F, k = .05, y = .23, x = st.x;
      g.b.position.set(x, y, 0);
      L3.setArrow(g.a1, [x + .2, y, 0], [1, 0, 0], p.F1 * k); L3.setArrow(g.a2, [x - .2, y, 0], [-1, 0, 0], p.F2 * k);
      L3.setArrow(g.af, [x, .11, .16], [Math.sign(F.f) || 1, 0, 0], Math.abs(F.f) * k);
      L3.setArrow(g.aW, [x, y, -.16], [0, -1, 0], F.N * k * .5); L3.setArrow(g.aN, [x, y + .13, -.16], [0, 1, 0], F.N * k * .5);
      L3.setArrow(g.aR, [x, y + .4, 0], [Math.sign(F.Fn) || 1, 0, 0], Math.abs(F.Fn) * k);
      v.label('F1', p.F1 ? `F₁ = ${fmt(p.F1, 1)} N` : null, [x + .2 + p.F1 * k, y + .12, 0], 'sm');
      v.label('F2', p.F2 ? `F₂ = ${fmt(p.F2, 1)} N` : null, [x - .2 - p.F2 * k, y + .12, 0], 'sm');
      v.label('f', Math.abs(F.f) > .01 ? `ishqalanish ${fmt(Math.abs(F.f), 1)} N` : null, [x + Math.sign(F.f) * .5, .05, .3], 'sm');
      v.label('R', `natijaviy ${fmt(F.Fn, 1)} N`, [x, y + .55, 0], 'sm');
    },
    meas: v => ({ F: v.st.F.Fn, a: v.st.F.a, v: v.st.v, s: v.st.x }),
    truth: p => { p = Object.assign({}, S.kuch.def, p); const N = p.m * G, Fa = p.F1 - p.F2, fm = p.mu * N, Fn = Math.abs(Fa) <= fm ? 0 : Fa - Math.sign(Fa) * fm; return { F: Fn, a: Fn / p.m }; },
    read(v) {
      const st = v.st, F = st.F, r = [['Fn', 'Natijaviy kuch', F.Fn, 'N', 2], ['a', 'Tezlanish a = F/m', F.a, 'm/s²', 2]];
      if (v.p.ochiq) r.push(['f', 'Ishqalanish kuchi', Math.abs(F.f), 'N', 2], ['t', 'Vaqt', v.t, 's', 2], ['v', 'Tezlik', st.v, 'm/s', 2], ['s', 'Ko‘chish', st.x, 'm', 2], ['W', 'F₁ bajargan ish F₁·s', v.p.F1 * Math.max(0, st.x), 'J', 1]);
      return r;
    },
    graph: { title: 'v(t)', xl: 't, s', y: ['v, m/s'], dt: .05, ymax: () => 1, ymin: () => 0 },
    gy: v => [v.st.v],
  };

  // =============== 7. Aylana bo'ylab harakat ===============
  S.aylana = {
    title: 'Aylana bo‘ylab harakat (yuqoridan ko‘rinish)',
    tags: ['Gorizontal tekislik: og‘irlik hisobga olinmagan', 'Strelkalar — shartli tasvir'],
    ctl: { m: { l: 'Massa m', min: .1, max: 2, st: .1, u: 'kg', dp: 1 }, r: { l: 'Radius r', min: .3, max: 1.5, st: .1, u: 'm', dp: 1 }, v: { l: 'Tezlik v', min: .5, max: 6, st: .5, u: 'm/s', dp: 1 } },
    def: { m: .5, r: 1, v: 2, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [0, 0, 0], r: 5.5, th: 0, ph: .35 },
    buttons: [['✋ Ipni qo‘yib yuborish', v => { if (!v.st.fly) { v.st.fly = { t: v.t, x: v.st.x, z: v.st.z, vx: v.st.vx, vz: v.st.vz }; v.play(); } }]],
    build(v) {
      const g = v.o;
      g.c = L3.cyl(.05, .05, .3, 0x64748b); g.c.position.y = .15; v.root.add(g.c);
      g.ball = L3.sph(.08, 0xf59e0b); v.root.add(g.ball);
      g.str = L3.cyl(.006, .006, 1, 0xe5e7eb); v.root.add(g.str);
      g.av = L3.arrow(0x22c55e); g.aF = L3.arrow(0xf43f5e); v.root.add(g.av, g.aF);
      g.ring = new THREE.Mesh(new THREE.RingGeometry(.995, 1.005, 96), new THREE.MeshBasicMaterial({ color: 0x64748b, side: THREE.DoubleSide })); g.ring.rotation.x = -Math.PI / 2; g.ring.position.y = .21; v.root.add(g.ring);
    },
    reset(v) { v.st = { x: v.p.r, z: 0, vx: 0, vz: -v.p.v, fly: null }; },
    step(v) {
      const st = v.st, p = v.p;
      if (st.fly) { const dt = v.t - st.fly.t; st.x = st.fly.x + st.fly.vx * dt; st.z = st.fly.z + st.fly.vz * dt; if (Math.hypot(st.x, st.z) > 4) v.done = true; return; }
      const w = p.v / p.r, a = w * v.t; st.x = p.r * Math.cos(a); st.z = -p.r * Math.sin(a); st.vx = -p.v * Math.sin(a); st.vz = -p.v * Math.cos(a);
      if (v.t > 60) v.done = true;
    },
    draw(v) {
      const g = v.o, st = v.st, p = v.p, y = .25;
      g.ball.position.set(st.x, y, st.z); g.ring.scale.set(p.r, p.r, 1);
      g.str.visible = !st.fly;
      if (!st.fly) { const L = Math.hypot(st.x, st.z); g.str.scale.set(1, L, 1); g.str.position.set(st.x / 2, y, st.z / 2); g.str.rotation.set(0, 0, 0); g.str.rotation.z = Math.PI / 2; g.str.rotation.y = Math.atan2(-st.z, st.x); }
      L3.setArrow(g.av, [st.x, y, st.z], [st.vx, 0, st.vz], .25 * p.v);
      const F = p.m * p.v * p.v / p.r;
      L3.setArrow(g.aF, [st.x, y, st.z], [-st.x, 0, -st.z], st.fly ? 0 : Math.min(1.2, .08 * F));
      v.label('v', 'tezlik (urinma)', [st.x + st.vx * .3, y + .1, st.z + st.vz * .3], 'sm'); v.label('F', st.fly ? null : 'markazga yo‘nalgan kuch', [st.x * .5, y + .1, st.z * .5], 'sm');
    },
    read(v) { const p = v.p; return [['F', 'Ipning taranglik kuchi F = mv²/r', p.m * p.v * p.v / p.r, 'N', 2], ['T', 'Bir aylanish vaqti 2πr/v', 2 * Math.PI * p.r / p.v, 's', 2], ['t', 'Vaqt', v.t, 's', 1]]; },
    meas: v => ({ F: v.p.m * v.p.v ** 2 / v.p.r }),
  };

  // =============== 8. Impuls: aravachalar to'qnashuvi ===============
  S.impuls = {
    title: 'Aravachalar to‘qnashuvi va impuls',
    tags: ['Ishqalanish hisobga olinmagan', 'Masshtab 1:1'],
    ctl: { m1: { l: '1-aravacha massasi', min: .5, max: 5, st: .5, u: 'kg', dp: 1 }, v1: { l: '1-aravacha tezligi', min: -3, max: 3, st: .5, u: 'm/s', dp: 1 }, m2: { l: '2-aravacha massasi', min: .5, max: 5, st: .5, u: 'kg', dp: 1 }, v2: { l: '2-aravacha tezligi', min: -3, max: 3, st: .5, u: 'm/s', dp: 1 }, tur: { l: 'To‘qnashuv', opts: ['Yopishib qoladi (noelastik)', 'Urilib qaytadi (elastik)'] } },
    def: { m1: 1, v1: 2, m2: 2, v2: 0, tur: 0, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [0, .3, 0], r: 4.6, th: .2, ph: 1.15 },
    W: .3,
    after(p) {
      if (p.tur === 0) { const u = (p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2); return [u, u]; }
      const M = p.m1 + p.m2; return [((p.m1 - p.m2) * p.v1 + 2 * p.m2 * p.v2) / M, ((p.m2 - p.m1) * p.v2 + 2 * p.m1 * p.v1) / M];
    },
    build(v) {
      const g = v.o;
      const tr = L3.box(5.2, .05, .4, 0x94a3b8, { metalness: .5 }); tr.position.y = .1; v.root.add(tr);
      g.c = [0x2563eb, 0xdc2626].map(col => { const q = new THREE.Group(); const b = L3.box(.3, .14, .2, col); b.position.y = .22; q.add(b); [-.1, .1].forEach(x => [-.08, .08].forEach(z => { const w = L3.wheel(.035, .02); w.position.set(x, .15, z); q.add(w); })); const tp = L3.box(.28, .01, .18, 0xcbd5e1, { metalness: .8, roughness: .25 }); tp.position.y = .295; q.add(tp); v.root.add(q); return q; });
    },
    reset(v) { const p = v.p; v.st = { x1: -1.2, x2: .4, u1: p.v1, u2: p.v2, hit: false }; if (p.v1 - p.v2 <= 0) v.st.never = true; },
    step(v, dt) {
      const st = v.st, W = S.impuls.W;
      st.x1 += st.u1 * dt; st.x2 += st.u2 * dt;
      if (!st.hit && st.x2 - st.x1 <= W) { st.hit = true; st.th = v.t; [st.u1, st.u2] = S.impuls.after(v.p); st.x1 = st.x2 - W; }
      if (Math.abs(st.x1) > 2.5 || Math.abs(st.x2) > 2.5 || v.t > 10) v.done = true;
    },
    draw(v) {
      const g = v.o, st = v.st, p = v.p;
      g.c[0].position.x = st.x1; g.c[1].position.x = st.x2;
      v.label('a', `${fmt(p.m1, 1)} kg · ${fmt(st.u1, 2)} m/s`, [st.x1, .45, 0], 'sm'); v.label('b', `${fmt(p.m2, 1)} kg · ${fmt(st.u2, 2)} m/s`, [st.x2, .45, 0], 'sm');
    },
    meas: v => ({ p: v.p.m1 * v.st.u1 + v.p.m2 * v.st.u2, u1: v.st.u1, u2: v.st.u2 }),
    truth: p => { p = Object.assign({}, S.impuls.def, p); const [u1, u2] = S.impuls.after(p); return { u1, u2, u: u1, p: p.m1 * u1 + p.m2 * u2 }; },
    read(v) {
      const p = v.p, st = v.st, P0 = p.m1 * p.v1 + p.m2 * p.v2;
      return [['p1', '1-aravacha impulsi m₁v₁', p.m1 * st.u1, 'kg·m/s', 2], ['p2', '2-aravacha impulsi m₂v₂', p.m2 * st.u2, 'kg·m/s', 2], ['P', 'Umumiy impuls (hozir)', p.m1 * st.u1 + p.m2 * st.u2, 'kg·m/s', 2], ['P0', 'Umumiy impuls (boshida)', P0, 'kg·m/s', 2], ['E', 'Kinetik energiya (hozir)', (p.m1 * st.u1 ** 2 + p.m2 * st.u2 ** 2) / 2, 'J', 2]];
    },
    status: v => v.st.never ? 'Aravachalar bir-biriga yaqinlashmaydi: 1-aravacha tezligi 2-sidan katta bo‘lsin.' : '',
    graph: { title: 'impuls p(t)', xl: 't, s', y: ['p₁', 'p₂', 'p₁+p₂'], dt: .04, ymax: () => 1 },
    gy: v => { const p = v.p, st = v.st; return [p.m1 * st.u1, p.m2 * st.u2, p.m1 * st.u1 + p.m2 * st.u2]; },
  };

  // =============== 9. Richag (momentlar) ===============
  S.richag = {
    title: 'Momentlar qoidasi: tayanchdagi balka',
    tags: ['Balka bir jinsli, o‘rtasidan tayangan', 'Kuchlar — yuklar og‘irligi'],
    ctl: { F1: { l: 'Chapdagi yuk F₁', min: 0, max: 10, st: .5, u: 'N', dp: 1 }, d1: { l: 'F₁ yelkasi d₁', min: .05, max: .5, st: .05, u: 'm', dp: 2 }, F2: { l: 'O‘ngdagi yuk F₂', min: 0, max: 10, st: .5, u: 'N', dp: 1 }, d2: { l: 'F₂ yelkasi d₂', min: .05, max: .5, st: .05, u: 'm', dp: 2 }, F3: { l: 'O‘ngdagi 2-yuk F₃', min: 0, max: 10, st: .5, u: 'N', dp: 1 }, d3: { l: 'F₃ yelkasi d₃', min: .05, max: .5, st: .05, u: 'm', dp: 2 } },
    def: { F1: 4, d1: .3, F2: 3, d2: .4, F3: 0, d3: .2, ochiq: 1 },
    cam: { t: [0, .6, 0], r: 2.6, th: 0, ph: 1.3 },
    mom: p => ({ acw: p.F1 * p.d1, cw: p.F2 * p.d2 + p.F3 * p.d3 }),
    build(v) {
      const g = v.o;
      const tri = new THREE.Mesh(new THREE.ConeGeometry(.1, .5, 3), L3.M(0x475569)); tri.position.y = .25; v.root.add(tri);
      g.beam = new THREE.Group(); g.beam.position.y = .52; v.root.add(g.beam);
      const bm = L3.box(1.1, .03, .06, 0xd4a373); g.beam.add(bm);
      const tex = L3.canvasTex(1024, 64, (c, W, H) => { c.fillStyle = '#d4a373'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3b2a12'; c.fillStyle = '#3b2a12'; c.font = 'bold 22px Inter'; c.textAlign = 'center'; for (let i = -10; i <= 10; i++) { const x = W / 2 + i * (W / 22); c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, i % 5 ? 22 : 36); c.stroke(); if (!(i % 5)) c.fillText(Math.abs(i * 5), x, 58); } });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .03), new THREE.MeshBasicMaterial({ map: tex })); pl.position.z = .031; g.beam.add(pl);
      g.w = [0, 1, 2].map(i => { const q = new THREE.Group(); q.str = L3.cyl(.003, .003, .2, 0xe5e7eb); q.str.position.y = -.1; q.add(q.str); q.m = L3.cyl(.04, .04, .08, [0x2563eb, 0xdc2626, 0x16a34a][i], { metalness: .4 }); q.m.position.y = -.24; q.add(q.m); g.beam.add(q); return q; });
    },
    draw(v) {
      const g = v.o, p = v.p, M = S.richag.mom(p), d = M.cw - M.acw;
      const ang = Math.abs(d) < 1e-6 ? 0 : -clamp(d * .25, -.22, .22) - Math.sign(d) * .04;
      g.beam.rotation.z = ang;
      [[p.F1, -p.d1], [p.F2, p.d2], [p.F3, p.d3]].forEach(([F, x], i) => { const q = g.w[i]; q.visible = F > 0; q.position.x = x; q.rotation.z = -ang; q.m.scale.set(1, .4 + F / 4, 1); });
      const lab = (i, F, x) => v.label('w' + i, F > 0 ? `${fmt(F, 1)} N` : null, [Math.cos(ang) * x, .52 + Math.sin(ang) * x - .35 - F / 40, .1], 'sm');
      lab(0, p.F1, -p.d1); lab(1, p.F2, p.d2); lab(2, p.F3, p.d3);
    },
    meas: v => S.richag.mom(v.p),
    truth: p => Object.assign({ d1: p.d1, d2: p.d2, d3: p.d3 }, S.richag.mom(Object.assign({}, S.richag.def, p))),
    read(v) { const M = S.richag.mom(v.p); return [['acw', 'Soat millariga teskari moment (chapda)', M.acw, 'N·m', 2], ['cw', 'Soat millari bo‘yicha moment (o‘ngda)', M.cw, 'N·m', 2], ['d', 'Farq', M.cw - M.acw, 'N·m', 2]]; },
    status: v => { const M = S.richag.mom(v.p), d = M.cw - M.acw; return Math.abs(d) < 1e-6 ? '<b>Muvozanat:</b> soat millari bo‘yicha va teskari momentlar teng.' : d > 0 ? 'Balka <b>o‘ngga</b> (soat millari bo‘yicha) buriladi.' : 'Balka <b>chapga</b> (soat millariga teskari) buriladi.'; },
  };

  // =============== 10. Ag'darilish va og'irlik markazi ===============
  S.agdarilish = {
    title: 'Og‘irlik markazi va ag‘darilish',
    tags: ['Og‘irlik chizig‘i — shartli tasvir', 'Sirpanish yo‘q deb olingan'],
    ctl: { th: { l: 'Taxta qiyaligi θ', min: 0, max: 60, st: 1, u: '°', dp: 0 }, w: { l: 'Asos eni', min: .1, max: .8, st: .05, u: 'm', dp: 2 }, hc: { l: 'Og‘irlik markazi balandligi', min: .1, max: .8, st: .05, u: 'm', dp: 2 } },
    def: { th: 10, w: .4, hc: .4, ochiq: 1 },
    cam: { t: [0, .5, 0], r: 3.4, th: .15, ph: 1.25 },
    crit: p => Math.atan(p.w / 2 / p.hc) / RAD,
    build(v) {
      const g = v.o;
      g.board = new THREE.Group(); v.root.add(g.board); g.board.position.set(-1, .05, 0);
      const bd = L3.box(2, .05, .8, L3.M(0xffffff, { map: L3.wood('#9a6a3c', 3), roughness: .7 })); bd.position.x = 1; g.board.add(bd);
      const hinge = L3.cyl(.04, .04, .8, 0x475569); hinge.rotation.x = Math.PI / 2; g.board.add(hinge);
      g.piv = new THREE.Group(); g.board.add(g.piv);
      g.box = L3.box(1, 1, .4, 0x0ea5e9, { transparent: true, opacity: .85 }); g.piv.add(g.box);
      g.cg = L3.sph(.03, 0xf43f5e); g.piv.add(g.cg);
      g.vl = L3.line([[0, 0, 0], [0, -1, 0]], 0xf43f5e, true); v.root.add(g.vl);
    },
    draw(v) {
      const g = v.o, p = v.p, th = p.th * RAD, tip = p.th > S.agdarilish.crit(p) + 1e-9;
      g.board.rotation.z = th;
      // quti pastki o'ng (pastki) burchagi taxtaning x = -0.3 nuqtasida
      g.piv.position.set(.7, .025, 0);
      g.box.scale.set(p.w, 2 * p.hc, 1); g.box.position.set(p.w / 2, p.hc, 0); g.cg.position.set(p.w / 2, p.hc, 0);
      g.piv.rotation.z = tip ? Math.min(1.35, (p.th - S.agdarilish.crit(p)) * RAD + .6) : 0; // ag'darilayotgan holat (pastki burchak atrofida)
      g.box.material.color.setHex(tip ? 0xf97316 : 0x0ea5e9);
      v.root.updateMatrixWorld(true);
      const wp = new THREE.Vector3(); g.cg.getWorldPosition(wp);
      g.vl.position.copy(wp); g.vl.scale.set(1, wp.y, 1);
      v.label('cg', 'og‘irlik markazi', [wp.x, wp.y + .08, wp.z], 'sm');
    },
    read(v) { const p = v.p, c = S.agdarilish.crit(p); return [['kr', 'Ag‘darilish burchagi θ_kr = arctg(eni/2 : balandlik)', c, '°', 1], ['th', 'Qiyalik θ', p.th, '°', 0]]; },
    meas: v => ({ kr: S.agdarilish.crit(v.p) }),
    status: v => v.p.th > S.agdarilish.crit(v.p) ? '<b>Ag‘dariladi:</b> og‘irlik markazidan o‘tgan vertikal chiziq tayanch yuzasidan tashqariga chiqdi.' : '<b>Turg‘un:</b> og‘irlik chizig‘i tayanch yuzasi ichidan o‘tadi; og‘irlik momenti jismni joyiga qaytaradi.',
  };

  // =============== 11. Prujina: Guk qonuni va proporsionallik chegarasi ===============
  S.prujina = {
    title: 'Prujinani cho‘zish',
    tags: ['Prujina massasi hisobga olinmagan', 'Chizg‘ich bo‘lim qiymati 1 mm'],
    ctl: { k: { l: 'Bikrlik k', min: 5, max: 80, st: 1, u: 'N/m', dp: 0 }, F: { l: 'Yuklanish F', min: 0, max: 10, st: .5, u: 'N', dp: 1 }, Fc: { l: 'Proporsionallik chegarasi', min: 2, max: 10, st: .5, u: 'N', dp: 1 } },
    def: { k: 25, F: 2, Fc: 6, L0: 25, ochiq: 1 },
    cam: { t: [0, 1.25, 0], r: 4.6, th: .25, ph: 1.4 },
    x: p => (p.F <= p.Fc ? p.F / p.k : p.Fc / p.k + 3 * (p.F - p.Fc) / p.k) * 100, // cm
    build(v) {
      const g = v.o;
      const st = L3.box(.06, 2.6, .06, 0x64748b); st.position.set(-.4, 1.3, 0); v.root.add(st);
      const arm = L3.box(.5, .05, .05, 0x64748b); arm.position.set(-.17, 2.55, 0); v.root.add(arm);
      g.sp = new THREE.Mesh(new THREE.BufferGeometry(), L3.M(0xd1d5db, { metalness: .8, roughness: .25 })); v.root.add(g.sp);
      g.hook = L3.cyl(.05, .05, .1, 0x1f2937); v.root.add(g.hook);
      g.ptr = L3.box(.14, .005, .01, 0xf43f5e); v.root.add(g.ptr);
      const tex = L3.canvasTex(128, 1024, (c, W, H) => { c.fillStyle = '#f5e7c4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3b2a12'; c.fillStyle = '#3b2a12'; c.font = 'bold 26px Inter'; for (let i = 0; i <= 600; i++) { const y = i * H / 600; if (i % 5 && i % 10) continue; c.lineWidth = i % 50 ? 1.5 : 3; c.beginPath(); c.moveTo(0, y); c.lineTo(i % 50 ? (i % 10 ? 20 : 34) : 55, y); c.stroke(); if (!(i % 100)) c.fillText(i / 10, 62, y + 10); } });
      const rl = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.0, .01), [0, 0, 0, 0, new THREE.MeshBasicMaterial({ map: tex }), 0].map(m => m || L3.M(0xf5e7c4)));
      rl.position.set(.12, 2.5 - 1.0, 0); v.root.add(rl);
    },
    draw(v) {
      const g = v.o, p = v.p, x = S.prujina.x(p), L = (p.L0 + x) / 100 * 2 / 2 * 1; // 1 m ↔ 2 birlik? (shkala 60 cm = 2 birlik)
      const k = 2 / 60, Lu = (p.L0 + x) * k, top = 2.5;
      const n = 18, pts = [];
      for (let i = 0; i <= n * 24; i++) { const f = i / (n * 24), a = f * n * Math.PI * 2; pts.push(new THREE.Vector3(-.17 + .06 * Math.cos(a), top - .05 - f * (Lu - .1), .06 * Math.sin(a))); }
      g.sp.geometry.dispose(); g.sp.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 24, .008, 6, false);
      const yb = top - Lu; g.hook.position.set(-.17, yb, 0); g.hook.scale.set(1, .5 + p.F / 3, 1); g.hook.position.y = yb - .05 - p.F / 60;
      g.ptr.position.set(-.03, yb, 0);
      v.label('F', `${fmt(p.F, 1)} N`, [-.17, yb - .25 - p.F / 30, 0], 'sm');
    },
    meas: v => ({ x: S.prujina.x(v.p) * 10, L: (v.p.L0 + S.prujina.x(v.p)) * 10, F: v.p.F }),
    truth: p => { p = Object.assign({}, S.prujina.def, p); const x = S.prujina.x(p); return { x, L: p.L0 + x, F: p.F }; },
    read(v) { const p = v.p, x = S.prujina.x(p); const r = [['F', 'Yuklanish F', p.F, 'N', 1]]; if (p.ochiq) r.push(['L', 'Prujina uzunligi', p.L0 + x, 'cm', 1], ['x', 'Cho‘zilish x', x, 'cm', 1], ['kk', 'F/x', x > 0 ? p.F / (x / 100) : null, 'N/m', 1]); return r; },
    status: v => v.p.F > v.p.Fc ? '<b>Proporsionallik chegarasidan o‘tildi:</b> cho‘zilish yuklanishga proporsional emas, prujina asl holiga to‘liq qaytmasligi mumkin.' : 'Cho‘zilish yuklanishga to‘g‘ri proporsional: <i>F = kx</i>.',
    graph: { title: 'F(x)', xl: 'x, cm', y: ['F, N'], xmax: v => Math.max(S.prujina.x(Object.assign({}, v.p, { F: 10 })), 1), ymax: () => 10, extra(v, c, X, Y) {
      const p = v.p; c.strokeStyle = '#22d3ee'; c.lineWidth = 2.2; c.beginPath();
      for (let F = 0; F <= 10.001; F += .25) { const x = S.prujina.x(Object.assign({}, p, { F })); F ? c.lineTo(X(x), Y(F)) : c.moveTo(X(x), Y(F)); } c.stroke();
      const x = S.prujina.x(p); c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(X(x), Y(p.F), 6, 0, 7); c.fill();
      c.setLineDash([5, 4]); c.strokeStyle = '#fbbf24'; c.beginPath(); c.moveTo(X(S.prujina.x(Object.assign({}, p, { F: p.Fc }))), Y(0)); c.lineTo(X(S.prujina.x(Object.assign({}, p, { F: p.Fc }))), Y(10)); c.stroke(); c.setLineDash([]);
    } },
    gy: v => [v.p.F],
    inset(v, c, W, Hh) { const L = v.p.L0 + S.prujina.x(v.p), lo = Math.floor(L) - 1; insetScale(c, W, Hh, L, lo, lo + 3, .1, 1, 'cm', { cap: 'Ko‘rsatkich chizg‘ichda yaqindan (bo‘lim qiymati 1 mm)' }); },
  };

  // =============== 12. Bosim: qattiq jism va suyuqlik ===============
  const YUZ = [['eng katta yog‘i 20 × 10 cm', .02], ['o‘rta yog‘i 20 × 6,5 cm', .013], ['eng kichik yog‘i 10 × 6,5 cm', .0065]];
  const SUY = [['suv', 1000, 0x3b82f6], ['sho‘r suv', 1030, 0x0ea5e9], ['o‘simlik moyi', 920, 0xfacc15], ['simob', 13600, 0xcbd5e1]];
  S.bosim = {
    title: 'Bosim',
    tags: v => v.p.rej ? ['Atmosfera bosimi alohida hisobga olinadi', 'g = 9,8 N/kg'] : ['Botish chuqurligi bosimga proporsional deb olingan', 'g = 9,8 N/kg'],
    ctl: { rej: { l: 'Rejim', opts: ['Qattiq jism: g‘isht qumda', 'Suyuqlik: chuqurlik bo‘yicha bosim'] }, m: { l: 'G‘isht massasi', min: 1, max: 6, st: .5, u: 'kg', dp: 1 }, yuz: { l: 'Tayanch yog‘i', opts: YUZ.map(y => y[0]) }, suy: { l: 'Suyuqlik', opts: SUY.map(s => s[0] + ' (' + s[1] + ' kg/m³)') }, hc: { l: 'Chuqurlik h', min: 0, max: 2, st: .05, u: 'm', dp: 2 }, atm: { l: 'Atmosfera bosimi', opts: ['Hisobga olinmaydi', 'Qo‘shiladi (100 kPa)'] } },
    def: { rej: 0, m: 2.5, yuz: 0, suy: 0, hc: .8, atm: 0, ochiq: 1 },
    cam: p => p.rej ? { t: [0, 1.1, 0], r: 4.6, th: .4, ph: 1.25 } : { t: [0, .7, 0], r: 3.6, th: .4, ph: 1.15 },
    p: p => p.rej ? SUY[p.suy][1] * G * p.hc + (p.atm ? 1e5 : 0) : p.m * G / YUZ[p.yuz][1],
    build(v) {
      const g = v.o;
      const sand = g.sand = L3.box(1.6, .3, 1, 0xe9c46a, { roughness: 1 }); sand.position.y = .15; v.root.add(sand);
      g.br = L3.box(1, 1, 1, L3.M(0xffffff, { map: L3.canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#b4532a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const r = (i * 7919) % 997 / 997; x.fillStyle = `rgba(${r > .5 ? '70,25,10' : '235,160,110'},${.08 + r * .18})`; x.fillRect((i * 37) % w, (i * 53) % h, 2 + (i % 3), 2); } }), roughness: .95 })); v.root.add(g.br);
      const tk = g.tk = new THREE.Group(); v.root.add(tk);
      const gl = L3.box(1, 2.2, .8, glass()); gl.position.y = 1.1; tk.add(gl);
      g.liq = L3.box(.98, 2, .78, water()); g.liq.position.y = 1; tk.add(g.liq);
      g.probe = L3.cyl(.05, .05, .02, 0x111827); tk.add(g.probe);
      g.tube = L3.cyl(.008, .008, 1, 0x111827); tk.add(g.tube);
    },
    draw(v) {
      const g = v.o, p = v.p;
      show(g.sand, !p.rej); show(g.br, !p.rej); show(g.tk, p.rej);
      if (!p.rej) {
        const dims = [[.2, .065, .1], [.2, .1, .065], [.1, .2, .065]][p.yuz].map(x => x * 4);
        const sink = Math.min(.25, S.bosim.p(p) / 1e5 * .25);
        g.br.scale.set(dims[0], dims[1], dims[2]); g.br.position.y = .3 + dims[1] / 2 - sink;
        v.label('b', `botish ≈ ${fmt(sink / 4 * 1000, 0)} mm`, [0, .3 + dims[1] + .05 - sink, 0], 'sm');
      } else {
        g.liq.material.color.setHex(SUY[p.suy][2]);
        const y = 2 - p.hc; g.probe.position.set(0, y, 0); g.tube.scale.set(1, p.hc + .3, 1); g.tube.position.set(0, y + (p.hc + .3) / 2, 0);
        v.label('b', `h = ${fmt(p.hc, 2)} m`, [.6, y, 0], 'sm');
      }
    },
    meas: v => ({ p: S.bosim.p(v.p) }),
    read(v) {
      const p = v.p, P = S.bosim.p(p);
      return p.rej ? [['h', 'Chuqurlik h', p.hc, 'm', 2], ['rho', 'Zichlik ρ', SUY[p.suy][1], 'kg/m³', 0], ['p', 'Bosim p = ρgh' + (p.atm ? ' + p_atm' : ''), P, 'Pa', 0], ['pk', 'kilopaskalda', P / 1000, 'kPa', 2]]
        : [['F', 'Bosim kuchi F = mg', p.m * G, 'N', 1], ['A', 'Tayanch yuzasi A', YUZ[p.yuz][1], 'm²', 4], ['p', 'Bosim p = F/A', P, 'Pa', 0], ['pk', 'kilopaskalda', P / 1000, 'kPa', 2]];
    },
  };

  // =============== 13. Energiya: qiyalikdagi sharcha ===============
  S.energiya = {
    title: 'Energiyaning aylanishi: qiyalikdagi sharcha',
    tags: ['Sharcha nuqta deb olingan (aylanish energiyasi yo‘q)', 'g = 9,8 N/kg'],
    ctl: { h: { l: 'Boshlang‘ich balandlik h', min: .5, max: 3, st: .1, u: 'm', dp: 1 }, m: { l: 'Massa m', min: .1, max: 5, st: .1, u: 'kg', dp: 1 }, loss: { l: 'Ishqalanishdagi isrof (butun yo‘lda)', min: 0, max: 50, st: 5, u: '%', dp: 0 } },
    def: { h: 2, m: 1, loss: 0, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [-.2, 1.65, 0], r: 7, th: .1, ph: 1.3 },
    path(p, s) { // s: 0..1 egri qiyalik, 1..2 tekis qism
      const X0 = -2.4, Lx = 2.4, Lf = 2;
      if (s <= 1) { const x = X0 + s * Lx; const y = p.h * (1 - (3 * s * s - 2 * s * s * s)); return [x, y]; }
      return [X0 + Lx + (s - 1) * Lf, 0];
    },
    build(v) {
      const g = v.o; g.ball = L3.sph(.1, 0xf43f5e); v.root.add(g.ball); g.tr = new THREE.Group(); v.root.add(g.tr);
    },
    reset(v) {
      const g = v.o, p = v.p; if (g.tr) { while (g.tr.children.length) g.tr.remove(g.tr.children[0]); const pts = []; for (let i = 0; i <= 100; i++) { const [x, y] = S.energiya.path(p, i / 50); pts.push([x, y, 0]); } g.tr.add(L3.line(pts, 0xe5e7eb)); for (let i = 0; i < 100; i += 4) { const [x, y] = S.energiya.path(p, i / 50); const pl = L3.box(.04, Math.max(.02, y), .04, 0x64748b); pl.position.set(x, y / 2, -.12); g.tr.add(pl); } }
      v.st = { s: 0, len: 0, v: 0, Ep: p.m * G * p.h, Ek: 0, Q: 0 };
      // yo'l uzunligi (isrofni uzunlik bo'yicha taqsimlash uchun)
      let L = 0, prev = S.energiya.path(p, 0); for (let i = 1; i <= 400; i++) { const q = S.energiya.path(p, i / 200); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; } v.st.L = L;
    },
    step(v, dt) {
      const p = v.p, st = v.st, E0 = p.m * G * p.h;
      const ds = Math.max(st.v, .05) * dt; // yo'l bo'ylab
      // s parametrini yo'l uzunligi bo'yicha oldinga surish
      let s = st.s, rem = ds, prev = S.energiya.path(p, s);
      while (rem > 0 && s < 2) { const s2 = Math.min(2, s + .002), q = S.energiya.path(p, s2), d = Math.hypot(q[0] - prev[0], q[1] - prev[1]); if (d > rem) { s += (s2 - s) * rem / d; rem = 0; } else { rem -= d; s = s2; prev = q; } }
      st.len += ds; st.s = s;
      const y = S.energiya.path(p, s)[1];
      st.Q = E0 * p.loss / 100 * Math.min(1, st.len / st.L); st.Ep = p.m * G * y; st.Ek = Math.max(0, E0 - st.Ep - st.Q); st.v = Math.sqrt(2 * st.Ek / p.m);
      if (s >= 2) v.done = true;
    },
    draw(v) { const [x, y] = S.energiya.path(v.p, v.st.s); v.o.ball.position.set(x, y + .1, 0); v.label('v', `v = ${fmt(v.st.v, 2)} m/s`, [x, y + .35, 0], 'sm'); },
    meas: v => ({ v: v.st.v, Ek: v.st.Ek, Ep: v.st.Ep }),
    truth: p => { p = Object.assign({}, S.energiya.def, p); const Ek = p.m * G * p.h * (1 - p.loss / 100); return { v: Math.sqrt(2 * Ek / p.m), Ek, Ep: p.m * G * p.h }; }, // pastki tekis qismdagi qiymatlar
    read(v) { const st = v.st; return [['Ep', 'Potensial energiya mgh', st.Ep, 'J', 1], ['Ek', 'Kinetik energiya mv²/2', st.Ek, 'J', 1], ['Q', 'Issiqlikka (isrof)', st.Q, 'J', 1], ['E', 'Jami', st.Ep + st.Ek + st.Q, 'J', 1], ['v', 'Tezlik', st.v, 'm/s', 2]]; },
    graph: { title: 'energiya E(t)', xl: 't, s', y: ['Ep, J', 'Ek, J', 'Q, J'], dt: .04, ymax: v => v.p.m * G * v.p.h },
    gy: v => [v.st.Ep, v.st.Ek, v.st.Q],
    inset(v, c, W, Hh) { sankey(c, W, Hh, v.p.m * G * v.p.h, [['kinetik', v.st.Ek, '#f472b6'], ['potensial', v.st.Ep, '#22d3ee'], ['issiqlik', v.st.Q, '#fbbf24']], 'potensial energiya (boshida)'); },
    insetLabel: 'Energiya oqimi (Sankey) diagrammasi',
  };
  // Sankey (energiya oqimi) — strelka kengligi energiyaga proporsional
  function sankey(c, W, Hh, E0, outs, inName) {
    c.fillStyle = dark() ? '#0f1b30' : '#f8fafc'; c.fillRect(0, 0, W, Hh);
    const ink = dark() ? '#e5edf7' : '#0f172a', sc = (Hh - 60) / Math.max(E0, 1e-9), x0 = 20, xm = 190;
    c.fillStyle = '#64748b'; c.fillRect(x0, 30, xm - x0, E0 * sc);
    c.fillStyle = ink; c.font = '13px Inter, sans-serif'; c.textAlign = 'left'; c.fillText(A(`${inName}: ${fmt(E0, 1)}`), x0, 22);
    let y = 30;
    outs.forEach(([n, e, col], i) => {
      const hh = Math.max(0, e * sc); if (hh < .5) return;
      const y2 = 30 + i * ((Hh - 40) / outs.length) + 0;
      c.fillStyle = col; c.beginPath(); c.moveTo(xm, y); c.bezierCurveTo(xm + 80, y, xm + 80, y2, xm + 160, y2); c.lineTo(xm + 160, y2 + hh); c.bezierCurveTo(xm + 80, y2 + hh, xm + 80, y + hh, xm, y + hh); c.closePath(); c.globalAlpha = .85; c.fill(); c.globalAlpha = 1;
      c.fillStyle = ink; c.fillText(A(`${n}: ${fmt(e, 1)} (${fmt(e / E0 * 100, 0)} %)`), xm + 168, y2 + Math.max(10, hh / 2 + 4));
      y += hh;
    });
  }
  L3.sankey = sankey;

  // =============== 14. Quyosh paneli ===============
  S.quyosh = {
    title: 'Quyosh paneli',
    tags: ['Quyosh nurlanishi 1000 W/m² (tik tushganda)', 'Quyosh nurlari — shartli tasvir'],
    ctl: { al: { l: 'Quyosh balandligi', min: 5, max: 90, st: 1, u: '°', dp: 0 }, be: { l: 'Panel qiyaligi', min: 0, max: 90, st: 1, u: '°', dp: 0 }, S: { l: 'Panel yuzasi', min: .5, max: 4, st: .1, u: 'm²', dp: 1 }, eta: { l: 'Panel FIK', min: 5, max: 30, st: 1, u: '%', dp: 0 } },
    def: { al: 50, be: 30, S: 1.6, eta: 20, ochiq: 1 },
    cam: { t: [0, .8, 0], r: 5, th: .9, ph: 1.15 },
    calc(p) { const i = Math.abs(90 - p.al - p.be); const c = Math.max(0, Math.cos(i * RAD)); const Pin = 1000 * p.S * c; return { i, Pin, Pel: Pin * p.eta / 100 }; },
    build(v) {
      const g = v.o;
      g.pan = new THREE.Group(); v.root.add(g.pan); g.pan.position.y = .5;
      // panel: 6×10 kremniy element, kumushrang shinalar, alyumin rama; orqasida tayanch va sharnir
      const cells = L3.canvasTex(384, 640, (x, w, h) => { x.fillStyle = '#d8dee6'; x.fillRect(0, 0, w, h); const cw = w / 6, ch = h / 10;
        for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) { const gr = x.createLinearGradient(i * cw, j * ch, (i + 1) * cw, (j + 1) * ch); gr.addColorStop(0, '#1b2f63'); gr.addColorStop(.5, '#0f1f4a'); gr.addColorStop(1, '#22397a'); x.fillStyle = gr; x.fillRect(i * cw + 3, j * ch + 3, cw - 6, ch - 6);
          x.fillStyle = 'rgba(200,210,225,.75)'; for (let k = 1; k <= 2; k++) x.fillRect(i * cw + cw * k / 3 - 1, j * ch + 3, 2, ch - 6); x.fillStyle = 'rgba(160,175,200,.25)'; for (let k = 1; k < 12; k++) x.fillRect(i * cw + 3, j * ch + ch * k / 12, cw - 6, 1); } });
      g.pl = new THREE.Group(); g.pan.add(g.pl);
      const face = new THREE.Mesh(new THREE.BoxGeometry(1, .03, 1), [0, 0, L3.M(0xffffff, { map: cells, metalness: .5, roughness: .18 }), 0, 0, 0].map(m => m || L3.M(0x9aa5b1, { metalness: .7 }))); face.castShadow = true;
      g.pl.add(face);
      const fr = L3.M(0xc0c8d2, { metalness: .85, roughness: .3 });
      [[1.04, .05, .04, 0, .52], [1.04, .05, .04, 0, -.52], [.04, .05, 1, .52, 0], [.04, .05, 1, -.52, 0]].forEach(([w, hh, d, x, z]) => { const b = L3.box(w, hh, d, fr); b.position.set(x, .01, z); g.pl.add(b); });
      const hinge = L3.cyl(.035, .035, .5, 0x475569, { metalness: .7 }); hinge.rotation.z = Math.PI / 2; g.pan.add(hinge);
      const leg = L3.cyl(.035, .045, .5, 0x64748b, { metalness: .7, roughness: .35 }); leg.position.y = .25; v.root.add(leg);
      const foot = L3.box(.5, .05, .5, 0x9ca3af, { roughness: .95 }); foot.position.y = .025; v.root.add(foot);
      const jb = L3.box(.12, .12, .08, 0x111827); jb.position.set(0, .3, .05); v.root.add(jb);
      v.root.add(L3.line([[0, .3, .09], [.3, .05, .4], [.6, .02, .5]], 0x111827));
      g.sun = L3.sph(.25, 0xfde047, { emissive: 0xfacc15, emissiveIntensity: 1 }); v.root.add(g.sun);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: L3.canvasTex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,170,.95)'); gr.addColorStop(.4, 'rgba(253,200,60,.35)'); gr.addColorStop(1, 'rgba(253,200,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false })); glow.scale.set(1.4, 1.4, 1); g.sun.add(glow);
      g.rays = [0, 1, 2].map(() => { const a = L3.arrow(0xfacc15); v.root.add(a); return a; });
    },
    draw(v) {
      const g = v.o, p = v.p, s = Math.sqrt(p.S), al = p.al * RAD;
      g.pl.scale.set(s, 1, s); g.pan.rotation.x = -p.be * RAD;
      const d = [0, Math.sin(al), -Math.cos(al)]; g.sun.position.set(0, .5 + d[1] * 3.2, d[2] * 3.2);
      g.rays.forEach((a, i) => { const o = (i - 1) * .35 * s; L3.setArrow(a, [o, .5 + d[1] * 2.2, d[2] * 2.2], [0, -d[1], -d[2]], 1.9); });
    },
    read(v) { const r = S.quyosh.calc(v.p); return [['i', 'Nur va panel normali orasidagi burchak', r.i, '°', 0], ['Pin', 'Panelga tushayotgan quvvat', r.Pin, 'W', 0], ['Pel', 'Elektr quvvat (foydali)', r.Pel, 'W', 0], ['Q', 'Issiqlikka', r.Pin - r.Pel, 'W', 0], ['E', '1 soatda elektr energiya', r.Pel * 3600 / 1e6, 'MJ', 2]]; },
    meas: v => S.quyosh.calc(v.p),
    inset(v, c, W, Hh) { const r = S.quyosh.calc(v.p); sankey(c, W, Hh, Math.max(r.Pin, 1e-6), [['elektr', r.Pel, '#22d3ee'], ['issiqlik (isrof)', r.Pin - r.Pel, '#fbbf24']], 'Quyosh nuri, W'); },
    insetLabel: 'Panel uchun energiya oqimi (Sankey) diagrammasi',
  };

  // =============== 15. Kran: ish va quvvat ===============
  S.kran = {
    title: 'Kran yukni ko‘taradi: ish va quvvat',
    tags: ['Yuk tekis (o‘zgarmas tezlikda) ko‘tariladi', 'g = 9,8 N/kg', 'Masshtab o‘zgartirilgan'],
    ctl: { m: { l: 'Yuk massasi', min: 50, max: 1000, st: 50, u: 'kg', dp: 0 }, h: { l: 'Ko‘tarish balandligi', min: 1, max: 12, st: .5, u: 'm', dp: 1 }, v: { l: 'Ko‘tarish tezligi', min: .1, max: 2, st: .1, u: 'm/s', dp: 1 }, eta: { l: 'Dvigatel FIK', min: 30, max: 100, st: 5, u: '%', dp: 0 } },
    def: { m: 200, h: 6, v: .5, eta: 80, ochiq: 1 },
    dyn: true, autoplay: true,
    cam: { t: [-.7, 2.9, 0], r: 10.5, th: .5, ph: 1.25 },
    build(v) {
      const g = v.o;
      // minorali kran: beton poydevor, fermali minora, kabina, strela, qarshi yuk, trolley, ilgak bloki
      const Y = 0xf5b50a, yel = L3.M(Y, { metalness: .35, roughness: .45 });
      const fd = L3.box(1, .2, 1, 0x9ca3af, { roughness: .95 }); fd.position.set(-1.5, .1, 0); v.root.add(fd);
      v.root.add(L3.truss([-1.5, .2, 0], 'y', 4.5, .36, 9, .018, yel));
      const ring = L3.cyl(.3, .3, .1, 0x374151, { metalness: .6 }); ring.position.set(-1.5, 4.75, 0); v.root.add(ring);
      const cab = L3.box(.36, .32, .34, L3.M(0xffffff, { map: L3.canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#f5b50a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e3a5f'; x.fillRect(12, 14, w - 24, h * .5); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(16, 18, 18, h * .45); }) }));
      cab.position.set(-1.5, 4.95, .36); v.root.add(cab);
      v.root.add(L3.truss([-1.35, 5.0, 0], 'x', 2.9, .26, 10, .014, yel)); // strela
      v.root.add(L3.truss([-3.0, 5.0, 0], 'x', 1.35, .26, 4, .014, yel)); // qarshi strela
      [0, 1, 2].forEach(i => { const cw = L3.box(.22, .5, .34, 0xb6b0a5, { roughness: 1 }); cw.position.set(-2.85 + i * .24, 4.75, 0); v.root.add(cw); });
      const ap = L3.rods([[[-1.68, 5.13, -.13], [-1.5, 6.0, 0]], [[-1.32, 5.13, -.13], [-1.5, 6.0, 0]], [[-1.68, 5.13, .13], [-1.5, 6.0, 0]], [[-1.32, 5.13, .13], [-1.5, 6.0, 0]]], .02, yel); v.root.add(ap);
      v.root.add(L3.line([[1.5, 5.13, 0], [-1.5, 6.0, 0], [-3.0, 5.13, 0]], 0x334155));
      const sign = L3.box(.02, .22, .9, L3.M(0xffffff, { map: L3.canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#1e3a5f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 36px Inter, Arial'; x.textAlign = 'center'; x.fillText('FIZIKA-7', w / 2, 45); }) }));
      sign.rotation.y = Math.PI / 2; sign.position.set(-2.2, 5.25, .14); v.root.add(sign);
      const trl = L3.box(.3, .08, .3, 0x374151, { metalness: .6 }); trl.position.set(1, 4.83, 0); v.root.add(trl);
      g.rope = L3.cyl(.012, .012, 1, 0x111827, { metalness: .5 }); v.root.add(g.rope);
      g.hook = new THREE.Group(); v.root.add(g.hook);
      const hb = L3.box(.14, .16, .08, Y); hb.position.y = .2; g.hook.add(hb);
      const hk = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 8, 16, Math.PI * 1.5), L3.M(0x4b5563, { metalness: .8, roughness: .3 })); hk.position.y = .08; hk.rotation.z = Math.PI / 2; g.hook.add(hk);
      [[-.27, -.27], [.27, -.27], [.27, .27], [-.27, .27]].forEach(([x, z]) => g.hook.add(L3.line([[0, .06, 0], [x, -.05, z]], 0x1f2937)));
      g.load = L3.box(.6, .4, .6, L3.M(0xffffff, { map: L3.wood('#b07a43', 4), roughness: .85 })); v.root.add(g.load);
      [-.18, .18].forEach(x => { const st = L3.box(.05, .41, .61, 0x7c4a1e, { roughness: .9 }); st.position.x = x; g.load.add(st); });
    },
    reset(v) { v.st = { y: 0 }; },
    step(v, dt) { const st = v.st; st.y = Math.min(v.p.h, st.y + v.p.v * dt); if (st.y >= v.p.h) v.done = true; },
    draw(v) { const g = v.o, y = v.st.y / 12 * 4.2 + .2; g.load.position.set(1, y, 0); g.hook.position.set(1, y + .25, 0); g.rope.scale.set(1, 4.8 - y - .53, 1); g.rope.position.set(1, (4.8 + y + .53) / 2, 0); v.label('y', `h = ${fmt(v.st.y, 1)} m`, [1.5, y, 0], 'sm'); },
    meas: v => ({ W: v.p.m * G * v.st.y, t: v.t, P: v.p.m * G * v.p.v }),
    truth: p => { p = Object.assign({}, S.kran.def, p); return { t: p.h / p.v, y: p.h, W: p.m * G * p.h, P: p.m * G * p.v }; }, // yuk h ga yetgandagi qiymatlar
    read(v) { const p = v.p, st = v.st, P = p.m * G * p.v; return [['t', 'Vaqt', v.t, 's', 1], ['y', 'Balandlik', st.y, 'm', 2], ['F', 'Ko‘tarish kuchi F = mg', p.m * G, 'N', 0], ['W', 'Bajarilgan ish W = Fh', p.m * G * st.y, 'J', 0], ['P', 'Foydali quvvat P = W/t', P, 'W', 0], ['Pm', 'Dvigatel iste’mol quvvati P/FIK', P / (p.eta / 100), 'W', 0]]; },
    graph: { title: 'W(t)', xl: 't, s', y: ['W, kJ'], dt: .05, ymax: v => v.p.m * G * v.p.h / 1000 },
    gy: v => [v.p.m * G * v.st.y / 1000],
  };

  // =============== 16. Vektorlarni qo'shish ===============
  S.vektor = {
    title: 'Kuchlarni qo‘shish (yuqoridan ko‘rinish)',
    tags: ['Strelkalar masshtabda: 1 N = 0,1 birlik', 'Parallelogramm usuli'],
    ctl: { F1: { l: 'F₁', min: 0, max: 20, st: 1, u: 'N', dp: 0 }, F2: { l: 'F₂', min: 0, max: 20, st: 1, u: 'N', dp: 0 }, al: { l: 'Kuchlar orasidagi burchak', min: 0, max: 180, st: 5, u: '°', dp: 0 } },
    def: { F1: 7, F2: 10, al: 90, ochiq: 1 },
    cam: { t: [0, 0, 0], r: 6, th: 0, ph: .2 },
    R: p => { const a = p.al * RAD, x = p.F1 + p.F2 * Math.cos(a), y = p.F2 * Math.sin(a); return { R: Math.hypot(x, y), dir: Math.atan2(y, x) / RAD, x, y }; },
    build(v) { const g = v.o; g.p = L3.cyl(.15, .15, .1, 0x94a3b8); g.p.position.y = .05; v.root.add(g.p); g.a1 = L3.arrow(0x22c55e); g.a2 = L3.arrow(0xf59e0b); g.aR = L3.arrow(0xf43f5e); v.root.add(g.a1, g.a2, g.aR); g.l1 = L3.line([[0, 0, 0], [1, 0, 0]], 0x64748b, true); g.l2 = L3.line([[0, 0, 0], [1, 0, 0]], 0x64748b, true); v.root.add(g.l1, g.l2); },
    draw(v) {
      const g = v.o, p = v.p, k = .1, a = p.al * RAD, r = S.vektor.R(p), y = .12;
      L3.setArrow(g.a1, [0, y, 0], [1, 0, 0], p.F1 * k); L3.setArrow(g.a2, [0, y, 0], [Math.cos(a), 0, -Math.sin(a)], p.F2 * k); L3.setArrow(g.aR, [0, y, 0], [r.x, 0, -r.y], r.R * k);
      const e1 = [p.F1 * k, y, 0], e2 = [p.F2 * k * Math.cos(a), y, -p.F2 * k * Math.sin(a)], e = [r.x * k, y, -r.y * k];
      g.l1.geometry.setFromPoints([new THREE.Vector3(...e1), new THREE.Vector3(...e)]); g.l1.computeLineDistances();
      g.l2.geometry.setFromPoints([new THREE.Vector3(...e2), new THREE.Vector3(...e)]); g.l2.computeLineDistances();
      v.label('1', `F₁ = ${p.F1} N`, e1, 'sm'); v.label('2', `F₂ = ${p.F2} N`, e2, 'sm'); v.label('R', `R = ${fmt(r.R, 1)} N`, e, 'sm');
    },
    meas: v => S.vektor.R(v.p),
    read(v) { const r = S.vektor.R(v.p); return [['R', 'Natijaviy kuch R', r.R, 'N', 2], ['dir', 'F₁ yo‘nalishiga nisbatan burchak', r.dir, '°', 1]]; },
  };
})();
