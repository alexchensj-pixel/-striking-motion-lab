// Uso: con `npx vite --port 5199` en marcha, `node scripts/arsenal/saca.cjs <carpeta> fotos` `… <carpeta> videos <lección>…` o `… <carpeta> prueba <lección>…` (solo la portada). Necesita ffmpeg.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const [, , carpeta, que, ...cuales] = process.argv, a = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await a.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5199/scripts/arsenal/index.html'); await p.waitForFunction('window.lista', null, { timeout: 60000 });
  const guarda = (n, u) => fs.writeFileSync(path.join(carpeta, n), Buffer.from(u.split(',')[1], 'base64')), FPS = 30;
  if (que === 'fotos') for (const n of (await p.evaluate(() => window.FOTOS)).filter((n) => !cuales.length || cuales.some((c) => n.includes(c)))) guarda(`${n}.png`, await p.evaluate((n) => window.foto(n), n));
  if (que === 'videos') for (const id of cuales) {
    const aqui = path.join(carpeta, `error-${id}`); fs.mkdirSync(aqui, { recursive: true }); let info;
    for (const mal of [true, false]) { info = await p.evaluate(([i, m]) => window.empieza(i, m), [id, mal]); for (let n = 0; n < Math.round(info.dura * FPS); n += 1) guarda(`error-${id}/${mal ? 'no' : 'si'}-${String(n).padStart(3, '0')}.jpg`, await p.evaluate((q) => window.fotograma(q), n / FPS)); }
    const de = (x) => path.join(aqui, `${x}-%03d.jpg`), ff = (...x) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', de('no'), '-framerate', String(FPS), '-i', de('si'), '-filter_complex', 'hstack,drawbox=x=539:y=0:w=2:h=676:color=0x3a3c42:t=fill', ...x]);
    ff('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', path.join(carpeta, `error-${id}.mp4`));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', info.foto.toFixed(2), '-i', path.join(carpeta, `error-${id}.mp4`), '-frames:v', '1', path.join(carpeta, `error-${id}.png`)]);
  }
  if (que === 'prueba') for (const id of cuales) for (const mal of [true, false]) { const { foto } = await p.evaluate(([i, m]) => window.empieza(i, m), [id, mal]); guarda(`prueba-${id}-${mal ? 'no' : 'si'}.png`, await p.evaluate((q) => window.fotograma(q), foto)); }
  await a.close();
})();
