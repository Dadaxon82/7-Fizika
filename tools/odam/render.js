// node tools/odam/render.js specs.json outdir — har spec uchun PNG + anchors.json
const { chromium } = require('playwright'); const fs = require('fs'); const http = require('http'); const path = require('path');
const root = path.resolve(__dirname, '../..'), [specF, out] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/tools/odam/render.html`);
  const specs = JSON.parse(fs.readFileSync(specF)), meta = {}; fs.mkdirSync(out, { recursive: true });
  for (const [name, s] of Object.entries(specs)) {
    const r = await p.evaluate(s => window.renderOdam(s), s);
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(r.url.split(',')[1], 'base64')); meta[name] = { anchors: r.anchors, W: r.W, H: r.H }; console.log('ok', name);
  }
  fs.writeFileSync(path.join(out, 'anchors.json'), JSON.stringify(meta, null, 1)); await b.close(); srv.close();
});
