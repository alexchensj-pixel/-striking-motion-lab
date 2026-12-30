// Uso: con `npx vite --port 5199` en marcha, `node scripts/fotos3d/saca.cjs <carpeta>` deja ahí un PNG por foto.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const a = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await a.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5199/scripts/fotos3d/index.html'); await p.waitForFunction('window.lista', null, { timeout: 60000 });
  for (const n of await p.evaluate(() => window.FOTOS)) { const u = await p.evaluate((n) => window.foto(n), n); fs.writeFileSync(path.join(process.argv[2], `${n}.png`), Buffer.from(u.split(',')[1], 'base64')); }
  await a.close();
})();
