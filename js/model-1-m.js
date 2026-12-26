/* 1-bob masalalari (masala-1-1 … 1-3) uchun sahnalar. Umumiy dvigatel: js/m3d.js. O‘lchamlar metrda, P dagi uzunlik cm, hajm cm³, massa g, zichlik kg/m³ da.
   1-bobning tasdiqlangan modellari (model-olchash/zichlik/vaqt.js) alohida dvigatelda, ularga tegilmaydi. */
(() => {
  'use strict';
  const K = window.K3, { f, U, V3, PI, at, grp, box } = K, G = 9.81, no = () => '';
  // har sahna masala ochilganda o‘z sonlari bilan qayta quriladi (fresh)
  const sahna = (k, t, P, o) => ({ ...k, name: t, kick: t, title: t, text: t, fml: [''], env: 'lab', cam: [0, .1, 0, .7, .3, 1.3], sh: 1, fresh: 1, h: .005, P, ctl: [], hud: no, ...o });
  // mm bo‘linmali chizg‘ich (uzunligi L cm), noli x = 0, bo‘linmalari +z chetida
  const chizgich = L => {
    const t = K.canvasTex(4096, Math.round(4096 * 3 / L), (x, W, H) => { x.fillStyle = '#f2dfae'; x.fillRect(0, 0, W, H); x.fillStyle = '#17171c'; const q = W / L; for (let i = 0; i <= L * 10; i++) { const l = i % 10 === 0 ? .42 : i % 5 === 0 ? .32 : .2; x.fillRect(i * q / 10 - 1.5, 0, 3, H * l); } x.font = `600 ${Math.round(q * .5)}px Inter,Arial`; for (let i = 0; i <= L; i++) { x.textAlign = i === 0 ? 'left' : i === L ? 'right' : 'center'; x.fillText(i, i * q + (i === 0 ? 5 : i === L ? -5 : 0), H * .78); } });
    const s = K.std(0xd9c48e), m = K.cast(new THREE.Mesh(new THREE.BoxGeometry(L / 100, .003, .03), [s, s, K.std(0xffffff, { map: t }), s, s, s])); return grp(at(m, L / 200, .0015, 0));
  };
  // suyuqlik materiali
  const suv = (c = 0x4aa8d8, o = .55) => K.glass(o, c);

  /* 1. Chizg‘ich bilan o‘lchash: qalam, tangalar ustuni, quti (akvarium) */
  const olchov = sahna({ key: 'olchov' }, ['Uzunlik va hajm', 'Длина и объём', 'Length and volume'], { k: 'qalam', L: 10, x0: 0, n: 10, a: 10, b: 10, c: 10, suv: 0 }, {
    go: false,
    build(s, g) {
      const P = s.P; g.add(K.table(1.6, .9));
      if (P.k === 'qalam') {
        const R = chizgich(20), L = P.L / 100, p = grp(), y = K.std(0xf2b705, { roughness: .35 }), ink = .02; at(R, -.1, 0, .02); g.add(R); s.cam = [0, .005, .01, .25, 0, .7];
        const b = K.cyl(.0036, .0036, L - ink - .012, y, 6); b.rotation.z = PI / 2; at(b, (L - ink - .012) / 2 + .012, 0, 0); const e = K.cyl(.0036, .0036, .012, K.std(0xe58a96), 18); e.rotation.z = PI / 2; at(e, .006, 0, 0);
        const w = K.cyl(.0009, .0036, ink * .8, K.std(0xe3c08e), 18); w.rotation.z = -PI / 2; at(w, L - ink + ink * .4, 0, 0); const t = K.cyl(.0001, .0009, ink * .2, K.std(0x22242a), 12); t.rotation.z = -PI / 2; at(t, L - ink * .1, 0, 0);
        p.add(b, e, w, t); at(p, -.1 + P.x0 / 100, .0066, -.002 + .004); at(R, -.1, 0, .0235); g.add(p); s.A = [-.1 + P.x0 / 100, -.1 + P.x0 / 100 + L];
      } else if (P.k === 'tanga') {
        const d = P.L / 100 / P.n, m = [K.metal(0xd9b45b, .3), K.metal(0xc4cad3, .28)]; for (let i = 0; i < P.n; i++) { const c = K.cyl(.0118, .0118, d * .93, m[i % 2], 48); at(c, K.rnd(-.0006, .0006), d * (i + .5), K.rnd(-.0006, .0006)); g.add(c); }
        const R = chizgich(10), u = grp(R); R.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 1, 0), V3(0, 0, 1), V3(1, 0, 0))); at(u, .029, 0, -.002); g.add(u, at(box(.04, .012, .02, K.std(0x334155)), .029, .006, -.013)); [-.05, -.085].forEach((x, i) => { const c = K.cyl(.0118, .0118, d * .93, m[i], 48); at(c, x, d / 2, .03 + i * .01); g.add(c); }); s.cam = [.012, P.L / 200 + .006, 0, .17, .06, 1.42];
      } else {
        const a = P.a / 100, b = P.b / 100, c = P.c / 100; if (P.suv) {
          const H = c * P.suv, gl = K.glass(.2), e = K.std(0x1f2937); [[a, H, .004, 0, b / 2], [a, H, .004, 0, -b / 2], [.004, H, b, a / 2, 0], [.004, H, b, -a / 2, 0]].forEach(([x, y, z, X, Z]) => { const q = box(x, y, z, gl); q.castShadow = false; at(q, X, H / 2, Z); g.add(q); });
          [[a + .012, .012, .012, 0, b / 2], [a + .012, .012, .012, 0, -b / 2], [.012, .012, b, a / 2, 0], [.012, .012, b, -a / 2, 0]].forEach(([x, y, z, X, Z]) => [.006, H].forEach(Y => g.add(at(box(x, y, z, e), X, Y, Z)))); const w = box(a - .006, c - .006, b - .006, suv()); w.castShadow = false; at(w, 0, c / 2 + .003, 0); g.add(w);
          if (c > .1) { const sd = box(a - .01, .012, b - .01, K.std(0xd8c39a, { roughness: 1 })); at(sd, 0, .008, 0); g.add(sd); for (let i = 0; i < 9; i++) { const l = K.lathe([[.001, 0], [.006, .03], [.004, .08], [.001, .1 + K.rnd(0, .06)]], K.std(0x3f8f46, { side: THREE.DoubleSide })); l.scale.z = .3; l.rotation.z = K.rnd(-.25, .25); at(l, K.rnd(-a * .42, a * .42), .01, K.rnd(-b * .35, b * .1)); g.add(l); } }
        } else { const pc = K.std(P.col || 0xf8fafc, { roughness: .5 }); g.add(at(box(a, c, b, pc), 0, c / 2, 0)); if (P.sut) { g.add(at(box(a * 1.002, c * .3, b * 1.002, K.std(0x2563eb, { roughness: .5 })), 0, c * .3, 0)); const q = K.cyl(a * .16, a * .16, .012, K.std(0x1d4ed8), 28); at(q, 0, c + .006, 0); g.add(q); } }
        const m = K.std(0xf5c45e, { emissive: 0xf5c45e, emissiveIntensity: .4 }), ln = (p, q) => { const r = K.rod(p, q, .0014, m, 8); r.castShadow = false; g.add(r); }, z = b / 2 + .02, x = a / 2 + .02; ln([-a / 2, .003, z], [a / 2, .003, z]); ln([x, .003, -b / 2], [x, .003, b / 2]); ln([-x, 0, b / 2], [-x, c, b / 2]);
        const M = Math.max(a, b, c); s.cam = [0, c * .45, 0, M * 2 + .08, .5, 1.2];
      }
    },
    labels(s, L) {
      const P = s.P; if (P.k === 'qalam') { L('q', ['qalam', 'карандаш', 'pencil'], V3((s.A[0] + s.A[1]) / 2, .012, -.002), '#fcd34d'); L('r', ['chizg‘ich, cm', 'линейка, см', 'ruler, cm'], V3(.075, .003, .035)); return; }
      if (P.k === 'tanga') { L('q', ['tangalar', 'монеты', 'coins'], V3(0, P.L / 100, 0), '#fcd34d'); L('r', ['chizg‘ich, cm', 'линейка, см', 'ruler, cm'], V3(.029, .1, 0)); return; }
      const a = P.a / 200, b = P.b / 200, c = P.c / 100; L('a', 'a', V3(0, .003, b + .02), '#f5c45e'); L('b', 'b', V3(a + .02, .003, 0), '#f5c45e'); L('c', 'c', V3(-a - .02, c / 2, b), '#f5c45e'); if (P.ms) L('m', ['masshtabda emas', 'не в масштабе', 'not to scale'], V3(0, c + .02, -b));
    }
  });

  /* 2. Menzurka: jism botganda sath ko‘tariladi. Silindr yuzasi πr², balandlik hajmdan hisoblanadi */
  const menzurka = sahna({ key: 'menzurka' }, ['Menzurka', 'Мензурка', 'Measuring cylinder'], { k: 'tosh', V1: 50, V2: 70, max: 100, r: 1.5, d: 10, n: 1 }, {
    build(s, g) {
      const P = s.P, r = P.r / 100, A = PI * P.r * P.r, y0 = .02, H = s.H = P.max / A / 100; s.y = v => y0 + v / A / 100; g.add(K.table(1.6, .9));
      const gl = K.glass(.26), T = K.lathe([[r * 1.9, 0], [r * 1.9, .006], [r * 1.12, .012], [r * 1.08, y0], [r * 1.08, y0 + H + .025], [r * 1.16, y0 + H + .028]], gl, 48); T.castShadow = false; g.add(T);
      const W = 512, h = Math.min(4096, Math.round(W * H / (r * 1.09 * 1.7))), tx = K.canvasTex(W, h, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = '#0f2a4a'; const n = P.max / P.d * 5; x.font = '700 104px Inter,Arial'; x.textBaseline = 'middle'; for (let i = 1; i <= n; i++) { const y = hh - i / n * hh, B = i % 5 === 0; x.fillRect(20, Math.max(0, y - 4), B ? 170 : 100, B ? 9 : 6); if (B && (i / 5) % (P.lab || 1) === 0) x.fillText(i / 5 * P.d, 210, Math.max(56, y)); } });
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.09, r * 1.09, H, 32, 1, true, -.85, 1.7), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); at(sc, 0, y0 + H / 2, 0); sc.renderOrder = 3; g.add(sc);
      s.w = K.cyl(r * 1.03, r * 1.03, 1, suv(0x3b9fd6, .5), 40); s.w.castShadow = false; g.add(s.w); s.m = new THREE.Mesh(new THREE.CircleGeometry(r * 1.03, 40), K.glass(.65, 0x9adcf5)); s.m.rotation.x = -PI / 2; g.add(s.m);
      const dV = (P.V2 - P.V1) * 1e-6, R = r * .84; s.o = grp(); s.hh = 0; s.b = [];
      if (P.k === 'tosh') { const c = dV / (4 / 3 * PI * R * R), st = K.cast(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 2), K.std(0x8b8378, { roughness: .95, flatShading: true }))); st.scale.set(R, c, R); s.o.add(st); s.hh = c; }
      else if (P.k === 'folga') { const c = dV / (PI * R * R); s.o.add(K.cyl(R, R, c, K.metal(0xdfe5ec, .18), 40)); s.hh = c / 2; }
      else if (P.k === 'quyma') { const w = R * 1.36, c = dV / w / w; s.o.add(box(w, c, w, K.metal(0xe6b422, .22))); s.hh = c / 2; }
      else if (P.k === 'kalit') { const m = K.metal(0xd4a24c, .28), l = .03; s.o.add(at(K.cast(new THREE.Mesh(new THREE.TorusGeometry(R * .6, R * .24, 12, 36), m)), 0, l * .72, 0), at(K.cyl(R * .24, R * .24, l * 1.5, m, 16), 0, -l * .22, 0), at(box(R * .6, .0035, R * .3, m), R * .3, -l * .8, 0), at(box(R * .5, .0035, R * .3, m), R * .28, -l * .58, 0)); s.hh = l; }
      if (P.k === 'sharcha') { const q = Math.cbrt(dV / P.n * 3 / 4 / PI), m = K.metal(0xc4cad3, .2); for (let i = 0; i < P.n; i++) { const b = K.sph(q, m, 22), l = Math.floor(i / 2), e = Math.max(0, r - q) * .98, bir = e >= q /* juftlik bir qatlamda yotadi, aks holda sharchalar zinapoya bo‘lib turadi */, a = (bir ? l * PI / 2 : 0) + (i % 2) * PI, Y = !bir ? i * Math.sqrt(4 * q * q - 4 * e * e) : 2 * e * e >= 4 * q * q ? Math.floor(l / 2) * 2 * q : l * Math.sqrt(4 * q * q - 2 * e * e); b.userData = { x: e * Math.cos(a), z: e * Math.sin(a), y: y0 + q + Y }; g.add(b); s.b.push(b); } s.qb = q; }
      else if (P.k === 'quy') { s.j = K.cyl(.0022, .0016, 1, suv(0x7cc8ee, .8), 12); g.add(s.j); const st = K.lathe([[.001, 0], [.02, .001], [.022, .05], [.024, .052]], K.glass(.3), 36); at(st, .03, y0 + H + .075, 0); st.rotation.z = 1.1; g.add(st); }
      else if (s.hh) { g.add(s.o); s.S = K.rod([0, 0, 0], [0, 1, 0], .0006, K.std(0xf1f5f9), 6); g.add(s.S, K.stand(H + s.hh * 2 + .13)); s.top = H + s.hh * 2 + .13; }
      const M = H + (s.hh ? s.hh : .06); s.cam = [0, y0 + M * .48, 0, M * 1.55 + .05, .06, 1.42]; if (P.k === 'yoq') s.go = false; else delete s.go;
    },
    reset(s) { s.V = s.P.V1; s.d = 0; s.view(s); },
    step(h, s) { s.d = Math.min(1, s.d + h / (s.P.k === 'sharcha' ? 5 : 3.5)); return s.d < 1; },
    view(s) {
      const P = s.P, dV = P.V2 - P.V1, u = K.clamp(s.d || 0, 0, 1); let V = P.V1;
      if (P.k === 'quy') { V = P.V1 + dV * u; s.j.visible = u > 0 && u < 1; const a = s.y(V), b = .02 + s.H + .05; s.j.scale.y = b - a; at(s.j, 0, (a + b) / 2, 0); }
      else if (P.k === 'sharcha') { let n = 0; s.b.forEach((b, i) => { const a = i / P.n, e = K.clamp((u - a) * P.n, 0, 1), o = b.userData, Y = .02 + s.H + .05; b.visible = e > 0; at(b, o.x * e, Y + (o.y - Y) * e * e, o.z * e); if (Y + (o.y - Y) * e * e < s.y(P.V1)) n++; }); V = P.V1 + dV * n / P.n; }
      else if (s.hh) { const A = .02 + s.H + .03 + s.hh, B = .026 + s.hh, y = A + (B - A) * u; at(s.o, 0, y, 0); for (let i = 0; i < 12; i++) V = P.V1 + dV * K.clamp((s.y(V) - (y - s.hh)) / (2 * s.hh), 0, 1); s.S.userData.set(V3(0, y + s.hh * .94, 0), V3(0, s.top, 0)); }
      s.V = V; const l = s.y(V); s.w.scale.y = l - .014; at(s.w, 0, (l + .014) / 2, 0); at(s.m, 0, l + .0004, 0);
    },
    labels(s, L) { if (!s.P.n1) L('m', ['menzurka, cm³', 'мензурка, см³', 'measuring cylinder, cm³'], V3(0, .045 + s.H, 0)); if (s.P.n1 && s.hh) L('o', s.P.n1, V3(0, s.o.position.y + s.hh, 0), '#fcd34d'); }
  });

  /* 3. Elektron tarozi */
  const tarozi = sahna({ key: 'tarozi' }, ['Elektron tarozi', 'Электронные весы', 'Digital balance'], { k: 'sovun', m: 100, m0: 0, d: 0, col: 0xf6d7e0 }, {
    build(s, g) {
      const P = s.P; g.add(K.table(1.6, .9)); g.add(at(K.extr([[-.1, 0], [-.1, .022], [-.088, .034], [.088, .034], [.1, .022], [.1, 0]], .2, K.std(0xe5e9ef, { roughness: .35 }), .004), 0, 0, 0), at(K.cyl(.075, .075, .006, K.metal(0xd3d8de, .2), 56), 0, .041, -.015)); s.D = K.display(.1, .026); at(s.D.mesh, 0, .019, .1015); g.add(at(box(.108, .03, .002, K.std(0x111827)), 0, .019, .1), s.D.mesh);
      s.o = grp(); g.add(s.o); s.Y = .044; s.lq = null;
      if (P.k === 'sovun') { const b = K.extr([[-.04, .004], [-.036, .022], [.036, .022], [.04, .004], [.036, 0], [-.036, 0]], .055, K.std(P.col, { roughness: .4 }), .004); s.o.add(b); s.Z = .026; }
      else if (P.k === 'kanistr') { s.o.add(K.lathe([[.001, 0], [.052, .002], [.056, .01], [.056, .2], [.045, .235], [.017, .262], [.017, .285]], K.glass(.28, 0xdfeaf2), 48), K.lathe([[.001, .003], [.05, .005], [.054, .012], [.054, .195], [.001, .196]], suv(0xe9b423, .72), 48), at(K.cyl(.02, .02, .022, K.std(0xdc2626), 28), 0, .292, 0)); s.Z = .3; }
      else { const R = P.R || .042, H = P.H || .14; s.o.add(K.lathe([[.001, 0], [R, .001], [R + .002, .008], [R + .002, H], [R - .004, H + .012], [R, H + .024]], K.glass(.28), 48)); s.lq = K.cyl(R - .001, R - .001, 1, suv(P.col, P.op || .75), 44); s.lq.castShadow = false; s.o.add(s.lq); s.lH = P.lh || H * .94; s.Z = H + .03; }
      s.cam = [0, s.Z / 2 + .035, 0, .42 + s.Z * 1.1, .35, 1.22];
    },
    reset(s) { s.view(s); }, step: (h, s) => s.t < 4,
    view(s) {
      const P = s.P, t = s.t || 0; if (s.lq) { const u = K.clamp((t - .3) / 2.4, 0, 1); at(s.o, 0, s.Y, -.015); s.lq.visible = u > 0; s.lq.scale.y = Math.max(.001, s.lH * u); at(s.lq, 0, .003 + s.lH * u / 2, 0); s.D.set(P.m == null ? '— g' : f(P.m0 + (P.m - P.m0) * u, P.d) + ' g'); }
      else { const u = K.clamp(t / .9, 0, 1), y = (1 - u * u * (3 - 2 * u)) * .09, q = t > .9 ? 1 - Math.exp(-(t - .9) * 5) * Math.cos((t - .9) * 14) : 0; at(s.o, 0, s.Y + y, -.015); s.D.set(P.m == null ? '— g' : f(P.m * (t > 2.4 ? 1 : q), P.d) + ' g'); }
    },
    labels(s, L) { L('t', ['tarozi', 'весы', 'balance'], V3(.1, .03, .05)); if (s.P.n1) L('o', s.P.n1, V3(0, s.o.position.y + s.Z, -.015), '#fcd34d'); }
  });

  /* 4. Suzish va cho‘kish: kuchlar har qadamda botgan hajmdan hisoblanadi */
  const suzish = sahna({ key: 'suzish' }, ['Suzish va cho‘kish', 'Плавание и погружение', 'Floating and sinking'], { rl: 1000, j: [{ r: 600, a: 5 }] }, {
    h: .002, cam: [0, .1, 0, .6, .3, 1.24],
    build(s, g) {
      const W = .4, D = .2, H = .24, L = s.L = .17; g.add(K.table(1.6, .9)); const gl = K.glass(.17), e = K.std(0x1f2937); [[W, H, .004, 0, D / 2], [W, H, .004, 0, -D / 2], [.004, H, D, W / 2, 0], [.004, H, D, -W / 2, 0]].forEach(([x, y, z, X, Z]) => { const q = box(x, y, z, gl); q.castShadow = false; at(q, X, H / 2, Z); g.add(q); }); g.add(at(box(W + .01, .008, D + .01, e), 0, .004, 0));
      const w = box(W - .006, L - .008, D - .006, suv(s.P.sc || 0x3b9fd6, .38)); w.castShadow = false; at(w, 0, (L + .008) / 2, 0); g.add(w); const n = s.P.j.length;
      s.o = s.P.j.map((q, i) => {
        const a = q.a / 100; let m; const c = q.c || 0xb98650;
        if (q.k === 'shar') { m = K.sph(a / 2, q.mt ? K.metal(c, .22) : K.std(c, { roughness: .75 }), 40); if (q.sy) m.scale.set(.82, 1, .82); }
        else if (q.k === 'kosa') m = K.lathe([[.001, -a / 2], [a * .5, -a * .47], [a * .82, a * .1], [a * .9, a / 2], [a * .82, a / 2], [a * .72, a * .1], [a * .42, -a * .36], [.001, -a * .38]], K.std(c, { roughness: .8, side: THREE.DoubleSide }), 44);
        else m = box(a, a, a, q.k === 'muz' ? K.glass(.62, 0xdff4ff) : q.mt ? K.metal(c, .35) : K.std(q.k === 'yogoch' ? 0xffffff : c, q.k === 'yogoch' ? { map: K.woodT(), roughness: .7 } : { roughness: .6 }));
        g.add(m); return { m, a, q, x: (i - (n - 1) / 2) * W / n * .92 };
      });
    },
    reset(s) { s.o.forEach(o => { o.y = s.L + o.a / 2 + .03; o.v = 0; }); s.view(s); },
    step(h, s) {
      s.o.forEach(o => { const a = o.a, R = a / 2, d = K.clamp(s.L - (o.y - R), 0, a), F = o.q.k === 'shar' ? d * d * (3 * R - d) / (4 * R * R * R) : d / a, r = o.q.r, l = s.P.rl; o.v += h * ((l * F - r) * G - (F > 0 ? 40 * l / 1000 * r ** .5 * o.v * (3 + 60 * Math.abs(o.v)) : 0)) / (r + .5 * l * F); o.y += h * o.v; const B = .008 + R; if (o.y < B) { o.y = B; o.v = 0; } }); return s.t < 9;
    },
    view(s) { s.o.forEach(o => at(o.m, o.x, o.y, 0)); },
    labels(s, L) { s.o.forEach((o, i) => { if (o.q.n) L('o' + i, o.q.n, V3(o.x, o.y + o.a / 2, 0), '#fcd34d'); }); L('w', s.P.sn || ['suv', 'вода', 'water'], V3(.17, s.L, .1), '#5fe8ff'); }
  });

  /* 5. Ipli mayatnik (T = 2π√(L/g), kichik burchak) va metronom */
  const mayatnik = sahna({ key: 'mayatnik' }, ['Mayatnik', 'Маятник', 'Pendulum'], { k: 'ip', L: .5, n: 10, sw: 1, T: .625 }, {
    build(s, g) {
      const P = s.P; g.add(K.table(1.8, .9)); s.tm = null;
      if (P.k === 'met') {
        const w = K.std(0xffffff, { map: K.woodT(), roughness: .35 }), b = K.cast(new THREE.Mesh(new THREE.CylinderGeometry(.035, .075, .22, 4), w)); b.rotation.y = PI / 4; at(b, 0, .11, 0); g.add(b, at(box(.12, .012, .12, K.std(0x3b2414)), 0, .006, 0)); const p = at(box(.05, .15, .003, K.std(0xf8f1dc)), 0, .12, .0455); p.rotation.x = -.255 / 2; g.add(p);
        s.a = grp(K.rod([0, 0, 0], [0, .175, 0], .0016, K.metal(), 10), at(box(.018, .016, .008, K.metal(0xc99a3f, .3)), 0, .12, 0)); at(s.a, 0, .035, .062); s.a.rotation.order = 'ZXY'; g.add(s.a); s.cam = [0, .12, 0, .62, .25, 1.33]; return;
      }
      const L = P.L, H = s.H = P.H || L + .12, q = P.q || .018; g.add(K.stand(H, .36)); s.a = grp(K.rod([0, 0, 0], [0, -L + q, 0], 0.0014, K.std(0x1f2937), 6), at(K.sph(q, K.metal(0xc99a3f, .25), 32), 0, -L, 0)); at(s.a, 0, H, 0); g.add(s.a);
      if (P.sw) { s.tm = K.timer(.16); at(s.tm, .26, 0, .06); g.add(s.tm); } s.cam = [.05, H * .48, 0, H * 1.5 + .16, .15, 1.42];
    },
    step(h, s) { const P = s.P; return P.k === 'met' ? true : !P.n || s.t < P.n * 2 * PI * Math.sqrt(P.L / G) + (P.dt || 0); },
    reset(s) { s.view(s); },
    view(s) { const P = s.P, t = s.t || 0, T = P.k === 'met' ? 2 * P.T : 2 * PI * Math.sqrt(P.L / G), e = P.k !== 'met' && P.n ? Math.min(t, P.n * T + (P.dt || 0)) : t; s.a.rotation.z = (P.k === 'met' ? .42 : .16) * Math.cos(2 * PI * e / T); s.e = e; s.N = Math.floor(e / T + 1e-3); if (s.tm) s.tm.userData.set(f(e, 1) + ' s'); },
    labels(s, L) { if (s.P.k === 'met') { L('m', ['metronom', 'метроном', 'metronome'], V3(0, .23, 0), '#fcd34d'); return; } L('p', ['mayatnik', 'маятник', 'pendulum'], V3(s.P.L * Math.sin(s.a.rotation.z), s.H - s.P.L, 0), '#fcd34d'); if (s.tm) L('t', ['sekundomer', 'секундомер', 'stopwatch'], V3(.26, .08, .06)); }
  });

  /* 6. Sekundomer, devor soati va tomchilayotgan kran */
  const yuz = (n, txt) => K.canvasTex(1024, 1024, (x, W) => { const c = W / 2; x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, W, W); x.translate(c, c); x.fillStyle = '#15181f'; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * PI / 30); x.fillRect(i % 5 ? -2.5 : -6, -c * .94, i % 5 ? 5 : 12, i % 5 ? 28 : 54); x.restore(); } x.font = '700 92px Inter,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * PI / 6; x.fillText(txt(i), Math.sin(a) * c * .72, -Math.cos(a) * c * .72); } });
  const mil = (l, w, c, z) => { const m = box(w, l * 1.18, .0012, K.std(c, { roughness: .4 })); at(m, 0, l * .41, 0); return at(grp(m), 0, 0, z); };
  const soat = sahna({ key: 'soat' }, ['Vaqtni o‘lchash', 'Измерение времени', 'Measuring time'], { k: 'sek', t: 10, T: 1, h0: 18, m0: 20 }, {
    build(s, g) {
      const P = s.P, dv = P.k === 'devor', R = dv ? .15 : .05, c = grp(), o = K.lathe([[.001, -R * .16], [R * 1.02, -R * .16], [R * 1.12, -R * .05], [R * 1.12, R * .1], [R * 1.02, R * .14], [R, R * .08]], dv ? K.std(0x5a3a1f, { roughness: .35 }) : K.metal(0xcfd5dd, .22), 72); o.rotation.x = PI / 2; const d = new THREE.Mesh(new THREE.CircleGeometry(R * 1.01, 64), K.std(0xffffff, { map: yuz(12, dv ? i => i : i => i * 5), roughness: .5 })); at(d, 0, 0, R * .06); c.add(o, d); g.add(c); s.m = [];
      if (dv) { s.m = [mil(R * .5, .008, 0x15181f, .012), mil(R * .74, .0055, 0x15181f, .014), mil(R * .84, .0022, 0xdc2626, .016)]; c.add(...s.m); at(c, 0, .3, -.1); g.add(K.table(1.6, .9), at(box(1.6, .9, .02, K.std(0xdfe6ea, { roughness: .95 })), 0, .4, -.13)); s.cam = [0, .28, 0, .85, .2, 1.45]; return; }
      g.add(K.table(1.6, .9)); s.m = [mil(R * .84, .0014, 0xdc2626, R * .1)]; c.add(...s.m, at(K.cyl(.006, .006, .014, K.metal(0xd4a24c, .3), 20), 0, R * 1.24, 0), at(K.cast(new THREE.Mesh(new THREE.TorusGeometry(.011, .002, 10, 30), K.metal(0xd4a24c, .3))), 0, R * 1.52, 0)); const X = P.k === 'tomchi' ? .1 : 0; c.rotation.x = -.18; at(c, X, R * 1.18, .02); g.add(at(box(.05, .06, .012, K.std(0x334155)), X, .03, -.008)); s.X = X; s.cam = [0, .055, 0, .32, .08, 1.38];
      s.dr = null; if (P.k !== 'tomchi') return; const m = K.metal(0xcdd3da, .16); g.add(at(K.cyl(.007, .007, .11, m, 24), -.13, .19, 0)); g.children[g.children.length - 1].rotation.z = PI / 2; g.add(at(K.cyl(.007, .0065, .03, m, 24), -.075, .177, 0), at(K.sph(.0072, m), -.075, .19, 0), at(K.cyl(.004, .004, .02, m, 16), -.1, .205, 0), at(box(.036, .005, .008, m), -.1, .216, 0), at(K.cyl(.014, .014, .3, K.std(0xe5e7eb), 28), -.19, .15, 0));
      s.dr = Array.from({ length: 4 }, () => { const q = K.sph(.0022, suv(0x8fd3f4, .9), 14); q.scale.y = 1.25; g.add(q); return q; }); g.add(at(K.lathe([[.001, 0], [.026, .001], [.028, .01], [.028, .07], [.03, .072]], K.glass(.28), 44), -.075, 0, 0)); s.w = K.cyl(.0272, .0272, 1, suv(), 40); s.w.castShadow = false; g.add(s.w); s.cam = [-.03, .1, 0, .5, .08, 1.38];
    },
    step(h, s) { return s.P.k === 'devor' ? true : s.t < s.P.t; }, reset(s) { s.view(s); },
    view(s) {
      const P = s.P, t = s.t || 0, a = (o, u) => { o.rotation.z = -2 * PI * u; }; if (P.k === 'devor') { const T = P.h0 * 3600 + P.m0 * 60 + Math.floor(t); a(s.m[0], T / 43200); a(s.m[1], T / 3600); a(s.m[2], T / 60); return; } a(s.m[0], Math.min(t, P.t) / 60);
      if (s.dr) { const y0 = .16, l = .02 + Math.min(.03, t * .0004), F = Math.sqrt(2 * (y0 - l) / G); s.dr.forEach((q, i) => { const k = Math.floor(t / P.T) - i, u = t - k * P.T; q.visible = k >= 0 && u < F; at(q, -.075, y0 - G * u * u / 2, 0); }); s.w.scale.y = l; at(s.w, -.075, l / 2 + .001, 0); }
    },
    labels(s, L) { if (s.P.k === 'devor') return; L('t', ['sekundomer', 'секундомер', 'stopwatch'], V3(s.X, .12, .02)); if (s.dr) L('d', s.P.n1 || ['tomchilar', 'капли', 'drops'], V3(-.075, .1, 0), '#5fe8ff'); }
  });

  /* ================= Mustaqil tajriba (tajriba-1-1 … 1-3.html, js/tajriba.js): o‘sha asboblar, o‘lchovni o‘quvchi bajaradi ================= */
  const n = (((window.location || {}).pathname || '').match(/tajriba-(1-[1-3])/) || [])[1];
  // har yangi shartda asbob qayta quriladi
  const tajriba = (o, k) => ({ ...o, hid: 0, fresh: 0, ...k, P: { ...o.P, ...k.P }, reset(s) { const q = JSON.stringify(s.P); if (s.qr !== q) { s.qr = q; s.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); s.g.clear(); o.build(s, s.g); if (k.cam) s.cam = k.cam; } o.reset(s); } });
  // shkalaning sath atrofidagi bo‘lagi: 1 cm³ = 6 px, bo‘linmasi 2 cm³
  const shkala = V => { const y = v => 84 - (v - V) * 6; let o = `<rect x="4" y="84" width="152" height="80" fill="#3b9fd6" opacity=".55"/><path d="M4 0V164M156 0V164" stroke="#94a3b8" stroke-width="3"/>`; for (let v = Math.ceil((V - 13) / 2) * 2; v <= V + 13; v += 2) { const B = v % 10 === 0; o += `<path d="M22 ${y(v)}h${B ? 46 : 28}" stroke="#0f2a4a" stroke-width="${B ? 3 : 2}"/>` + (B ? `<text x="78" y="${y(v) + 7}" font-size="20" font-weight="700" fill="#0f2a4a">${v}</text>` : ''); } return `<svg viewBox="0 0 160 164" role="img" aria-label="${K.X('Menzurka shkalasi, eng kichik bo‘linma 2 cm³', 'Шкала мензурки, цена деления 2 см³', 'Scale of the measuring cylinder, smallest division 2 cm³')}">${o}</svg>`; };
  const sharcha = tajriba(menzurka, {
    kick: ['menzurka', 'мензурка', 'measuring cylinder'], title: ['Bitta sharchaning hajmi', 'Объём одного шарика', 'The volume of one ball'], text: ['Bir xil sharchalarni suvga tushiring. Sathlar ayirmasi hamma sharchalarning birgalikdagi hajmiga teng.', 'Опустите в воду одинаковые шарики. Разность уровней равна объёму всех шариков вместе.', 'Lower identical balls into the water. The difference in levels equals the volume of all the balls together.'], fml: ['V = (V₂ − V₁) : n'],
    P: { k: 'sharcha', V1: 60, V2: 68, n: 4, r: 1.6, max: 100, d: 10 },
    hud: s => `V<sub>1</sub> = <b>60 ${K.tr(U['cm³'])}</b> · n = <b>${s.P.n}</b>`
  });
  sharcha.exp = {
    P: { V1: 60 }, set: (n, v) => ({ n, V2: 60 + n * v }),
    a: { k: 'v', lab: ['Sharcha', 'Шарик', 'Ball'], o: [[1, ['Kichik', 'Маленький', 'Small']], [2, ['O‘rtacha', 'Средний', 'Medium']], [3, ['Katta', 'Большой', 'Large']]] },
    x: { k: 'n', sym: 'n', lab: ['Sharchalar soni n', 'Число шариков n', 'Number of balls n'], min: 1, max: 8, st: 1, d: 0 },
    y: { sym: 'V₂', u: U['cm³'], d: 0, tol: 1, oz: s => shkala(s.P.V2), read: s => s.P.V2, cam: [0, .108, 0, .2, 0, 1.55], lab: ['Avval sath V₁ = 60 edi, endi V₂ ni shkaladan o‘qing. Eng kichik bo‘linma 2 cm³', 'Сначала уровень был V₁ = 60, теперь считайте V₂ по шкале. Цена деления 2 см³', 'The level was V₁ = 60; now read V₂ from the scale. The smallest division is 2 cm³'] },
    z: { sym: 'V', u: U['cm³'], d: 1, f: (n, V) => (V - 60) / n }, plot: { h: 'x', v: 'z' },
    dalil: ['Sharchalar soni ortsa ham, bittasining hajmi deyarli o‘zgarmaydi. Sathni o‘qishdagi xato esa ko‘proq sharchaga bo‘linadi, shuning uchun natija aniqroq chiqadi.', 'Шариков стало больше, но объём одного почти не меняется. Зато ошибка считывания делится на большее число шариков, и результат точнее.', 'With more balls the volume of one hardly changes. The reading error is shared among more balls, so the result is more accurate.'],
    faraz: { q: ['Sharchalar sonini 2 marta oshirsak, hisoblangan bitta sharcha hajmi qanday bo‘ladi?', 'Если взять в 2 раза больше шариков, каким получится вычисленный объём одного шарика?', 'If we use twice as many balls, what happens to the calculated volume of one ball?'], o: [['2 marta ortadi', 'Вырастет в 2 раза', 'It doubles'], ['Deyarli o‘zgarmaydi', 'Почти не изменится', 'It stays almost the same'], ['2 marta kamayadi', 'Уменьшится в 2 раза', 'It halves']], ok: 1 },
    xato: { r: ['5', '70', '14,0'], q: ['Sinfdoshingiz shu qatorni yozdi. Qaysi ustunda xato bor?', 'Одноклассник записал такую строку. В каком столбце ошибка?', 'A classmate wrote this row. Which column is wrong?'], ok: 2, why: ['To‘g‘ri: V = (70 − 60) : 5 = 2,0 cm³. Sinfdoshingiz suvning boshlang‘ich hajmini ayirmagan.', 'Верно: V = (70 − 60) : 5 = 2,0 см³. Одноклассник не вычел начальный объём воды.', 'Right: V = (70 − 60) ÷ 5 = 2.0 cm³. Your classmate did not subtract the starting volume of water.'] }
  };

  const SU = { 1: 0x4aa8d8, .92: 0xe3b32a, 1.26: 0xe8eef2 }, R0 = .03;
  const suyuqlik = tajriba(tarozi, {
    kick: ['zichlik', 'плотность', 'density'], title: ['Suyuqlikning zichligi', 'Плотность жидкости', 'The density of a liquid'], text: ['Tarozi bo‘sh idish bilan nolga keltirilgan, shuning uchun u faqat suyuqlikning massasini ko‘rsatadi.', 'Весы обнулены вместе с пустым стаканом, поэтому показывают массу только жидкости.', 'The balance was set to zero with the empty beaker, so it shows the mass of the liquid only.'], fml: ['ρ = m : V'],
    P: { k: 'idish', V: 100, m: 100, m0: 0, d: 1, R: R0, H: .085, col: SU[1], op: .75, lh: 1e-4 / PI / R0 / R0 },
    hud: s => `V = <b>${f(s.P.V, 0)} ${K.tr(U['cm³'])}</b>`
  });
  suyuqlik.exp = {
    P: {}, tarqoq: .006, set: (V, p, r) => ({ V, m: V * p * r, col: SU[p], lh: V * 1e-6 / PI / R0 / R0 }),
    a: { k: 'ro', lab: ['Suyuqlik', 'Жидкость', 'Liquid'], o: [[1, ['Suv', 'Вода', 'Water']], [.92, ['O‘simlik moyi', 'Растительное масло', 'Vegetable oil']], [1.26, ['Glitserin', 'Глицерин', 'Glycerine']]] },
    x: { k: 'V', sym: 'V', u: U['cm³'], lab: ['Menzurkada o‘lchangan hajm V', 'Объём V, отмеренный мензуркой', 'Volume V from the measuring cylinder'], min: 20, max: 200, st: 20, d: 0, v0: 60 },
    y: { sym: 'm', u: U.g, d: 1, read: s => s.P.m, cam: [0, .035, .05, .34, 0, 1.4], lab: ['Tarozi tinchidi', 'Показание весов установилось', 'The balance has settled'] },
    z: { sym: 'ρ', u: U['g/cm³'], d: 2, f: (V, m) => m / V }, plot: { h: 'x', v: 'y', fit: 1 },
    dalil: ['Hajm necha marta ortsa, massa ham shuncha marta ortadi, ularning nisbati esa deyarli o‘zgarmaydi. Zichlik suyuqlikning miqdoriga emas, turiga bog‘liq.', 'Во сколько раз растёт объём, во столько же растёт масса, а их отношение почти не меняется. Плотность зависит от вида жидкости, а не от её количества.', 'The mass grows by the same factor as the volume, so their ratio hardly changes. Density depends on the kind of liquid, not on how much there is.'],
    faraz: { q: ['Suvni 2 marta ko‘p quysak, uning zichligi qanday bo‘ladi?', 'Если налить воды в 2 раза больше, какой будет её плотность?', 'If we pour in twice as much water, what happens to its density?'], o: [['2 marta ortadi', 'Вырастет в 2 раза', 'It doubles'], ['Deyarli o‘zgarmaydi', 'Почти не изменится', 'It stays almost the same'], ['2 marta kamayadi', 'Уменьшится в 2 раза', 'It halves']], ok: 1 },
    xato: { r: ['50', '46,0', '1,09'], q: ['Sinfdoshingiz shu qatorni yozdi. Qaysi ustunda xato bor?', 'Одноклассник записал такую строку. В каком столбце ошибка?', 'A classmate wrote this row. Which column is wrong?'], ok: 2, why: ['To‘g‘ri: ρ = 46,0 : 50 = 0,92 g/cm³. Sinfdoshingiz hajmni massaga bo‘lgan.', 'Верно: ρ = 46,0 : 50 = 0,92 г/см³. Одноклассник разделил объём на массу.', 'Right: ρ = 46.0 ÷ 50 = 0.92 g/cm³. Your classmate divided volume by mass.'] }
  };

  const davr = tajriba(mayatnik, {
    kick: ['vaqt', 'время', 'time'], title: ['Mayatnikning davri', 'Период маятника', 'The period of a pendulum'], text: ['Davr qisqa vaqt, shuning uchun 10 ta tebranish vaqtini o‘lchab, uni 10 ga bo‘lamiz.', 'Период мал, поэтому измеряем время 10 колебаний и делим на 10.', 'One period is short, so we time 10 oscillations and divide by 10.'], fml: ['T = t : 10'], cam: [.09, .6, 0, 2.05, .12, 1.45],
    P: { k: 'ip', L: .5, n: 10, sw: 1, H: 1.12, q: .014, dt: 0 }, hud: s => `L = <b>${f(s.P.L * 100, 0)} ${K.tr(U.cm)}</b> · N = <b>${s.N || 0}</b>`
  });
  davr.exp = {
    // sekundomerni qo‘lda bosish har safar 0,15 s gacha farq beradi; sharchaning radiusi mis massasidan (8,5 g/cm³)
    P: { n: 10, H: 1.12 }, tarqoq: .15, set: (L, m, r) => ({ L: L / 100, q: Math.cbrt(m / 8.5 * 3 / 4 / PI) / 100, dt: r - 1 }),
    a: { k: 'm', lab: ['Yuk massasi', 'Масса груза', 'Mass of the bob'], o: [[50, ['50 g', '50 г', '50 g']], [100, ['100 g', '100 г', '100 g']], [200, ['200 g', '200 г', '200 g']]] },
    x: { k: 'L', sym: 'L', u: U.cm, lab: ['Ip uzunligi L', 'Длина нити L', 'Length of the string L'], min: 20, max: 100, st: 5, d: 0, v0: 25 },
    y: { sym: 't', u: U.s, d: 1, tol: .1, read: s => s.e, cam: [.26, .05, .06, .55, 0, 1.4], lab: ['10 ta tebranish tugadi, sekundomer to‘xtatildi', '10 колебаний завершены, секундомер остановлен', '10 oscillations are over and the stopwatch has stopped'] },
    z: { sym: 'T', u: U.s, d: 2, f: (L, t) => t / 10 }, plot: { h: 'x', v: 'z' },
    dalil: ['Ip 4 marta uzayganda davr taxminan 2 marta ortadi. Yukning massasi esa davrga deyarli ta’sir qilmaydi.', 'Когда нить становится в 4 раза длиннее, период растёт примерно в 2 раза. Масса груза на период почти не влияет.', 'When the string is 4 times longer, the period is about 2 times longer. The mass of the bob has almost no effect on the period.'],
    faraz: { q: ['Ipni 25 cm dan 100 cm gacha, ya’ni 4 marta uzaytirsak, davr qanday o‘zgaradi?', 'Как изменится период, если удлинить нить с 25 до 100 см, то есть в 4 раза?', 'How will the period change if the string goes from 25 cm to 100 cm, that is, 4 times longer?'], o: [['4 marta ortadi', 'Вырастет в 4 раза', 'It becomes 4 times longer'], ['Taxminan 2 marta ortadi', 'Вырастет примерно в 2 раза', 'It becomes about 2 times longer'], ['O‘zgarmaydi', 'Не изменится', 'It does not change']], ok: 1 },
    xato: { r: ['50', '14,2', '14,20'], q: ['Sinfdoshingiz shu qatorni yozdi. Qaysi ustunda xato bor?', 'Одноклассник записал такую строку. В каком столбце ошибка?', 'A classmate wrote this row. Which column is wrong?'], ok: 2, why: ['To‘g‘ri: T = 14,2 : 10 = 1,42 s. Sinfdoshingiz 10 ta tebranish vaqtini bitta tebranishniki deb yozgan.', 'Верно: T = 14,2 : 10 = 1,42 с. Одноклассник принял время 10 колебаний за время одного.', 'Right: T = 14.2 ÷ 10 = 1.42 s. Your classmate took the time of 10 oscillations as the time of one.'] }
  };

  const navbat = P => ({ s: P.s, P: P.P, go: 0, say: ['Endi navbat sizga. Faraz qiling, o‘lchang, jadvalni to‘ldiring va xulosa yozing.', 'Теперь ваша очередь. Выдвиньте гипотезу, проведите измерения, заполните таблицу и запишите вывод.', 'Now it is your turn. Make a prediction, take measurements, fill in the table and write a conclusion.'] }), yak = s => !!s.done;
  const T1 = { s: 'menzurka', P: { n: 4, V2: 68 } }, T2 = { s: 'tarozi', P: { V: 100, m: 92, col: SU[.92], lh: 1e-4 / PI / R0 / R0 } }, T3 = { s: 'mayatnik', P: { L: .5, q: .014, dt: 0 } };
  const TJ = {
    '1-1': [sharcha, [{ ...T1, go: 0, cam: [0, .095, 0, .24, 0, 1.55], show: ['V₁ = 60 cm³'], say: ['Menzurkada oltmish kub santimetr suv bor. Sathni ko‘zimiz bilan bir balandlikda o‘qiymiz.', 'В мензурке шестьдесят кубических сантиметров воды. Уровень считываем, держа глаза на его высоте.', 'The measuring cylinder holds sixty cubic centimetres of water. We read the level with our eyes at the same height.'] },
      { go: 1, until: yak, say: ['Suvga to‘rtta bir xil sharchani birma-bir tushiramiz. Har bir sharcha o‘z hajmicha suvni siqib chiqaradi va sath ko‘tariladi.', 'Опускаем в воду по одному четыре одинаковых шарика. Каждый вытесняет воду, равную своему объёму, и уровень поднимается.', 'We drop four identical balls into the water one by one. Each ball displaces its own volume of water, so the level rises.'] },
      { cam: [0, .108, 0, .2, 0, 1.55], show: ['V = (68 − 60) : 4 = 2,0 cm³', 'V = (68 − 60) : 4 = 2,0 cm³', 'V = (68 − 60) : 4 = 2.0 cm³'], say: ['Yangi sath oltmish sakkiz. Ayirma sakkiz kub santimetr, uni to‘rtga bo‘lsak, bitta sharchaning hajmi ikki kub santimetr chiqadi.', 'Новый уровень шестьдесят восемь. Разность равна восьми кубическим сантиметрам, делим на четыре: объём одного шарика два кубических сантиметра.', 'The new level is sixty-eight. The difference is eight cubic centimetres; divided by four, it gives two cubic centimetres for one ball.'] }, navbat(T1)]],
    '1-2': [suyuqlik, [{ ...T2, go: 0, say: ['Tarozida bo‘sh idish turibdi, ko‘rsatkich nolga keltirilgan. Menzurkada yuz kub santimetr moy o‘lchab oldik.', 'На весах стоит пустой стакан, показание обнулено. Мензуркой мы отмерили сто кубических сантиметров масла.', 'An empty beaker stands on the balance and the reading is set to zero. We have measured out one hundred cubic centimetres of oil.'] },
      { go: 1, until: yak, say: ['Moyni idishga quyamiz. Tarozi faqat moyning massasini ko‘rsatadi.', 'Наливаем масло в стакан. Весы показывают массу только масла.', 'We pour the oil into the beaker. The balance shows the mass of the oil only.'] },
      { cam: [0, .035, .05, .34, 0, 1.4], show: ['ρ = 92,0 : 100 = 0,92 g/cm³', 'ρ = 92,0 : 100 = 0,92 g/cm³', 'ρ = 92.0 : 100 = 0.92 g/cm³'], say: ['Massa to‘qson ikki gramm. Uni yuzga bo‘lamiz: har bir kub santimetr moyning massasi nol butun to‘qson ikki yuzdan gramm.', 'Масса девяносто два грамма. Делим на сто: масса каждого кубического сантиметра масла ноль целых девяносто две сотых грамма.', 'The mass is ninety-two grams. We divide by one hundred: each cubic centimetre of oil has a mass of zero point nine two grams.'] }, navbat(T2)]],
    '1-3': [davr, [{ ...T3, go: 0, say: ['Ipning uzunligi ellik santimetr. Mayatnikni ozgina og‘diramiz va qo‘yib yuboramiz.', 'Длина нити пятьдесят сантиметров. Немного отклоняем маятник и отпускаем.', 'The string is fifty centimetres long. We pull the pendulum slightly to one side and let go.'] },
      { go: 1, until: yak, say: ['Sekundomerni qo‘yib yuborish paytida yoqdik. Mayatnik borib, yana joyiga qaytganda bitta tebranish tugaydi. Shunday o‘nta tebranishni sanaymiz.', 'Секундомер включили в момент отпускания. Одно колебание — это путь маятника туда и обратно. Считаем десять таких колебаний.', 'We started the stopwatch at the moment of release. One oscillation is the swing there and back. We count ten of them.'] },
      { cam: [.26, .05, .06, .55, 0, 1.4], show: ['T = 14,2 : 10 = 1,42 s', 'T = 14,2 : 10 = 1,42 s', 'T = 14.2 : 10 = 1.42 s'], say: ['O‘nta tebranishga o‘n to‘rt butun o‘ndan ikki sekund ketdi. Uni o‘nga bo‘lsak, davr bir butun qirq ikki yuzdan sekund chiqadi.', 'На десять колебаний ушло четырнадцать целых две десятых секунды. Делим на десять: период одна целая сорок две сотых секунды.', 'Ten oscillations took fourteen point two seconds. Divided by ten, that gives a period of one point four two seconds.'] }, navbat(T3)]]
  };
  if (n) M3D({ page: 'tajriba-' + n, people: false, scenes: [TJ[n][0]], tour: TJ[n][1] });
  else M3D({ page: 'model-1-m', people: false, scenes: [olchov, menzurka, tarozi, suzish, mayatnik, soat], tour: [] });
  window.TJ1 = TJ; // tools/ovoz-matn.js ovoz matnlarini shu yerdan yig‘adi
})();
