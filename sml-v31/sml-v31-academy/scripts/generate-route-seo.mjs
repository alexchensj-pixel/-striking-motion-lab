import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const source = await readFile(join('dist', 'index.html'), 'utf8');

function replaceMeta(html, expression, replacement, label) {
  const pattern = new RegExp(expression, 'i');
  if (!pattern.test(html)) throw new Error(`SEO route generation: missing ${label} in index.html`);
  return html.replace(pattern, replacement);
}

function buildRouteHtml({ title, description, canonical, ogTitle = title }) {
  let html = source;
  html = replaceMeta(html, '<title>[^<]*</title>', `<title>${title}</title>`, 'title');
  html = replaceMeta(html, '<meta name="description"[^>]*>', `<meta name="description" content="${description}" />`, 'description');
  html = replaceMeta(html, '<link rel="canonical"[^>]*>', `<link rel="canonical" href="${canonical}" />`, 'canonical');
  html = replaceMeta(html, '<meta property="og:title"[^>]*>', `<meta property="og:title" content="${ogTitle}" />`, 'og:title');
  html = replaceMeta(html, '<meta property="og:description"[^>]*>', `<meta property="og:description" content="${description}" />`, 'og:description');
  html = replaceMeta(html, '<meta property="og:url"[^>]*>', `<meta property="og:url" content="${canonical}" />`, 'og:url');
  html = replaceMeta(html, '<meta name="twitter:title"[^>]*>', `<meta name="twitter:title" content="${ogTitle}" />`, 'twitter:title');
  html = replaceMeta(html, '<meta name="twitter:description"[^>]*>', `<meta name="twitter:description" content="${description}" />`, 'twitter:description');
  return html;
}

const routes = [
  {
    path: '/metodo',
    file: join('dist', 'metodo', 'index.html'),
    title: 'El método de entrenamiento | Muay Thai, Boxeo y K1 en Madrid',
    description: 'Conoce el método de entrenamiento: observación, registro, análisis y corrección técnica para desarrollar tu movimiento en Muay Thai, Boxeo y K1.',
    canonical: 'https://strikingmotionlab.com/metodo',
  },
  {
    path: '/academia',
    file: join('dist', 'academia', 'index.html'),
    title: 'Curso de boxeo y Muay Thai desde cero | SML Academy',
    description: 'Aprende boxeo y Muay Thai en casa, paso a paso: cuatro semanas, 16 lecciones en vídeo y 4 entrenamientos guiados con reloj. Sin experiencia y a tu ritmo.',
    canonical: 'https://strikingmotionlab.com/academia',
  },
];

for (const route of routes) {
  await mkdir(dirname(route.file), { recursive: true });
  await writeFile(route.file, buildRouteHtml(route), 'utf8');
  console.log(`SEO route generated: ${route.path}`);
}
