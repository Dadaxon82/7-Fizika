/* Umumiy fizika — umumiy sahifa skripti (dizayn: Yarimo'tkazgich asboblar fizikasi darsligi, 2-versiya)
   Kun/tun rejimi, menyu, formulalar, mundarija, nusxa olish, testlar. Til va ovoz: js/f7.js. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const AL = window.YAF_ALIF || { A: s => s, toOld: s => s, toNew: s => s };
  const A = AL.A;
  const html = document.documentElement;
  // «Harakatni kamaytirish» (prefers-reduced-motion) yoqilgan bo'lsa, sahifa sakramasdan aylantiriladi
  const SMOOTH = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  /* ---------- Menyu (mobil) ---------- */
  const btn = $('.menu-toggle'), nav = $('.nav-links');
  btn?.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); btn.textContent = o ? '✕' : '☰'; });
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => { nav?.classList.remove('open'); if (btn) { btn.textContent = '☰'; btn.setAttribute('aria-expanded', 'false'); } }));

  /* ---------- Kun / tun rejimi ---------- */
  $$('.theme-btn').forEach(b => b.addEventListener('click', () => {
    const t = html.dataset.theme === 'light' ? 'dark' : 'light';
    html.dataset.theme = t; try { localStorage.setItem('yaf-theme', t); } catch (e) { /* xotira yopiq */ }
    window.dispatchEvent(new Event('resize'));
  }));

  /* Til (UZ/RU/EN) va ovozli o'qish: js/f7.js */

  /* ---------- Formulalar (KaTeX) ---------- */
  const renderMath = () => {
    if (window.renderMathInElement) renderMathInElement(document.body, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
    $$('.katex').forEach(k => { k.classList.add('notranslate'); k.setAttribute('translate', 'no'); });
    $$('pre.code').forEach(p => { p.classList.add('notranslate'); p.setAttribute('translate', 'no'); });
  };
  if (document.readyState === 'complete') renderMath(); else window.addEventListener('load', renderMath);

  /* ---------- Mundarija ---------- */
  const links = $$('.toc a');
  if (links.length && 'IntersectionObserver' in window) {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); } }), { rootMargin: '-30% 0px -60% 0px' });
    map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Nusxa olish ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const src = document.getElementById(b.dataset.copy); const t = src?.innerText || '';
    const label = b.textContent;
    try { await navigator.clipboard.writeText(t); b.textContent = A('Nusxalandi ✓'); } catch { b.textContent = A('Qo‘lda belgilang'); }
    setTimeout(() => { b.textContent = label; }, 1800);
  }));

  /* ---------- Testlar ---------- */
  $$('.quiz').forEach(qz => {
    $('[data-check]', qz)?.addEventListener('click', () => {
      const qs = $$('.q', qz); let ok = 0, ans = 0;
      qs.forEach(q => { q.classList.remove('right', 'wrong'); const sel = $('input:checked', q); $$('.ow', q).forEach(w => { w.hidden = !sel || w.dataset.o !== sel.value; }); if (!sel) return; ans++; const r = sel.value === q.dataset.a; if (r) ok++; q.classList.add(r ? 'right' : 'wrong'); });
      const out = $('.quiz-result', qz);
      out.textContent = ans < qs.length ? A(`Javob berilgan: ${ans}/${qs.length}. To‘g‘ri: ${ok} ta.`) : A(`Natija: ${ok}/${qs.length} (${Math.round(ok / qs.length * 100)}%)`);
    });
    $('[data-reset-quiz]', qz)?.addEventListener('click', () => { $$('.q', qz).forEach(q => q.classList.remove('right', 'wrong')); $$('.ow', qz).forEach(w => { w.hidden = true; }); $$('input', qz).forEach(i => { i.checked = false; }); $('.quiz-result', qz).textContent = ''; });
  });

  /* ---------- Qidiruv filtri ---------- */
  $$('input[data-filter]').forEach(inp => inp.addEventListener('input', () => {
    const norm = s => AL.toOld(s).toLowerCase();
    const v = norm(inp.value.trim()); let n = 0;
    $$(inp.dataset.filter).forEach(el => { const hit = !v || norm(el.textContent).includes(v); el.hidden = !hit; if (hit) n++; });
    const c = document.getElementById(inp.dataset.count || ''); if (c) c.textContent = A(`${n} ta natija`);
  }));

  /* ---------- Baho kalkulyatori ---------- */
  const calc = $('#grade-calc');
  if (calc) {
    const upd = () => {
      const v = k => Number($(`#${k}`, calc).value);
      const jn = v('jn-mt1') + v('jn-df') + v('jn-mt2'), on = v('on'), yn = v('yn');
      $$('output[data-for]', calc).forEach(o => { o.textContent = $(`#${o.dataset.for}`, calc).value; });
      const total = jn + on + yn, pass = jn >= 18 && on >= 12 && yn >= 30;
      const grade = !pass ? 'Qoniqarsiz (saralash bali yetmagan)' : total >= 90 ? 'A’lo (5)' : total >= 70 ? 'Yaxshi (4)' : total >= 60 ? 'Qoniqarli (3)' : 'Qoniqarsiz (2)';
      $('#calc-total').textContent = `${total.toFixed(1)} / 100`;
      $('#calc-grade').textContent = A(grade);
      $('#calc-detail').textContent = A(`JN = ${jn} / 30 (saralash 18) · ON = ${on} / 20 (saralash 12) · YaN = ${yn} / 50 (saralash 30)`);
    };
    calc.addEventListener('input', upd); upd();
  }

  /* ---------- Prompt generatori ---------- */
  $('#gen-prompt')?.addEventListener('click', () => {
    const topic = $('#p-topic').value, lvl = $('#p-level').value, role = $('#p-role').value;
    const txt = role === 'teacher'
      ? `Sen bakalavriat 1-kursida (Kimyo yo‘nalishi) "Umumiy fizika" fanidan dars beruvchi tajribali fizika o‘qituvchisi-metodistsan.
Mavzu: ${topic}.
Talabalar darajasi: ${lvl}.
Vazifa:
1) 2 akademik soatlik dars rejasi (kirish → nazariya → xato tushunchalar → interaktiv model → blits-so‘rov).
2) 5 ta blits-savol va 3 ta hisoblash masalasi (javoblari va SI birliklari bilan).
3) Talabalar ko‘p yo‘l qo‘yadigan 3 ta xato tushuncha va ularni tuzatish usuli.
4) Mavzuning kimyodagi qo‘llanilishiga oid 1 ta misol va PhET yoki Python bilan 15 daqiqalik topshiriq.
Cheklovlar: formulalarni LaTeX’da yoz; har bir son qiymatni manba yoki hisob bilan asosla; ishonching komil bo‘lmagan joyni ochiq ayt.`
      : `Sen umumiy fizika bo‘yicha sokratik repetitorsan.\nMavzu: ${topic}. Mening darajam: ${lvl}.\nQoidalar:\n- Javobni darhol berma; avval 2–3 ta yo‘naltiruvchi savol ber.\n- Har bir formulada kattaliklar va SI birliklarini ko‘rsat.\n- Men yozgan hisobni o‘lchamlilik va limit holatlar bo‘yicha tekshir.\n- Oxirida mavzu bo‘yicha 3 ta o‘z-o‘zini tekshirish savolini ber.\nMuhim: men baholanadigan topshiriqni sen bilan yozmayman — faqat tushunishim uchun foydalanaman.`;
    $('#p-out').textContent = A(txt);
  });

})();

/* 3D simulyatsiya (yadro-modellari.html, M25–M27): poster bosilganda shu yerda yuklanadi;
   sahna tugmalari iframe ichidagi #sahna ni almashtiradi; tor ekranda alohida oynada ochiladi. */
(() => {
  document.querySelectorAll('.sim3d').forEach(box => {
    const stage = box.querySelector('.sim3d-stage'), open = box.querySelector('.sim3d-open'), from = box.dataset.from || '';
    let scene = box.dataset.scene, frame = null;
    const url = (s, embed) => 'yadro-modellari.html?' + (embed ? 'embed=1' : 'from=' + encodeURIComponent(from)) + '#' + s;
    const narrow = () => window.matchMedia('(max-width: 899px)').matches;
    const load = () => {
      if (frame) return frame;
      frame = document.createElement('iframe');
      frame.src = url(scene, true);
      frame.title = 'Atom yadrosining modellari — 3D simulyatsiya';
      frame.allow = 'fullscreen';
      frame.setAttribute('allowfullscreen', '');
      stage.replaceChildren(frame);
      stage.classList.add('on');
      return frame;
    };
    const start = () => { if (narrow()) { window.open(url(scene, false), '_blank', 'noopener'); return; } load(); };
    box.querySelector('.sim3d-poster')?.addEventListener('click', start);
    box.querySelectorAll('.sim3d-scene').forEach(b => b.addEventListener('click', () => {
      scene = b.dataset.scene;
      box.querySelectorAll('.sim3d-scene').forEach(x => x.classList.toggle('on', x === b));
      if (open) open.href = url(scene, false);
      if (frame) { try { frame.contentWindow.location.hash = scene; } catch (e) { frame.src = url(scene, true); } }
      else start();
    }));
    box.querySelector('.sim3d-fs')?.addEventListener('click', () => {
      const fs = stage.requestFullscreen || stage.webkitRequestFullscreen;
      if (!fs || narrow()) { window.open(url(scene, false), '_blank', 'noopener'); return; }
      load();
      fs.call(stage);
    });
  });
})();
