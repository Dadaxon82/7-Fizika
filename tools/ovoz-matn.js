// Namoyish, masala shartlari va yechim izohlarining ovoz matnlari → i18n/src/ovoz.json (tools/ovoz.py shu faylni o‘qiydi).
// node tools/ovoz-matn.js      (yangi mavzu qo‘shilganda yoki matn o‘zgarganda)
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..'), J = f => fs.readFileSync(path.join(R, f), 'utf8');
const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : any, apply: () => any, construct: () => any, set: () => true }), out = {};
const add = (p, a) => { const o = out[p] = out[p] || []; for (const t of a) if (t && !o.some(x => x[0] === t[0])) { if (t.length !== 3) throw Error(p + ': ' + t); o.push(t); } };
// 1-bob masalalarining sahnasi model-1-m.js da; mavzu modelining ovozi (eski dvigatel) bu yerda yig‘ilmaydi
for (const f of fs.readdirSync(path.join(R, 'data')).filter(x => /^masala-.*\.json$/.test(x))) {
  const n = f.slice(7, -5), page = 'model-' + n; let cfg; const eski = n[0] === '1'; const w = { K3: new Proxy({}, { get: (t, k) => k in t ? t[k] : any, set: (t, k, v) => { t[k] = v; return true; } }), THREE: any, document: any, console }; w.window = w;
  w.M3D = c => { cfg = c; }; vm.runInNewContext(J(eski ? 'js/model-1-m.js' : `js/${page}.js`), w); if (!cfg || !cfg.tour) throw Error(page + ': namoyish topilmadi');
  add(page, cfg.tour.map(q => q.say)); add(page, Object.values(JSON.parse(J('data/' + f))).flatMap(m => m.say));
}
const w = { console }; w.window = w; vm.createContext(w); const d7 = J('js/darslik7.js'); vm.runInContext(d7.slice(0, d7.indexOf('  // ================= Topshiriq bandlari')) + '})();', w); vm.runInContext(J('js/yechim.js'), w);
{ const w1 = { K3: any, THREE: any, document: any, M3D: () => {} }; w1.window = w1; vm.runInNewContext(J('js/model-1-m.js'), w1); for (const [k, v] of Object.entries(w1.TJ1)) add('tajriba-' + k, v[1].map(q => q.say)); }
add('yechim', Object.values(w.F7Y.MSG));
fs.writeFileSync(path.join(R, 'i18n/src/ovoz.json'), JSON.stringify(out, null, 0).replace(/\],\[/g, '],\n[') + '\n');
for (const [p, a] of Object.entries(out)) console.log(p, a.length, 'bo‘lak;', [0, 1, 2].map(i => a.reduce((s, t) => s + t[i].length, 0)).join(' / '), 'belgi (uz/ru/en)');
