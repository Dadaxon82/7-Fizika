/* Fizika 7 — reja bandlari (7 qadam), javob tekshiruvi (birliklar bilan), masalalar filtri, laboratoriya rejimlari, natijalar.
   Hamma natija faqat shu brauzerdagi localStorage da (kalitlar "f7:" bilan boshlanadi); shaxsiy ma'lumot yig'ilmaydi. */
(() => {
  'use strict';
  const A = s => (window.YAF_ALIF ? window.YAF_ALIF.A(s) : String(s));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LS = {
    get(k) { try { return localStorage.getItem('f7:' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('f7:' + k, v); } catch (e) { } },
    keys() { try { return Object.keys(localStorage).filter(k => k.startsWith('f7:')); } catch (e) { return []; } },
  };
  const fmt = (v, dp = 3) => { if (!isFinite(v)) return '—'; const a = Math.abs(v); let s = a !== 0 && (a >= 1e6 || a < 1e-3) ? v.toExponential(3).replace(/e\+?(-?\d+)/, ' × 10^$1') : String(+v.toPrecision(4)); return s.replace('.', ','); };
  // xom — matn bo‘laklari allaqachon A() dan o‘tgan (butun satr qayta tarjima qilinmasin)
  const say = (el, cls, html, xom) => { el.hidden = false; el.classList.add('fbk'); el.classList.remove('ok', 'no', 'info'); el.classList.add(cls); el.innerHTML = xom ? html : A(html); };

  // ================= Birliklar =================
  // o'lchamlik: [m, kg, s, A]; maxsus: 'pct', 'deg'
  const BASE = {
    m: [1, [1, 0, 0, 0]], cm: [.01, [1, 0, 0, 0]], mm: [1e-3, [1, 0, 0, 0]], km: [1e3, [1, 0, 0, 0]], dm: [.1, [1, 0, 0, 0]], 'µm': [1e-6, [1, 0, 0, 0]], um: [1e-6, [1, 0, 0, 0]], mkm: [1e-6, [1, 0, 0, 0]],
    s: [1, [0, 0, 1, 0]], ms: [1e-3, [0, 0, 1, 0]], min: [60, [0, 0, 1, 0]], h: [3600, [0, 0, 1, 0]], sutka: [86400, [0, 0, 1, 0]], yil: [3.156e7, [0, 0, 1, 0]],
    kg: [1, [0, 1, 0, 0]], g: [1e-3, [0, 1, 0, 0]], mg: [1e-6, [0, 1, 0, 0]], t: [1e3, [0, 1, 0, 0]],
    l: [1e-3, [3, 0, 0, 0]], ml: [1e-6, [3, 0, 0, 0]],
    N: [1, [1, 1, -2, 0]], kN: [1e3, [1, 1, -2, 0]], MN: [1e6, [1, 1, -2, 0]],
    J: [1, [2, 1, -2, 0]], kJ: [1e3, [2, 1, -2, 0]], MJ: [1e6, [2, 1, -2, 0]], GJ: [1e9, [2, 1, -2, 0]], TJ: [1e12, [2, 1, -2, 0]],
    W: [1, [2, 1, -3, 0]], kW: [1e3, [2, 1, -3, 0]], MW: [1e6, [2, 1, -3, 0]], GW: [1e9, [2, 1, -3, 0]],
    Pa: [1, [-1, 1, -2, 0]], kPa: [1e3, [-1, 1, -2, 0]], MPa: [1e6, [-1, 1, -2, 0]],
    A: [1, [0, 0, 0, 1]], mA: [1e-3, [0, 0, 0, 1]],
  };
  const ALIAS = { 'soat': 'h', 'sek': 's', 'sekund': 's', 'minut': 'min', 'daqiqa': 'min', 'litr': 'l', 'L': 'l', 'tonna': 't', 'gramm': 'g', 'metr': 'm', 'kilogramm': 'kg', 'nyuton': 'N', 'joul': 'J', 'vatt': 'W', 'paskal': 'Pa', 'kun': 'sutka', 'mkm': 'µm', 'kmh': 'km/h', 'kph': 'km/h' };
  const DIMNAME = [
    ['', 'o‘lchamsiz son'], ['1,0,0,0', 'uzunlik (m, cm, km…)'], ['2,0,0,0', 'yuza (m², cm²…)'], ['3,0,0,0', 'hajm (m³, cm³, l…)'], ['0,0,1,0', 'vaqt (s, min, h)'], ['0,1,0,0', 'massa (kg, g)'],
    ['1,0,-1,0', 'tezlik (m/s, km/h)'], ['1,0,-2,0', 'tezlanish (m/s²) yoki N/kg'], ['1,1,-2,0', 'kuch (N)'], ['-3,1,0,0', 'zichlik (kg/m³, g/cm³)'], ['1,1,-1,0', 'impuls (kg·m/s yoki N·s)'],
    ['2,1,-2,0', 'energiya/ish (J) yoki kuch momenti (N·m)'], ['0,1,-2,0', 'bikrlik (N/m)'], ['-1,1,-2,0', 'bosim (Pa, kPa)'], ['2,1,-3,0', 'quvvat (W, kW)'], ['0,0,0,1', 'tok kuchi (A, mA)'], ['pct', 'foiz (%)'], ['deg', 'burchak (°)']];
  const dimName = d => (DIMNAME.find(x => x[0] === (Array.isArray(d) ? (d.every(v => !v) ? '' : d.join(',')) : d)) || [0, 'boshqa kattalik'])[1];
  function tok(t) {
    t = t.trim(); if (!t) return null;
    let p = 1; const m = t.match(/^(.*?)(\^?\s*-?\d|[²³])$/);
    if (m && m[1]) { p = m[2] === '²' ? 2 : m[2] === '³' ? 3 : +m[2].replace(/[\^\s]/g, ''); t = m[1]; }
    t = ALIAS[t] || ALIAS[t.toLowerCase()] || t;
    const b = BASE[t] || BASE[t.toLowerCase()] || (t === 'pa' ? BASE.Pa : null);
    if (!b) return null;
    return [Math.pow(b[0], p), b[1].map(x => x * p)];
  }
  // Ruscha yozilgan birliklar (см, мл, м³, кг …) lotinchaga o'tkaziladi
  const CYR = { 'мм': 'mm', 'см': 'cm', 'дм': 'dm', 'м': 'm', 'км': 'km', 'мкм': 'µm', 'л': 'l', 'мл': 'ml', 'г': 'g', 'кг': 'kg', 'мг': 'mg', 'т': 't', 'с': 's', 'мс': 'ms', 'мин': 'min', 'ч': 'h',
    'Н': 'N', 'кН': 'kN', 'Дж': 'J', 'кДж': 'kJ', 'МДж': 'MJ', 'Вт': 'W', 'кВт': 'kW', 'МВт': 'MW', 'Па': 'Pa', 'кПа': 'kPa', 'МПа': 'MPa', 'А': 'A', 'мА': 'mA', 'сут': 'sutka', 'год': 'yil', 'раз': 'marta', 'шт': 'ta' };
  const latin = u => u.replace(/[\u0400-\u04FF]+/g, w => CYR[w] || CYR[w.toLowerCase()] || w);
  function parseUnit(u) {
    u = latin((u || '').trim()).replace(/\s+/g, ' ').replace(/[·*•⋅]/g, '·').replace(/\s*\/\s*/g, '/').replace(/km\s*\/\s*soat/i, 'km/h');
    if (u === '' || u === 'marta' || u === 'ta' || u === 'dona') return { f: 1, d: [0, 0, 0, 0] };
    if (u === '%' || u === 'foiz') return { f: 1, d: 'pct' };
    if (u === '°' || u === 'gradus' || u === 'deg') return { f: 1, d: 'deg' };
    if (ALIAS[u]) u = ALIAS[u];
    const [num, ...dens] = u.split('/');
    let f = 1, d = [0, 0, 0, 0];
    const mul = (part, sgn) => { for (const t of part.split(/[· ]/).filter(Boolean)) { const r = tok(t); if (!r) return false; f *= Math.pow(r[0], sgn); d = d.map((x, i) => x + sgn * r[1][i]); } return true; };
    if (!mul(num, 1)) return null;
    for (const dn of dens) if (!mul(dn, -1)) return null;
    return { f, d };
  }
  const sameDim = (a, b) => (typeof a === 'string' || typeof b === 'string') ? a === b : a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
  function parseAnswer(s) {
    s = String(s).trim().replace(/−/g, '-').replace(/ /g, ' ');
    if (!s) return { empty: true };
    const m = s.match(/^([-+]?\s*\d[\d ]*(?:[.,]\d+)?|[-+]?\s*[.,]\d+)(?:\s*[eE]\s*([-+]?\d+)|\s*[×x·*]\s*10\s*\^?\s*([-+]?\d+))?\s*(.*)$/);
    if (!m) return { bad: true };
    let v = parseFloat(m[1].replace(/\s/g, '').replace(',', '.'));
    const e = m[2] || m[3]; if (e) v *= Math.pow(10, +e);
    return { v, u: m[4].trim() };
  }
  // Javobni tekshirish: exp = [son, birlik], tol — nisbiy
  // strict — savol javobni aniq birlikda so‘raydi («g/cm³ da ifodalang»): boshqa birlikdagi teng qiymat qabul qilinmaydi
  function check(input, exp, tol, strict) {
    const r = parseAnswer(input);
    if (r.empty) return { ok: false, msg: 'Javob kiritilmadi. Bo‘sh javob nol deb hisoblanmaydi.' };
    if (r.bad) return { ok: false, msg: 'Sonni tanib bo‘lmadi. Masalan: <code>12,5 m/s</code> yoki <code>4,2 × 10^3 J</code>.' };
    const [ev, eu] = exp, U = parseUnit(eu);
    let gu = r.u ? parseUnit(r.u) : null;
    // tol = 0 — aniq javobli savol: faqat aniq son (suzuvchi nuqta xatosi hisobga olinadi)
    const close = (a, b) => Math.abs(a - b) <= Math.max(Math.abs(b) * (tol || 1e-9), 1e-12);
    if (!r.u && eu && eu !== '%') {
      if (close(r.v, ev)) return { ok: false, msg: `Son to‘g‘ri, lekin birlik yozilmadi. Javobni birligi bilan yozing: <b>${fmt(ev)} ${eu}</b>.`, near: true };
      return { ok: false, msg: `Birlikni ham yozing (bu yerda ${dimName(U.d)} kerak).` };
    }
    if (r.u && !gu) return { ok: false, msg: `«${r.u}» birligini tanimadim. Masalan: m, cm, km, s, min, h, m/s, km/h, m/s², kg, g, N, J, kJ, W, Pa, kPa, g/cm³, kg/m³, N/m, %.` };
    if (!gu) gu = U;
    if (!sameDim(gu.d, U.d)) return { ok: false, msg: `«${r.u}» — ${dimName(gu.d)} birligi. Bu yerda ${dimName(U.d)} kerak. Qaysi kattalikni topayotganingizni tekshiring.` };
    const inExp = r.v * gu.f / U.f;
    if (close(inExp, ev)) {
      if (strict && r.u && Math.abs(gu.f / U.f - 1) > 1e-9) return { ok: false, msg: `Bu qiymat to‘g‘ri, lekin javob so‘ralgan birlikda emas: uni <b>${eu}</b> da yozing.`, near: true };
      const conv = r.u && r.u.replace(/\s/g, '') !== eu.replace(/\s/g, '') ? ` (${fmt(r.v)} ${r.u} = ${fmt(inExp)} ${eu})` : '';
      return { ok: true, msg: `To‘g‘ri!${conv}` };
    }
    if (close(-inExp, ev) && ev !== 0) return { ok: false, msg: 'Son qiymati to‘g‘ri, lekin ishorasi (yo‘nalishi) noto‘g‘ri. Manfiy ishora nimani bildirishini o‘ylang.' };
    const k = Math.log10(Math.abs(inExp / ev));
    if (isFinite(k) && Math.abs(k - Math.round(k)) < .01 && Math.round(k) !== 0) return { ok: false, msg: `Javob ${fmt(Math.pow(10, Math.abs(Math.round(k))))} marta ${k > 0 ? 'katta' : 'kichik'} chiqdi — birliklarni o‘tkazishni (masalan, cm → m, g → kg, min → s) tekshiring.` };
    if (!tol && Math.abs(inExp - ev) <= Math.abs(ev) * .03) return { ok: false, msg: 'Bu savolda aniq javob kerak (birlik o‘tkazish yoki sanoq): taxminiy son qabul qilinmaydi.' };
    return { ok: false, msg: 'Hozircha noto‘g‘ri. Hisobni qayta tekshiring yoki «Yordam» tugmasidan foydalaning.' };
  }
  window.F7 = { check, parseUnit, parseAnswer, LS };

  // ================= Topshiriq bandlari (masala va «Yangi vaziyat») =================
  function initSub(sub, key) {
    const exp = JSON.parse(sub.dataset.ans), tol = sub.dataset.tol === '0' ? 0 : (+sub.dataset.tol || .02);
    const ins = $$('input[type=text]', sub), fb = $('.fbk', sub);
    const st = key && LS.get(key);
    if (st === 'ok') { sub.classList.add('done'); }
    $('[data-check-ans]', sub)?.addEventListener('click', () => {
      const res = exp.map((e, i) => check(ins[i]?.value ?? '', e, tol, sub.dataset.strict === '1'));
      const ok = res.every(r => r.ok);
      say(fb, ok ? 'ok' : 'no', res.map((r, i) => (exp.length > 1 ? `${i + 1}) ` : '') + r.msg).join('<br>'));
      if (key) { if (ok) LS.set(key, 'ok'); else if (LS.get(key) !== 'ok') LS.set(key, 'no'); }
      if (ok) { sub.classList.add('done'); const c = sub.closest('.mcard'); if (c && $$('.sub[data-ans]', c).every(s => s.classList.contains('done'))) c.classList.add('solved'); }
      if (!ok) { sub._wrong = (sub._wrong || 0) + 1; if (sub._wrong === 2) { const hb = $('[data-hint]', sub); if (hb) hb.classList.add('primary'); } }
    });
    ins.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-check-ans]', sub)?.click(); } }));
    $('[data-hint]', sub)?.addEventListener('click', e => {
      const ol = $('.hints', sub); ol.hidden = false; const hid = $$('li[hidden]', ol);
      if (hid.length) hid[0].hidden = false;
      const n = $$('li', ol).length - $$('li[hidden]', ol).length; e.currentTarget.textContent = A(`Yordam (${n}/${$$('li', ol).length})`);
      if (!$$('li[hidden]', ol).length) { const d = $('details.sol', sub); if (d) d.classList.add('ready'); }
    });
  }
  function initCards(root = document) {
    $$('.mcard', root).forEach(c => {
      const id = c.dataset.id;
      $$('.sub', c).forEach((s, i) => {
        if (s.dataset.ans) initSub(s, `m:${id}:${i}`);
        else {
          $$('[data-self]', s).forEach(b => b.addEventListener('click', () => { LS.set(`m:${id}:${i}`, b.dataset.self === 'ok' ? 'ok' : 'no'); b.parentNode.nextElementSibling?.remove(); b.parentNode.insertAdjacentHTML('afterend', `<div class="fbk ${b.dataset.self === 'ok' ? 'ok' : 'info'}">${A(b.dataset.self === 'ok' ? 'Belgilandi: javob mos.' : 'Belgilandi: qayta ko‘rib chiqasiz.')}</div>`); }));
          const ta = $('textarea', s), k = `mt:${id}:${i}`; if (ta) { ta.value = LS.get(k) || ''; ta.addEventListener('change', () => LS.set(k, ta.value)); }
        }
      });
      if ($$('.sub[data-ans]', c).length && $$('.sub[data-ans]', c).every((s, i) => LS.get(`m:${id}:${$$('.sub', c).indexOf(s)}`) === 'ok')) c.classList.add('solved');
      $$('[data-mode]', c).forEach(b => b.addEventListener('click', () => {
        $$('[data-mode]', c).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        const learn = b.dataset.mode === 'learn';
        $$('ol.steps8', c).forEach(ol => {
          const d = ol.closest('details'); const lis = $$('li', ol);
          ol.querySelector('.nextstep')?.remove();
          if (!learn) { lis.forEach(li => li.hidden = false); if (d) d.open = false; return; }
          if (d) d.open = true; lis.forEach((li, i) => li.hidden = i > 0);
          const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'secondary nextstep'; nb.textContent = A('Keyingi bosqich →');
          nb.onclick = () => { const h = lis.find(li => li.hidden); if (h) h.hidden = false; if (!lis.some(li => li.hidden)) nb.remove(); };
          ol.appendChild(nb);
        });
      }));
    });
  }

  // ================= Reja bandi: 7 qadam =================
  function initReja(r) {
    const rid = r.dataset.rid, tabs = $$('[role=tab]', r), panes = $$('.step-pane', r);
    let cur = 0;
    const go = i => {
      cur = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === cur ? 'true' : 'false'); t.tabIndex = j === cur ? 0 : -1; });
      panes.forEach((p, j) => p.hidden = j !== cur);
      const mx = Math.max(+(LS.get('st:' + rid) || -1), cur); LS.set('st:' + rid, mx); tabs.forEach((t, j) => t.classList.toggle('done', j < mx || (j === mx && mx === tabs.length - 1)));
      if (cur === 4) showTx();
    };
    const showTx = () => {
      const el = $('.tx-back', r), v = LS.get('tx:' + rid), right = +r.dataset.tx, opts = $$('.opt-list label > span', panes[1]).map(s => s.innerHTML);
      el.hidden = false;
      if (v == null) { el.innerHTML = A(`Taxmin saqlanmagan. To‘g‘ri javob: <b>${opts[right]}</b>. ${r.dataset.txe}`); return; }
      el.className = 'fbk tx-back ' + (+v === right ? 'ok' : 'no');
      el.innerHTML = A(`Sizning taxminingiz: <b>${opts[+v]}</b>. ${+v === right ? 'Taxmin tasdiqlandi!' : 'To‘g‘ri javob: <b>' + opts[right] + '</b>.'} ${r.dataset.txe}`);
    };
    tabs.forEach((t, i) => { t.addEventListener('click', () => go(i)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { go(cur + 1); tabs[cur].focus(); } if (e.key === 'ArrowLeft') { go(cur - 1); tabs[cur].focus(); } }); });
    $$('[data-step]', r).forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.step)));
    const saved = LS.get('tx:' + rid);
    if (saved != null) { const inp = $(`input[value="${saved}"]`, panes[1]); if (inp) inp.checked = true; }
    $('[data-save-tx]', r)?.addEventListener('click', () => {
      const sel = $('input:checked', panes[1]), fb = $('.fbk', panes[1]);
      if (!sel) { say(fb, 'no', 'Avval variantlardan birini tanlang.'); return; }
      LS.set('tx:' + rid, sel.value); say(fb, 'info', 'Taxmin saqlandi. Endi 3D modelda tekshiring — natija «Tushuntir» qadamida solishtiriladi.');
    });
    $$('[data-xato]', r).forEach(b => b.addEventListener('click', () => {
      const fb = b.parentNode.nextElementSibling, ok = (b.dataset.xato === '1') === (fb.dataset.right === '1');
      LS.set('xa:' + rid, ok ? 1 : 0);
      say(fb, ok ? 'ok' : 'no', (ok ? 'To‘g‘ri topdingiz. ' : 'Unday emas. ') + (fb.dataset.right === '1' ? 'Bu fikr to‘g‘ri. ' : 'Bu fikr noto‘g‘ri. ') + fb.dataset.why);
    }));
    const kz = $('textarea', panes[3]); if (kz) { kz.value = LS.get('kz:' + rid) || ''; kz.addEventListener('change', () => LS.set('kz:' + rid, kz.value)); }
    const ys = $('.sub', panes[6]); if (ys) initSub(ys, 'ya:' + rid);
    const mx = +(LS.get('st:' + rid) || -1); tabs.forEach((t, j) => t.classList.toggle('done', j < mx));
  }

  // ================= Test natijasini saqlash =================
  function initQuiz(qz) {
    const tid = qz.dataset.tid; if (!tid) return;
    $('[data-check]', qz)?.addEventListener('click', () => setTimeout(() => {
      const qs = $$('.q', qz), ok = $$('.q.right', qz).length; if ($$('input:checked', qz).length === qs.length) LS.set('quiz:' + tid, `${ok}/${qs.length}`);
    }, 0));
  }

  // ================= Masalalar filtri =================
  function initFilter(f) {
    const cards = $$('.mlist .mcard'), cnt = $('.mcount');
    const P = new URLSearchParams(location.search);
    ['q', 'bob', 'mavzu', 'bet', 'ref', 'src', 'tur'].forEach(k => { if (P.get(k) && f.elements[k]) f.elements[k].value = P.get(k); });
    const run = () => {
      const q = f.q.value.trim().toLowerCase(), bob = f.bob.value, mv = f.mavzu.value, bet = f.bet.value.trim(), ref = f.ref.value.trim().toLowerCase().replace(/\s+/g, ' '), src = f.src.value, tur = f.tur.value;
      let n = 0;
      cards.forEach(c => {
        const d = c.dataset;
        const ok = (!bob || d.bob === bob) && (!mv || d.topic === mv) && (!bet || d.bet === bet) && (!src || d.src === src) && (!tur || d.tur === tur)
          && (!ref || d.ref.includes(ref) || d.id.toLowerCase().includes(ref)) && (!q || d.q.includes(q) || d.id.toLowerCase().includes(q) || d.ref.includes(q));
        c.hidden = !ok; if (ok) n++;
      });
      cnt.textContent = A(`Topildi: ${n} ta topshiriq (jami ${cards.length})`);
      const u = new URLSearchParams(); ['q', 'bob', 'mavzu', 'bet', 'ref', 'src', 'tur'].forEach(k => { if (f.elements[k].value) u.set(k, f.elements[k].value); });
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '') + location.hash);
    };
    f.addEventListener('input', run); f.addEventListener('change', run); addEventListener('f7:lang', run); run();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) { t.hidden = false; t.scrollIntoView(); } }
  }

  // ================= Laboratoriya =================
  function download(name, text) {
    const b = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const csvRow = r => r.map(x => { x = String(x ?? ''); return /[",;\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(',');
  const pick = v => Array.isArray(v) ? +(v[0] + Math.round(Math.random() * Math.round((v[1] - v[0]) / v[2])) * v[2]).toFixed(6) : v;

  function initLab(main) {
    const D = JSON.parse($('.labdata', main).textContent);
    const host = $('.v3', main), V = host._v, L3 = window.L3;
    if (!V) return;
    const sc = L3.S[D.sc];
    const demoBox = $('.lab-demo', main), selfBox = $('.lab-self', main), cap = $('.demo-cap', main), dn = $('.demo-n', main);
    // ---- Avval kuzataman ----
    let di = 0, timer = null, playing = false;
    const capt = () => { cap.innerHTML = `<b>${A(`${di + 1}-qadam`)}.</b> ${A(D.demo[di][1])}`; };
    const show = i => {
      di = Math.max(0, Math.min(D.demo.length - 1, i)); const [p, txt] = D.demo[di];
      V.set(Object.assign({}, D.p, { ochiq: 1 }, p)); if (sc.dyn) V.play();
      capt(); dn.textContent = `${di + 1} / ${D.demo.length}`;
      clearTimeout(timer); if (playing && di < D.demo.length - 1) timer = setTimeout(() => show(di + 1), Math.max(6000, txt.length * 70));
      if (di === D.demo.length - 1) LS.set('labdemo:' + D.id, '1');
    };
    $$('[data-demo]', main).forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.demo;
      if (a === 'pause') { playing = false; clearTimeout(timer); V.pause(); }
      if (a === 'play') { playing = true; if (sc.dyn) V.play(); clearTimeout(timer); timer = setTimeout(() => show(di + 1), 4000); }
      if (a === 'prev') show(di - 1);
      if (a === 'again') { playing = true; show(0); }
    }));
    // ---- O'zim bajaraman ----
    let rows = [], eqTries = 0, eqScore = null;
    const tb = $('table.lt tbody', main);
    const colVal = (c, v) => c[0] === 'mat' && L3.MATS ? A(L3.MATS[v][0]) : (typeof v === 'number' ? L3.fmt(v, Math.abs(v) < 10 ? 2 : 1) : v);
    const truth = p => { const q = Object.assign({}, D.p, p, { ochiq: 0 }); if (sc.truth) return sc.truth(q); const keep = V.p; V.p = q; sc.reset && !sc.dyn && sc.reset(V); const m = sc.meas(V); V.p = keep; return m; };
    const build = () => {
      rows = D.rows.map(r => { const o = {}; for (const k in r) o[k] = pick(r[k]); return o; });
      tb.innerHTML = '';
      rows.forEach((r, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${i + 1}</td>` + D.cols.map(c => c[3] === 'set' ? `<td>${colVal(c, r[c[0]])}</td>` : `<td data-k="${c[0]}"><input type="text" inputmode="decimal" aria-label="${A(c[1])}, ${A(`${i + 1}-qator`)}"></td>`).join('')
          + `<td><button class="secondary" type="button" data-set>${A('O‘rnatish')}</button> <button class="primary" type="button" data-row>${A('Tekshirish')}</button></td>`;
        $('[data-set]', tr).onclick = () => { V.set(Object.assign({}, D.p, { ochiq: 0 }, r)); host.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
        $('[data-row]', tr).onclick = () => checkRow(i, tr);
        tb.appendChild(tr);
      });
      $('.lxul', main).value = ''; scoreUpd();
    };
    const num = s => { const r = parseAnswer(s); return r.empty || r.bad ? NaN : r.v; };
    const checkRow = (i, tr) => {
      const r = rows[i], T = truth(r), vals = Object.assign({}, r);
      let res = {};
      D.cols.forEach(c => { if (c[3] === 'read') vals[c[0]] = num($(`td[data-k="${c[0]}"] input`, tr).value); });
      D.cols.forEach(c => {
        const td = $(`td[data-k="${c[0]}"]`, tr); if (!td) return;
        const inp = $('input', td), v = num(inp.value); td.querySelector('.why')?.remove();
        let ok = false, why = '';
        if (inp.value.trim() === '') why = 'Bo‘sh.';
        else if (isNaN(v)) why = 'Son emas.';
        else if (c[3] === 'read') {
          const t = T[c[0]]; ok = Math.abs(v - t) <= c[4];
          if (!ok) { const k = Math.log10(Math.abs(v / t)); why = isFinite(k) && Math.abs(k - Math.round(k)) < .02 && Math.round(k) ? 'Birlikka qarang: son 10, 100 yoki 1000 marta farq qilyapti.' : `Ko‘rsatishni qayta o‘qing (ruxsat ±${L3.fmt(c[4], 2)} ${A(c[2])}). «O‘rnatish»ni bosib, shkalaga yaqindan qarang.`; }
        } else if (c[3] === 'calc') {
          const keys = Object.keys(vals); let e;
          try { e = Function(...keys, `return (${c[4]});`)(...keys.map(k => vals[k])); } catch (err) { e = NaN; }
          ok = isFinite(e) && Math.abs(v - e) <= Math.abs(e) * .02 + 1e-9; vals[c[0]] = isFinite(v) ? v : e;
          if (!ok) why = isFinite(e) ? `Formula: ${A(c[1])}. ${A(`O‘z o‘lchashlaringiz bilan ≈ ${L3.fmt(e, 3)} chiqishi kerak.`)}` : 'Avval o‘lchash ustunlarini to‘ldiring.';
        }
        td.className = ok ? 'ok' : 'no'; res[c[0]] = ok;
        if (!ok) td.insertAdjacentHTML('beforeend', `<span class="why">${why.startsWith('Formula: ') ? why : A(why)}</span>`);
      });
      tr._res = res; scoreUpd();
    };
    const scoreUpd = () => {
      const all = $$('tr', tb), cells = { read: [0, 0], calc: [0, 0], fill: [0, 0] };
      all.forEach(tr => D.cols.forEach(c => { if (c[3] === 'set') return; const ok = tr._res && tr._res[c[0]]; cells[c[3]][0] += ok ? 1 : 0; cells[c[3]][1]++; const inp = $(`td[data-k="${c[0]}"] input`, tr); cells.fill[0] += inp && inp.value.trim() ? 1 : 0; cells.fill[1]++; }));
      const g = ([a, b]) => b === 0 ? 2 : a === b ? 2 : a >= b / 2 ? 1 : 0;
      const x = $('.lxul', main).value.trim(), xs = x.length >= 40 && /\d|bog‘liq|bog'liq|boğliq|ortadi|kamayadi|teng|proporsional|завис|увелич|уменьш|рав[не]|пропорц|depend|increas|decreas|equal|proportion/i.test(x) ? 2 : x.length >= 10 ? 1 : 0;
      const sc5 = [eqScore ?? 0, g(cells.read), g(cells.calc), g(cells.fill), xs];
      sc5.forEach((v, i) => { const e = $(`[data-r="${i}"]`, main); if (e) e.textContent = v; });
      $('[data-r="sum"]', main).textContent = sc5.reduce((a, b) => a + b, 0);
      return sc5;
    };
    $('.lxul', main).addEventListener('input', scoreUpd);
    $('[data-equip]', main).addEventListener('click', () => {
      eqTries++; const fb = $('.eqfb', main); let bad = 0; const notes = [];
      $$('.equip label', main).forEach((lb, i) => { const ch = $('input', lb).checked, need = D.equip[i][1]; lb.classList.remove('good', 'bad'); if (ch !== need) { bad++; lb.classList.add('bad'); notes.push(`${A(D.equip[i][0])}: ${A(need ? 'kerak' : 'kerak emas')} — ${A(D.equip[i][2])}`); } else if (ch) lb.classList.add('good'); });
      if (eqScore == null) eqScore = bad === 0 ? 2 : bad <= 2 ? 1 : 0;
      say(fb, bad ? 'no' : 'ok', A(bad ? 'Tanlovda xato bor:' : 'Jihozlar to‘g‘ri tanlandi. Endi jadval bo‘yicha o‘lchang.') + notes.map(x => '<br>' + x).join(''), true); scoreUpd();
    });
    $('[data-help]', main).addEventListener('click', () => say($('.lhelp', main), 'info',
      D.cols.filter(c => c[3] !== 'set').map(c => c[3] === 'read' ? `<b>${A(c[1])}</b> — ${A('3D modeldagi asbobdan o‘qing')} (±${L3.fmt(c[4], 2)} ${A(c[2])}).` : `<b>${A(c[1])}</b> — ${A('o‘z o‘lchashlaringizdan hisoblang')}: <code>${c[4]}</code>.`).join('<br>'), true));
    const result = () => ({ date: new Date().toISOString().slice(0, 16).replace('T', ' '), score: scoreUpd(), rows: $$('tr', tb).map((tr, i) => Object.assign({}, rows[i], Object.fromEntries(D.cols.filter(c => c[3] !== 'set').map(c => [c[0], $(`td[data-k="${c[0]}"] input`, tr).value])))), xulosa: $('.lxul', main).value });
    $('[data-labsave]', main).addEventListener('click', () => { const r = result(); let arr = []; try { arr = JSON.parse(LS.get('lab:' + D.id) || '[]'); } catch (e) { } arr.push(r); LS.set('lab:' + D.id, JSON.stringify(arr.slice(-10))); say($('.lsave', main), 'ok', `${A('Saqlandi')} (${r.date}). ${A('Ball')}: ${r.score.reduce((a, b) => a + b, 0)}/10. ${A('Barcha urinishlar «Natijalarim» sahifasida.')}`, true); });
    $('[data-again]', main).addEventListener('click', () => { build(); say($('.lsave', main), 'info', 'Yangi variant: qatorlar shartlari o‘zgardi. Oldingi saqlangan natijalar o‘chmaydi.'); });
    $('[data-csv]', main).addEventListener('click', () => { const r = result(); const hd = ['№', ...D.cols.map(c => A(c[1]) + (c[2] ? ', ' + A(c[2]) : ''))]; const lines = [csvRow([D.id]), csvRow(hd), ...r.rows.map((x, i) => csvRow([i + 1, ...D.cols.map(c => c[3] === 'set' ? colVal(c, x[c[0]]) : x[c[0]])]))]; lines.push(csvRow([A('Ball'), r.score.join('+'), r.score.reduce((a, b) => a + b, 0)])); download(D.id + '.csv', lines.join('\n')); });
    const mode = m => {
      $$('[data-labmode]', main).forEach(b => { if (b.closest('.lab-modes')) b.setAttribute('aria-pressed', b.dataset.labmode === m ? 'true' : 'false'); });
      demoBox.hidden = m !== 'demo'; selfBox.hidden = m !== 'self';
      if (m === 'demo') { playing = true; show(0); } else { playing = false; clearTimeout(timer); V.set(Object.assign({}, D.p, { ochiq: 0 })); }
    };
    $$('[data-labmode]', main).forEach(b => b.addEventListener('click', () => mode(b.dataset.labmode)));
    build(); playing = false; show(0);
    addEventListener('f7:lang', () => { // kiritilgan sonlar saqlanadi, faqat yozuvlar yangilanadi
      capt(); $$('.eqfb,.lhelp,.lsave', main).forEach(e => { e.hidden = true; }); $$('.why', tb).forEach(e => { e.textContent = ''; });
      $$('tr', tb).forEach((tr, i) => {
        $('[data-set]', tr).textContent = A('O‘rnatish'); $('[data-row]', tr).textContent = A('Tekshirish');
        D.cols.forEach((c, k) => { if (c[3] === 'set') tr.children[k + 1].textContent = colVal(c, rows[i][c[0]]); else $(`td[data-k="${c[0]}"] input`, tr).setAttribute('aria-label', `${A(c[1])}, ${A(`${i + 1}-qator`)}`); });
      });
    });
  }

  // ================= Natijalarim =================
  function initNatija(box) {
    const I = JSON.parse($('#f7ids').textContent); let rowsCsv;
    const draw = () => { // til almashganda qayta chiziladi
    rowsCsv = [['ID', 'Nomi', 'Ko‘rsatkich', 'Qiymat']];
    let h = `<h2>${A('Mavzular')}</h2><div class="tw"><table class="t"><thead><tr><th>${A('Mavzu')}</th><th>${A('Bajarilgan qadamlar')}</th><th>${A('Taxminlar')}</th><th>${A('Test')}</th><th>${A('Topshiriqlar')}</th></tr></thead><tbody>`;
    let totS = 0, totSd = 0, totP = 0, totPd = 0;
    I.topics.forEach(([id, n, title, file, rids]) => {
      const steps = rids.reduce((a, r) => a + Math.max(0, +(LS.get('st:' + r) ?? -1) + 1), 0), sMax = rids.length * 7;
      const tx = rids.filter(r => LS.get('tx:' + r) != null).length;
      const ps = I.probs.filter(p => p[1] === id); let pd = 0, pt = 0; ps.forEach(([pid, , ns]) => { for (let i = 0; i < ns; i++) { pt++; if (LS.get(`m:${pid}:${i}`) === 'ok') pd++; } });
      totS += sMax; totSd += steps; totP += pt; totPd += pd;
      const q = LS.get('quiz:' + id) || '—';
      h += `<tr><td><a href="${file}">${n}. ${A(title)}</a></td><td><div class="bar" title="${steps}/${sMax}"><i style="width:${Math.round(steps / sMax * 100)}%"></i></div>${steps}/${sMax}</td><td>${tx}/${rids.length}</td><td>${q}</td><td>${pd}/${pt}</td></tr>`;
      rowsCsv.push([id, `${n}. ${title}`, 'qadamlar', `${steps}/${sMax}`], [id, '', 'taxminlar', `${tx}/${rids.length}`], [id, '', 'test', q], [id, '', 'topshiriq bandlari', `${pd}/${pt}`]);
    });
    h += `</tbody></table></div><h2>${A('3D laboratoriya')}</h2><div class="tw"><table class="t"><thead><tr><th>${A('Ish')}</th><th>${A('Kuzatildi')}</th><th>${A('Urinishlar')}</th><th>${A('Eng yaxshi ball')}</th><th>${A('Oxirgi sana')}</th></tr></thead><tbody>`;
    I.labs.forEach(([id, title, file]) => {
      let arr = []; try { arr = JSON.parse(LS.get('lab:' + id) || '[]'); } catch (e) { }
      const best = arr.length ? Math.max(...arr.map(r => r.score.reduce((a, b) => a + b, 0))) : '—';
      h += `<tr><td><a href="${file}">${id}. ${A(title)}</a></td><td>${LS.get('labdemo:' + id) ? A('ha') : '—'}</td><td>${arr.length}</td><td>${best}${arr.length ? '/10' : ''}</td><td>${arr.length ? arr[arr.length - 1].date : '—'}</td></tr>`;
      rowsCsv.push([id, title, 'eng yaxshi ball', best], [id, '', 'urinishlar', arr.length]);
    });
    h += '</tbody></table></div>';
    h = `<p><b>${A('Umumiy')}:</b> ${A('qadamlar')} ${totSd}/${totS}; ${A('to‘g‘ri bajarilgan topshiriq bandlari')} ${totPd}/${totP}.</p>` + h;
    box.innerHTML = h;
    };
    draw(); addEventListener('f7:lang', draw);
    $('[data-csvall]')?.addEventListener('click', () => download('natijalarim.csv', rowsCsv.map(r => csvRow(r.map(A))).join('\n')));
    $('[data-wipe]')?.addEventListener('click', () => { if (confirm(A('Barcha natijalar o‘chirilsinmi?'))) { LS.keys().forEach(k => localStorage.removeItem(k)); location.reload(); } });
  }

  // lab3d modellari tarjima lug'ati yuklangach chiziladi — laboratoriya shundan keyin ulanadi
  document.addEventListener('DOMContentLoaded', () => (window.F7I ? F7I.ready : Promise.resolve()).then(() => {
    $$('.reja').forEach(initReja);
    initCards();
    // mustaqil amaliy topshiriqlar (masalan, «O‘lchash noaniqligi» bo‘limida)
    $$('.doc-sec > .sub[data-ans]').forEach((s, i) => initSub(s, 'x:' + location.pathname.split('/').pop() + ':' + (s.closest('section')?.id || '') + ':' + i));
    $$('.quiz').forEach(initQuiz);
    const f = $('form.mfilter'); if (f) initFilter(f);
    const lm = $('main[data-lab]'); if (lm) initLab(lm);
    const nb = $('.natija'); if (nb) initNatija(nb);
    $$('[data-print]').forEach(b => b.addEventListener('click', () => window.print()));
  }));
})();

/* Interaktiv 3D model (iframe): «Ovozli namoyish» tugmasi modelga buyruq yuboradi */
(() => {
  document.querySelectorAll('[data-m3d-tour]').forEach(b => {
    const fr = b.closest('section').querySelector('iframe.m3d'); let on = false;
    const lbl = b.querySelector('span'), A = s => window.YAF_ALIF ? YAF_ALIF.A(s) : s;
    addEventListener('message', e => { if (e.source === fr.contentWindow && e.data && e.data.m3d === 'tourend') { on = false; lbl.textContent = A('Ovozli namoyish'); b.classList.remove('on'); } });
    addEventListener('f7:lang', () => { lbl.textContent = A(on ? 'Namoyishni to‘xtatish' : 'Ovozli namoyish'); });
    b.addEventListener('click', () => {
      on = !on; lbl.textContent = A(on ? 'Namoyishni to‘xtatish' : 'Ovozli namoyish'); b.classList.toggle('on', on);
      fr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      fr.contentWindow && fr.contentWindow.postMessage({ m3d: on ? 'tour' : 'stop' }, location.origin === 'null' ? '*' : location.origin);
    });
  });
})();

/* Nazariyadagi «3D modelda sinab ko‘ring» havolalari: modelni kerakli sahnada ochadi */
(() => {
  const fr = document.querySelector('iframe.m3d'); if (!fr) return;
  let ready = false; const O = location.origin === 'null' ? '*' : location.origin;
  addEventListener('message', e => { if (e.source === fr.contentWindow && e.data && e.data.m3d === 'ready') ready = true; });
  // hodisa hujjatda tutiladi: til almashganda havola qayta yaratiladi (tarjima innerHTML)
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-m3d-scene]'); if (!a) return;
    e.preventDefault(); const s = a.dataset.m3dScene;
    if (ready) fr.contentWindow.postMessage({ m3d: 'scene', s }, O);
    else fr.src = fr.getAttribute('src').split('#')[0] + '#' + s;
    fr.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
