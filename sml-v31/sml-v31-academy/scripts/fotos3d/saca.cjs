// Uso: con `npx vite --port 5199` en marcha, `node scripts/fotos3d/saca.cjs <carpeta>` deja ahí un PNG por foto.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const a = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await a.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5199/scripts/fotos3d/index.html'); await p.waitForFunction('window.lista', null, { timeout: 60000 });
  const solo = process.argv[3]; // una lección, o «desplazamientos»; sin nada, todas
  for (const n of await p.evaluate(() => window.FOTOS)) {
    if (solo && (n.includes('/') ? n.split('/')[0] : 'desplazamientos') !== solo) continue; const u = await p.evaluate((n) => window.foto(n), n); fs.writeFileSync(path.join(process.argv[2], `${n.includes('/') ? n.replace('/', '-') : `desplazamientos-${n}`}.png`), Buffer.from(u.split(',')[1], 'base64')); }
  await a.close();
})();
