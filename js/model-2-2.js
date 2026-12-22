/* «Interaktiv model: yo‘l–vaqt grafiklari (3D)» — 2.2-mavzu va 2.2-mashq. Umumiy dvigatel: js/m3d.js */
(() => {
  'use strict';
  const K = window.K3, { X, f, eq, U, V3, PI, at, grp, box, rnd } = K, k = t => `<div class="k">${t}</div>`;
  const ax = { xl: ['t, s', 't, с', 't, s'], yl: ['s, m', 's, м', 's, m'] };
  const town = g => { g.add(K.road(-200, 1500, 9)); g.add(K.trees(K.row(-180, 1480, 14, -11))); for (let i = 0; i < 18; i++) g.add(at(K.house(11 + (i % 4) * 3, 6 + 3 * (i % 3), 9, [0xd8cbb6, 0xe7ddcf, 0xcfb8a0, 0xdfe3e6][i % 4]), -150 + i * 90, 0, -25)); };
  const stop = (g, x) => { const p = K.metal(0x64748b, .4), r = grp(at(box(5, .12, 1.8, K.std(0x1d4ed8)), 0, 2.6, 0), at(box(5, 2.2, .04, K.glass(.3)), 0, 1.3, -.85), at(box(3.4, .08, .5, K.std(0x9a6b3c)), 0, .5, -.5)); [-2.4, 2.4].forEach(a => [-.8, .8].forEach(b => r.add(at(K.cyl(.04, .04, 2.6, p), a, 1.3, b)))); const q = K.sign('BEKAT', 1.6, .4); at(q, 0, 2.85, .92); r.add(q); at(r, x, 0, -6.2); g.add(r); };

  /* 1. Avtobus safari: A — tez, B — bekatda, D — sekin */
  const S = (P, t) => t < 40 ? P.v1 * t : t < 40 + P.w ? P.v1 * 40 : P.v1 * 40 + P.v2 * (t - 40 - P.w);
  const bus = {
    key: 'avtobus', name: ['Avtobus', 'Автобус', 'Bus'], kick: ['safar hikoyasi', 'история поездки', 'the story of a journey'], title: ['Avtobus safari grafikda', 'Поездка автобуса на графике', 'A bus journey as a graph'],
    text: ['A qismda avtobus tez yuradi, B qismda bekatda turadi, D qismda sekinroq yuradi. Grafik shu payt chizilib boradi: tik chiziq — katta tezlik, gorizontal chiziq — to‘xtash.', 'На участке A автобус едет быстро, на участке B стоит на остановке, на участке D едет медленнее. График строится одновременно с движением: крутая линия — большая скорость, горизонтальная — остановка.', 'In section A the bus moves fast, in B it waits at a stop and in D it moves more slowly. The graph is drawn as it travels: a steep line means a high speed, a horizontal line means it is stationary.'],
    fml: ['v(o‘rtacha) = butun yo‘l / butun vaqt', 'v(средняя) = весь путь / всё время', 'v(average) = total distance / total time'], env: 'day', cam: [0, 1.6, 0, 30, .38, 1.34], sh: 30, fog: 420, ts: 4, fast: [3], P: { v1: 15, w: 20, v2: 5 },
    ctl: [{ k: 'v1', lab: ['A: tezlik', 'A: скорость', 'A: speed'], min: 5, max: 20, st: 1, u: U['m/s'] }, { k: 'w', lab: ['B: bekatda turish', 'B: стоянка', 'B: waiting time'], min: 0, max: 40, st: 5, u: U.s }, { k: 'v2', lab: ['D: tezlik', 'D: скорость', 'D: speed'], min: 2, max: 15, st: 1, u: U['m/s'] }],
    follow: s => V3(s.x, 0, 0),
    build(s, g) { town(g); s.b = K.bus(0x15803d); s.b.position.z = -2.2; g.add(s.b); s.st = grp(); g.add(s.st); stop(s.st, 0); [0xb91c1c, 0x1d4ed8, 0xf59e0b].forEach((c, i) => { const p = K.person({ top: c, longHair: i === 1 }); at(p, -1.4 + i * 1.3, 0, -5.4); p.rotation.y = -PI / 2 + rnd(-.4, .4); s.st.add(p); }); },
    reset(s) { s.x = 0; s.st.position.x = s.P.v1 * 40 + 2; }, step(h, s) { s.x = S(s.P, s.t); return s.t < 100 + s.P.w; },
    view(s) { s.b.position.x = s.x; K.roll(s.b, s.x); s.sec = s.t < 40 ? 'A' : s.t < 40 + s.P.w ? 'B' : 'D'; },
    labels(s, L) { L('b', s.sec === 'B' ? ['B: turibdi, v = 0', 'B: стоит, v = 0', 'B: stationary, v = 0'] : eq(`${s.sec}: v = ${f(s.sec === 'A' ? s.P.v1 : s.P.v2, 0)} m/s`), V3(s.x, 3.3, -2.2), '#f5c45e'); if (Math.abs(s.x - s.st.position.x) < 60) L('s', ['bekat', 'остановка', 'bus stop'], V3(s.st.position.x + 1.6, 2.7, -6.2)); },
    hud: s => k(X('Bosib o‘tilgan yo‘l', 'Пройденный путь', 'Distance travelled')) + eq(`s = <b>${f(s.x, 0)} m</b> · t = <b>${f(s.t, 0)} s</b>`),
    plotT: ['Yo‘l–vaqt grafigi', 'График «путь — время»', 'Distance–time graph'],
    plot(s) { const T = 100 + s.P.w, p = [[0, 0]]; [40, 40 + s.P.w].forEach(t => t < s.t && p.push([t, S(s.P, t)])); p.push([s.t, s.x]); return { x: [0, T], y: [0, S(s.P, T) * 1.08], ...ax, lines: [{ pts: [[0, 0], [40, S(s.P, 40)], [40 + s.P.w, S(s.P, 40)], [T, S(s.P, T)]], col: '#3b4d74', dash: [4, 4], w: 1.4 }, { pts: p, col: '#f5c45e' }], dots: [{ x: s.t, y: s.x, t: s.sec }] }; },
    q: s => { const T = 100 + s.P.w, D = S(s.P, T); return { q: ['Butun safardagi o‘rtacha tezlikni toping (D qism 60 s davom etadi).', 'Найдите среднюю скорость всей поездки (участок D длится 60 с).', 'Find the average speed for the whole journey (section D lasts 60 s).'], a: D / T, u: U['m/s'], why: () => eq(`s = ${f(s.P.v1, 0)}·40 + ${f(s.P.v2, 0)}·60 = ${f(D, 0)} m; t = ${f(T, 0)} s; ${f(D, 0)} : ${f(T, 0)} ≈ ${f(D / T, 2)} m/s`) }; }
  };

  /* 2. Qiyalik: ikki avtomobil */
  const slope = {
    key: 'qiyalik', name: ['Qiyalik', 'Наклон', 'Gradient'], kick: ['gradiyent = tezlik', 'градиент = скорость', 'gradient = speed'], title: ['Qaysi chiziq tikroq?', 'Какая линия круче?', 'Which line is steeper?'],
    text: ['Ikki avtomobil bir vaqtda yo‘lga chiqdi va tekis harakatlanmoqda. Tezroq avtomobilning chizig‘i tikroq. Uchburchakning tik tomonini yotiq tomoniga bo‘lsangiz, tezlik chiqadi.', 'Два автомобиля выехали одновременно и движутся равномерно. У более быстрого линия круче. Разделите вертикальную сторону треугольника на горизонтальную — получится скорость.', 'Two cars set off together and move at constant speed. The faster car has the steeper line. Divide the vertical side of the triangle by the horizontal side to get the speed.'],
    fml: ['v = Δs / Δt'], env: 'day', cam: [0, 1, 0, 34, .45, 1.34], sh: 34, fog: 420, fast: [2], P: { v1: 10, v2: 20 },
    ctl: [{ k: 'v1', lab: ['Sariq avtomobil', 'Жёлтый автомобиль', 'Yellow car'], min: 5, max: 30, st: 1, u: U['m/s'] }, { k: 'v2', lab: ['Ko‘k avtomobil', 'Синий автомобиль', 'Blue car'], min: 5, max: 30, st: 1, u: U['m/s'] }],
    follow: s => V3((s.P.v1 + s.P.v2) / 2 * s.t, 0, 0), zoom: s => Math.max(1, Math.abs(s.P.v1 - s.P.v2) * s.t / 20),
    build(s, g) { town(g); s.c1 = K.car(0xeab308); s.c2 = K.car(0x1d6fd8); s.c1.position.z = 2; s.c2.position.z = -2; g.add(s.c1, s.c2); }, reset() { },
    step: (h, s) => s.t < 10, view(s) { const a = s.P.v1 * s.t, b = s.P.v2 * s.t; s.c1.position.x = a; s.c2.position.x = b; K.roll(s.c1, a); K.roll(s.c2, b); },
    labels(s, L) { L('1', eq(`s₁ = ${f(s.P.v1 * s.t, 0)} m`), V3(s.P.v1 * s.t, 1.52, 2), '#f5c45e'); L('2', eq(`s₂ = ${f(s.P.v2 * s.t, 0)} m`), V3(s.P.v2 * s.t, 1.52, -2), '#5fe8ff'); },
    hud: s => k(X('Vaqt', 'Время', 'Time')) + eq(`t = <b>${f(s.t, 1)} s</b>`),
    plotT: ['Yo‘l–vaqt grafigi', 'График «путь — время»', 'Distance–time graph'],
    plot(s) { const v = s.P.v2, M = Math.max(s.P.v1, v) * 10; return { x: [0, 10], y: [0, M * 1.05], ...ax, lines: [{ pts: [[0, 0], [10, s.P.v1 * 10]], col: '#f5c45e' }, { pts: [[0, 0], [10, v * 10]], col: '#5fe8ff' }], dots: [{ x: s.t, y: s.P.v1 * s.t }, { x: s.t, y: v * s.t, col: '#5fe8ff' }], tri: { a: [3, v * 3], b: [8, v * 8], t: [eq('Δt = 5 s'), eq(`Δs = ${f(v * 5, 0)} m`)] } }; },
    q: s => ({ q: ['Pushti uchburchakdan ko‘k avtomobil tezligini toping.', 'По розовому треугольнику найдите скорость синего автомобиля.', 'Use the pink triangle to find the speed of the blue car.'], a: s.P.v2, u: U['m/s'], why: () => eq(`v = Δs : Δt = ${f(s.P.v2 * 5, 0)} : 5 = ${f(s.P.v2, 0)} m/s`) })
  };

  /* 3. Grafik va harakatni moslash: laboratoriya aravachasi, masofa datchigi */
  const MF = { A: t => .28 * t, B: () => .7, D: t => 1.4 * (1 - Math.exp(-t / 1.6)), E: t => .056 * t * t };
  const match = {
    key: 'moslash', name: ['Grafikni moslang', 'Подберите график', 'Match the graph'], kick: ['to‘rt xil harakat', 'четыре вида движения', 'four kinds of motion'], title: ['Harakat va uning grafigi', 'Движение и его график', 'A motion and its graph'],
    text: ['Stol chetidagi tovush datchigi aravachagacha masofani o‘lchaydi. To‘rt harakatdan birini tanlang, aravachani kuzating va grafik qanday chizilishini oldindan ayting.', 'Ультразвуковой датчик на краю стола измеряет расстояние до тележки. Выберите одно из четырёх движений, наблюдайте за тележкой и предскажите вид графика.', 'An ultrasonic sensor at the end of the bench measures the distance to the trolley. Choose one of the four motions, watch the trolley and predict the graph.'],
    env: 'lab', cam: [.05, .1, 0, 2.4, .35, 1.2], P: { m: 'A' }, h: .005,
    ctl: [{ k: 'm', seg: [['A', ['A']], ['B', ['B']], ['D', ['D']], ['E', ['E']]] }],
    build(s, g) { g.add(K.table(3, .9)); const al = K.metal(0xc7ced6, .35); g.add(at(box(2.1, .02, .12, al), 0, .01, 0)); const r = K.ruler(1.8); at(r, -.85, .001, .16); g.add(r); s.c = K.cart(0x2563eb, { card: .06 }); g.add(s.c); const d = grp(at(box(.05, .09, .1, K.std(0x1f2937)), 0, .1, 0), at(box(.02, .06, .02, K.metal()), 0, .03, 0)); [-.022, .022].forEach(z => { const e = K.cyl(.017, .017, .012, K.metal(0xd1d5db), 24); e.rotation.z = PI / 2; at(e, .028, .1, z); d.add(e); }); at(d, -.98, .02, 0); g.add(d); s.w = []; for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.05, .0025, 8, 28, PI), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true })); t.rotation.z = -PI / 2; g.add(t); s.w.push(t); } },
    reset(s) { s.x = MF[s.P.m](0); }, step(h, s) { s.x = MF[s.P.m](s.t); return s.t < 5; },
    view(s) { at(s.c, -.8 + s.x, .022, 0); K.roll(s.c, s.x); }, idle(dt, s, now) { s.w.forEach((w, i) => { const u = (now * .8 + i / 3) % 1; at(w, -.94 + u * (s.x + .05), .12, 0); w.material.opacity = .8 * (1 - u); }); },
    labels(s, L) { L('d', ['masofa datchigi', 'датчик расстояния', 'motion sensor'], V3(-.98, .17, 0), '#5fe8ff'); L('c', eq(`s = ${f(s.x, 2)} m`), V3(-.8 + s.x, .155, 0), '#f5c45e'); },
    hud: s => k(X('Datchik ko‘rsatishi', 'Показания датчика', 'Sensor reading')) + eq(`s = <b>${f(s.x, 2)} m</b> · t = <b>${f(s.t, 1)} s</b>`),
    plotT: ['Yo‘l–vaqt grafigi', 'График «путь — время»', 'Distance–time graph'], plot(s) { const p = []; for (let t = 0; t <= s.t + 1e-6; t += .1) p.push([t, MF[s.P.m](t)]); return { x: [0, 5], y: [0, 1.5], ...ax, lines: [{ pts: p, col: '#f5c45e' }], dots: [{ x: s.t, y: s.x }] }; },
    q: s => ({ q: ['Bu qanday harakat?', 'Какое это движение?', 'What kind of motion is this?'], opts: [['o‘zgarmas tezlik', 'постоянная скорость', 'constant speed'], ['tinch holat', 'покой', 'at rest'], ['sekinlashish', 'замедление', 'slowing down'], ['tezlashish', 'ускорение', 'speeding up']], ok: 'ABDE'.indexOf(s.P.m), why: { A: ['Chiziq qiya va to‘g‘ri: teng vaqtlarda teng yo‘l.', 'Линия прямая и наклонная: за равное время равные пути.', 'A straight sloping line: equal distances in equal times.'], B: ['Chiziq gorizontal: masofa o‘zgarmaydi.', 'Линия горизонтальна: расстояние не меняется.', 'A horizontal line: the distance does not change.'], D: ['Chiziq tobora yotiqlashadi: tezlik kamayadi.', 'Линия становится положе: скорость уменьшается.', 'The line gets less steep: the speed is falling.'], E: ['Chiziq tobora tiklashadi: tezlik ortadi.', 'Линия становится круче: скорость растёт.', 'The line gets steeper: the speed is rising.'] }[s.P.m], hint: ['Chiziq qiyaligi qanday o‘zgarayotganiga qarang.', 'Посмотрите, как меняется наклон линии.', 'Look at how the gradient changes.'] })
  };

  /* 4. Tog‘ marafoni: 42 km, soat 9 da start; 1 birlik = 50 m */
  const hill = d => 34 * Math.pow(Math.sin(PI * Math.min(1, Math.max(0, d / 840))), 2) + 2.2 * Math.sin(d / 34) * Math.min(1, Math.max(0, d) / 60);
  const mount = {
    key: 'marafon', name: ['Tog‘ marafoni', 'Горный марафон', 'Mountain race'], kick: ['soatlab davom etgan yo‘l', 'многочасовой путь', 'a race lasting hours'], title: ['Tog‘ marafoni: 42 km', 'Горный марафон: 42 км', 'A 42 km mountain race'],
    text: ['Yuguruvchi soat 9:00 da start oldi. Dovongacha 21 km tepalikka, keyin dam olish va yana 21 km pastga. Grafikdagi qiyaliklarni solishtiring. Yuguruvchi ko‘rinishi uchun kattalashtirib chizilgan.', 'Бегун стартовал в 9:00. До перевала 21 км вверх, затем отдых и ещё 21 км вниз. Сравните наклоны на графике. Бегун изображён увеличенным.', 'A runner starts at 9:00. It is 21 km up to the pass, then a rest, then 21 km down. Compare the gradients on the graph. The runner is drawn larger than life.'],
    fml: ['v = Δs / Δt'], env: 'day', cam: [0, 2.2, 0, 17, .5, 1.3], sh: 18, fog: 260, ts: 720, h: 5, fast: [3], P: { v1: 7, w: 30, v2: 12 },
    ctl: [{ k: 'v1', lab: ['Yuqoriga tezlik', 'Скорость вверх', 'Speed uphill'], min: 5, max: 10, st: .5, u: U['km/h'] }, { k: 'w', lab: ['Dam olish', 'Отдых', 'Rest'], min: 0, max: 60, st: 10, u: U.min }, { k: 'v2', lab: ['Pastga tezlik', 'Скорость вниз', 'Speed downhill'], min: 8, max: 15, st: .5, u: U['km/h'] }],
    follow: s => V3(s.x * 20, hill(s.x * 20), 0),
    build(s, g) {
      const G = new THREE.PlaneGeometry(1100, 160, 550, 40); G.rotateX(-PI / 2); const p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 420, z = p.getZ(i), a = Math.abs(z); p.setX(i, x); p.setY(i, hill(x) + (a > 2.5 ? Math.sin(x / 9 + z / 5) * Math.min(1.6, (a - 2.5) * .12) + (z < 0 ? Math.pow(a / 24, 2) * 1.6 : -a * .1) : 0) + .03); } G.computeVertexNormals(); const m = K.cast(new THREE.Mesh(G, K.std(0xffffff, { map: K.tex(K.grassT(), 260, 40), roughness: 1 }))); m.castShadow = false; g.add(m);
      const R = new THREE.PlaneGeometry(1100, 2.6, 550, 1); R.rotateX(-PI / 2); const q = R.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i) + 420; q.setX(i, x); q.setY(i, hill(x) + .08); } R.computeVertexNormals(); const r = new THREE.Mesh(R, K.std(0xb79b74, { map: K.tex(K.asphaltT(), 300, 1), roughness: 1 })); r.receiveShadow = true; g.add(r);
      const T = K.trees(K.row(-40, 880, 9, -9, .9)); const im = T.children, M = new THREE.Matrix4(); im.forEach(c => { for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, M); M.elements[13] += hill(M.elements[12]) - .3; c.setMatrixAt(i, M); } }); g.add(T); const st = K.std(0x8b8a86, { roughness: 1 }); for (let i = 0; i < 90; i++) { const x = rnd(-30, 870), b = new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.2, .9), 1), st); K.cast(b); b.scale.y = .7; at(b, x, hill(x), rnd(0, 1) < .5 ? rnd(2.4, 6) : -rnd(2.4, 6)); g.add(b); }
      s.r = K.person({ top: 0xf97316, bot: 0x111827, shorts: 1 }); g.add(s.r); [[0, 'START'], [420, '21 km'], [840, '42 km']].forEach(([x, t]) => { const q = grp(at(K.cyl(.06, .06, 3.4, K.metal()), 0, 1.7, 0)), a = K.sign(t, 1.9, .7, '#b91c1c'); at(a, 0, 3, .08); q.add(a); at(q, x, hill(x), -2.2); g.add(q); });
    },
    reset(s) { s.x = 0; s.p = 0; }, T: s => [21 / s.P.v1, 21 / s.P.v1 + s.P.w / 60, 21 / s.P.v1 + s.P.w / 60 + 21 / s.P.v2],
    step(h, s) { const H = s.t / 3600, [a, b, c] = s.T(s); s.x = H < a ? H * s.P.v1 : H < b ? 21 : Math.min(42, 21 + (H - b) * s.P.v2); s.p = H < a ? 1 : H < b ? 0 : 2; if (H >= c) { s.x = 42; s.p = 0; return false; } },
    view(s) { const X0 = s.x * 20; at(s.r, X0, hill(X0) + .08, 0); }, idle(dt, s, now) { s.run && s.p ? s.r.userData.run(now * 3) : s.r.userData.stand(now % 3); },
    labels(s, L) { L('r', s.p === 1 ? ['yuqoriga', 'вверх', 'uphill'] : s.p === 2 ? ['pastga', 'вниз', 'downhill'] : ['yuguruvchi', 'бегун', 'runner'], V3(s.x * 20, hill(s.x * 20) + 1.85, 0), '#5fe8ff'); },
    hud: s => { const M = 540 + s.t / 60; return k(X('Soat', 'Время', 'Clock')) + `<b>${Math.floor(M / 60)}:${String(Math.floor(M % 60)).padStart(2, '0')}</b> · ` + eq(`s = <b>${f(s.x, 1)} km</b>`); },
    plotT: ['Yo‘l–vaqt grafigi', 'График «путь — время»', 'Distance–time graph'], plot(s) { const [a, b, c] = s.T(s), H = Math.min(c, s.t / 3600), P = [[0, 0], [a, 21], [b, 21], [c, 42]], d = P.filter(q => q[0] < H); d.push([H, s.x]); return { x: [0, Math.ceil(c)], y: [0, 45], xl: ['t, h', 't, ч', 't, h'], yl: ['s, km', 's, км', 's, km'], lines: [{ pts: P, col: '#3b4d74', dash: [4, 4], w: 1.4 }, { pts: d, col: '#f5c45e' }], dots: [{ x: H, y: s.x }] }; },
    q: s => { const c = s.T(s)[2]; return { q: ['Butun marafondagi o‘rtacha tezlikni km/h da toping (dam olish bilan birga).', 'Найдите среднюю скорость на всём марафоне в км/ч (с учётом отдыха).', 'Find the average speed for the whole race in km/h (including the rest).'], a: 42 / c, u: U['km/h'], why: () => eq(`t = 21 : ${f(s.P.v1, 1)} + ${f(s.P.w / 60, 2)} + 21 : ${f(s.P.v2, 1)} ≈ ${f(c, 2)} h; 42 : ${f(c, 2)} ≈ ${f(42 / c, 1)} km/h`) }; }
  };

  M3D({
    page: 'model-2-2', scenes: [bus, slope, match, mount],
    tour: [
      { s: 'avtobus', P: { v1: 15, w: 20, v2: 5 }, say: ['Avtobus tez yursa, chiziq tik ko‘tariladi. Bekatda turganda chiziq gorizontal bo‘ladi: vaqt o‘tyapti, yo‘l esa o‘zgarmayapti.', 'Когда автобус едет быстро, линия круто идёт вверх. На остановке она горизонтальна: время идёт, а путь не меняется.', 'When the bus moves fast the line rises steeply. At the stop it is horizontal: time passes but the distance does not change.'] },
      { s: 'qiyalik', P: { v1: 10, v2: 20 }, say: ['Ko‘k avtomobil tezroq, uning chizig‘i tikroq. Uchburchakning tik tomonini yotiq tomoniga bo‘lamiz: 100 metr bo‘lingan 5 sekund, 20 metr sekundiga.', 'Синий автомобиль быстрее, и его линия круче. Делим вертикальную сторону треугольника на горизонтальную: 100 метров на 5 секунд — 20 метров в секунду.', 'The blue car is faster and its line is steeper. Divide the vertical side of the triangle by the horizontal side: 100 metres in 5 seconds is 20 metres per second.'] },
      { s: 'moslash', P: { m: 'E' }, say: ['Aravacha tezlashsa, chiziq tobora tiklashadi: har sekundda avvalgisidan ko‘proq yo‘l o‘tiladi.', 'Если тележка ускоряется, линия становится всё круче: за каждую секунду проходится больше, чем за предыдущую.', 'If the trolley speeds up, the line gets steeper: each second it covers more distance than in the second before.'] },
      { s: 'marafon', P: { v1: 7, w: 30, v2: 12 }, say: ['Tog‘ga chiqishda qiyalik kichik, tushishda katta. Dam olish vaqti ham o‘rtacha tezlikka ta’sir qiladi.', 'На подъёме наклон графика маленький, на спуске большой. Время отдыха тоже влияет на среднюю скорость.', 'The gradient is small on the way up and larger on the way down. The rest also affects the average speed.'] }]
  });
})();
