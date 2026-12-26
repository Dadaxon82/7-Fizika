/* «Interaktiv model: tezlik (3D)» — 2.1-mavzu va 2.1-mashq. Umumiy dvigatel: js/m3d.js */
(() => {
  'use strict';
  const K = window.K3, { X, f, V3, PI, at, grp, box, rnd } = K;
  const U = { m: ['m', 'м', 'm'], s: ['s', 'с', 's'], ms: ['m/s', 'м/с', 'm/s'], kmh: ['km/h', 'км/ч', 'km/h'] };
  const ms = () => X('m/s', 'м/с', 'm/s'), kmh = () => X('km/h', 'км/ч', 'km/h'), m = () => X('m', 'м', 'm'), s_ = () => X('s', 'с', 's');
  const k = t => `<div class="k">${t}</div>`;

  /* 1. Ikki nurli darcha: aravacha tekis yuradi */
  const gates = {
    key: 'darcha', name: ['Nurli darchalar', 'Световые ворота', 'Light gates'], kick: ['o‘rtacha tezlik', 'средняя скорость', 'average speed'], title: ['Ikki nurli darcha', 'Двое световых ворот', 'Two light gates'],
    text: ['Aravacha birinchi nurni to‘sganda taymer yoqiladi, ikkinchisini to‘sganda to‘xtaydi. Darchalar orasidagi masofani o‘lchab, uni taymer ko‘rsatgan vaqtga bo‘lamiz.', 'Когда тележка перекрывает первый луч, таймер запускается, когда второй — останавливается. Расстояние между воротами делим на время таймера.', 'The timer starts when the trolley cuts the first beam and stops when it cuts the second. Divide the distance between the gates by the time shown.'],
    fml: ['v = s / t'], env: 'lab', cam: [.1, .1, 0, 2.5, .35, 1.2], P: { v: .8, d: 1 }, go: true, h: .002,
    ctl: [{ k: 'v', lab: ['Aravacha tezligi', 'Скорость тележки', 'Trolley speed'], min: .3, max: 1.5, st: .05, u: U.ms }, { k: 'd', lab: ['Darchalar orasi s', 'Расстояние между воротами s', 'Gate separation s'], min: .5, max: 1.4, st: .1, u: ['m', 'м', 'm'] }],
    build(s, g) {
      g.add(K.table(3.4, .95)); const al = K.metal(0xc7ced6, .35); g.add(at(box(2.9, .02, .12, al), 0, .01, 0), at(box(2.9, .012, .012, al), 0, .026, .05), at(box(2.9, .012, .012, al), 0, .026, -.05));
      const r = K.ruler(2.8, { m: 1, w: .06 }); at(r, -1.4, 0, .13); g.add(r); s.c = K.cart(0x2563eb, { card: .06 }); g.add(s.c); s.g1 = K.gate(); s.g2 = K.gate(); g.add(s.g1, s.g2); s.tm = K.timer(.34); at(s.tm, 0, 0, -.3); g.add(s.tm);
      const w = [K.rod([0, .19, 0], [1, 0, 0], .003, K.std(0x111111)), K.rod([0, .19, 0], [1, 0, 0], .003, K.std(0x111111))]; s.w = w; g.add(...w);
    },
    reset(s) { s.x = -1.3; s.t1 = s.t2 = null; const a = s.P.d / 2; s.g1.position.x = -a; s.g2.position.x = a; s.w[0].userData.set(V3(-a, .19, -.08), V3(-.15, .06, -.32)); s.w[1].userData.set(V3(a, .19, -.08), V3(.15, .06, -.32)); },
    step(h, s) { const a = s.P.d / 2, fr = s.x + .03; s.x += s.P.v * h; const f2 = s.x + .03; if (fr < -a && f2 >= -a) s.t1 = s.t - (f2 + a) / s.P.v; if (fr < a && f2 >= a) s.t2 = s.t - (f2 - a) / s.P.v; return s.x < 1.3; },
    view(s) { at(s.c, s.x, .032, 0); K.roll(s.c, s.x); const a = s.P.d / 2; s.g1.userData.cut(Math.abs(s.x + a) < .03); s.g2.userData.cut(Math.abs(s.x - a) < .03); s.T = s.t1 == null ? 0 : (s.t2 == null ? s.t : s.t2) - s.t1; s.tm.userData.set(f(s.T, 3) + ' s'); },
    labels(s, L) { const a = s.P.d / 2; L('g1', ['1-darcha', 'ворота 1', 'gate 1'], V3(-a, .22, 0)); L('g2', ['2-darcha', 'ворота 2', 'gate 2'], V3(a, .22, 0)); L('c', ['aravacha', 'тележка', 'trolley'], V3(s.x, .13, 0), '#5fe8ff'); L('t', ['taymer', 'таймер', 'timer'], V3(0, .15, -.3), '#f5c45e'); },
    hud: s => k(X('Darchalar orasi', 'Между воротами', 'Between the gates') + ` · s = ${f(s.P.d, 2)} ${m()}`) + `t = <b>${f(s.T || 0, 3)} ${s_()}</b> · v = s/t = <b>${s.t2 ? '?' : '…'}</b>`,
    q: s => ({ q: [`s = ${f(s.P.d, 2)} m masofa uchun taymer ko‘rsatgan vaqtdan foydalanib, tezlikni toping (avval tajribani o‘tkazing).`, `По показанию таймера для s = ${f(s.P.d, 2)} м найдите скорость (сначала проведите опыт).`, `Use the timer reading for s = ${f(s.P.d, 2)} m to find the speed (run the experiment first).`], a: s.P.v, u: U.ms, why: [`v = ${f(s.P.d, 2)} : ${f(s.P.d / s.P.v, 3)} = ${f(s.P.v, 2)} m/s.`, `v = ${f(s.P.d, 2)} : ${f(s.P.d / s.P.v, 3)} = ${f(s.P.v, 2)} м/с.`, `v = ${f(s.P.d, 2)} ÷ ${f(s.P.d / s.P.v, 3)} = ${f(s.P.v, 2)} m/s.`] })
  };

  /* 2. Bitta darcha va karta */
  const card = {
    key: 'karta', name: ['Bitta darcha', 'Одни ворота', 'One gate'], kick: ['qisqa oraliq', 'короткий промежуток', 'a short interval'], title: ['Bitta darcha va karta', 'Одни ворота и карточка', 'One gate and an interrupt card'],
    text: ['Aravachaga uzunligi ma’lum karta o‘rnatilgan. Karta nurni to‘sib turgan vaqt juda qisqa, shuning uchun karta uzunligini shu vaqtga bo‘lsak, darcha oldidagi tezlik chiqadi.', 'На тележке закреплена карточка известной длины. Она перекрывает луч очень недолго, поэтому длина карточки, делённая на это время, даёт скорость у самих ворот.', 'A card of known length is fixed to the trolley. It blocks the beam for a very short time, so card length divided by that time gives the speed at the gate.'],
    fml: ['v = L / t', 'v = L / t', 'v = L / t'], env: 'lab', cam: [.05, .1, 0, 1.5, .4, 1.22], P: { v: .8, L: 5 }, h: .0005,
    ctl: [{ k: 'v', lab: ['Aravacha tezligi', 'Скорость тележки', 'Trolley speed'], min: .3, max: 1.5, st: .05, u: U.ms }, { k: 'L', lab: ['Karta uzunligi L', 'Длина карточки L', 'Card length L'], min: 5, max: 12, st: 1, u: ['cm', 'см', 'cm'] }],
    build(s, g) { g.add(K.table(3, .95)); const al = K.metal(0xc7ced6, .35); g.add(at(box(2, .02, .12, al), 0, .01, 0)); s.c = K.cart(0xdc2626, { card: .1 }); g.add(s.c); s.g1 = K.gate(); g.add(s.g1); s.tm = K.timer(.3); at(s.tm, .28, 0, -.25); g.add(s.tm); const w = K.rod([0, .19, -.08], [.2, .05, -.27], .003, K.std(0x111111)); g.add(w); },
    reset(s) { s.x = -.7; s.T = 0; s.c.userData.cardM.scale.x = s.P.L / 10; },
    step(h, s) { s.x += s.P.v * h; if (Math.abs(s.x) < s.P.L / 200) s.T += h; return s.x < .75; },
    view(s) { at(s.c, s.x, .022, 0); K.roll(s.c, s.x); s.g1.userData.cut(Math.abs(s.x) < s.P.L / 200); s.tm.userData.set(f(s.T, 3) + ' s'); },
    labels(s, L) { L('g', ['nurli darcha', 'световые ворота', 'light gate'], V3(0, .22, 0)); L('k', [`karta, L = ${f(s.P.L, 0)} cm`, `карточка, L = ${f(s.P.L, 0)} см`, `card, L = ${f(s.P.L, 0)} cm`], V3(s.x, .155, 0), '#f5c45e'); L('t', ['taymer', 'таймер', 'timer'], V3(.28, .135, -.25), '#5fe8ff'); },
    hud: s => k(X('Karta nurni to‘sgan vaqt', 'Время перекрытия луча', 'Beam blocked for')) + `L = <b>${f(s.P.L / 100, 2)} ${m()}</b> · t = <b>${f(s.T || 0, 3)} ${s_()}</b>`,
    q: s => ({ q: ['Karta uzunligini metrga o‘tkazing va aravacha tezligini m/s da toping.', 'Переведите длину карточки в метры и найдите скорость тележки в м/с.', 'Convert the card length to metres and find the trolley speed in m/s.'], a: s.P.v, tol: .03, u: U.ms, why: [`${f(s.P.L, 0)} cm = ${f(s.P.L / 100, 2)} m; v = L/t ≈ ${f(s.P.v, 2)} m/s.`, `${f(s.P.L, 0)} см = ${f(s.P.L / 100, 2)} м; v = L/t ≈ ${f(s.P.v, 2)} м/с.`, `${f(s.P.L, 0)} cm = ${f(s.P.L / 100, 2)} m; v = L/t ≈ ${f(s.P.v, 2)} m/s.`] })
  };

  /* 3. Yo‘ldagi tezlik detektori: 1,2 m, chegara 25 m/s */
  const det = {
    key: 'detektor', name: ['Tezlik detektori', 'Датчик скорости', 'Speed trap'], kick: ['yo‘l xavfsizligi', 'безопасность на дороге', 'road safety'], title: ['Yo‘ldagi tezlik detektori', 'Дорожный датчик скорости', 'A speed trap on the road'],
    text: ['Yo‘lga ko‘milgan ikki detektor orasi 1,2 m. Old g‘ildirak birinchisidan ikkinchisiga o‘tgan vaqt tezlikni beradi. Tezlik chegaradan oshsa, ogohlantirish chirog‘i yonadi.', 'Расстояние между двумя датчиками в дороге 1,2 м. Время, за которое переднее колесо проходит от первого до второго, даёт скорость. При превышении загорается предупреждение.', 'Two detectors are buried 1.2 m apart. The time the front wheel takes between them gives the speed. If the limit is exceeded, a warning light comes on.'],
    fml: ['t(chegara) = 1,2 / 25 = 0,048 s', 't(предел) = 1,2 / 25 = 0,048 с', 't(limit) = 1.2 / 25 = 0.048 s'], env: 'day', cam: [1, 1.8, 1, 15, -.62, 1.33], sh: 16, fresh: 1, P: { v: 24, D: 1.2, lim: 90 }, h: .0005, ts: s => Math.abs(s.x) < 3 ? .12 : .6,
    ctl: [{ k: 'v', lab: ['Avtomobil tezligi', 'Скорость автомобиля', 'Car speed'], min: 10, max: 40, st: 1, u: U.ms }],
    build(s, g) {
      g.add(K.road(-200, 200, 8)); g.add(K.trees([...K.row(-190, 190, 9, -12)])); [-60, -25, 20, 55].forEach((x, i) => g.add(at(K.house(12 + i, 6 + 3 * (i % 2), 9, [0xd8cbb6, 0xe7ddcf, 0xcfb8a0, 0xdfe3e6][i]), x, 0, -26)));
      s.c = K.car(0xc81e1e); g.add(s.c); [0, s.P.D].forEach(x => g.add(at(box(.1, .03, 4, K.std(0x0f1114, { roughness: .4 })), x, .04, 2))); s.c.position.z = 2;
      const p = K.metal(0x6b7280, .4); g.add(at(K.cyl(.06, .06, 4, p), 3, 2, 5.2)); const b = at(box(1.5, 1, .14, K.std(0x111827)), 3, 4.2, 5.2); g.add(b); s.d = K.display(1.3, .5, '#f8fafc', '#0b0f17'); s.d.mesh.position.set(2.9, 4.4, 5.2); s.d.mesh.rotation.y = -PI / 2;
      b.rotation.y = PI / 2; s.d.mesh.rotation.y = -PI / 2; s.lamp = K.sph(.14, K.std(0x3a0d0d, { emissive: 0xff2a2a, emissiveIntensity: 0 })); at(s.lamp, 2.9, 3.95, 5.2); g.add(s.d.mesh, s.lamp);
      s.box = K.timer(.5); at(s.box, .6, 0, 4.9); g.add(s.box);
      const lim = grp(at(K.cyl(.04, .04, 2.6, p), 0, 1.3, 0), Object.assign(K.sign(String(s.P.lim), .8, .8, '#fff', '#111'))); lim.children[1].position.set(-.05, 2.5, 0); lim.children[1].rotation.y = -PI / 2; at(lim, -7, 0, 5); g.add(lim);
    },
    reset(s) { s.x = -30; s.T = 0; s.hit = 0; },
    step(h, s) { const w0 = s.x; s.x += s.P.v * h; const D = s.P.D; if (w0 < D && s.x >= 0) s.T = Math.min(s.x, D) / s.P.v; if (s.x >= D) s.hit = 1; return s.x < 45; },
    view(s) { s.c.position.x = s.x - 1.34; K.roll(s.c, s.x); s.box.userData.set(f(s.T, 3) + ' s'); s.over = s.hit && s.P.v > s.P.lim / 3.6 + 1e-9; s.lamp.material.emissiveIntensity = s.over ? 2.2 : 0; s.d.set(!s.hit ? '--' : K.hide() ? '?' : f(s.P.v, 0) + ' m/s'); },
    labels(s, L) { L('d1', ['1-detektor', 'датчик 1', 'detector 1'], V3(0, .06, 3.6)); L('d2', ['2-detektor', 'датчик 2', 'detector 2'], V3(s.P.D, .06, .4)); L('l', ['ogohlantirish chirog‘i', 'предупреждающая лампа', 'warning light'], V3(2.9, 4.05, 5.2), s.over ? '#fca5a5' : '#e8ecf4'); L('t', ['taymer', 'таймер', 'timer'], V3(.6, .22, 4.9), '#f5c45e'); },
    hud: s => k(X('Detektorlar orasi 1,2 m · chegara 25 m/s', 'Между датчиками 1,2 м · предел 25 м/с', 'Detectors 1.2 m apart · limit 25 m/s')) + `t = <b>${f(s.T, 3)} ${s_()}</b>${s.hit ? ` · ${s.over ? X('<b>tezlik oshirilgan!</b>', '<b>превышение!</b>', '<b>over the limit!</b>') : X('chegara buzilmagan', 'предел не нарушен', 'within the limit')}` : ''}`,
    q: () => ({ q: ['Taymer 0,050 s ko‘rsatdi. Avtomobil tezligi necha m/s?', 'Таймер показал 0,050 с. Какова скорость автомобиля в м/с?', 'The timer shows 0.050 s. What is the car’s speed in m/s?'], a: 24, tol: 0, u: U.ms, why: ['v = 1,2 : 0,050 = 24 m/s — chegaradan past.', 'v = 1,2 : 0,050 = 24 м/с — ниже предела.', 'v = 1.2 ÷ 0.050 = 24 m/s, which is under the limit.'] })
  };

  /* 4. Poyezd va stansiya: 180 m + 220 m, 50 m/s */
  const station = {
    key: 'poyezd', name: ['Poyezd', 'Поезд', 'Train'], kick: ['jism uzunligi', 'длина тела', 'length matters'], title: ['Poyezd stansiyadan o‘tmoqda', 'Поезд проходит станцию', 'A train passes a station'],
    text: ['Poyezd platformadan to‘liq o‘tib ketishi uchun u platforma uzunligi va o‘z uzunligi yig‘indisiga teng yo‘l bosadi.', 'Чтобы полностью миновать платформу, поезд проходит путь, равный сумме длины платформы и собственной длины.', 'To clear the platform completely the train must travel the platform length plus its own length.'],
    fml: ['s = L(poyezd) + L(platforma)', 's = L(поезда) + L(платформы)', 's = L(train) + L(platform)'], env: 'day', cam: [0, 3, 0, 62, -.55, 1.34], sh: 70, fog: 700, P: { v: 50, S: 220, T: 180 }, ts: 1,
    ctl: [{ k: 'v', lab: ['Poyezd tezligi', 'Скорость поезда', 'Train speed'], min: 20, max: 80, st: 5, u: U.ms }, { k: 'S', lab: ['Platforma uzunligi', 'Длина платформы', 'Platform length'], min: 100, max: 300, st: 20, u: ['m', 'м', 'm'] }],
    follow: s => V3(Math.min(Math.max(s.x - 25, -60), s.P.S + 60), 0, 0),
    build(s, g) {
      g.add(K.rail(-700, 1100)); s.tr = K.train(7); g.add(s.tr); s.pl = grp(); const c = K.std(0xbdb9b0, { roughness: .95 }); s.pl.add(at(box(1, .95, 6, c), .5, .48, 5), at(box(1, .02, .35, K.std(0xfacc15)), .5, .96, 2.4)); g.add(s.pl); s.fx = grp(); g.add(s.fx);
      const st = K.metal(0x64748b, .5); for (let i = 0; i < 9; i++) { s.fx.add(at(K.cyl(.09, .11, 4, st), 12 + i * 12, 2.9, 5.8)); } s.fx.add(at(box(104, .16, 5, K.std(0xe2e8f0, { metalness: .3 })), 60, 4.95, 5.2)); const sg = K.sign('SAMARQAND', 9, 1.1); at(sg, 60, 4.2, 3.3); sg.rotation.y = PI; const sg2 = sg.clone(); sg2.rotation.y = 0; sg2.position.z = 3.34; s.fx.add(sg2); s.hs = at(K.house(46, 10, 12, 0xe4d3b4), 60, 0, 17); s.fx.add(s.hs);
      for (let i = 0; i < 10; i++) { const p = K.person({ top: [0xb91c1c, 0x1d4ed8, 0xf59e0b, 0x15803d, 0x7c3aed][i % 5], bot: [0x1f2937, 0x334155, 0x3f3f46][i % 3], longHair: i % 3 === 1, skin: [0xc98f66, 0xe0b48c, 0xb57a50][i % 3] }); at(p, 14 + i * 9 + rnd(-2, 2), .96, 4.6 + rnd(0, 1.6)); p.rotation.y = PI / 2 + rnd(-.7, .7); s.fx.add(p); }
      g.add(K.trees([...K.row(-600, 1000, 16, -16, 1.2)]));
    },
    reset(s) { s.x = -60; s.T = 0; s.pl.scale.x = s.P.S; s.tr.scale.x = s.P.T / 178.3; },
    step(h, s) { const x0 = s.x; s.x += s.P.v * h; if (s.x > 0 && s.x < s.P.S + s.P.T) s.T = s.x / s.P.v; else if (x0 > 0) s.T = (s.P.S + s.P.T) / s.P.v; return s.x < s.P.S + 330; },
    view(s) { s.hs.visible = !K.hide(); s.tr.position.x = s.x - 12.7 * s.P.T / 178.3; },
    labels(s, L) { L('a', ['platforma boshi', 'начало платформы', 'platform start'], V3(0, 1, 2.2)); L('b', ['platforma oxiri', 'конец платформы', 'platform end'], V3(s.P.S, 1, 2.2)); L('f', ['poyezd boshi', 'голова поезда', 'front of train'], V3(s.x, 1.6, 0), '#5fe8ff'); L('r', ['poyezd oxiri', 'хвост поезда', 'rear of train'], V3(s.x - s.P.T, 3.9, 0), '#f5c45e'); },
    hud: s => k(X(`Poyezd 180 m · platforma ${f(s.P.S, 0)} m`, `Поезд 180 м · платформа ${f(s.P.S, 0)} м`, `Train 180 m · platform ${f(s.P.S, 0)} m`)) + `v = <b>${f(s.P.v, 0)} ${ms()}</b> · t = <b>${f(s.T, 2)} ${s_()}</b>`,
    q: s => ({ q: [`Uzunligi 180 m bo‘lgan poyezd ${f(s.P.v, 0)} m/s tezlikda ${f(s.P.S, 0)} m li platformadan to‘liq o‘tishiga necha sekund ketadi?`, `Сколько секунд поезд длиной 180 м при скорости ${f(s.P.v, 0)} м/с полностью проходит платформу ${f(s.P.S, 0)} м?`, `How many seconds does a 180 m train at ${f(s.P.v, 0)} m/s take to clear a ${f(s.P.S, 0)} m platform?`], a: (180 + s.P.S) / s.P.v, u: U.s, why: [`t = (180 + ${f(s.P.S, 0)}) : ${f(s.P.v, 0)} = ${f((180 + s.P.S) / s.P.v, 2)} s.`, `t = (180 + ${f(s.P.S, 0)}) : ${f(s.P.v, 0)} = ${f((180 + s.P.S) / s.P.v, 2)} с.`, `t = (180 + ${f(s.P.S, 0)}) ÷ ${f(s.P.v, 0)} = ${f((180 + s.P.S) / s.P.v, 2)} s.`] })
  };

  /* 5. Quvib yetish: patrul avtomobili */
  const chase = {
    key: 'quvish', name: ['Quvib yetish', 'Погоня', 'Catching up'], kick: ['nisbiy tezlik', 'разность скоростей', 'difference in speed'], title: ['Kim qachon yetib oladi?', 'Кто и когда догонит?', 'Who catches up, and when?'],
    text: ['Oldinda yuk mashinasi emas, yengil avtomobil sekinroq ketmoqda, orqadan patrul mashinasi quvib kelmoqda. Har sekundda oraliq masofa tezliklar ayirmasiga teng miqdorda qisqaradi.', 'Впереди медленнее едет легковой автомобиль, сзади его догоняет патрульная машина. Каждую секунду расстояние сокращается на разность скоростей.', 'A car travels ahead at a lower speed and a patrol car follows. Every second the gap shrinks by the difference between the two speeds.'],
    fml: ['t = d / (v₂ − v₁)'], env: 'day', cam: [0, 1, 0, 50, .5, 1.36], sh: 50, fog: 500, P: { d: 60, v1: 20, v2: 30 }, fast: [2],
    ctl: [{ k: 'd', lab: ['Boshlang‘ich oraliq d', 'Начальное расстояние d', 'Initial gap d'], min: 20, max: 100, st: 10, u: ['m', 'м', 'm'] }, { k: 'v1', lab: ['Oldingi avtomobil v₁', 'Передний автомобиль v₁', 'Car ahead v₁'], min: 10, max: 24, st: 1, u: U.ms }, { k: 'v2', lab: ['Patrul v₂', 'Патруль v₂', 'Patrol v₂'], min: 25, max: 40, st: 1, u: U.ms }],
    follow: s => V3((s.a + s.b) / 2, 0, 0),
    build(s, g) { g.add(K.road(-200, 900, 9)); g.add(K.trees([...K.row(-150, 850, 13, -12)])); for (let i = 0; i < 12; i++) g.add(at(K.house(10 + (i % 4) * 3, 6 + 3 * (i % 3), 9, [0xd8cbb6, 0xe7ddcf, 0xcfb8a0][i % 3]), -100 + i * 80, 0, -28)); s.c1 = K.car(0xeab308); s.c2 = K.car(0xf4f6f8, { police: 1 }); s.c1.position.z = 2; s.c2.position.z = -2; g.add(s.c1, s.c2); },
    reset(s) { s.b = 0; s.a = s.P.d; },
    step(h, s) { s.a += s.P.v1 * h; s.b += s.P.v2 * h; if (s.b >= s.a) { s.b = s.a; return false; } },
    view(s) { s.c1.position.x = s.a; s.c2.position.x = s.b; K.roll(s.c1, s.a); K.roll(s.c2, s.b); },
    labels(s, L) { L('1', [`v₁ = ${f(s.P.v1, 0)} m/s`, `v₁ = ${f(s.P.v1, 0)} м/с`, `v₁ = ${f(s.P.v1, 0)} m/s`], V3(s.a, 1.55, 2), '#f5c45e'); L('2', [`patrul, v₂ = ${f(s.P.v2, 0)} m/s`, `патруль, v₂ = ${f(s.P.v2, 0)} м/с`, `patrol, v₂ = ${f(s.P.v2, 0)} m/s`], V3(s.b, 1.62, -2), '#5fe8ff'); },
    hud: s => k(X('Oraliq masofa', 'Расстояние между ними', 'Gap')) + `<b>${f(s.a - s.b, 0)} ${m()}</b> · t = <b>${f(s.t, 1)} ${s_()}</b>`,
    plotT: ['Yo‘l–vaqt', 'Путь–время', 'Distance–time'], plot(s) { const T = s.P.d / (s.P.v2 - s.P.v1), M = T * 1.15; return { x: [0, M], y: [0, Math.max(s.P.v2 * M, s.P.d + s.P.v1 * M)], xl: ['t, s', 't, с', 't, s'], yl: ['s, m', 's, м', 's, m'], lines: [{ pts: [[0, s.P.d], [M, s.P.d + s.P.v1 * M]], col: '#f5c45e' }, { pts: [[0, 0], [M, s.P.v2 * M]], col: '#5fe8ff' }], dots: [{ x: s.t, y: s.a, col: '#f5c45e' }, { x: s.t, y: s.b, col: '#5fe8ff' }] }; },
    q: s => { const T = s.P.d / (s.P.v2 - s.P.v1); return { q: ['Patrul necha sekundda yetib oladi?', 'Через сколько секунд патруль догонит автомобиль?', 'After how many seconds does the patrol car catch up?'], a: T, u: U.s, why: [`${f(s.P.d, 0)} : (${f(s.P.v2, 0)} − ${f(s.P.v1, 0)}) = ${f(T, 2)} s. Grafikda chiziqlar shu paytda kesishadi.`, `${f(s.P.d, 0)} : (${f(s.P.v2, 0)} − ${f(s.P.v1, 0)}) = ${f(T, 2)} с. На графике линии пересекаются в этот момент.`, `${f(s.P.d, 0)} ÷ (${f(s.P.v2, 0)} − ${f(s.P.v1, 0)}) = ${f(T, 2)} s. The graph lines cross at this moment.`] }; }
  };

  /* 6. Orbita: 44 000 km, 8 km/s (1 birlik = 1000 km) */
  const orbit = {
    key: 'orbita', name: ['Orbita', 'Орбита', 'Orbit'], kick: ['katta sonlar', 'большие числа', 'large numbers'], title: ['Yer atrofida bir aylanish', 'Один оборот вокруг Земли', 'Once around the Earth'],
    text: ['Kosmik kema orbitada 8,0 km/s tezlikda uchadi va bir aylanishda 44 000 km yo‘l bosadi. Vaqt 600 marta tezlashtirib ko‘rsatiladi; kema kattaroq chizilgan.', 'Космический корабль летит по орбите со скоростью 8,0 км/с и за один оборот проходит 44 000 км. Время ускорено в 600 раз; корабль изображён увеличенным.', 'A spacecraft orbits at 8.0 km/s and covers 44 000 km in one revolution. Time runs 600 times faster; the craft is drawn larger than life.'],
    fml: ['t = s / v'], env: 'space', cam: [0, 0, 0, 24, .4, 1.15], sh: 12, P: { v: 8 }, ts: 600, h: 5, fast: [2],
    ctl: [{ k: 'v', lab: ['Tezlik', 'Скорость', 'Speed'], min: 4, max: 11, st: .5, u: ['km/s', 'км/с', 'km/s'] }],
    build(s, g) {
      const T = new THREE.TextureLoader().load('img/3d/yer.jpg'); T.encoding = THREE.sRGBEncoding; s.e = K.sph(6.37, new THREE.MeshPhongMaterial({ map: T, shininess: 12, specular: 0x222222 }), 64); s.e.receiveShadow = false; g.add(s.e, new THREE.Mesh(new THREE.SphereGeometry(6.52, 48, 32), new THREE.MeshBasicMaterial({ color: 0x6db7ff, transparent: true, opacity: .13, side: THREE.BackSide })));
      const p = []; for (let i = 0; i <= 180; i++) p.push(V3(7 * Math.cos(i * PI / 90), 0, 7 * Math.sin(i * PI / 90))); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: 0x5b6e96 }))); s.tl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: 0xf5c45e })); g.add(s.tl);
      const c = s.c = grp(), w = K.std(0xe8edf2, { metalness: .4, roughness: .4 }); const b = K.lathe([[.001, -.34], [.13, -.32], [.15, -.1], [.15, .16], [.1, .3], [.03, .36], [.001, .36]], w); b.rotation.z = -PI / 2; c.add(b); [-1, 1].forEach(z => { const t = K.canvasTex(256, 128, (x, W, H) => { x.fillStyle = '#12235a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#7f95d6'; for (let i = 0; i <= 12; i++) { x.strokeRect(i * W / 12, 0, W / 12, H / 2); x.strokeRect(i * W / 12, H / 2, W / 12, H / 2); } }); const q = box(.24, .012, .75, K.std(0xffffff, { map: t, metalness: .5, roughness: .3 })); at(q, 0, 0, z * .55); c.add(q); }); g.add(c);
    },
    reset(s) { s.d = 0; }, step(h, s) { s.d += s.P.v * h; if (s.d >= 44000) { s.d = 44000; s.t = 44000 / s.P.v; return false; } },
    view(s) { const a = -s.d / 44000 * 2 * PI; at(s.c, 7 * Math.cos(a), 0, 7 * Math.sin(a)); s.c.rotation.y = -a + PI / 2; s.tl.geometry.setDrawRange(180 - Math.round(s.d / 44000 * 180), 181); s.e.rotation.y = s.t / 86400 * 2 * PI + 2.2; },
    labels(s, L) { L('c', ['kosmik kema', 'корабль', 'spacecraft'], s.c.position.clone(), '#f5c45e'); L('e', ['Yer', 'Земля', 'Earth'], V3(0, 6.4, 0)); },
    hud: s => k(X('Bosib o‘tilgan yo‘l', 'Пройденный путь', 'Distance travelled')) + `s = <b>${f(s.d, 0)} ${X('km', 'км', 'km')}</b> · t = <b>${f(s.t, 0)} ${s_()}</b> = <b>${f(s.t / 60, 1)} ${X('min', 'мин', 'min')}</b>`,
    q: s => ({ q: [`Tezlik ${f(s.P.v, 1)} km/s bo‘lsa, 44 000 km yo‘lga necha sekund ketadi?`, `Сколько секунд занимает путь 44 000 км при скорости ${f(s.P.v, 1)} км/с?`, `How many seconds does 44 000 km take at ${f(s.P.v, 1)} km/s?`], a: 44000 / s.P.v, u: U.s, why: [`t = 44 000 : ${f(s.P.v, 1)} ≈ ${f(44000 / s.P.v, 0)} s ≈ ${f(44000 / s.P.v / 60, 0)} min.`, `t = 44 000 : ${f(s.P.v, 1)} ≈ ${f(44000 / s.P.v, 0)} с ≈ ${f(44000 / s.P.v / 60, 0)} мин.`, `t = 44 000 ÷ ${f(s.P.v, 1)} ≈ ${f(44000 / s.P.v, 0)} s ≈ ${f(44000 / s.P.v / 60, 0)} min.`] })
  };

  /* 7. 100 m yo‘lakda ikki yuguruvchi va shamol (soddalashtirilgan: shamol tezlikni ±Δ ga o‘zgartiradi) */
  const wind = {
    key: 'shamol', name: ['Shamol', 'Ветер', 'Wind'], kick: ['o‘rtacha tezlik', 'средняя скорость', 'average speed'], title: ['Shamol yordam beradimi?', 'Помогает ли ветер?', 'Does the wind help?'],
    text: ['Yuguruvchi 200 m ni shamolga qarshi, 200 m ni shamol yo‘nalishida yuguradi. Model soddalashtirilgan: shamol tezlikni bir xil miqdorga kamaytiradi yoki oshiradi. Qarshi tomonga ko‘proq vaqt ketadi, shuning uchun umumiy vaqt shamolsiz kundagidan katta chiqadi.', 'Бегун пробегает 200 м против ветра и 200 м по ветру. Модель упрощена: ветер уменьшает или увеличивает скорость на одну и ту же величину. Против ветра уходит больше времени, поэтому общее время больше, чем в безветренный день.', 'A runner covers 200 m against the wind and 200 m with it. In this simplified model the wind lowers or raises the speed by the same amount. More time is spent going against it, so the total time is longer than on a calm day.'],
    fml: ['t = 200/(v − w) + 200/(v + w)'], env: 'day', cam: [0, 1.8, 0, 11, .5, 1.36], sh: 14, P: { v: 8, w: 2 }, fast: [4],
    ctl: [{ k: 'v', lab: ['Shamolsiz tezlik v', 'Скорость без ветра v', 'Speed in still air v'], min: 6, max: 9, st: .5, u: U.ms }, { k: 'w', lab: ['Shamol ta’siri w', 'Влияние ветра w', 'Wind effect w'], min: 0, max: 4, st: .5, u: U.ms }],
    follow: s => V3(s.x, 0, 0),
    build(s, g) { g.add(K.track(-20, 220, 6)); g.add(K.trees([...K.row(-30, 230, 8, -12)])); s.r = K.person({ top: 0xdc2626, bot: 0x111827, shorts: 1, sleeve: 'vest' }); g.add(s.r); s.fl = []; [0, 50, 100, 150, 200].forEach(x => { const p = grp(at(K.cyl(.04, .05, 5, K.metal()), 0, 2.5, 0)); const G = new THREE.PlaneGeometry(1.6, .9, 16, 4); G.translate(-.8, 0, 0); const fl = K.cast(new THREE.Mesh(G, K.std([0x1d9bf0, 0xf8fafc, 0x16a34a][x / 50 % 3], { side: THREE.DoubleSide }))); fl.position.y = 4.5; p.add(fl); at(p, x, 0, -5.4); g.add(p); s.fl.push(fl); }); },
    reset(s) { s.d = 0; s.x = 0; }, step(h, s) { const v = s.d < 200 ? s.P.v - s.P.w : s.P.v + s.P.w; s.V = v; s.d += v * h; if (s.d >= 400) { s.d = 400; return false; } },
    view(s) { const bk = s.d > 200; s.x = bk ? 400 - s.d : s.d; at(s.r, s.x, .02, bk ? .61 : -.61); s.r.rotation.y = bk ? PI : 0; s.run ? s.r.userData.run(s.d) : s.r.userData.stand(s.t); },
    idle(dt, s, now) { const w = s.P.w; s.fl.forEach((m, i) => { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, .16 * Math.min(1, w / 2) * -p.getX(j) * Math.sin(p.getX(j) * 4 + now * (3 + w * 2) + i)); p.needsUpdate = true; m.rotation.z = (1 - Math.min(1, w / 2.5)) * 1.2; }); if (!s.run) s.r.userData.stand(now % 3); },
    labels(s, L) { L('f', s.P.w ? ['bayroq: shamol yo‘nalishi', 'флаг: направление ветра', 'flag: wind direction'] : ['shamolsiz', 'штиль', 'calm'], V3(Math.round(s.x / 50) * 50, 4.95, -5.4)); L('r', s.d < 200 ? ['shamolga qarshi', 'против ветра', 'into the wind'] : ['shamol bilan', 'по ветру', 'with the wind'], V3(s.x, 1.85, s.d > 200 ? .6 : -.6), '#5fe8ff'); },
    hud: s => k(X('400 m: 200 m qarshi + 200 m birga', '400 м: 200 м против + 200 м по ветру', '400 m: 200 m against + 200 m with')) + `s = <b>${f(s.d, 0)} ${m()}</b> · t = <b>${f(s.t, 1)} ${s_()}</b> · ${X('shamolsiz', 'без ветра', 'calm')}: <b>${f(400 / s.P.v, 1)} ${s_()}</b>`,
    q: s => { const { v, w } = s.P, T = 200 / (v - w) + 200 / (v + w); return { q: [`v = ${f(v, 1)}, w = ${f(w, 1)} m/s uchun 400 m dagi o‘rtacha tezlikni toping.`, `Найдите среднюю скорость на 400 м при v = ${f(v, 1)}, w = ${f(w, 1)} м/с.`, `Find the average speed over 400 m for v = ${f(v, 1)}, w = ${f(w, 1)} m/s.`], a: 400 / T, u: U.ms, why: [`t = ${f(200 / (v - w), 1)} + ${f(200 / (v + w), 1)} = ${f(T, 1)} s; 400 : ${f(T, 1)} ≈ ${f(400 / T, 2)} m/s.`, `t = ${f(200 / (v - w), 1)} + ${f(200 / (v + w), 1)} = ${f(T, 1)} с; 400 : ${f(T, 1)} ≈ ${f(400 / T, 2)} м/с.`, `t = ${f(200 / (v - w), 1)} + ${f(200 / (v + w), 1)} = ${f(T, 1)} s; 400 ÷ ${f(T, 1)} ≈ ${f(400 / T, 2)} m/s.`] }; }
  };
  chase.text[0] = 'Oldinda yengil avtomobil sekinroq ketmoqda, orqadan patrul mashinasi quvib kelmoqda. Har sekundda oraliq masofa tezliklar ayirmasiga teng miqdorda qisqaradi.';

  /* ================= Faqat masalalarda ochiladigan sahnalar (hid) ================= */
  // velosiped va haydovchi: g‘ildirak radiusi .34 m, burni +x
  const bike = c => {
    const g = grp(), M = K.paint(c), D = K.std(0x15181d, { roughness: .8 }), st = K.metal(), R = (a, b, r = .017) => g.add(K.rod(a, b, r, M)), T3 = window.THREE;
    const W = [-.5, .5].map(x => { const w = grp(new T3.Mesh(new T3.TorusGeometry(.33, .017, 12, 44), D), new T3.Mesh(new T3.TorusGeometry(.305, .009, 8, 44), st)); for (let i = 0; i < 14; i++) { const a = i * PI / 7; w.add(K.rod([0, 0, i % 2 ? .02 : -.02], [.3 * Math.cos(a), .3 * Math.sin(a), 0], .0022, st, 5)); } at(w, x, .34, 0); g.add(w); return w; });
    R([-.08, .3, 0], [-.2, .84, 0]); R([-.08, .3, 0], [.34, .74, 0], .02); R([-.19, .78, 0], [.34, .82, 0]); R([-.5, .34, 0], [-.08, .3, 0], .012); R([-.5, .34, 0], [-.19, .76, 0], .011); R([.5, .34, 0], [.33, .92, 0], .014);
    g.add(at(box(.25, .05, .13, D), -.22, .88, 0), K.rod([.36, .95, -.22], [.36, .95, .22], .014, D), K.rod([.36, .95, 0], [.33, .85, 0], .014, st), at(K.cyl(.09, .09, .012, st), -.08, .3, .05)); g.children[g.children.length - 1].rotation.x = PI / 2;
    const p = K.person({ top: 0xf59e0b, bot: 0x111827, helmet: 0xf4f6f8 }); g.add(p); const cr = [grp(K.rod([0, 0, 0], [0, .17, 0], .01, st), at(box(.09, .02, .08, D), 0, .17, .05)), grp(K.rod([0, 0, 0], [0, .17, 0], .01, st), at(box(.09, .02, .08, D), 0, .17, -.05))]; cr.forEach((q, i) => { at(q, -.08, .3, i ? -.07 : .07); g.add(q); });
    g.userData.go = d => { W.forEach(w => { w.rotation.z = -d / .34; }); const a = -d / .34 / 2.2, u = p.userData; u.still(); u.pelvis(-.22, .95, 0); u.bend('spine_01', -.55); g.updateMatrixWorld(true); [['r', 1], ['l', -1]].forEach(([q, z], i) => { const b = a + i * PI; cr[i].rotation.z = b; cr[i].children[1].rotation.z = -b; u.foot(q, g.localToWorld(V3(-.08 - .17 * Math.sin(b), .37 + .17 * Math.cos(b), z * .1))); u.reach(q, g.localToWorld(V3(.36, .97, z * .19)), [-.2, -1, z * .3]); }); };
    return g;
  };
  // haqiqiy fotodan kesib olingan hayvon: tekis surat, har doim yon tomondan ko‘rinadi
  const cutout = (src, h, w) => { const T = new THREE.TextureLoader().load(src); T.encoding = THREE.sRGBEncoding; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T, transparent: true, alphaTest: .35, side: THREE.DoubleSide, toneMapped: false })); m.position.y = h / 2; m.castShadow = true; return grp(m); };
  const bird = () => { const g = grp(), M = K.std(0x1b2a4a, { roughness: .5 }), w = K.std(0xf1ede4), b = K.lathe([[.001, -.09], [.022, -.05], [.03, 0], [.024, .05], [.001, .09]], M); b.rotation.z = -PI / 2; g.add(b, at(K.sph(.022, M, 16), .085, .012, 0), at(K.sph(.026, w, 16), .01, -.01, 0)); const L = [-1, 1].map(z => { const q = K.extr([[-.03, 0], [.04, 0], [-.05, .19]], .004, M, 0); q.rotation.x = z * PI / 2; const o = grp(q); g.add(o); return o; }); [-1, 1].forEach(z => g.add(K.rod([-.08, 0, z * .01], [-.17, 0, z * .035], .004, M))); g.userData.go = (d, t) => L.forEach((o, i) => { o.rotation.x = (i ? -1 : 1) * .7 * Math.sin(t * 22); }); g.scale.setScalar(4); return g; };
  const snail = () => { const g = grp(), S1 = K.std(0x9a6a3a, { roughness: .35 }), S2 = K.std(0x5a3a1c, { roughness: .4 }), B = K.std(0xa99a84, { roughness: .55 }); for (let i = 0; i < 90; i++) { const u = i / 90, a = u * 5.4 * PI, r = .018 * Math.pow(1 - u, 1.05) + .0008; const q = K.sph(.0128 * (1 - u) + .0012, i % 9 < 2 ? S2 : S1, 14); at(q, -.004 + r * Math.cos(a - .9), .024 + r * Math.sin(a - .9), .004 * u); g.add(q); } const b = K.sph(1, B, 28); b.scale.set(.034, .006, .009); at(b, .004, .006, 0); const n = K.sph(1, B, 22); n.scale.set(.012, .008, .0075); at(n, .034, .012, 0); g.add(b, n); [-1, 1].forEach(z => g.add(K.rod([.041, .016, z * .003], [.052, .03, z * .007], .0011, B), at(K.sph(.0017, K.std(0x111111), 10), .052, .03, z * .007))); return g; };
  const KIND = { car: m => K.car(m.c || 0xc81e1e), bus: m => K.bus(m.c || 0x16803d, m.t || '7'), yur: m => K.person(m.o || { top: 0xdc2626, bot: 0x111827, shorts: 1, sleeve: 'vest' }), pie: m => K.person(m.o || { top: 0x2563eb, bot: 0x1f2937, sleeve: 'long', longHair: 1 }), bike: m => bike(m.c || 0x1d4ed8), gep: () => cutout('img/2-1/gepard-k.webp', .9, 1.95), kiy: () => cutout('img/2-1/kiyik-k.webp', 1.2, 1.68), qush: bird };
  const OY = { car: 1.6, bus: 3.1, yur: 1.85, pie: 1.85, bike: 1.85, gep: 1.15, kiy: 1.25, qush: 2.6 };
  /* Yo‘l yoki yo‘lak: P.mv — harakatlanuvchilar [{k, v, z, n:[uz,ru,en], c, x0, st}], P.L — masofa, P.y — 'yol' | 'track' | 'dala' */
  const line = {
    key: 'yol', hid: 1, fresh: 1, go: true, name: ['Yo‘l', 'Дорога', 'Road'], title: ['Yo‘l', 'Дорога', 'Road'], text: [''], env: 'day', cam: [0, 1.2, 0, 14, .35, 1.33], sh: 16, fog: 700, P: { mv: [], L: 100 }, ts: s => s.P.ts || 1,
    build(s, g) {
      const { L, mv, y = 'yol' } = s.P; s.cam = [0, 1.2, 0, s.P.r || 14, .35, 1.33]; g.add(y === 'track' ? K.track(-12, L + 25, 6) : y === 'yol' ? K.road(-120, L + 160, 9) : grp());
      g.add(K.trees(K.row(-110, L + 150, Math.max(10, L / 60), -13))); if (y === 'yol') for (let i = 0, n = Math.min(16, Math.ceil(L / 60) + 3); i < n; i++) g.add(at(K.house(11 + i % 3 * 3, 6 + 3 * (i % 3), 9, [0xd8cbb6, 0xe7ddcf, 0xcfb8a0][i % 3]), -60 + i * (L + 160) / n, 0, -27));
      const p = K.metal(0x6b7280, .4), st = L / (s.P.n || 4); for (let i = 0; i <= (s.P.n || 4); i++) { const d = i * st, q = K.sign(s.P.bel ? s.P.bel[0][i] : d >= 1000 ? f(d / 1000, 2).replace(/[,.]?0+$/, '') + ' km' : f(d, 0) + ' m', 1.7, .62, i ? '#0b5cab' : '#15803d', '#fff'); g.add(at(K.cyl(.035, .035, 2.4, p), d, 1.2, -6), at(q, d, 2.5, -5.95)); g.add(at(box(.12, .012, y === 'yol' ? 8.6 : 7.2, K.std(0xf8fafc)), d, .021, 0)); }
      s.o = mv.map(m => { const o = KIND[m.k](m); g.add(o); return o; });
    },
    reset(s) { s.d = s.P.mv.map(m => m.x0 || 0); },
    step(h, s) { let on = 0; s.P.mv.forEach((m, i) => { const E = m.e || s.P.L; if (s.d[i] < E && s.t >= (m.st || 0)) s.d[i] = Math.min(E, s.d[i] + (m.v2 && s.d[i] >= E / 2 ? m.v2 : m.v) * h); if (s.d[i] < E) on = 1; }); return on ? undefined : false; },
    view(s) { s.P.mv.forEach((m, i) => { const o = s.o[i], d = s.d[i], z = m.z || 0, mv = s.run && s.t >= (m.st || 0) && d < (m.e || s.P.L); at(o, d - (m.k === 'car' ? 1.34 : m.k === 'bus' ? 5 : 0), m.k === 'qush' ? 2.2 : .02, z); const u = o.userData; if (m.k === 'car' || m.k === 'bus') K.roll(o, d); else if (m.k === 'yur') mv ? u.run(d) : u.stand(s.t); else if (m.k === 'pie') mv ? u.walk(d) : u.stand(s.t); else if (m.k === 'gep' || m.k === 'kiy') o.position.y = mv ? .1 * Math.abs(Math.sin(d / 3)) : 0; else if (u.go) u.go(d, s.t); }); },
    // hamma harakatlanuvchi ko‘rinsin: oraliq ochilgani sari kamera uzoqlashadi; juda uzoqlashsa, birinchisini kuzatadi
    follow: s => { const a = Math.max(...s.d), b = Math.min(...s.d); return V3(a - b > 3 * (s.P.r || 14) ? s.d[0] : (a + b) / 2, 0, 0); }, zoom: s => { const q = (Math.max(...s.d) - Math.min(...s.d)) / (s.P.r || 14); return q > 3 ? 1 : Math.max(1, q * 1.25); },
    labels(s, L) { s.P.mv.forEach((m, i) => m.n && L('m' + i, m.n, V3(s.d[i], OY[m.k] || 1.8, m.z || 0), ['#5fe8ff', '#f5c45e', '#a7f3cf'][i % 3])); if (s.P.fin) L('f', s.P.fin, V3(s.P.L, 2.9, -5.95)); }
  };
  /* Haqiqiy sun’iy yo‘ldosh suratidagi yo‘l: P.a, P.b — shaharlar, img px da */
  const map = {
    key: 'xarita', hid: 1, go: true, name: ['Xarita', 'Карта', 'Map'], title: ['Xarita', 'Карта', 'Map'], text: [''], env: 'lab', cam: [0, 0, 0, 15, 0, .55], sh: 14, P: { v: 70, L: 84 }, ts: s => s.P.L / s.P.v / 9, h: .0002,
    build(s, g) {
      const T = new THREE.TextureLoader().load('img/2-1/vodiy.webp'); T.encoding = THREE.sRGBEncoding; T.anisotropy = 8; const G = { w: 470, h: 230, yol: [[136, 119], [180, 122], [222, 137], [268, 141], [309, 158]] }, k = 16 / G.w, H = G.h * k; const m = new THREE.Mesh(new THREE.PlaneGeometry(16, H), new THREE.MeshBasicMaterial({ map: T, toneMapped: false })); m.rotation.x = -PI / 2; g.add(m, at(box(16.3, .2, H + .3, K.std(0x6b4a2b, { roughness: .6 })), 0, -.115, 0));
      const W = ([x, y]) => V3(x * k - 8, .04, y * k - H / 2); s.way = new THREE.CatmullRomCurve3(G.yol.map(W)); g.add(new THREE.Mesh(new THREE.TubeGeometry(s.way, 60, .035, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }))); s.done_ = new THREE.Mesh(new THREE.TubeGeometry(s.way, 60, .055, 8), new THREE.MeshBasicMaterial({ color: 0xff5a36 })); g.add(s.done_);
      [0, 1].forEach(u => { const c = s.way.getPoint(u); g.add(at(K.cyl(.13, .13, .05, K.std(u ? 0x15803d : 0x1d4ed8)), c.x, .05, c.z)); }); s.c = K.car(0xf4f6f8); s.c.scale.setScalar(.16); g.add(s.c);
    },
    reset(s) { s.u = 0; }, step(h, s) { s.u += s.P.v * h / s.P.L; if (s.u >= 1) { s.u = 1; return false; } },
    view(s) { const p = s.way.getPointAt(s.u), t = s.way.getTangentAt(s.u); at(s.c, p.x, .07, p.z); s.c.rotation.y = -Math.atan2(t.z, t.x); K.roll(s.c, s.u * 40); s.done_.geometry.setDrawRange(0, Math.floor(s.u * 60) * 48); },
    labels(s, L) { L('a', ['Qo‘qon', 'Коканд', 'Kokand'], s.way.getPoint(0), '#93c5fd'); L('b', ['Farg‘ona', 'Фергана', 'Fergana'], s.way.getPoint(1), '#86efac'); L('c', ['avtomobil (kattalashtirilgan)', 'автомобиль (увеличен)', 'car (enlarged)'], s.c.position.clone().setY(.35), '#f5c45e'); }
  };
  /* Jarlikdan tushayotgan tosh: 2 s da 20 m, 3 s da 45 m (g = 10 m/s², havo qarshiligi hisobga olinmaydi) */
  const stone = {
    key: 'tosh', hid: 1, go: true, name: ['Tosh', 'Камень', 'Stone'], title: ['Tosh', 'Камень', 'Stone'], text: [''], env: 'day', cam: [2, 23, 0, 66, .5, 1.42], sh: 40, fog: 600, P: {}, ts: .6, h: .002,
    build(s, g) { const r = K.std(0x8c7a66, { roughness: .97 }), r2 = K.std(0x756452, { roughness: .97 }); for (let i = 0; i < 15; i++) for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 1), (i + j) % 3 ? r : r2); b.scale.set(1.25, .62, 1.2); b.rotation.set(rnd(0, 3), rnd(0, 3), 0); at(b, -8.4 - rnd(0, 1.6), i * 3.1 - .4, -10 + j * 5); K.cast(b); g.add(b); } g.add(at(box(16, 45, 24, r), -16.5, 22.5, 0), at(box(17, .5, 25, K.std(0x6f9a4a, { roughness: 1 })), -16, 45.1, 0)); const p = K.metal(0xf8fafc, .5); [[45, '0 m'], [25, '20 m'], [0, '45 m']].forEach(([y, t]) => { const q = K.sign(t, 4.6, 1.7, '#0b1326', '#f5c45e'); g.add(at(q, 9, y + (y ? 0 : 1.4), 0), at(box(6.4, .12, .12, p), 3.6, y + (y ? 0 : .1), 0)); }); s.b = new THREE.Mesh(new THREE.DodecahedronGeometry(.75, 1), K.std(0x4b5563, { roughness: .95 })); K.cast(s.b); g.add(s.b); g.add(K.trees(K.row(-50, 60, 9, -20))); },
    reset(s) { s.y = 45; }, step(h, s) { s.y = 45 - 5 * s.t * s.t; if (s.t >= 3) { s.y = 0; s.t = 3; return false; } }, view(s) { at(s.b, -1.2, s.y + .6, 0); s.b.rotation.z = -s.t * 2; },
    labels(s, L) { L('t', K.eq(`t = ${f(s.t, 1)} s`), V3(-1.2, s.y + 1.4, 0), '#5fe8ff'); }
  };
  /* Samolyot: P.v — tezlik; bulutlar orqali harakat seziladi */
  const fly = {
    key: 'samolyot', hid: 1, go: true, name: ['Samolyot', 'Самолёт', 'Plane'], title: ['Samolyot', 'Самолёт', 'Plane'], text: [''], env: 'day', ground: false, cam: [0, 60, 0, 62, .55, 1.33], sh: 40, fog: 1600, P: { v: 250 }, ts: .35, go_: 1,
    build(s, g) { s.p = K.plane(0x0b63b0); s.p.position.y = 60; g.add(s.p); s.cl = Array.from({ length: 14 }, (_, i) => { const c = K.cloud(5 + i % 3 * 2); at(c, 0, rnd(20, 95), i % 2 ? -rnd(70, 190) : -rnd(40, 90)); c.userData.x = i * 46; g.add(c); return c; }); },
    reset(s) { s.x = 0; }, step(h, s) { s.x += s.P.v * h; return s.t < (s.P.end || 6); }, view(s) { s.cl.forEach(c => { c.position.x = ((c.userData.x - s.x + 322) % 644 + 644) % 644 - 322; }); },
    labels(s, L) { L('p', ['samolyot', 'самолёт', 'plane'], V3(0, 67, 0), '#5fe8ff'); }
  };
  /* To‘lqin borib qaytadi: P.d — masofa, P.w — 'radio' | 'tovush' */
  const wave = {
    key: 'tolqin', hid: 1, fresh: 1, go: true, name: ['To‘lqin', 'Волна', 'Wave'], title: ['To‘lqin', 'Волна', 'Wave'], text: [''], env: 'day', cam: [0, 3, 0, 46, .3, 1.32], sh: 50, fog: 700, P: { d: 200, w: 'radio' }, ts: s => 1 / 6, h: .001,
    build(s, g) {
      const tv = s.P.w === 'tovush', D = s.D = tv ? 24 : 44; s.cam = [0, tv ? 2.4 : 3, 0, tv ? 27 : 46, .3, 1.32]; g.add(K.trees(K.row(-60, 60, 8, -18))); s.o = V3(-D / 2 + 1, tv ? 1.4 : 3.2, 0);
      if (tv) { const p = K.person({ top: 0x2563eb, bot: 0x1f2937 }); p.userData.still(); at(p, -D / 2, 0, 0); g.add(p); p.updateMatrixWorld(true); p.userData.arm('l', [.8, -.5, .15], [.75, .2, .55]); p.userData.arm('r', [.8, -.5, -.15], [.75, .2, -.55]); const r = K.std(0x8c7a66, { roughness: .97 }); for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(3, 1), r); b.scale.y = .8; b.rotation.set(rnd(0, 3), rnd(0, 3), 0); at(b, D / 2 + 3, 1 + (i / 5 | 0) * 3.4, -9 + i % 5 * 4.4); K.cast(b); g.add(b); } }
      else { const m = K.metal(0x9aa6b5, .35); g.add(at(K.cyl(.12, .2, 3, m), -D / 2, 1.5, 0)); const dish = K.lathe([[.01, 0], [.5, .08], [.95, .3], [1.25, .62], [1.22, .64], [.92, .34], [.01, .04]], K.std(0xe5e7eb, { side: THREE.DoubleSide, metalness: .3 })); dish.rotation.z = -PI / 2; at(dish, -D / 2, 3.2, 0); g.add(dish, K.rod([-D / 2, 3.2, 0], [-D / 2 + .8, 3.2, 0], .03, m)); const c = K.car(0xc81e1e); c.rotation.y = PI; at(c, D / 2 + 2, 0, 0); g.add(c); }
      s.r = Array.from({ length: 5 }, () => { const t = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 8, 40), new THREE.MeshBasicMaterial({ color: tv ? 0xc2410c : 0x1d4ed8, transparent: true })); t.rotation.y = PI / 2; g.add(t); return t; }); const y = K.arrow(0xf8fafc, .06); y.userData.set(V3(-D / 2, .25, 4), V3(1, 0, 0), D); g.add(y);
    },
    reset(s) { s.u = 0; }, step(h, s) { s.u = s.t * 2; if (s.u >= 2) { s.u = 2; return false; } },
    view(s) { s.r.forEach((o, i) => { const u = s.u - i * .035, b = u > 1, x = b ? 2 - u : u; o.visible = u > 0 && u < 2; o.position.set(s.o.x + x * (s.D - 1), s.o.y, 0); const k = .5 + 1.5 * (b ? 1 - x : x); o.scale.set(k, k, 1); o.material.opacity = 1 - i * .16; }); },
    labels(s, L) { const tv = s.P.w === 'tovush', D = s.D; L('a', tv ? ['o‘quvchi', 'ученик', 'student'] : ['radar', 'радар', 'radar'], V3(-D / 2, tv ? 1.9 : 4.6, 0), '#5fe8ff'); L('b', tv ? ['qoya', 'скала', 'cliff'] : ['buyum', 'объект', 'object'], V3(D / 2 + (tv ? 0 : 1), tv ? 6 : 1.6, tv ? 3 : 0), '#f5c45e'); L('w', s.u > 1 ? ['qaytmoqda', 'возвращается', 'coming back'] : ['bormoqda', 'идёт к цели', 'going out'], V3(s.o.x + (s.u > 1 ? 2 - s.u : s.u) * (D - 1), s.o.y + 1.6, 0)); L('d', tv ? ['masofa = ?', 'расстояние = ?', 'distance = ?'] : [`${f(s.P.d, 0)} m`, `${f(s.P.d, 0)} м`, `${f(s.P.d, 0)} m`], V3(0, .3, 4)); }
  };
  /* Shilliqqurt va chizg‘ich */
  const slow = {
    key: 'shilliq', hid: 1, go: true, name: ['Shilliqqurt', 'Улитка', 'Snail'], title: ['Shilliqqurt', 'Улитка', 'Snail'], text: [''], env: 'lab', cam: [0, .03, 0, .5, .3, 1.15], sh: 1, P: { v: .0043 }, ts: 20, h: .05,
    follow: s => V3(s.x, 0, 0), build(s, g) { g.add(K.table(3, .8)); const r = K.ruler(2, { w: .05 }); at(r, 0, .004, .07); g.add(r); s.o = snail(); g.add(s.o); for (let i = 0; i < 9; i++) { const lf = K.extr([[0, 0], [.03, .015], [.06, 0], [.03, -.015]], .001, K.std(0x4d7c0f, { roughness: .8 }), 0); lf.rotation.x = -PI / 2; lf.rotation.z = rnd(0, 6); at(lf, -.9 + i * .24, .002, -.12 - rnd(0, .1)); g.add(lf); } },
    reset(s) { s.x = -.9; }, step(h, s) { s.x += s.P.v * h; if (s.x >= .9) { s.x = .9; return false; } }, view(s) { at(s.o, s.x, 0, 0); s.o.scale.set(1 + .06 * Math.sin(s.x * 120), 1, 1); },
    labels(s, L) { L('s', ['shilliqqurt', 'улитка', 'snail'], V3(s.x, .05, 0), '#5fe8ff'); }
  };

  /* ================= Mustaqil tajriba (js/tajriba.js): namoyishdagi o‘sha qurilma ================= */
  gates.exp = {
    P: { d: 1, v: .8 }, tarqoq: .03, set: (d, v, r) => ({ d, v: v * r }),
    a: { k: 'v', lab: ['Turtki', 'Толчок', 'Push'], o: [[.55, ['Kuchsiz', 'Слабый', 'Gentle']], [.8, ['O‘rtacha', 'Средний', 'Medium']], [1.15, ['Kuchli', 'Сильный', 'Strong']]] },
    x: { k: 'd', sym: 's', u: U.m, lab: ['Darchalar orasi s', 'Расстояние между воротами s', 'Gate separation s'], min: .5, max: 1.4, st: .1 },
    y: { sym: 't', u: U.s, d: 3, read: s => s.t2 - s.t1, cam: [0, .09, -.25, .95, 0, 1.3], lab: ['Taymer to‘xtadi', 'Таймер остановился', 'The timer has stopped'] }, z: { sym: 'v', u: U.ms, f: (s, t) => s / t }, plot: { h: 'y', v: 'x', fit: 1 },
    dalil: ['Masofa ortganda vaqt ham shuncha marta ortadi, ularning nisbati deyarli o‘zgarmaydi. Kichik farqlar har safar turtki biroz boshqacha bo‘lgani uchun chiqadi.', 'С ростом расстояния во столько же раз растёт и время, а их отношение почти не меняется. Небольшие различия возникают потому, что толчок каждый раз немного другой.', 'When the distance grows, the time grows by the same factor, so their ratio hardly changes. Small differences appear because each push is slightly different.'],
    faraz: { q: ['Bir xil turtki bilan darchalar orasini 2 marta uzaytirsak, o‘lchangan tezlik qanday bo‘ladi?', 'Если при одинаковом толчке увеличить расстояние между воротами в 2 раза, какой будет измеренная скорость?', 'If the push is the same but the gates are twice as far apart, what happens to the measured speed?'], o: [['Ortadi', 'Увеличится', 'It increases'], ['Deyarli o‘zgarmaydi', 'Почти не изменится', 'It stays almost the same'], ['Kamayadi', 'Уменьшится', 'It decreases']], ok: 1 },
    xato: { r: ['1,20', '1,50', '1,25'], q: ['Sinfdoshingiz shu qatorni yozdi. Qaysi ustunda xato bor?', 'Одноклассник записал такую строку. В каком столбце ошибка?', 'A classmate wrote this row. Which column is wrong?'], ok: 2, why: ['To‘g‘ri: v = 1,20 : 1,50 = 0,80 m/s. Sinfdoshingiz vaqtni masofaga bo‘lgan.', 'Верно: v = 1,20 : 1,50 = 0,80 м/с. Одноклассник разделил время на расстояние.', 'Right: v = 1.20 ÷ 1.50 = 0.80 m/s. Your classmate divided time by distance.'] }
  };

  M3D({
    page: 'model-2-1', scenes: [gates, card, det, station, chase, orbit, wind, line, map, stone, fly, wave, slow],
    tour: [
      { s: 'darcha', P: { v: .8, d: 1 }, go: 0, say: ['Laboratoriyada aravacha tezligini o‘lchaymiz. Buning uchun ikkita kattalik kerak: yo‘l va vaqt.', 'Измерим в лаборатории скорость тележки. Для этого нужны две величины: путь и время.', 'Let us measure the speed of a trolley in the laboratory. We need two quantities: distance and time.'] },
      { cam: [0, .08, 0, 1.7, 0, 1.02], show: ['s = 1,00 m', 's = 1,00 м', 's = 1.00 m'], say: ['Avval ikki nurli darcha orasidagi masofani chizg‘ich bilan o‘lchaymiz. U bir metrga teng.', 'Сначала линейкой измеряем расстояние между двумя световыми воротами. Оно равно одному метру.', 'First we use a ruler to measure the distance between the two light gates. It is one metre.'] },
      { go: 1, until: s => s.t1 != null, cam: [-.5, .1, 0, 1, .5, 1.15], say: ['Aravachani yengil turtamiz. U birinchi darchadagi nurni to‘sdi va taymer shu zahoti ishga tushdi.', 'Слегка толкаем тележку. Она перекрыла луч первых ворот, и таймер сразу включился.', 'We give the trolley a gentle push. It has just cut the beam of the first gate, and the timer started at once.'] },
      { go: 1, until: s => s.t2 != null, cam: [.5, .1, 0, 1, -.4, 1.15], say: ['Endi u ikkinchi darchaga yetib keldi. Nur to‘sildi va taymer to‘xtadi.', 'Теперь тележка дошла до вторых ворот. Луч перекрыт, и таймер остановился.', 'Now it has reached the second gate. The beam is cut and the timer stops.'] },
      { cam: [0, .09, -.25, .95, 0, 1.3], show: ['t = 1,25 s', 't = 1,25 с', 't = 1.25 s'], say: ['Taymer ko‘rsatishini o‘qiymiz: bir metr yo‘lga bir butun yigirma besh yuzdan sekund ketdi.', 'Считываем показание таймера: на один метр ушло одна целая двадцать пять сотых секунды.', 'We read the timer: one metre took one point two five seconds.'] },
      { cam: [.1, .1, 0, 2.5, .35, 1.2], show: ['v = s / t = 1,00 : 1,25 = 0,80 m/s', 'v = s / t = 1,00 : 1,25 = 0,80 м/с', 'v = s / t = 1.00 ÷ 1.25 = 0.80 m/s'], say: ['Yo‘lni vaqtga bo‘lamiz. Aravacha har sekundda sakson santimetr yo‘l bosgan.', 'Делим путь на время. Каждую секунду тележка проходила восемьдесят сантиметров.', 'We divide the distance by the time. The trolley covered eighty centimetres every second.'] },
      { s: 'karta', P: { v: .8, L: 5 }, say: ['Bitta darcha ham yetarli: karta uzunligini nur to‘silgan vaqtga bo‘lamiz. Bu darcha oldidagi tezlikni beradi.', 'Достаточно и одних ворот: длину карточки делим на время перекрытия луча. Получаем скорость у самих ворот.', 'One gate is enough: divide the card length by the time the beam is blocked. This gives the speed at the gate.'] },
      { s: 'detektor', P: { v: 30 }, say: ['Yo‘ldagi detektor ham shu usulda ishlaydi. Bu avtomobil sekundiga 30 metr yurdi, chegara esa 25. Chiroq yondi.', 'Дорожный датчик работает так же. Этот автомобиль ехал со скоростью 30 метров в секунду при пределе 25. Лампа загорелась.', 'A road detector works in the same way. This car travelled at 30 metres per second, but the limit is 25. The light came on.'] },
      { s: 'poyezd', say: ['Poyezd platformadan to‘liq o‘tishi uchun platforma uzunligiga o‘z uzunligini qo‘shib bosib o‘tadi.', 'Чтобы полностью пройти платформу, поезд преодолевает её длину и ещё свою собственную.', 'To clear the platform, the train must cover the platform length plus its own length.'] },
      { s: 'quvish', say: ['Patrul mashinasi har sekundda oraliqni 10 metrga qisqartiradi. Oraliq 60 metr bo‘lsa, u 6 sekundda yetib oladi.', 'Каждую секунду патруль сокращает расстояние на 10 метров. При расстоянии 60 метров он догонит за 6 секунд.', 'Each second the patrol car closes the gap by 10 metres. A gap of 60 metres takes 6 seconds.'] },
      { s: 'orbita', P: { v: 8 }, say: ['Orbitadagi kema sekundiga 8 kilometr uchadi, lekin Yer atrofini aylanib chiqishga baribir bir yarim soatdan ortiq vaqt ketadi.', 'Корабль на орбите пролетает 8 километров в секунду, но оборот вокруг Земли всё равно занимает больше полутора часов.', 'The spacecraft covers 8 kilometres every second, yet one trip around the Earth still takes over an hour and a half.'] },
      { s: 'shamol', P: { v: 8, w: 2 }, say: ['Shamol bir tomonda xalaqit beradi, boshqa tomonda yordam beradi. Lekin yo‘qotilgan vaqt yutilgan vaqtdan katta.', 'В одну сторону ветер мешает, в другую помогает. Но потерянное время больше выигранного.', 'The wind hinders one way and helps the other. But the time lost is greater than the time gained.'] },
      { s: 'darcha', P: { v: .8, d: 1 }, go: 0, say: ['Endi navbat sizga. Shu qurilmada tajribani o‘zingiz bajaring: taxmin qiling, o‘lchang va xulosa yozing.', 'Теперь ваша очередь. Проведите этот опыт сами: выдвиньте гипотезу, измерьте и запишите вывод.', 'Now it is your turn. Do this experiment yourself: make a prediction, measure and write a conclusion.'] }]
  });
})();
