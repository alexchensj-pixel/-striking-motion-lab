import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const dist = 'dist';
const source = await readFile(join(dist, 'index.html'), 'utf8');

function replaceMeta(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`SEO route generation: missing ${label} in index.html`);
  return html.replace(pattern, replacement);
}

let method = source;
method = replaceMeta(method, /<title>[^<]*<\\/title>/i,
  '<title>El método de entrenamiento | Muay Thai, Boxeo y K1 en Madrid</title>', 'title');
method = replaceMeta(method, /<meta name="description" content="[^"]*"\\s*\\/>/i,
  '<meta name="description" content="Conoce el método de entrenamiento: observación, registro, análisis y corrección técnica para desarrollar tu movimiento en Muay Thai, Boxeo y K1." />', 'description');
method = replaceMeta(method, /<link rel="canonical" href="[^"]*"\\s*\\/>/i,
  '<link rel="canonical" href="https://strikingmotionlab.com/metodo" />', 'canonical');
method = replaceMeta(method, /<meta property="og:title" content="[^"]*"\\s*\\/>/i,
  '<meta property="og:title" content="El método de entrenamiento | Striking Motion Lab" />', 'og:title');
method = replaceMeta(method, /<meta property="og:description" content="[^"]*"\\s*\\/>/i,
  '<meta property="og:description" content="Observación, registro, análisis y corrección técnica para desarrollar tu movimiento." />', 'og:description');
method = replaceMeta(method, /<meta property="og:url" content="[^"]*"\\s*\\/>/i,
  '<meta property="og:url" content="https://strikingmotionlab.com/metodo" />', 'og:url');
method = replaceMeta(method, /<meta name="twitter:title" content="[^"]*"\\s*\\/>/i,
  '<meta name="twitter:title" content="El método de entrenamiento | Striking Motion Lab" />', 'twitter:title');
method = replaceMeta(method, /<meta name="twitter:description" content="[^"]*"\\s*\\/>/i,
  '<meta name="twitter:description" content="Observación, registro, análisis y corrección técnica para desarrollar tu movimiento." />', 'twitter:description');

const destination = join(dist, 'metodo', 'index.html');
await mkdir(dirname(destination), { recursive: true });
await writeFile(destination, method);
console.log('SEO route generated: /metodo');
