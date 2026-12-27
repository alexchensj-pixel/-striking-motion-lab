// Recorta los clips de SML Academy a partir de los vídeos originales. Necesita ffmpeg.
//   node scripts/clips-academy.mjs            todos
//   node scripts/clips-academy.mjs uppercut   solo ese
// Si se vuelven a exportar los originales (mejor calidad, sin rótulos), basta con sustituirlos y ejecutarlo otra vez.
// ORIGINALES=carpeta busca ahí primero. En material/videos-originales hay una copia a 720p de los 11 de las técnicas; los clips que
// hay en la web salen de los que exportó el entrenador, con el mismo nombre y casi todos a 1080p.
//
// Cada clip empieza y acaba en la misma postura para que al repetirse no se note el corte.
// `de`/`a`: segundos del original. `en`: centro del cuerpo (x, y) y ancho del recorte, en % del original (el recorte es 3:4).
// `quita`: tramo del original que se salta, porque el cuerpo está quieto (era tiempo para leer el rótulo).
// `funde`: segundos del final que se mezclan con los de antes de `de`, para suavizar la vuelta al principio. `px`: ancho (600 si no se indica).
// `foto`: segundo de la portada; `cerca`: centro y ancho de su miniatura, solo en los que se usan en un entrenamiento.
// `pasos`: fotos de cada paso (`id-1`, `id-2`…): segundo del clip y encuadre. `mini`: imagen de la lección en el temario.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO = join(RAIZ, 'src/Assets/Video/academy'); const IMAGEN = join(RAIZ, 'src/Assets/Images/academy');
const original = (id) => [process.env.ORIGINALES, join(RAIZ, 'material/videos-originales'), VIDEO].filter(Boolean).flatMap((carpeta) => ['mp4', 'mov'].map((ext) => join(carpeta, `${id}.${ext}`))).find(existsSync);

export const CLIPS = {
  // Las técnicas, de los 11 vídeos del entrenador.
  'guardia': { v: 'guardia', de: 0, a: 18.9, en: [39.5, 59.8, 35], px: 720, foto: 15, pasos: [[2.62, 40, 57.8, 38], [5.92, 39, 66.5, 28], [10.72, 41, 53.5, 27], [18.02, 41, 57.8, 38]], mini: ['guardia', 15, 41, 57.3, 31] },
  'desplazamientos': { v: 'desplazamientos', de: .3, a: 5, funde: .2, en: [42, 57.3, 34], px: 720, foto: 3.07, cerca: [45, 57.5, 38], pasos: [[2.78, 46, 57.5, 38], [3.25, 48, 57.5, 38]], mini: ['desplazamientos', 3.07, 46, 57.3, 31] },
  'jab-1': { v: 'jab-1', de: 1, a: 7.433, quita: [2.1, 6.267], funde: .2, en: [44, 59.2, 39], px: 720, foto: 2, pasos: [[.55, 45, 58.2, 42], [.72, 40, 51.5, 30], [.88, 36, 50.5, 24], [1.02, 49, 65.5, 30]], mini: ['jab', 2, 43, 58.3, 38] },
  'jab-2': { v: 'jab-2', de: 1.5, a: 4.8, funde: .25, en: [31.1, 61.1, 41.3], px: 720, foto: 2.433, pasos: [[.95, 37, 65.5, 30]] },
  'cross': { v: 'cross-1', de: .2, a: 5, quita: [1.633, 3.767], funde: .2, en: [37, 61.3, 43], px: 720, foto: 1, cerca: [38, 61.5, 46], pasos: [[.52, 27, 70, 28], [.62, 33, 62.5, 30], [.68, 37, 52.5, 32], [.82, 38, 61.5, 46]], mini: ['cross', 1, 38, 61.8, 40] },
  'crochet': { v: 'crochet', de: 4.067, a: 8.4, quita: [5.6, 6.8], funde: .2, en: [40.5, 63.4, 33], px: 720, foto: 5.267, pasos: [[1.02, 44, 71, 24], [1.08, 42, 63, 38], [1.18, 39, 57, 26]], mini: ['crochet', 5.267, 41, 63.3, 33] },
  'crochet-atras': { v: 'crochet-atras', de: 2.465, a: 6.263, funde: .2, en: [29, 62.8, 36], px: 720, foto: 2.932, pasos: [[.25, 36, 68.5, 24], [.48, 36.5, 56.5, 24]] },
  'teep': { v: 'teep', de: .367, a: 4.533, funde: .2, en: [40.7, 57.6, 57], px: 720, foto: 1.967, cerca: [41, 57.6, 58], pasos: [[.65, 57, 62, 40], [1.05, 54.5, 60, 35], [1.62, 41, 57.6, 58], [2.02, 54.5, 58, 36]], mini: ['teep', 1.967, 41, 57.8, 58] },
  'low-kick': { v: 'low-kick', de: 6.467, a: 14.9, funde: .25, en: [47, 63.9, 52], px: 720, foto: 9.434, pasos: [[.35, 46, 64, 58], [.55, 40.5, 67, 23], [2.95, 31, 60.4, 42], [4.45, 30, 60.5, 44]], mini: ['low-kick', 9.434, 33, 60.4, 37] },
  'middle-kick': { v: 'middle-kick', de: .3, a: 15.2, funde: .25, en: [55.5, 59.2, 39], px: 720, foto: 14.5, pasos: [[1.95, 47, 58.7, 40], [2.62, 47, 66, 24], [7.42, 47, 58.7, 40], [14.22, 57, 58.7, 40]], mini: ['middle-kick', 14.5, 57, 58.5, 36] },
  'rodillas': { v: 'rodillas', de: .567, a: 10.867, funde: .25, en: [42.6, 61.2, 46.5], px: 720, foto: 5.3, pasos: [[2.25, 39.5, 61, 52], [4.75, 42, 61, 50], [7.95, 42, 61, 32], [9.65, 39.5, 61, 52]], mini: ['rodillas', 5.3, 43, 61, 44] },
  // Trozos de sus otros vídeos, para los entrenamientos y para las lecciones que aún no tienen vídeo propio.
  'jab-serie': { v: 'rutina', de: 14.167, a: 17.433, en: [30, 57, 50], foto: 15.75, cerca: [30, 52, 34] },
  'uno-dos': { v: 'rutina', de: 19.267, a: 23.1, en: [32, 57, 50], foto: 20.4, cerca: [32, 52, 34] },
  'crochets-serie': { v: 'rutina', de: 28.4, a: 31.933, en: [22, 57, 50], foto: 28.6, cerca: [17, 53, 34] },
  'frontales-serie': { v: 'rutina', de: 9.8, a: 14, en: [26, 57, 52], foto: 10.08, cerca: [25, 53, 38] },
  'patadas-serie': { v: 'rutina', de: 6.2, a: 9.467, en: [26, 57, 52], foto: 6.9, cerca: [19, 53, 36] },
  'rodillas-serie': { v: 'rutina', de: 38.3, a: 41.6, en: [23, 58, 52], foto: 40.6, cerca: [17, 54, 34] },
  'low-kick-serie': { v: 'low-kick', de: 11.5, a: 14.767, funde: .25, en: [47, 63.9, 52], px: 720, foto: 12.18, cerca: [30.5, 60.6, 43] },
  'middle-serie': { v: 'middle-kick', de: 13.2, a: 15.7, funde: .25, en: [55.5, 59.2, 39], px: 720, foto: 14.5, cerca: [57, 58.7, 40] },
  'zancadas': { v: 'movilidad', de: 20.4, a: 25, en: [36, 69, 66], foto: 20.8, cerca: [36, 69, 50] },
  'nivel-1': { v: 'sincronizacion', de: 2.5, a: 4.667, en: [54, 62, 52], foto: 3.6, cerca: [53, 60, 38] },
  'nivel-2': { v: 'sincronizacion', de: 5.033, a: 7.8, en: [53, 62, 54], foto: 5.2, cerca: [52, 59, 40] },
  'nivel-3': { v: 'sincronizacion', de: 8.967, a: 13.967, en: [54, 62, 56], foto: 9.3, cerca: [53, 60, 42] },
  'nivel-4': { v: 'sincronizacion', de: 16.267, a: 19.833, en: [59, 62, 58], foto: 17.45, cerca: [60, 60, 42], pasos: [[.4, 63, 60.3, 44], [.77, 63, 60.3, 44], [1.13, 64, 60.3, 44], [1.67, 66, 60.3, 44]], mini: ['combinaciones', 17.03, 62, 60, 46] },
  'nivel-5': { v: 'sincronizacion', de: 23.167, a: 26.2, en: [55, 62, 60], foto: 25.15, cerca: [54, 60, 42] },
  'uppercut': { v: 'transferencia', de: 40.1, a: 44.067, en: [50, 57, 50], foto: 42.03, cerca: [50, 52, 32], pasos: [[1.55, 51, 57.8, 44], [1.67, 51, 57.8, 44], [1.8, 52, 57.8, 44], [1.93, 53, 57.8, 44]], mini: ['uppercut', 42.03, 52, 57, 40] },
  'uppercut-lado': { v: 'sincronizacion', de: 21.4, a: 22.733, en: [54, 62, 56], foto: 21.9 },
  'pivote': { v: 'transferencia', de: 47.367, a: 53, en: [52, 57, 54], foto: 49.17, pasos: [[1.1, 58, 57.5, 42], [1.7, 52, 58, 42], [2, 45, 58, 42], [2.3, 40, 58, 42]], mini: ['salir', 49.17, 53, 57.5, 40] },
  'paso-lateral-jab': { v: 'transferencia', de: 55.367, a: 58.5, en: [44, 57, 52], foto: 56.13, pasos: [[.7, 38, 58, 42]] },
  'bloqueo': { v: 'rutina', de: 24.3, a: 27.267, en: [53, 59, 90], foto: 25.6, cerca: [50, 52, 70], pasos: [[1, 50, 56.5, 100], [1.23, 50, 56.5, 100], [1.6, 50, 56.5, 100], [2, 50, 56.5, 100]], mini: ['bloqueo', 25.53, 48, 59, 94] },
  'manos-y-piernas': { v: 'rutina', de: 32.267, a: 37.233, en: [29, 57, 54], foto: 33.7, cerca: [26, 53, 38], pasos: [[.35, 26, 54, 42], [1.03, 25, 54, 42], [1.43, 22, 54, 42], [1.8, 24, 54, 42]], mini: ['manos-y-piernas', 33.7, 22, 55, 40] },
  'rodilla-y-crochet': { v: 'rutina', de: 46.6, a: 48.9, en: [23, 59, 46], foto: 47.35, pasos: [[1.3, 18, 59.5, 35]] },
  'fuerza': { v: 'transferencia', de: 0, a: 38.85, entero: true },
};
const LUZ = { rutina: 'eq=gamma=1.35:contrast=1.06:saturation=.92,' }; // grabada con muy poca luz
for (const v of ['guardia', 'desplazamientos', 'jab-1', 'jab-2', 'cross-1', 'crochet', 'crochet-atras']) LUZ[v] = 'eq=gamma=1.15:contrast=1.1:saturation=1.06,'; // a contraluz, con la ventana detrás

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args.map(String)], { stdio: ['ignore', 'inherit', 'inherit'] });
const medidas = (archivo) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', archivo]).toString().trim().split(',').map(Number);
const recorte = ([cx, cy, ancho], alto, [W, H]) => {
  const w = Math.round(W * ancho / 200) * 2; const h = Math.min(Math.round(w * alto / 2) * 2, H);
  const dentro = (v, max) => Math.round(Math.min(Math.max(v, 0), max));
  return `crop=${w}:${h}:${dentro(W * cx / 100 - w / 2, W - w)}:${dentro(H * cy / 100 - h / 2, H - h)}`;
};
const enOriginal = (c, t) => c.de + t + (c.quita && c.de + t >= c.quita[0] ? c.quita[1] - c.quita[0] : 0);
// El tramo del clip, sin lo que `quita` y con el final fundido con el principio.
const montaje = ({ de, a, quita, funde = 0 }) => {
  const F = 0.1; const trozo = (n, x, y) => `[e${n}]trim=${x.toFixed(3)}:${y.toFixed(3)},setpts=PTS-STARTPTS,fps=30,settb=AVTB[t${n}]`;
  const mezcla = (x, y, dura, desde, sale) => `[${x}][${y}]xfade=fade:${dura}:${desde.toFixed(3)}[${sale}]`;
  const trozos = [quita ? trozo(0, de, quita[0] + F / 2) : trozo(0, de, a)]; const mezclas = []; let ultimo = 't0'; let dura = a - de;
  if (quita) { trozos.push(trozo(1, quita[1] - F / 2, a)); mezclas.push(mezcla('t0', 't1', F, quita[0] - de - F / 2, 'm')); ultimo = 'm'; dura -= quita[1] - quita[0]; }
  if (funde) { trozos.push(trozo(trozos.length, de - funde, de)); mezclas.push(mezcla(ultimo, `t${trozos.length - 1}`, funde, dura - funde, 'f')); ultimo = 'f'; }
  return `split=${trozos.length}${trozos.map((_, i) => `[e${i}]`).join('')};${[...trozos, ...mezclas].join(';')};[${ultimo}]format=yuv420p[v]`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pedidos = process.argv.slice(2);
  for (const [id, c] of Object.entries(CLIPS)) {
    if (pedidos.length && !pedidos.includes(id)) continue;
    const fuente = original(c.v); const wh = medidas(fuente); const luz = LUZ[c.v] || ''; const px = c.px || 600;
    const filtro = c.entero ? 'null' : `${recorte(c.en, 4 / 3, wh)},${luz}scale=${px}:${px * 4 / 3}:flags=lanczos,unsharp=5:5:.5:3:3:0`;
    ffmpeg('-i', fuente, '-an', '-map_metadata', -1, '-filter_complex', `[0:v]${filtro},fps=30,${montaje(c)}`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', c.px ? 25 : 23, '-profile:v', 'high', '-movflags', '+faststart', join(VIDEO, `${id}.mp4`));
    const imagen = (segundo, vf, calidad, nombre) => ffmpeg('-ss', Math.max(segundo - 0.012, 0), '-i', fuente, '-frames:v', 1, '-map_metadata', -1, '-vf', vf, ...calidad, join(IMAGEN, nombre));
    imagen(c.entero ? c.de : c.foto, filtro, ['-q:v', 4], `${id}.jpg`);
    const miniatura = (segundo, encuadre, alto, nombre) => imagen(segundo, `${recorte(encuadre, alto, wh)},${luz}scale=240:${240 * alto}:flags=lanczos,unsharp=5:5:.6`, ['-c:v', 'libwebp', '-quality', 82], `${nombre}.webp`);
    if (c.cerca) miniatura(c.foto, c.cerca, 1, id);
    c.pasos?.forEach(([t, ...encuadre], i) => miniatura(enOriginal(c, Math.floor(t * 30 + 1e-6) / 30), encuadre, 1, `${id}-${i + 1}`)); // el mismo fotograma en el que se para el vídeo
    if (c.mini) miniatura(c.mini[1], c.mini.slice(2), 1.25, `mini-${c.mini[0]}`);
  }
}
