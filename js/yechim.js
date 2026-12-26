/* Yechim muharriri: o‘quvchi masalani shu sahifada bosqichma-bosqich yechadi, «Bajardim, tekshir» har qadamni alohida tekshiradi.
   Ifodalar o‘zimizning kichik AST parserda o‘qiladi (eval yo‘q). Bir nechta to‘g‘ri usul qabul qilinadi: formula tasodifiy
   qiymatlarda masala bog‘lanishiga mosligi bilan tekshiriladi. Birinchi muhim xato aytiladi, undan kelib chiqqanlari alohida sanalmaydi.
   erk:[…] — jadval/grafik masalasi: bog‘lanish erkin yoziladi, sonlar shu ro‘yxatdan olinadi, hisob va javob tekshiriladi.
   Masala: { giv:{s:[2.24,'m'],…}, rel:['v=s/t'], find:'v', ans:[2.8,'m/s'], conv:0|1, fm:[lo,hi,[uz,ru,en]]?, var:{…}? } — gen/yech.py yozadi.
   Tekshirish: node tools/yechim.test.js */
(() => {
  'use strict';
  /* ================= Parser ================= */
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' }, SUB = '₀₁₂₃₄₅₆₇₈₉';
  const WORD = { tezlik: 'v', 'yo‘l': 's', 'yöl': 's', masofa: 's', vaqt: 't', скорость: 'v', путь: 's', расстояние: 's', время: 't', speed: 'v', distance: 's', time: 't',
    massa: 'm', масса: 'm', mass: 'm', kuch: 'F', сила: 'F', force: 'F', ish: 'A', работа: 'A', work: 'A', bosim: 'p', давление: 'p', pressure: 'p', zichlik: 'ρ', плотность: 'ρ', density: 'ρ', hajm: 'V', объём: 'V', объем: 'V', volume: 'V',
    yuza: 'S', площадь: 'S', area: 'S', balandlik: 'h', высота: 'h', height: 'h', tezlanish: 'a', ускорение: 'a', acceleration: 'a', impuls: 'p', импульс: 'p', momentum: 'p', quvvat: 'N', мощность: 'N', power: 'N', energiya: 'E', энергия: 'E', energy: 'E' };
  const NOM = /^(?:Δ\s?[a-zA-Z]|E[kp](?![a-z]))/; // ikki harfli belgilar: Δt, Ek, Ep
  const norm = s => String(s).replace(/(\d+)\s*(?:h|soat|ч)\s*(\d+)\s*(?:min|мин|minut)(?![a-zа-я])/gi, '($1 h+$2 min)').replace(/[−–—]/g, '-').replace(/[×·⋅∙•]/g, '*').replace(/[÷]/g, '/').replace(/:/g, '/').replace(/½/g, '0.5').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[ʻʼ'`’]/g, '‘')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^' + [...m].map(c => SUP[c]).join('')).replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d)/g, '$1.').replace(/≈|≃/g, '=').replace(/ₖ/g, 'k').replace(/ₚ/g, 'p').replace(/∆/g, 'Δ').replace(/(E)_\{?([kpкп])\}?/g, (m, a, b) => a + ({ к: 'k', п: 'p' }[b] || b)).replace(/Е/g, 'E').replace(/E([кп])/g, (m, b) => 'E' + { к: 'k', п: 'p' }[b]);
  const UNIT = /^[a-zA-Zа-яА-Яµ°%]+(?:\^-?\d)?(?:\*(?:m|м|s|с|h|ч)(?![a-zа-я]))?(?:\/[a-zA-Zа-яА-Я]+(?:\^-?\d)?)*/;
  // foiz va burchak — o‘lchamsiz (25 % = 0,25)
  const PU = u => { const q = window.F7.parseUnit(u); return !q ? q : q.d === 'pct' ? { f: .01, d: [0, 0, 0, 0] } : q.d === 'deg' ? { f: 1, d: [0, 0, 0, 0] } : q; };
  function lex(src, mode) {
    let s = norm(src); const o = []; let numb = false; // numb — oldingi belgi son yoki qavs: undan keyingi harflar birlik bo‘lishi mumkin
    while ((s = s.replace(/^\s+/, ''))) {
      let m;
      if ((m = s.match(/^\d+(?:\.\d+)?|^\.\d+/))) { o.push({ k: 'n', v: +m[0], t: m[0] }); numb = true; }
      else if ((m = s.match(/^√|^sqrt/i))) { o.push({ k: 'r' }); numb = false; }
      else if ((m = s.match(/^(?:arctg|arctan|atan|tan\^-1|tg\^-1)/i))) { o.push({ k: 'r', f: 'a' }); numb = false; }
      else if (/^[-+*/^()]/.test(s)) { m = [s[0]]; o.push({ k: s[0] }); numb = s[0] === ')'; }
      else if (numb && mode === 'n' && (m = s.match(UNIT))) {
        let u = m[0], q = PU(u); if (!q && u.includes('/')) { u = u.split('/')[0]; q = PU(u); }
        if (!q || typeof q.d === 'string') throw { c: 'unit', t: m[0] };
        m = [u]; o.push({ k: 'u', f: q.f, d: q.d, t: u }); numb = false;
      }
      else if ((m = s.match(NOM))) { const d = s.slice(m[0].length).match(/^_?\{?(\d+)\}?/); o.push({ k: 'i', v: m[0].replace(/\s/g, '') + (d ? d[1] : '') }); if (d) m = [m[0] + d[0]]; numb = false; }
      else if ((m = s.match(/^[a-zа-яёΔα-ω‘ö]+/i))) {
        const w = m[0].toLowerCase(), sub = s.slice(m[0].length).match(/^(?:_\{?([\wа-я‘]+)\}?|(\d+))/i);
        if (WORD[w]) o.push({ k: 'i', v: WORD[w] });
        else [...m[0].replace(/‘/g, '')].forEach(c => o.push({ k: 'i', v: { с: 's', т: 't', у: 'v', υ: 'v' }[c] || c }));
        if (sub && !WORD[w]) { o[o.length - 1].v += (sub[1] || sub[2]); m = [m[0] + sub[0]]; } numb = false;
      } else throw { c: 'belgi', t: s[0] };
      s = s.slice(m[0].length);
    }
    return o;
  }
  function parse(src, mode = 'f') {
    const T = lex(src, mode); let i = 0; const pk = () => T[i] && T[i].k, need = k => { if (pk() !== k) throw { c: 'qavs' }; i++; };
    if (!T.length) throw { c: 'bosh' };
    const expr = () => { let a = term(); while (pk() === '+' || pk() === '-') { const k = T[i++].k; a = { k, a, b: term() }; } return a; };
    const term = () => { let a = un(); for (;;) { const k = pk(); if (k === '*' || k === '/') { i++; a = { k, a, b: un() }; } else if (k === '(' || k === 'i' || k === 'r') a = { k: '*', a, b: un() }; else return a; } };
    const un = () => { if (pk() === '-') { i++; return { k: 'm', a: un() }; } if (pk() === '+') { i++; return un(); } let a = pow(); if (pk() === 'u') { const u = T[i++]; a = { k: 'u', a, f: u.f, d: u.d, t: u.t }; } return a; };
    const pow = () => { const a = atom(); if (pk() === '^') { i++; let sg = 1; if (pk() === '-') { i++; sg = -1; } const b = atom(); return { k: '^', a, b: sg < 0 ? { k: 'm', a: b } : b }; } return a; };
    const atom = () => { const t = T[i++]; if (!t) throw { c: 'tugamagan' }; if (t.k === 'n') return { k: 'n', v: t.v, t: t.t }; if (t.k === 'i') return { k: 'i', v: t.v }; if (t.k === 'r') return { k: 'r', f: t.f, a: atom() }; if (t.k === '(') { const e = expr(); need(')'); return e; } throw { c: 'amal' }; };
    const e = expr(); if (i < T.length) throw { c: pk() === ')' ? 'qavs' : 'amal' }; return e;
  }
  const walk = (e, fn) => { fn(e); if (e.a) walk(e.a, fn); if (e.b) walk(e.b, fn); };
  const ids = e => { const s = new Set(); walk(e, x => x.k === 'i' && s.add(x.v)); return s; };
  // qiymat: env — harflar; u=true bo‘lsa birliklar SI ga o‘tkaziladi
  function ev(e, env = {}, u = false) {
    switch (e.k) {
      case 'n': return e.v; case 'i': if (!(e.v in env)) throw { c: 'noma', t: e.v }; return env[e.v];
      case 'u': return ev(e.a, env, u) * (u ? e.f : 1); case 'm': return -ev(e.a, env, u); case 'r': { const q = ev(e.a, env, u); return e.f ? Math.atan(q) * 180 / Math.PI : Math.sqrt(q); }
      case '+': return ev(e.a, env, u) + ev(e.b, env, u); case '-': return ev(e.a, env, u) - ev(e.b, env, u);
      case '*': return ev(e.a, env, u) * ev(e.b, env, u); case '/': return ev(e.a, env, u) / ev(e.b, env, u);
      case '^': return Math.pow(ev(e.a, env, u), ev(e.b, env, u));
    }
  }
  // o‘lchamlik: null — aniqlab bo‘lmaydi (qo‘shiluvchilar birligi har xil)
  function dim(e) {
    const Z = [0, 0, 0, 0];
    if (e.k === 'n') return Z; if (e.k === 'u') return e.d.map((x, i) => x + (dim(e.a) || Z)[i]); if (e.k === 'm') return dim(e.a); if (e.k === 'r') { const a = dim(e.a); if (e.f) return Z; return a && a.map(x => x / 2); }
    if (e.k === '^') { const a = dim(e.a); return a && a.map(x => x * ev(e.b)); }
    const a = dim(e.a), b = dim(e.b); if (!a || !b) return null;
    if (e.k === '*') return a.map((x, i) => x + b[i]); if (e.k === '/') return a.map((x, i) => x - b[i]); return a.every((x, i) => x === b[i]) ? a : null;
  }
  const hasU = e => { let r = false; walk(e, x => { if (x.k === 'u') r = true; }); return r; };
  const nums = e => { const r = []; walk(e, x => { if (x.k === 'n') r.push(x); }); return r; };
  // AST → LaTeX (jonli ko‘rinish): bo‘lish kasr bo‘lib chiqadi
  const PR = { '+': 1, '-': 1, '*': 2, '/': 3, m: 1 };
  function tex(e, p = 0) {
    const w = (x, q) => (PR[x.k] || 9) < q ? `\\left(${tex(x)}\\right)` : tex(x), dec = window.F7I && F7I.lang === 'en' ? '.' : '{,}';
    switch (e.k) {
      case 'n': return e.t.replace('.', dec); case 'i': { const d = e.v[0] === 'Δ' ? 2 : 1, a = (d > 1 ? '\\Delta ' + e.v[1] : e.v[0]), b = e.v.slice(d); return b ? `${a}_{\\text{${b}}}` : a; } case 'u': return `${tex(e.a)}\\,\\text{${e.t.replace(/\^(-?\d)/g, (m, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(d)]).replace(/\*/g, '·').replace('%', '\\%')}}`;
      case 'm': return '-' + w(e.a, 2); case 'r': return e.f ? `\\operatorname{arctg}\\left(${tex(e.a)}\\right)` : `\\sqrt{${tex(e.a)}}`; case '+': return `${tex(e.a)}+${tex(e.b)}`; case '-': return `${tex(e.a)}-${w(e.b, 2)}`; case '*': return `${w(e.a, 2)}\\cdot ${w(e.b, 2)}`;
      case '/': return `\\dfrac{${tex(e.a)}}{${tex(e.b)}}`; case '^': return `${w(e.a, 4)}^{${tex(e.b)}}`;
    }
  }
  const tanθ = s => String(s).replace(/^\s*(?:tan|tg)\s*\(?\s*θ\s*\)?\s*=(.+)$/i, (m, q) => 'θ=' + q.split(/=|≈/).map(x => `atan(${x})`).join('=')), sides = s => tanθ(s).split(/=|≈/).map(x => x.trim()), lines = s => String(s).split(/[;\n]+/).map(x => x.trim()).filter(Boolean);

  /* ================= Tekshiruv ================= */
  const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-300);
  // yaxlitlash: yozilgan raqamlar aniqligida to‘g‘rimi; javob aniq o‘nli son bo‘lsa, faqat o‘zi
  const exact = v => { const s = +v.toPrecision(12); return String(Math.abs(s)).replace(/e.*/, '').replace('.', '').replace(/^0+|0+$/g, '').length <= 4; };
  const near = (x, v) => rel(x, v) < 1e-6 || (!exact(v) && rel(x, v) < .012 && x === +v.toPrecision(Math.max(2, String(Math.abs(x)).replace(/e.*/, '').replace('.', '').replace(/^0+/, '').length)));
  const CONV = [1e3, 1e-3, 60, 1 / 60, 3600, 1 / 3600, 3.6, 1 / 3.6, 100, .01, 1e6, 1e-6, 1e5, 1e-5, 1000 / 60, .06, 86400, 1 / 86400];
  const CAND = { '1,0,-1,0': ['m/s', 'km/h', 'km/s', 'cm/s', 'km/min', 'm/min', 'cm/min', 'mm/s'], '0,0,1,0': ['s', 'min', 'h', 'ms'], '1,0,0,0': ['m', 'km', 'cm', 'mm'],
    '0,0,0,0': ['', '%'], '1,0,-2,0': ['m/s²'], '1,1,-2,0': ['N', 'kN', 'MN'], '2,1,-2,0': ['J', 'kJ', 'MJ', 'GJ', 'N·cm', 'kW·h'], '2,1,-3,0': ['W', 'kW', 'MW', 'GW'], '-1,1,-2,0': ['Pa', 'kPa', 'MPa', 'N/cm²'], '2,0,-2,0': ['J/kg', 'kJ/kg', 'MJ/kg'], '0,1,0,0': ['kg', 'g', 't'], '2,0,0,0': ['m²', 'cm²', 'mm²'],
    '3,0,0,0': ['m³', 'cm³', 'l'], '-3,1,0,0': ['kg/m³', 'g/cm³'], '1,1,-1,0': ['kg·m/s'], '0,1,-2,0': ['N/m', 'N/cm', 'kN/m'] };
  const KONST = [2, 3, 4, 5, 10, 60, 100, 1000, 3600, 3.6, .5, 24, 365];

  // bir kattalikning turli belgilari: masalada yo‘q harf shu guruhdagi boriga almashtiriladi
  const GURUH = ['sdlLxShR', 'tTτ', 'vVuυ', 'hHls', 'AWQE', 'PNpW', 'FPGTNRW', 'mM', 'ρpdr', 'ηn', 'pPI', 'SAs', 'ΔxlL', 'EAWQ', 'kc'];
  // Masaladagi hamma kattaliklar (SI): giv + rel bo‘yicha hisoblanganlar
  function world(Y) { const si = {}; for (const k in Y.giv) si[k] = Y.giv[k][0] * PU(Y.giv[k][1]).f; const R = (Y.rel || []).map(r => { const [a, b] = r.split('='); return [a.trim(), parse(b)]; }); R.forEach(([a, b]) => { si[a] = ev(b, si); }); return { si, R }; }
  // bog‘lanishga mos tasodifiy holat; bo‘sh=true — bog‘lanishsiz (ayniyatni aniqlash uchun)
  let sd = 11; const rnd = () => { sd = sd * 16807 % 2147483647; return .4 + 3 * sd / 2147483647; };
  const sample = (W, free) => { for (let i = 0; ; i++) { const e = {}; Object.keys(W.si).forEach(k => { e[k] = rnd(); }); if (!free) W.R.forEach(([a, b]) => { e[a] = ev(b, e); }); if (i > 60 || Object.values(e).every(isFinite)) return e; } };
  const holds = (L, R, W, free) => { for (let i = 0; i < 6; i++) { const e = sample(W, free); if (!(rel(ev(L, e), ev(R, e)) < 1e-7)) return false; } return true; };

  function grade(Y, A) {
    const g_ = String(A.giv || '').match(/(?:^|[;,\s])g\s*=\s*(9[.,]81?|10)(?![\d.,])/); // g = 9,8; 9,81 yoki 10 — uchalasi ham qabul qilinadi
    if (g_ && Y.giv.g && +g_[1].replace(',', '.') !== Y.giv.g[0]) { const Z = Object.assign({}, Y, { giv: Object.assign({}, Y.giv, { g: [+g_[1].replace(',', '.'), Y.giv.g[1]] }), alt: null }); Z.ans = [world(Z).si[Y.find] / PU(Y.ans[1]).f, Y.ans[1]]; Y = Z; }
    const F = {}, det = {}, W = world(Y), ansU = PU(Y.ans[1]), ans = Y.ans[0] * ansU.f, dims = ansU.d.join(','); let map = {};
    const set = (k, st, code, d) => { F[k] = { st, code, d }; }, bad = (k, code, d) => set(k, 'no', code, d), ok = k => set(k, 'ok');
    const tryP = (k, s, mode) => { try { return parse(s, mode); } catch (e) { if (!e || !e.c) throw e; bad(k, e.c === 'bosh' ? 'bosh' : e.c === 'unit' ? 'jav_birlik_tan' : 'parse', { t: e.t || s, c: e.c }); return null; } };
    const canon = n => { if (map[n]) return map[n]; if (n in W.si) return n; for (const q of GURUH) if (q.includes(n[0])) for (const c of q) if (c + n.slice(1) in W.si) return c + n.slice(1); return n; };
    const ren = e => { walk(e, x => { if (x.k === 'i') x.v = canon(x.v); }); return e; };

    /* 1. Berilgan */
    const giv = lines(String(A.giv || '').replace(/,\s+(?=[a-zа-яΔ]+[\d₀-₉_\w]*\s*=)/gi, ';')), left = new Set(Object.keys(Y.giv)), wrong = [];
    if (!giv.length) bad('giv', 'bosh'); else if (Y.erk) { // jadval yoki grafik masalasi: o‘quvchi o‘zi tanlagan nuqtalar
      const w = giv.find(g => { try { const p = sides(g); if (p.length < 2) return true; const z = nums(parse(p[1], 'n')); return !z.length || z.some(n => !Y.erk.some(x => rel(x, n.v) < 1e-6) && n.v !== 0); } catch (e) { return true; } }); w ? bad('giv', 'giv_xato', { t: w }) : ok('giv');
    } else {
      for (const g of giv) { const p = sides(g); if (p.length < 2) { wrong.push(g); continue; } let v; try { v = parse(p[1], 'n'); } catch (e) { wrong.push(g); continue; }
        let nm = null; try { const q = parse(p[0]); if (q.k === 'i') nm = q.v; } catch (e) { }
        if (nm === Y.find && !(nm in Y.giv)) continue; const x = ev(v, {}, true), d = hasU(v) ? dim(v) : null;
        const key = [...left].sort((a, b) => (b === nm) - (a === nm)).find(k => { const [gv, gu] = Y.giv[k], U = PU(gu); return d ? U.d.every((z, i) => z === d[i]) && rel(x, gv * U.f) < .002 : !gu && rel(x, gv) < 1e-9; });
        if (key) { left.delete(key); if (nm && nm !== key) map[nm] = key; } else if (nm && Object.keys(Y.giv).some(k => { const U = PU(Y.giv[k][1]); return k !== nm && !(nm in Y.giv) && d && U.d.every((z, i) => z === d[i]) && rel(x, Y.giv[k][0] * U.f) < .002 && (map[nm] = k); })) { /* bir xil qiymat ikki belgi bilan yozilgan: s₁ = s₂ */ } else { const n = [...left].find(k => rel(ev(v), Y.giv[k][0]) < 1e-9); wrong.push(n && !d ? { u: g } : g); } }
      if (wrong.length) bad('giv', wrong[0].u ? 'giv_birlik' : 'giv_xato', { t: wrong[0].u || wrong[0] }); else if ([...left].some(k => k !== 'g')) bad('giv', 'giv_kam', { n: [...left].filter(k => k !== 'g').length }); else ok('giv');
    }
    /* 2. Topish kerak */
    const f0 = String(A.top || '').trim().replace(/[=?].*$/, '').trim(); if (!f0) bad('top', 'bosh'); else { let q; try { const p = parse(f0.split(/[\s(,—-]+/)[0]); q = p.k === 'i' ? canon(p.v) : null; } catch (e) { } q === Y.find || (q || '')[0] === Y.find[0] && !(q in Y.giv) ? ok('top') : bad('top', 'top_xato', { t: f0 }); if (q !== Y.find && F.top.st === 'ok') map[parse(f0.split(/[\s(,—-]+/)[0]).v] = Y.find; }
    /* 3. Birliklar */
    const cv = lines(A.bir || ''); let cvBad = null;
    for (const c of cv) { const p = sides(c).filter(x => { try { return parse(x).k !== 'i'; } catch (e) { return true; } }); try { const q = p.map(x => parse(x, 'n')); const d0 = dim(q[0]); if (q.length < 2 && !cvBad) { const x = ev(q[0], {}, true); if (hasU(q[0]) && !Object.values(W.si).some(v => rel(v, x) < .006)) cvBad = { t: c }; } for (let i = 1; i < q.length; i++) { const d1 = dim(q[i]); if (!hasU(q[i]) || !hasU(q[0])) { const z = !(d0 || [1]).some(Number) && !(d1 || [1]).some(Number); if (rel(ev(q[i], {}, z), ev(q[0], {}, z)) > 1e-9 && !cvBad) cvBad = { t: c, u: 1 }; } else if (!d0 || !d1 || d0.some((z, j) => z !== d1[j]) || rel(ev(q[0], {}, true), ev(q[i], {}, true)) > .006) cvBad = cvBad || { t: c }; } } catch (e) { cvBad = cvBad || { t: c }; } }
    if (cvBad) bad('bir', 'bir_xato', cvBad); else if (cv.length) ok('bir'); else set('bir', Y.conv ? 'skip!' : 'skip');

    const jav = () => { // javob: son va birlik
      const r = F7.parseAnswer(sides(String(A.jav || '')).pop()); if (r.empty) return bad('jav', 'bosh'); if (r.bad) return bad('jav', 'parse', { t: A.jav }); if (!r.u && (dims !== '0,0,0,0' || Y.ans[1] === '°')) return bad('jav', 'jav_birlik_yoq');
      const U = PU(r.u); if (!U) return bad('jav', 'jav_birlik_tan', { t: r.u }); if (String(U.d) !== String(ansU.d)) return bad('jav', 'jav_birlik', { t: r.u });
      if (Y.strict && Math.abs(U.f / ansU.f - 1) > 1e-9) return bad('jav', 'jav_birlik_boshqa', { t: Y.ans[1] });
      const own = Y.ans[0] * ansU.f / U.f; if (near(r.v, own) || (Y.alt || []).some(a => near(r.v, a * ansU.f / U.f))) return ok('jav');
      const k = r.v / own; bad('jav', k < 0 ? own < 0 ? 'jav_manfiy' : 'jav_ishora' : CONV.some(c => rel(c, k) < .006) ? 'jav_birlik_ot' : 'jav_son', { v: r.v });
    };
    const xul = () => { String(A.xul || '').trim().length >= 8 ? ok('xul') : bad('xul', 'xul_bosh'); };
    const finish = () => {
      const ord = ['giv', 'top', 'bir', 'for', 'ifo', 'qoy', 'his', 'jav', 'xul'].filter(k => F[k]);
      const sci = ord.filter(k => F[k].st === 'no'); let first = sci[0] || null; // tartib bo‘yicha birinchi xato
      if (first && F[first].code === 'bosh') first = sci.find(k => F[k].code !== 'bosh' && k !== 'xul') || first; // bo‘sh qadamdan ko‘ra xato qadam muhimroq
      if (first === 'jav' && Y.fm && F.jav.d && F.jav.d.v != null) { const v = F.jav.d.v; if (v < Y.fm[0] || v > Y.fm[1]) F.jav.fm = Y.fm[2]; }
      return { F, first, ok: !sci.length, order: ord };
    };
    if (!Y.rel || !Y.rel.length) { // birlik o‘tkazish masalasi: formula qadamlari yo‘q
      if (F.bir.st === 'skip!' || F.bir.st === 'skip') bad('bir', 'bosh'); jav(); if (F.bir.st === 'no' && F.bir.code !== 'bosh' && F.jav.st === 'no') F.jav.st = 'dep'; xul(); return finish();
    }

    /* 4–5. Formula va noma’lumni ifodalash */
    const defs = {}; // o‘quvchi kiritgan yordamchi belgilar
    const eqs = (k, txt) => {
      const r = []; for (const l of lines(txt)) {
        const p = sides(l); if (p.length < 2) { bad(k, 'form_teng', { t: l }); return null; }
        const E = []; for (const x of p) { const e = tryP(k, x, 'f'); if (!e) return null; E.push(ren(e)); }
        E.forEach((e, i) => { if (i || E.length === 1) return; const un = [...ids(e)]; if (e.k === 'i' && !(e.v in W.si) && [...ids(E[1])].every(z => z in W.si)) { defs[e.v] = E[1]; W.R.push([e.v, E[1]]); W.si[e.v] = ev(E[1], W.si); } });
        for (const e of E) { const u = [...ids(e)].find(z => !(z in W.si)); if (u) { bad(k, 'form_belgi', { t: u }); return null; } }
        for (let i = 1; i < E.length; i++) r.push({ L: E[0], R: E[i], t: l });
      } return r;
    };
    const judge = (k, list) => { for (const { L, R, t } of list) { if (holds(L, R, W)) continue; bad(k, kind(L, R), { t }); return false; } return true; };
    // xato turi: teskari bo‘lish, bo‘lish o‘rniga ko‘paytirish va hokazo
    function kind(L, R) {
      if (L.k !== 'i' && R.k === 'i') [L, R] = [R, L]; if (L.k !== 'i') return 'form_xato'; const x = L.v, is = fn => { for (let i = 0; i < 6; i++) { const e = sample(W); if (!(rel(ev(R, e), fn(e)) < 1e-7)) return false; } return true; };
      for (const [a, b] of W.R) { if (b.k !== '*' && b.k !== '/') continue; const g = z => e => ev(z, e), P = b.k === '/' ? g(b.a) : e => e[a], Q = b.k === '/' ? g(b.b) : g(b.a), T = b.k === '/' ? e => e[a] : g(b.b), who = [[P, 'P'], [Q, 'Q'], [T, 'T']].find(([fn]) => { for (let i = 0; i < 4; i++) { const e = sample(W); if (rel(fn(e), e[x]) > 1e-9) return false; } return true; }); if (!who) continue;
        const [m, n] = who[1] === 'P' ? [Q, T] : who[1] === 'Q' ? [P, T] : [P, Q];
        if (who[1] === 'P') { if (is(e => m(e) / n(e)) || is(e => n(e) / m(e))) return 'form_bol'; } else { if (is(e => n(e) / m(e))) return 'form_teskari'; if (is(e => m(e) * n(e))) return 'form_kop'; }
        if (is(e => m(e) + n(e)) || is(e => Math.abs(m(e) - n(e))) || is(e => m(e) - n(e)) || is(e => n(e) - m(e))) return 'form_qosh'; }
      const q = W.R.find(([a]) => a === x); if (q) { const flat = e => e.k === '^' ? e.a : e.a ? Object.assign({}, e, { a: flat(e.a), b: e.b && flat(e.b) }) : e, fb_ = flat(q[1]); if (is(e => ev(fb_, e)) && !is(e => ev(q[1], e))) return 'form_kv'; let c = null; for (let i = 0; i < 5; i++) { const e = sample(W), z = ev(R, e) / ev(q[1], e); if (c == null) c = z; else if (rel(c, z) > 1e-6) { c = null; break; } } if (c === null) { } else if ([2, .5, 4, .25].some(v => rel(c, v) < 1e-6)) return 'form_koef'; else if (c < 0) return 'form_ishora'; }
      if ('v1' in W.si && 'v2' in W.si && x[0] === 'v' && is(e => (e.v1 + e.v2) / 2)) return 'form_ort'; return 'form_xato';
    }
    const iso = l => l.some(({ L, R }) => (L.k === 'i' && L.v === Y.find && !ids(R).has(Y.find)) || (R.k === 'i' && R.v === Y.find && !ids(L).has(Y.find)));
    // jadval masalasida o‘quvchi o‘z belgisini kiritishi mumkin; faqat masaladagi belgilar bilan yozilgan formula to‘liq tekshiriladi
    const begona = t => { try { return lines(t).some(l => sides(l).some(x => [...ids(ren(parse(x, 'f')))].some(z => !(z in W.si)))); } catch (e) { return false; } };
    let fe = null, isoF = false;
    if (!String(A.for || '').trim()) bad('for', 'bosh'); else if (Y.erk && begona(A.for)) { const L = lines(A.for).map(sides); L.some(p => p.length < 2) ? bad('for', 'form_teng', { t: A.for }) : L.every(p => p.every(x => tryP('for', x, 'f'))) && ok('for'); isoF = true; } else if ((fe = eqs('for', A.for)) && judge('for', fe)) { if (fe.every(({ L, R }) => holds(L, R, W, true))) bad('for', 'form_ayniyat'); else { ok('for'); isoF = !!Y.erk || iso(fe); } }
    let ie = null; const it = String(A.ifo || '').trim();
    if (!it || Y.erk) { if (isoF) set('ifo', 'skip'); else F.for.st === 'ok' ? bad('ifo', 'ifo_bosh', { n: Y.find }) : set('ifo', 'dep'); }
    else if ((ie = eqs('ifo', it)) && judge('ifo', ie)) iso(ie) ? ok('ifo') : bad('ifo', 'ifo_xato', { n: Y.find });
    else if (F.for.st === 'no' && F.ifo.st === 'no' && F.ifo.code !== 'parse') F.ifo.st = 'dep';

    /* 6. Sonlarni qo‘yish */
    let sv = null, su = false; const qt = lines(A.qoy || '');
    if (!qt.length) bad('qoy', 'bosh'); else {
      const p = sides(qt[qt.length - 1]), first = p.findIndex(x => { try { return parse(x, 'n').k !== 'i' && nums(parse(x, 'n')).length; } catch (e) { return true; } }), e = tryP('qoy', p[Math.max(0, first)], 'n');
      if (e) { const lets = [...ids(e)]; if (lets.length) bad('qoy', 'qoy_harf', { t: lets[0] }); else {
        su = hasU(e); sv = ev(e); const siv = ev(e, {}, true), d = su ? dim(e) : null, U = (CAND[dims] || [Y.ans[1]]).map(u => PU(u).f), hit = v => U.some(f => near(v, ans / f) || rel(v, ans / f) < .004);
        const good = d && String(d) === dims ? near(siv, ans) || rel(siv, ans) < .004 : hit(sv);
        if (good) { ok('qoy'); if (d && String(d) === dims) sv = siv; else su = false; } else {
          const known = [...(Y.erk || []), ...Object.entries(W.si).flatMap(([k, v]) => { const g = Y.giv[k]; return g ? [g[0], v] : [v]; }), ...cv.flatMap(c => { try { return sides(c).flatMap(x => nums(parse(x, 'n')).map(n => n.v)); } catch (x) { return []; } })];
          const alien = nums(e).find(n => !KONST.includes(n.v) && !known.some(k => [1, ...CONV].some(c => rel(n.v, k * c) < .02)));
          const lit = d && String(d) === dims ? siv / ans : null, code = alien ? 'qoy_son' : (lit == null && U.some(f => CONV.some(c => rel(sv, ans / f * c) < .004))) || (lit != null && CONV.some(c => rel(lit, c) < .004)) || cvBad ? 'qoy_birlik' : 'qoy_amal';
          const viaF = l => (l || []).some(({ L, R }) => { try { return L.k === 'i' && L.v === Y.find && [W.si, Object.assign({}, W.si, ...Object.entries(Y.giv).map(([k, g]) => ({ [k]: g[0] })))].some(z => rel(ev(R, z), su ? siv : sv) < .004); } catch (x) { return false; } });
          bad('qoy', code, { t: alien ? alien.t : p[Math.max(0, first)] }); if ((F.for.st === 'no' && viaF(fe)) || (F.ifo && F.ifo.st === 'no' && viaF(ie)) || (F.bir.st === 'no' && code === 'qoy_birlik') || (F.giv.st === 'no' && code === 'qoy_son')) F.qoy.st = 'dep'; su = false;
        } } }
    }
    /* 7. Hisoblash: o‘quvchining o‘z ifodasi bilan solishtiriladi */
    let hv = null; const ht = sides(String(A.his || '')).filter(Boolean).pop();
    if (!ht) bad('his', 'bosh'); else { const e = tryP('his', ht, 'n'); if (e && ids(e).size) bad('his', 'parse', { t: ht }); else if (e) {
      hv = ev(e); const hu = hasU(e) ? ev(e, {}, true) : null, U = (CAND[dims] || [Y.ans[1]]).map(u => PU(u).f), tgt = hu != null && String(dim(e)) === dims ? near(hu, ans) || U.some(f => near(hv, ans / f) && rel(hu, ans) < .012) : U.some(f => near(hv, ans / f)), own = sv != null && (near(hv, sv) || (su && near(hu == null ? hv : hu, sv)));
      if (tgt && (F.qoy.st === 'ok' || own)) ok('his'); else if (own) set('his', F.qoy.st === 'ok' ? 'ok' : 'dep'); else if (tgt) set('his', 'ok'); else if (sv == null) set('his', 'dep'); else bad('his', 'his_xato', { t: `${sides(qt[qt.length - 1]).find(x => /\d/.test(x) && !/^[a-z]+\d*$/i.test(x)) || ''}`, v: hv });
    } }
    /* 8–9. Javob va xulosa */
    jav(); if (F.jav.st === 'no' && !/birlik_(yoq|tan)|^jav_birlik$|bosh|parse/.test(F.jav.code) && ['qoy', 'his', 'for', 'ifo'].some(k => F[k] && F[k].st === 'no')) F.jav.st = 'dep';
    xul(); return finish();
  }

  /* ================= Matnlar: [uz, ru, en]; MSG — ovozi oldindan yozilgan o‘zgarmas izohlar ================= */
  const STEP = {
    giv: ['Berilgan', 'Дано', 'Given'], top: ['Topish kerak', 'Найти', 'Find'], bir: ['Birliklarni moslashtirish', 'Перевод единиц', 'Match the units'], for: ['Formula yoki tenglama', 'Формула или уравнение', 'Formula or equation'],
    ifo: ['Noma’lumni ifodalash', 'Выражение неизвестного', 'Make the unknown the subject'], qoy: ['Sonlarni qo‘yish', 'Подстановка чисел', 'Substitute the numbers'], his: ['Hisoblash', 'Вычисление', 'Calculate'], jav: ['Javob va birlik', 'Ответ и единица', 'Answer and unit'], xul: ['Xulosa', 'Вывод', 'Conclusion'] };
  const PH = { giv: ['masalan: s = 12 m; t = 3 s', 'например: s = 12 м; t = 3 с', 'e.g. s = 12 m; t = 3 s'], top: ['masalan: v', 'например: v', 'e.g. v'], bir: ['masalan: 2 km = 2000 m. Kerak bo‘lmasa, bo‘sh qoldiring', 'например: 2 км = 2000 м. Если не нужно, оставьте пустым', 'e.g. 2 km = 2000 m. Leave empty if not needed'], for: ['kattaliklar orasidagi bog‘lanish', 'связь между величинами', 'the relationship between the quantities'],
    ifo: ['noma’lum = …', 'неизвестное = …', 'unknown = …'], qoy: ['harflar o‘rniga sonlar', 'числа вместо букв', 'numbers instead of letters'], his: ['natija', 'результат', 'result'], jav: ['son va birlik', 'число и единица', 'number and unit'], xul: ['Javob nimani anglatadi? Bir gap bilan yozing', 'Что означает ответ? Напишите одно предложение', 'What does the answer mean? Write one sentence'] };
  const MSG = {
    ok: ['Barakalla! Hamma qadam to‘g‘ri. Endi javobingiz hayotiy ma’noga ega ekanini o‘ylab ko‘ring.', 'Молодец! Все шаги верны. Теперь подумайте, имеет ли ответ жизненный смысл.', 'Well done! Every step is correct. Now think about whether your answer makes sense in real life.'],
    bosh: ['Hurmatli o‘quvchi, bu qadam hali bo‘sh. Avval shu qadamni to‘ldiring.', 'Дорогой ученик, этот шаг ещё пуст. Сначала заполните его.', 'Dear student, this step is still empty. Fill it in first.'],
    parse: ['Bu yozuvni o‘qiy olmadim. Qavslar, amallar va birliklarni tekshiring.', 'Не удалось прочитать запись. Проверьте скобки, знаки действий и единицы.', 'I could not read this. Check the brackets, operations and units.'],
    giv_kam: ['Shartda berilgan kattaliklarning hammasi yozilmagan. Shartni yana bir marta diqqat bilan o‘qing.', 'Записаны не все данные величины. Ещё раз внимательно прочитайте условие.', 'Not all of the given quantities are written down. Read the problem once more.'],
    giv_xato: ['Berilganlarda shartdagidan farq qiladigan qiymat bor. Son va birlikni shart bilan solishtiring.', 'В «Дано» есть значение, которого нет в условии. Сверьте число и единицу с условием.', 'One of the given values differs from the problem. Compare the number and the unit with the text.'],
    giv_birlik: ['Son to‘g‘ri, lekin yonida birligi yo‘q. Har bir kattalikni birligi bilan yozing.', 'Число верное, но нет единицы. Записывайте каждую величину с единицей.', 'The number is right, but the unit is missing. Write every quantity with its unit.'],
    top_xato: ['Masala boshqa kattalikni so‘rayapti. Savolni yana o‘qib, nimani topish kerakligini aniqlang.', 'В задаче спрашивают другую величину. Перечитайте вопрос и определите, что нужно найти.', 'The problem asks for a different quantity. Read the question again and decide what to find.'],
    bir_xato: ['Birliklarni o‘tkazishda xato bor. Bitta katta birlikda nechta kichik birlik borligini eslang.', 'Ошибка в переводе единиц. Вспомните, сколько малых единиц в одной большой.', 'There is a mistake in the unit conversion. Recall how many small units make one large unit.'],
    form_teng: ['Formula tenglik ko‘rinishida bo‘lsin: chapda kattalik, keyin tenglik belgisi, o‘ngda ifoda.', 'Формула должна быть равенством: слева величина, затем знак равенства, справа выражение.', 'Write the formula as an equation: a quantity, an equals sign and an expression.'],
    form_belgi: ['Formulada berilganlarda yo‘q belgi bor. Har bir harf qaysi kattalikni bildirishini yozing.', 'В формуле есть обозначение, которого нет в «Дано». Укажите, что означает каждая буква.', 'The formula has a symbol that is not in your list. State what each letter stands for.'],
    form_teskari: ['Hurmatli o‘quvchi, bo‘linuvchi va bo‘luvchi o‘rni almashib qolgan. Qaysi kattalikni qaysisiga bo‘lish kerakligini birliklar bilan tekshiring.', 'Дорогой ученик, делимое и делитель перепутаны местами. Проверьте по единицам, что на что нужно делить.', 'Dear student, the two quantities in the division are swapped. Use the units to check which one to divide by which.'],
    form_kop: ['Hurmatli o‘quvchi, siz ko‘paytirgansiz, bu yerda esa bo‘lish kerak. Formulangizni qayta tekshiring.', 'Дорогой ученик, вы умножили, а здесь нужно разделить. Проверьте формулу ещё раз.', 'Dear student, you multiplied, but here you need to divide. Check your formula again.'],
    form_bol: ['Hurmatli o‘quvchi, siz bo‘lgansiz, bu yerda esa ko‘paytirish kerak. Formulangizni qayta tekshiring.', 'Дорогой ученик, вы разделили, а здесь нужно умножить. Проверьте формулу ещё раз.', 'Dear student, you divided, but here you need to multiply. Check your formula again.'],
    form_qosh: ['Har xil birlikdagi kattaliklarni qo‘shib yoki ayirib bo‘lmaydi. Ular orasidagi bog‘lanishni eslang.', 'Нельзя складывать или вычитать величины с разными единицами. Вспомните связь между ними.', 'You cannot add or subtract quantities with different units. Recall how they are related.'],
    form_ort: ['O‘rtacha tezlik tezliklarning yarim yig‘indisi emas. Butun yo‘lni butun vaqtga bo‘ling.', 'Средняя скорость — это не полусумма скоростей. Разделите весь путь на всё время.', 'Average speed is not half the sum of the speeds. Divide the total distance by the total time.'],
    form_ayniyat: ['Bu tenglik har doim to‘g‘ri, lekin masalani yechishga yordam bermaydi. Kattaliklarni bog‘laydigan formulani yozing.', 'Это равенство верно всегда, но не помогает решить задачу. Запишите формулу, связывающую величины.', 'This equation is always true but does not help. Write a formula that links the quantities.'],
    form_kv: ['Formulada bir kattalikning kvadrati bor. Darajani tushirib qoldirmadingizmi?', 'В формуле одна величина стоит в квадрате. Не пропустили ли вы степень?', 'One quantity in the formula is squared. Did you leave out the power?'],
    form_koef: ['Kattaliklar to‘g‘ri bog‘langan, lekin sonli ko‘paytuvchi noto‘g‘ri. Formuladagi ikki yoki ikkidan bir sonini tekshiring.', 'Величины связаны верно, но числовой множитель неверный. Проверьте двойку или одну вторую в формуле.', 'The quantities are linked correctly, but the number in front is wrong. Check the two or the one half in the formula.'],
    form_ishora: ['Ayirish tartibini tekshiring: qaysi qiymatdan qaysi birini ayirish kerak?', 'Проверьте порядок вычитания: что из чего нужно вычесть?', 'Check the order of subtraction: which value is taken from which?'],
    form_xato: ['Bu bog‘lanish masalaga mos emas. Formulani darslikdagi bilan solishtiring va har bir harfning ma’nosini ayting.', 'Эта связь не подходит к задаче. Сравните формулу с учебником и назовите смысл каждой буквы.', 'This relationship does not fit the problem. Compare it with the textbook and say what each letter means.'],
    ifo_bosh: ['Formula to‘g‘ri. Endi undan noma’lumni ifodalang: u tenglikning bir tomonida yolg‘iz qolsin.', 'Формула верна. Теперь выразите неизвестное: оно должно остаться одно в левой части.', 'The formula is right. Now make the unknown the subject so that it stands alone on one side.'],
    ifo_xato: ['Noma’lum hali yolg‘iz qolmagan. Tenglikning ikkala tomonida bir xil amalni bajaring.', 'Неизвестное ещё не выражено. Выполните одно и то же действие с обеими частями равенства.', 'The unknown is not alone yet. Do the same operation on both sides of the equation.'],
    qoy_son: ['Ifodada shartda yo‘q son bor. Harflar o‘rniga berilgan qiymatlarni qo‘ying.', 'В выражении есть число, которого нет в условии. Подставьте данные значения вместо букв.', 'The expression has a number that is not in the problem. Put the given values in place of the letters.'],
    qoy_harf: ['Bu qadamda harflar o‘rniga sonlar turishi kerak.', 'На этом шаге вместо букв должны стоять числа.', 'At this step numbers should replace the letters.'],
    qoy_birlik: ['Formulangiz to‘g‘ri, lekin birliklar mos emas. Avval ularni bir xil tizimga keltiring.', 'Формула верная, но единицы не согласованы. Сначала приведите их к одной системе.', 'Your formula is right, but the units do not match. Convert them to one system first.'],
    qoy_amal: ['Sonlar to‘g‘ri tanlangan, lekin ular orasidagi amal formulaga mos emas. Formulaga qarab qayta qo‘ying.', 'Числа выбраны верно, но действие между ними не соответствует формуле. Подставьте ещё раз по формуле.', 'The numbers are right, but the operation does not follow the formula. Substitute again using the formula.'],
    his_xato: ['Formulangiz va qo‘ygan sonlaringiz joyida, lekin hisobda xato bor. Shu qadamni yana hisoblang.', 'Формула и подстановка верны, но в вычислении ошибка. Пересчитайте этот шаг.', 'The formula and numbers are fine, but there is an arithmetic mistake. Work out this step again.'],
    jav_birlik_yoq: ['Son yonida birlik yo‘q. Javobni birligi bilan yozing.', 'Рядом с числом нет единицы. Запишите ответ с единицей.', 'The unit is missing. Write the answer with its unit.'],
    jav_birlik_tan: ['Bu birlikni tanimadim. Birlikni qisqa yozing, masalan, metr taqsim sekund.', 'Эта единица не распознана. Запишите её кратко, например, метр в секунду.', 'I did not recognise this unit. Use its short form, for example metres per second.'],
    jav_birlik: ['Javobdagi birlik boshqa kattalikka tegishli. Nimani topganingizni o‘ylab, birligini tanlang.', 'Единица в ответе относится к другой величине. Подумайте, что вы нашли, и выберите единицу.', 'The unit belongs to a different quantity. Think about what you found and choose its unit.'],
    jav_birlik_boshqa: ['Qiymat to‘g‘ri bo‘lishi mumkin, lekin masala javobni boshqa birlikda so‘ragan.', 'Значение может быть верным, но в задаче просят ответ в другой единице.', 'The value may be right, but the problem asks for a different unit.'],
    jav_birlik_ot: ['Javob son jihatdan bir necha o‘n yoki yuz marta farq qiladi. Yakuniy birlikni qayta tekshiring.', 'Ответ отличается в десятки или сотни раз. Проверьте конечную единицу.', 'The answer is off by a conversion factor. Check the final unit again.'],
    jav_ishora: ['Ishorani tekshiring: bu masalada kattalik musbat bo‘lishi kerak.', 'Проверьте знак: в этой задаче величина должна быть положительной.', 'Check the sign: this quantity should be positive here.'],
    jav_manfiy: ['Ishorani tekshiring: bu masalada kattalik kamayadi yoki teskari tomonga yo‘nalgan, shuning uchun javob manfiy.', 'Проверьте знак: в этой задаче величина уменьшается или направлена в обратную сторону, поэтому ответ отрицательный.', 'Check the sign: here the quantity decreases or points the opposite way, so the answer is negative.'],
    jav_son: ['Yakuniy javob hisoblash natijasiga mos emas. Yaxlitlash va ko‘chirib yozishni tekshiring.', 'Ответ не совпадает с результатом вычисления. Проверьте округление и запись.', 'The final answer does not match the calculation. Check the rounding and copying.'],
    xul_bosh: ['Hisob to‘g‘ri. Endi javob nimani anglatishini o‘z so‘zlaringiz bilan yozing.', 'Вычисление верно. Теперь напишите своими словами, что означает ответ.', 'The calculation is right. Now write in your own words what the answer means.'],
  };
  const variant = Y => { const giv = {}; for (const k in Y.giv) giv[k] = [(Y.var && Y.var[k]) ?? Y.giv[k][0], Y.giv[k][1]]; const Z = Object.assign({}, Y, { giv, isVar: 1, alt: null, fm: null }), w = world(Z), U = PU(Y.ans[1]).f; Z.ans = [Y.rel && Y.rel.length ? w.si[Y.find] / U : giv[Object.keys(giv)[0]][0] * PU(giv[Object.keys(giv)[0]][1]).f / U, Y.ans[1]]; return Z; };
  window.F7Y = { PU, CAND, parse, ev, tex, grade, world, variant, MSG, STEP };
  if (!window.document) return;

  /* ================= Muharrir ================= */
  const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)], LS = window.F7.LS;
  const lang = () => (window.F7I && F7I.lang) || 'uz', A = s => window.YAF_ALIF && YAF_ALIF.toNew ? YAF_ALIF.toNew(s) : s, X = (uz, ru, en) => lang() === 'ru' ? ru : lang() === 'en' ? en : A(uz), tr = a => X(...a), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const un = u => window.F7U ? F7U.un(u) : u, nf = v => { const a = Math.abs(v); let s = a && (a >= 1e7 || a < 1e-3) ? v.toExponential(2).replace(/\.?0*e\+?(-?\d+)/, (m, p) => ' × 10' + [...p].map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) : String(+v.toPrecision(4)); if (a >= 1e4 && a < 1e7) s = s.replace(/\B(?=(\d{3})+$)/g, ' '); return lang() === 'en' ? s : s.replace('.', ','); };
  const KEYS = [['a⁄b', '()/()', 1], ['+', ' + '], ['−', ' − '], ['×', ' · '], [':', ' : '], ['( )', '()', 1], ['=', ' = '], ['x²', '²'], ['x³', '³'], ['xⁿ', '^'], ['√', '√()', 2], ['×10ⁿ', ' × 10^'], ['₁', '₁'], ['₂', '₂'], ['Δ', 'Δ'], [';', '; ']];
  const UKH = ['m', 'km', 'cm', 's', 'min', 'h', 'm/s', 'km/h'], UK_ = Y => { const a = [...new Set([...Object.values(Y.giv).map(g => g[1]), Y.ans[1]].filter(Boolean))]; return a.every(u => UKH.includes(u)) ? UKH : [...new Set(a.flatMap(u => [u, ((CAND[PU(u).d.join(',')] || [u])[0])]))].filter(u => u && u !== '%').concat(a.includes('%') ? ['%'] : []); };
  const bel = k => k.replace(/(\d)$/, d => SUB[d]).replace(/^Ek/, 'Eₖ').replace(/^Ep/, 'Eₚ'), relT = (Y, b) => Y.rel.map(r => r.replace(/sqrt/g, '√').replace(/atan/g, 'arctg').replace(/\^2/g, '²').replace(/\*/g, ' · ').replace(/\//g, b).replace(/=/g, ' = ').replace(/([a-zA-Zρη])(\d)/g, (m, a, c) => a + SUB[c]).replace(/Ek/g, 'Eₖ').replace(/Ep/g, 'Eₚ')).join('; ');
  const val = (Y, k) => Y.giv[k];
  const givTxt = Y => Y.gt && !Y.isVar ? F7U.loc(Y.gt) : Object.entries(Y.giv).map(([k, [v, u]]) => `${bel(k)} = ${nf(v)} ${un(u)}`).join('; ');
  const speak = m => window.F7V && F7V.say(m[0], 'yechim', tr(m));

  function editor(box) {
    const Y0 = JSON.parse(box.dataset.y), key = box.dataset.key, conv = !(Y0.rel && Y0.rel.length), imt = 'imt' in box.dataset /* BSB: 4 qadam, tekshiruv va yordam topshirilgandan keyin */, FIELDS = imt ? ['giv', 'for', 'qoy', 'jav'] : conv ? ['giv', 'top', 'bir', 'jav', 'xul'] : ['giv', 'top', 'bir', 'for', 'ifo', 'qoy', 'his', 'jav', 'xul'];
    let Y = Y0, st = null, tries = 0, hint = 0, cur = null, vals = {}, open = imt, last = null; try { vals = JSON.parse(LS.get('yv:' + key) || '{}'); } catch (e) { }
    const HINT = () => { const H = conv ? [[`Avval berilgan kattalik va so‘ralgan birlikni yozing: ${givTxt(Y)}.`, `Сначала запишите данную величину и нужную единицу: ${givTxt(Y)}.`, `First write the given quantity and the unit you need: ${givTxt(Y)}.`], UK_(Y) === UKH ? ['1 km = 1000 m, 1 h = 60 min = 3600 s, 1 m/s = 3,6 km/h.', '1 км = 1000 м, 1 ч = 60 мин = 3600 с, 1 м/с = 3,6 км/ч.', '1 km = 1000 m, 1 h = 60 min = 3600 s, 1 m/s = 3.6 km/h.'] : (t => [t, t, t])([...new Set([...Object.values(Y.giv).map(g => g[1]), Y.ans[1]])].filter(u => u && PU(u).f !== 1).map(u => `1 ${un(u)} = ${nf(PU(u).f)} ${un((CAND[PU(u).d.join(',')] || [''])[0])}`).join('; '))]
      : [Y0.g || [`Shartdan sonlarni ajrating: ${givTxt(Y)}. Nimani topish kerak?`, `Выпишите числа из условия: ${givTxt(Y)}. Что нужно найти?`, `Pick out the numbers: ${givTxt(Y)}. What do you need to find?`], ['Kerakli bog‘lanish: ' + relT(Y, ' : '), 'Нужная связь: ' + relT(Y, ' : '), 'The relationship you need: ' + relT(Y, ' ÷ ')],
        ['Endi harflar o‘rniga birliklari bir xil tizimdagi sonlarni qo‘ying va javobni qo‘polroq chamalab ko‘ring.', 'Теперь подставьте числа в согласованных единицах и прикиньте ответ.', 'Now substitute numbers in matching units and make a rough estimate of the answer.']]; return H.map(tr); };
    const save = () => LS.set('yv:' + key, JSON.stringify(vals));
    const ICON = { ok: '✓', no: '✗', dep: '↑', skip: '–', 'skip!': '!' };
    const prev = k => { const e = $(`[data-pv="${k}"]`, box); if (!e) return; const s = vals[k] || ''; let h = ''; if (s && !['xul', 'top'].includes(k) && window.katex) try { h = lines(s).map(l => { const p = sides(l).map((x, i, a) => tex(parse(x, k === 'for' || k === 'ifo' || (i === 0 && a.length > 1 && !/^[\d.,\s]+/.test(x)) ? 'f' : 'n'))); return katex.renderToString(p.join('='), { throwOnError: false }); }).join('<span class="y-sep">; </span>'); } catch (e2) { h = ''; } e.innerHTML = h; };
    function render() {
      const done = st && st.ok;
      box.innerHTML = !open ? `<div class="ans-row"><button class="primary" type="button" data-y-open>${X('✎ Yechimni yozaman', '✎ Записать решение', '✎ Write my solution')}</button>${LS.get(key) === 'ok' ? `<span class="chip g">✓ ${X('yechilgan', 'решено', 'solved')}</span>` : ''}</div>`
        : `<div class="y-ed${imt && st ? ' tg' : ''}">${Y.isVar ? `<p class="fbk info"><b>${X('O‘xshash yangi masala.', 'Похожая новая задача.', 'A similar new problem.')}</b> ${X('Vaziyat o‘sha, sonlar boshqa', 'Ситуация та же, числа другие', 'Same situation, new numbers')}: <b>${esc(givTxt(Y))}</b></p>` : ''}
        <div class="y-keys" role="toolbar" aria-label="${X('Matematik belgilar', 'Математические символы', 'Maths symbols')}">${KEYS.map(([t, , c], i) => `<button type="button" data-ins="${i}">${t}</button>`).join('')}${UK_(Y).map(u => `<button type="button" class="u" data-un="${u}">${un(u)}</button>`).join('')}</div>
        ${FIELDS.map((k, i) => { const f = st && st.F[k], s = f && f.st; return `<div class="y-row ${s === 'ok' ? 'ok' : s === 'no' && (imt || st.first === k) ? 'no' : ''}"><label for="${key}-${k}"><span class="y-n">${i + 1}</span>${tr(STEP[k])}${f ? `<i class="y-st" title="${s === 'dep' ? X('avval yuqoridagi xatoni tuzating', 'сначала исправьте ошибку выше', 'fix the mistake above first') : ''}">${s === 'no' && !imt && st.first !== k ? '·' : ICON[s]}</i>` : ''}</label><${k === 'xul' ? 'textarea rows="2"' : 'input type="text" autocomplete="off" autocapitalize="off" spellcheck="false"'} id="${key}-${k}" data-f="${k}" placeholder="${esc(tr(PH[k]))}"${k === 'xul' ? '></textarea>' : '>'}<div class="y-pv" data-pv="${k}" aria-hidden="true"></div>${imt && f && s !== 'ok' ? `<p class="y-izoh">${s === 'dep' ? X('Yuqoridagi xato tufayli bu qadam ham to‘g‘ri chiqmadi.', 'Из-за ошибки выше этот шаг тоже неверен.', 'This step is wrong because of the mistake above.') : `${tr(MSG[f.code])} ${detail(f)}`}</p>` : ''}</div>`; }).join('')}
        ${imt ? '' : `<div class="ans-row"><button class="primary" type="button" data-y-go>${X('Bajardim, tekshir', 'Готово, проверить', 'Done, check it')}</button><button class="secondary" type="button" data-y-hint>${X('Yordam', 'Подсказка', 'Hint')} (${hint}/${HINT().length})</button></div>`}
        <div class="fbk" data-y-fb aria-live="polite" hidden></div>${hint ? `<ol class="hints">${HINT().slice(0, hint).map(h => `<li>${h}</li>`).join('')}</ol>` : ''}
        <details class="y-calc"><summary>${X('Qoralama va kalkulyator', 'Черновик и калькулятор', 'Scratch pad and calculator')}</summary><div class="ans-row"><input type="text" inputmode="text" data-calc aria-label="${X('Ifoda', 'Выражение', 'Expression')}" placeholder="180 : (12 + 3)"><output data-out></output></div><textarea class="mtext" rows="3" data-qor aria-label="${X('Qoralama', 'Черновик', 'Scratch pad')}"></textarea></details></div>`;
      if (!open) { $('[data-y-open]', box).onclick = () => { open = true; render(); $('input', box).focus(); }; return; }
      $$('[data-f]', box).forEach(e => { const k = e.dataset.f; e.value = vals[k] || ''; prev(k); e.disabled = imt && !!st; e.onfocus = () => { cur = e; }; e.oninput = () => { vals[k] = e.value; save(); prev(k); }; if (e.nodeName === 'INPUT') e.onkeydown = q => { if (q.key === 'Enter') { q.preventDefault(); const n = $$('[data-f]', box), j = n.indexOf(e) + 1; n[j] ? n[j].focus() : imt || check(); } }; });
      const ins = (t, back) => { const e = cur && box.contains(cur) ? cur : $('[data-f="for"]', box) || $('[data-f]', box), a = e.selectionStart ?? e.value.length, b = e.selectionEnd ?? a; e.value = e.value.slice(0, a) + t + e.value.slice(b); e.focus(); const p = a + (back ? t.indexOf('(') + 1 : t.length); e.setSelectionRange(p, p); e.dispatchEvent(new Event('input')); };
      $$('.y-keys button', box).forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => b.dataset.un ? ins(' ' + un(b.dataset.un)) : ins(KEYS[b.dataset.ins][1], KEYS[b.dataset.ins][2]); });
      if (!imt) $('[data-y-go]', box).onclick = check; if (!imt) $('[data-y-hint]', box).onclick = () => { hint = Math.min(HINT().length, hint + 1); render(); };
      const c = $('[data-calc]', box), o = $('[data-out]', box); c.oninput = () => { try { const v = ev(parse(sides(c.value)[0], 'n')); o.textContent = isFinite(v) ? '= ' + nf(v) : X('nolga bo‘lib bo‘lmaydi', 'на ноль делить нельзя', 'cannot divide by zero'); } catch (e) { o.textContent = ''; } };
      const q = $('[data-qor]', box); q.value = LS.get('yq:' + key) || ''; q.onchange = () => LS.set('yq:' + key, q.value); if (st && !imt) feedback();
    }
    function detail(f, k) { const d = f.d || {}, q = d.t != null ? `<code>${esc(d.t)}</code>` : ''; switch (f.code) {
      case 'giv_kam': return X(`Yana ${d.n} ta kattalikni yozing.`, `Допишите ещё величин: ${d.n}.`, `Write ${d.n} more.`);
      case 'his_xato': return q && d.t ? X(`Tekshiring: ${q} haqiqatan ${nf(d.v)} ga tengmi?`, `Проверьте: ${q} действительно равно ${nf(d.v)}?`, `Check: is ${q} really ${nf(d.v)}?`) : '';
      case 'ifo_bosh': case 'ifo_xato': return X(`Noma’lum: <b>${d.n}</b>.`, `Неизвестное: <b>${d.n}</b>.`, `Unknown: <b>${d.n}</b>.`);
      case 'jav_birlik_boshqa': return X(`So‘ralgan birlik: <b>${un(d.t)}</b>.`, `Нужная единица: <b>${un(d.t)}</b>.`, `Unit asked for: <b>${un(d.t)}</b>.`);
      default: return q ? X('Qarang', 'Посмотрите', 'Look at') + ': ' + q : ''; } }
    function feedback() {
      const fb = $('[data-y-fb]', box); fb.hidden = false; fb.className = 'fbk ' + (st.ok ? 'ok' : 'no');
      if (st.ok) { const sk = $$('[data-f]', box).map(e => e.dataset.f); fb.innerHTML = `<p><b>${tr(MSG.ok)}</b></p>${Y0.xul && !Y.isVar ? `<p>${X('Namuna xulosa', 'Пример вывода', 'Sample conclusion')}: ${tr(Y0.xul)}</p>` : ''}<p>${X('Qaysi qadam eng qiyin bo‘ldi?', 'Какой шаг был самым трудным?', 'Which step was hardest?')}</p><div class="y-ref">${sk.map(k => `<button type="button" class="secondary" data-ref="${k}" aria-pressed="${LS.get('yr:' + key) === k}">${tr(STEP[k])}</button>`).join('')}</div>${Y0.var ? `<div class="ans-row"><button type="button" class="primary" data-y-new>${Y.isVar ? X('Asl masalaga qaytish', 'Вернуться к исходной задаче', 'Back to the original problem') : X('O‘xshash yangi masala', 'Похожая новая задача', 'A similar new problem')}</button></div>` : ''}`;
        $$('[data-ref]', fb).forEach(b => { b.onclick = () => { LS.set('yr:' + key, b.dataset.ref); $$('[data-ref]', fb).forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
        const n = $('[data-y-new]', fb); if (n) n.onclick = () => { Y = Y.isVar ? Y0 : variant(Y0); st = null; hint = 0; vals = {}; save(); render(); const c = box.closest('.mcard'); if (c) c.dispatchEvent(new CustomEvent('y:variant', { detail: Y.isVar ? Y.giv : null })); $('[data-f]', box).focus(); };
      } else { const f = st.F[st.first], nok = st.order.filter(k => st.F[k].st === 'ok').length; fb.innerHTML = `<p><b>${st.order.indexOf(st.first) + 1}. ${tr(STEP[st.first])}.</b> ${tr(MSG[f.code])}</p><p>${detail(f)}</p>${f.fm ? `<p>${tr(f.fm)}</p>` : ''}<p class="muted">${X(`To‘g‘ri qadamlar: ${nok}. Ular saqlanib qoldi, faqat belgilangan joyni tuzating.`, `Верных шагов: ${nok}. Они сохранены, исправьте только отмеченное место.`, `Correct steps: ${nok}. They are kept, so change only the marked step.`)}</p><button type="button" class="secondary" data-y-say>🔊 ${X('Izohni tinglash', 'Прослушать пояснение', 'Listen')}</button>`; $('[data-y-say]', fb).onclick = () => speak(MSG[f.code]); }
    }
    function check() {
      st = grade(Y, vals); tries++; const S = JSON.parse(LS.get('ys') || '{}'); // ko‘nikmalar: qadam → [urinish, to‘g‘ri]
      st.order.forEach(k => { const s = st.F[k].st; if (s === 'ok' || (s === 'no' && k === st.first)) { S[k] = S[k] || [0, 0]; S[k][0]++; if (s === 'ok') S[k][1]++; } }); S.n = (S.n || 0) + 1; LS.set('ys', JSON.stringify(S)); LS.set('yt:' + key, tries);
      if (st.ok) { LS.set(key, 'ok'); if (Y.isVar) LS.set('yn:' + key, 'ok'); } else if (LS.get(key) !== 'ok') LS.set(key, 'no');
      render(); speak(MSG[st.ok ? 'ok' : st.F[st.first].code]); const c = box.closest('.mcard'); if (c) { const all = $$('[data-y]', c).every(b => LS.get(b.dataset.key) === 'ok') && $$('.sub[data-model]', c).length === 0; if (all) c.classList.add('solved'); $$('details.sol', c).forEach(d => d.classList.add('ready')); } if (!st.ok) { const e = $(`[data-f="${st.first}"]`, box); e.scrollIntoView({ block: 'center', behavior: 'auto' }); e.focus({ preventScroll: true }); } summary();
    }
    // «Hisoblash» qadami yo‘q: o‘rniga javobning o‘zi solishtiriladi
    if (imt) box.imt = { bosh: () => FIELDS.some(k => !(vals[k] || '').trim()), natija: () => { const g = grade(Y, { ...vals, his: vals.jav }); if (g.F.jav.st === 'dep' && g.F.his.st === 'no') g.F.jav = g.F.his; st = g; render(); return FIELDS.filter(k => g.F[k].st === 'ok').length; }, yangi: () => { Y = Y.isVar || !Y0.var ? Y0 : variant(Y0); st = null; vals = {}; save(); render(); } };
    render(); addEventListener('f7:lang', render);
  }
  function summary() {
    $$('[data-y-sum]').forEach(el => { const S = JSON.parse(LS.get('ys') || '{}'), keys = $$('[data-y]').map(b => b.dataset.key), done = keys.filter(k => LS.get(k) === 'ok').length, tr_ = keys.reduce((a, k) => a + (+LS.get('yt:' + k) || 0), 0), R = Object.keys(STEP).filter(k => S[k]), weak = R.filter(k => S[k][1] < S[k][0]).sort((a, b) => S[a][1] / S[a][0] - S[b][1] / S[b][0])[0];
      el.innerHTML = !S.n ? `<p class="muted">${X('Birinchi masalani tekshirganingizdan keyin bu yerda qaysi qadamni mustaqil bajarayotganingiz ko‘rinadi.', 'После проверки первой задачи здесь появится, какие шаги вы выполняете самостоятельно.', 'After you check your first problem, this shows which steps you can do on your own.')}</p>`
        : `<p>${X(`Yechilgan bandlar: <b>${done} / ${keys.length}</b>. Tekshirishlar soni: <b>${tr_}</b>.`, `Решено пунктов: <b>${done} / ${keys.length}</b>. Проверок: <b>${tr_}</b>.`, `Parts solved: <b>${done} / ${keys.length}</b>. Checks: <b>${tr_}</b>.`)}</p><div class="tw"><table class="t"><thead><tr><th>${X('Ko‘nikma', 'Навык', 'Skill')}</th><th>${X('To‘g‘ri / urinish', 'Верно / попыток', 'Correct / tries')}</th><th>${X('Holati', 'Состояние', 'Status')}</th></tr></thead><tbody>${R.map(k => `<tr><td>${tr(STEP[k])}</td><td>${S[k][1]} / ${S[k][0]}</td><td>${S[k][1] / S[k][0] >= .8 && S[k][0] > 2 ? X('mustaqil', 'самостоятельно', 'independent') : S[k][1] / S[k][0] >= .5 ? X('rivojlanmoqda', 'развивается', 'developing') : X('yordam kerak', 'нужна помощь', 'needs help')}</td></tr>`).join('')}</tbody></table></div>${weak ? `<p><b>${X('Keyingi tavsiya', 'Следующий шаг', 'Next step')}:</b> ${X('navbatdagi masalada shu qadamga alohida e’tibor bering', 'в следующей задаче обратите особое внимание на шаг', 'in the next problem pay special attention to')}: «${tr(STEP[weak])}».</p>` : ''}`; });
  }

  /* ================= Masalaning 3D sahnasi va ovozli sharti: bir vaqtda bitta oyna ================= */
  const FL = (location.pathname.match(/-(\d-\d)(?:\.html)?$/) || [])[1];
  function init3d(c) {
    const box = $('.y3d', c), b = $('[data-y3d]', c); if (!box || !b) return; let fr = null, giv = null, on = false; const O = location.origin === 'null' ? '*' : location.origin;
    const label = () => { $('span', b).textContent = !fr ? X('Ovozli shartni tinglash (3D)', 'Прослушать условие (3D)', 'Hear the problem (3D)') : on ? X('To‘xtatish', 'Остановить', 'Stop') : X('Qayta tinglash', 'Прослушать снова', 'Hear it again'); }, post = m => fr && fr.contentWindow.postMessage(m, O), go = () => { on = true; label(); post({ m3d: 'masala', id: c.id, f: FL, giv, say: 1 }); };
    c._y3off = () => { if (!fr) return; fr.remove(); fr = null; on = false; box.hidden = true; label(); };
    addEventListener('message', e => { if (!fr || e.source !== fr.contentWindow || !e.data) return; if (e.data.m3d === 'ready') go(); if (e.data.m3d === 'tourend') { on = false; label(); } });
    b.onclick = () => { if (!fr) { $$('.mcard').forEach(z => z !== c && z._y3off && z._y3off()); fr = D.createElement('iframe'); fr.className = 'm3d-m'; fr.allow = 'autoplay; fullscreen'; fr.title = X('Masalaning 3D sahnasi', '3D-сцена задачи', '3D scene for the problem'); fr.src = `${box.dataset.src}#m`; box.hidden = false; box.replaceChildren(fr); on = true; box.scrollIntoView({ block: 'center' }); label(); } else if (on) { on = false; post({ m3d: 'stop' }); label(); } else go(); };
    c.addEventListener('y:variant', e => { giv = e.detail; if (fr) { on = false; label(); post({ m3d: 'masala', id: c.id, f: FL, giv }); } }); addEventListener('f7:lang', label); label();
  }
  const start = () => { $$('[data-y]').forEach(editor); $$('.mcard').forEach(init3d); summary(); addEventListener('f7:lang', summary); };
  (window.F7I ? F7I.ready : Promise.resolve()).then(start);
})();
