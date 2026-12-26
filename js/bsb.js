/* Bob yakunidagi BSB: topshirilmaguncha hech narsa tekshirilmaydi, keyin ball, har bir xatoga izoh va mavzular bo‘yicha tavsiya chiqadi. Natija faqat shu brauzerda saqlanadi. */
(() => {
  'use strict';
  const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)], LS = window.F7.LS;
  const lang = () => (window.F7I && F7I.lang) || 'uz', A = s => window.YAF_ALIF && YAF_ALIF.toNew ? YAF_ALIF.toNew(s) : s, X = (uz, ru, en) => lang() === 'ru' ? ru : lang() === 'en' ? en : A(uz);
  const N = location.pathname.match(/bsb-(\d)/)[1], KEY = 'bsb:' + N; let R = null, kam = 0;
  const daraja = f => f >= .8 ? X('mustaqil', 'самостоятельно', 'independent') : f >= .5 ? X('rivojlanmoqda', 'развивается', 'developing') : X('yordam kerak', 'нужна помощь', 'needs help');
  const start = () => {
    const Q = $$('.bsb .q'), M = $$('.bsb-m'), out = $('[data-nat]'), top = $('[data-top]'), ed = m => $('[data-y]', m).imt;
    const chiz = () => {
      if (!R) { const s = JSON.parse(LS.get(KEY) || 'null'); out.innerHTML = kam ? `<p class="fbk info">${X(`${kam} ta topshiriq to‘liq bajarilmagan. Shunday topshirmoqchi bo‘lsangiz, tugmani yana bosing.`, `Не завершено заданий: ${kam}. Если хотите сдать так, нажмите кнопку ещё раз.`, `Unfinished tasks: ${kam}. To submit anyway, press the button again.`)}</p>` : s ? `<p class="muted">${X('Oldingi natijangiz', 'Ваш прошлый результат', 'Your previous result')}: <b>${s.b} / ${s.j}</b>.</p>` : ''; return; }
      const f = R.b / R.j, kuch = Object.entries(R.m).filter(([, [b, j]]) => b / j < .8);
      out.innerHTML = `<p class="fbk ${f >= .8 ? 'ok' : 'info'}"><b>${X('Natija', 'Результат', 'Result')}: ${R.b} / ${R.j} (${Math.round(f * 100)} %)</b> — ${daraja(f)}</p>
        <div class="tw"><table class="t"><thead><tr><th>${X('Mavzu', 'Тема', 'Topic')}</th><th>${X('Ball', 'Баллы', 'Marks')}</th><th>${X('Holati', 'Состояние', 'Status')}</th></tr></thead><tbody>${Object.entries(R.m).sort().map(([m, [b, j]]) => `<tr><td>${m}</td><td>${b} / ${j}</td><td>${daraja(b / j)}</td></tr>`).join('')}</tbody></table></div>
        <p>${kuch.length ? X('Takrorlash uchun', 'Что повторить', 'What to revise') + ':' : X('Hamma mavzu yaxshi o‘zlashtirilgan. Keyingi bobga o‘ting.', 'Все темы усвоены хорошо. Переходите к следующей главе.', 'You know every topic well. Move on to the next chapter.')}</p>
        ${kuch.length ? `<ul>${kuch.sort().map(([m]) => { const x = m.replace('.', '-'); return `<li><b>${m}</b>: <a href="mavzu-${x}.html">${X('mavzu bayoni', 'теория', 'lesson')}</a>, <a href="masala-${x}.html">${X('masalalar', 'задачи', 'problems')}</a></li>`; }).join('')}</ul>` : ''}
        <p class="muted">${X('Har bir topshiriq ostida izoh va yechim ochildi.', 'Под каждым заданием открылись пояснение и решение.', 'An explanation and a solution now appear under each task.')}</p>
        <div class="ans-row"><button class="secondary" type="button" data-yana>${X('Yangi sonlar bilan qayta topshirish', 'Пройти ещё раз с новыми числами', 'Try again with new numbers')}</button></div>`;
      $('[data-yana]', out).onclick = yana;
    };
    const topshir = () => {
      const bosh = Q.filter(q => !$('input:checked', q)).length + M.filter(m => ed(m).bosh()).length;
      if (bosh && !kam) { kam = bosh; chiz(); return; }
      R = { b: 0, j: 0, m: {} }; const qosh = (m, b, j) => { R.b += b; R.j += j; const r = R.m[m] = R.m[m] || [0, 0]; r[0] += b; r[1] += j; };
      Q.forEach(q => { const t = $('[data-t]', q), ok = t.checked; q.classList.add(ok ? 'right' : 'wrong'); t.closest('label').classList.add('tg'); $$('input', q).forEach(i => { i.disabled = true; }); qosh(q.dataset.m, +ok, 1); });
      M.forEach(m => { qosh(m.dataset.m, ed(m).natija(), 4); $('.sol', m).hidden = false; });
      $('[data-mezon]').hidden = false; top.hidden = true; kam = 0; LS.set(KEY, JSON.stringify({ b: R.b, j: R.j })); chiz(); out.scrollIntoView({ block: 'start' });
    };
    const yana = () => {
      R = null; Q.forEach(q => { q.classList.remove('right', 'wrong'); const l = $$('label', q), fb = $('.fb', q); l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).forEach(([, x]) => { x.classList.remove('tg'); const i = $('input', x); i.disabled = false; i.checked = false; q.insertBefore(x, fb); }); });
      M.forEach(m => { ed(m).yangi(); const s = $('.sol', m); s.hidden = true; s.open = false; }); $('[data-mezon]').hidden = true; $$('[data-mezon] input').forEach(i => { i.checked = false; }); $('[data-ochiq]').value = ''; top.hidden = false; chiz(); $('#test').scrollIntoView();
    };
    top.onclick = topshir; addEventListener('f7:lang', chiz); chiz();
  };
  (window.F7I ? F7I.ready : Promise.resolve()).then(start);
})();
