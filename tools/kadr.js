// 3D sahnalardan rasm: node tools/kadr.js [nom …] — ro‘yxat tools/kadr.json: {"2-2-avtobus": ["avtobus", {P}, soniya, [x,y,z,r,th,ph]?]}
// Mahalliy server kerak: python3 -m http.server 8123. Natija img/3d/<nom>.webp (1200×675, yorliq, panel va 3D odamsiz: darslik rasmlarida odam faqat haqiqiy foto).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'kadr.json'))), want = process.argv.slice(2), keys = Object.keys(L).filter(k => !want.length || want.some(w => k.startsWith(w)));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); let cur = '', p;
  for (const k of keys) {
    const pg = 'model-' + k.split('-').slice(0, 2).join('-'), [key, P, T, cam] = L[k];
    if (pg !== cur) { if (p) await p.close(); p = await b.newPage({ viewport: { width: 1200, height: 675 } }); await p.goto(`http://localhost:8123/${pg}.html`); await p.waitForFunction(() => window.K3 && document.querySelectorAll('#scenes .btn').length && !document.querySelector('#loader'), null, { timeout: 60000 }); await p.addStyleTag({ content: '#side,.top,#hud,#labels,#cap{visibility:hidden!important} #side{display:none!important}' }); cur = pg; }
    await p.evaluate(([key, P, T, cam]) => { const a = K3.api(), i = a.CFG.scenes.findIndex(s => s.key === key), s = a.CFG.scenes[i]; Object.assign(s.P, P); if (cam) s.cam = cam; a.set(i, true); if (s.go !== false && T) { a.go(); a.adv(T); s.run && a.go(); } a.scene.traverse(o => { if (o.userData.R && o.userData.R.mixer) o.visible = false; }); window.dispatchEvent(new Event('resize')); }, [key, P, T, cam]);
    await p.waitForTimeout(900); const out = path.join(__dirname, '..', 'img', '3d', k); await p.screenshot({ path: out + '.png' });
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=82)', out + '.png', out + '.webp']); fs.unlinkSync(out + '.png'); console.log(k);
  }
  await b.close();
})();
