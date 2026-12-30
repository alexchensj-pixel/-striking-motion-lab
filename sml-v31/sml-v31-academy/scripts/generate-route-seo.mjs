// Después de `vite build`: deja cada página con su propio HTML.
//  · La portada, /metodo y la página de un barrio llevan ya escrito su contenido: se leen antes de que cargue nada más y Google lo ve todo.
//  · Cada página tiene su título, su descripción y su imagen al compartir.
//  · Mi SML y las páginas legales tienen un HTML sin contenido de la portada y fuera de los buscadores.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const SITIO = 'https://strikingmotionlab.com';
const plantilla = await readFile('dist/index.html', 'utf8');
const piezas = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
await rm('dist/.vite', { recursive: true });

const escapar = (texto) => texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
function cambiar(html, patron, nuevo, nombre) {
  if (!patron.test(html)) throw new Error(`Páginas: falta ${nombre} en index.html`);
  return html.replace(patron, () => nuevo);
}
const meta = (html, clave, valor) => cambiar(html, new RegExp(`<meta (?:name|property)="${clave}"[^>]*>`), `<meta ${clave.startsWith('og:') ? 'property' : 'name'}="${clave}" content="${escapar(valor)}" />`, clave);

function cabecera({ titulo, descripcion, ruta, imagen, imagenAlt, tituloCompartir = titulo, descripcionCompartir = descripcion, robots }) {
  let html = cambiar(plantilla, /<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`, 'title');
  if (descripcion) html = meta(html, 'description', descripcion);
  if (descripcionCompartir) html = meta(html, 'og:description', descripcionCompartir);
  html = meta(html, 'og:title', tituloCompartir);
  html = meta(html, 'og:url', SITIO + ruta);
  if (imagen) { html = meta(html, 'og:image', SITIO + imagen); html = meta(html, 'og:image:alt', imagenAlt); }
  if (robots) {
    html = meta(html, 'robots', robots);
    html = cambiar(html, /\s*<link rel="canonical"[^>]*>/, '', 'canonical');
  } else html = cambiar(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITIO}${ruta}" />`, 'canonical');
  // Los datos del negocio, solo en la portada: es la página que lo describe.
  return cambiar(html, /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '', 'los datos del negocio');
}

// Estilos y código de una página, con todo lo que importan, para pedirlos desde el principio y no uno detrás de otro.
function pide(entrada, vistas = new Set()) {
  if (vistas.has(entrada)) return vistas;
  vistas.add(entrada);
  (piezas[entrada].imports || []).forEach((otra) => pide(otra, vistas));
  return vistas;
}
function precarga(html, entrada, letras) {
  const lista = [...pide(entrada)].map((clave) => piezas[clave]);
  const nuevas = (href) => !html.includes(`href="/${href}"`) && !html.includes(`src="/${href}"`);
  const letra = (nombre) => Object.values(piezas).find((p) => p.file.includes(`/${nombre}-`) && p.file.endsWith('.woff2')).file;
  // El código puede esperar: el contenido ya está escrito en la página. Primero, estilos y letra.
  return html.replaceAll('<link rel="modulepreload" crossorigin href', '<link rel="modulepreload" crossorigin fetchpriority="low" href').replace(/\s*<\/head>/, () => '\n' + [
    ...letras.map((nombre) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${letra(nombre)}" />`),
    ...lista.flatMap((p) => p.css || []).filter(nuevas).map((href) => `<link rel="stylesheet" crossorigin href="/${href}">`),
    ...lista.map((p) => p.file).filter(nuevas).map((href) => `<link rel="modulepreload" crossorigin fetchpriority="low" href="/${href}">`),
  ].map((linea) => `    ${linea}\n`).join('') + '  </head>');
}

// El mismo código de la web, ejecutado una vez aquí para escribir el HTML.
const servidor = resolve('node_modules/.sml-servidor');
await build({
  logLevel: 'error',
  ssr: { noExternal: true },
  build: { ssr: 'src/servidor.jsx', outDir: servidor, emptyOutDir: true, copyPublicDir: false, minify: false, rollupOptions: { external: [/LegacyWorld\.jsx$/, /GrupoFinder\.jsx$/] } },
});
const { escribir } = await import(pathToFileURL(join(servidor, 'servidor.js')));
const publicados = new Set(await readdir('dist/assets'));
function contenido(ruta) {
  const html = escribir(ruta);
  const perdidos = [...new Set([...html.matchAll(/\/assets\/([^"')\s]+)/g)].map((m) => m[1]))].filter((f) => !publicados.has(f));
  if (perdidos.length) throw new Error(`Páginas: ${ruta} usa archivos que no están en el build: ${perdidos.join(', ')}`);
  return html;
}
const conContenido = (html, ruta) => cambiar(html, /<div id="root"><\/div>/, `<div id="root">${contenido(ruta)}</div>`, 'el contenedor');
const clave = (texto) => Object.keys(piezas).find((k) => k === texto || piezas[k].src === texto || piezas[k].name === texto);

const guardar = async (archivo, html) => { await mkdir(dirname(archivo), { recursive: true }); await writeFile(archivo, html, 'utf8'); console.log(`Página: ${archivo} (${Math.round(html.length / 1024)} KB)`); };

await guardar('dist/index.html', conContenido(precarga(plantilla, clave('SpatialApp'), ['dm-sans', 'inter-tight-800']), '/'));

await guardar('dist/metodo/index.html', conContenido(precarga(cabecera({
  ruta: '/metodo/',
  titulo: 'El método SML: así son las clases de Muay Thai y boxeo',
  descripcion: 'Cada sesión parte de donde estás tú: aprendes, ves en vídeo qué corregir y sabes qué toca después. No necesitas experiencia ni estar en forma para empezar.',
  tituloCompartir: 'Un entrenamiento que evoluciona contigo | Striking Motion Lab',
  imagen: '/compartir-metodo.jpg',
  imagenAlt: 'Sesión individual con guantes y manoplas en un parque de Madrid.',
}), clave('src/Spatial/MethodPage.jsx'), ['dm-sans', 'inter-tight-800']), '/metodo'));

await guardar('dist/muay-thai-san-blas-canillejas/index.html', conContenido(precarga(cabecera({
  ruta: '/muay-thai-san-blas-canillejas/',
  titulo: 'Muay Thai y boxeo en San Blas-Canillejas, Madrid | SML',
  descripcion: 'Entrena junto al Estadio Metropolitano en un grupo de 4 personas como máximo, 15 € la sesión y desde cero. O a solas con el entrenador, en tu barrio.',
  tituloCompartir: 'Muay Thai y boxeo junto al Metropolitano | Striking Motion Lab',
  imagen: '/compartir-san-blas.jpg',
  imagenAlt: 'Entrenamiento con manoplas en el césped, con el Estadio Metropolitano al fondo.',
}), clave('src/Spatial/SanBlasPage.jsx'), ['dm-sans', 'inter-tight-800']), '/muay-thai-san-blas-canillejas'));

await guardar('dist/academia/index.html', cabecera({
  ruta: '/academia/',
  titulo: 'Curso de boxeo y Muay Thai desde cero | SML Academy',
  descripcion: 'Aprende boxeo y Muay Thai en casa, paso a paso: cinco semanas, 20 lecciones en vídeo y 5 entrenamientos guiados con reloj. Sin experiencia y a tu ritmo.',
  imagen: '/compartir-academia.jpg',
  imagenAlt: 'Alex Chen golpea la pera en el gimnasio. SML Academy.',
}));

// Sin contenido de la portada: si no, se vería un instante al entrar. Netlify sirve /mi-sml.html en /mi-sml, etc. (netlify.toml).
const privada = { robots: 'noindex, follow' };
await guardar('dist/mi-sml.html', cabecera({ ...privada, ruta: '/mi-sml', titulo: 'Mi SML | Striking Motion Lab', descripcion: 'Tu espacio de alumno: tu plan, tus sesiones, lo que estás corrigiendo y tus rutinas.' }));
await guardar('dist/privacidad.html', cabecera({ ...privada, ruta: '/privacidad', titulo: 'Política de Privacidad | Striking Motion Lab', descripcion: 'Qué datos recoge Striking Motion Lab, para qué los usa y cómo ejercer tus derechos.' }));
await guardar('dist/aviso-legal.html', cabecera({ ...privada, ruta: '/aviso-legal', titulo: 'Aviso Legal | Striking Motion Lab', descripcion: 'Titular y condiciones de uso de la web de Striking Motion Lab.' }));
