// Recorta los clips de SML Academy a partir de los vídeos originales. Necesita ffmpeg.
//   node scripts/clips-academy.mjs            todos
//   node scripts/clips-academy.mjs uppercut   solo ese
// Si se vuelven a exportar los originales (mejor calidad, sin rótulos), basta con sustituirlos y ejecutarlo otra vez.
//
// Cada clip empieza y acaba en la misma postura para que al repetirse no se note el corte.
// `de`/`a`: segundos del original. `en`: centro del cuerpo (x, y) y ancho del recorte, en % del original (el recorte es 3:4).
// `foto`: segundo de la portada; `cerca`: centro y ancho de su miniatura, solo en los que se usan en un entrenamiento.
// `pasos`: fotos de cada paso (`id-1`, `id-2`…): segundo del clip y encuadre. `mini`: imagen de la lección en el temario.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO = join(RAIZ, 'src/Assets/Video/academy'); const IMAGEN = join(RAIZ, 'src/Assets/Images/academy');
const original = (id) => [join(VIDEO, `${id}.mp4`), join(RAIZ, 'material/videos-originales', `${id}.mp4`)].find(existsSync);

export const CLIPS = {
  'moverse': { v: 'desplazamientos', de: 0.501, a: 5.873, en: [49, 60, 44], foto: 3.1, cerca: [50, 57, 32] },
  'jab-serie': { v: 'rutina', de: 14.167, a: 17.433, en: [30, 57, 50], foto: 15.75, cerca: [30, 52, 34] },
  'cross-serie': { v: 'cross-2', de: 2.469, a: 6.273, en: [42, 61, 48], foto: 3.2, cerca: [42, 60, 32] },
  'uno-dos': { v: 'rutina', de: 19.267, a: 23.1, en: [32, 57, 50], foto: 20.4, cerca: [32, 52, 34] },
  'crochets-serie': { v: 'rutina', de: 28.4, a: 31.933, en: [22, 57, 50], foto: 28.6, cerca: [17, 53, 34] },
  'frontales-serie': { v: 'rutina', de: 9.8, a: 14, en: [26, 57, 52], foto: 10.08, cerca: [25, 53, 38] },
  'patadas-serie': { v: 'rutina', de: 6.2, a: 9.467, en: [26, 57, 52], foto: 6.9, cerca: [19, 53, 36] },
  'rodillas-serie': { v: 'rutina', de: 38.3, a: 41.6, en: [23, 58, 52], foto: 40.6, cerca: [17, 54, 34] },
  'low-kick-serie': { v: 'low-kick', de: 11.5, a: 14.767, en: [46, 62, 60], foto: 12.18, cerca: [46, 60, 36] },
  'middle-serie': { v: 'middle-kick', de: 13.2, a: 15.7, en: [55, 60, 52], foto: 14.4, cerca: [57, 59, 38] },
  'teep-serie': { v: 'teep', de: 0.267, a: 4.5, en: [47, 60, 66], foto: 1.9, cerca: [46, 57, 48] },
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
const NEON = 'eq=gamma=1.35:contrast=1.06:saturation=.92,'; // la rutina está grabada con muy poca luz

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args.map(String)], { stdio: ['ignore', 'inherit', 'inherit'] });
const medidas = (archivo) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', archivo]).toString().trim().split(',').map(Number);
const recorte = ([cx, cy, ancho], alto, [W, H]) => {
  const w = Math.round(W * ancho / 200) * 2; const h = Math.min(Math.round(w * alto / 2) * 2, H);
  const dentro = (v, max) => Math.round(Math.min(Math.max(v, 0), max));
  return `crop=${w}:${h}:${dentro(W * cx / 100 - w / 2, W - w)}:${dentro(H * cy / 100 - h / 2, H - h)}`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pedidos = process.argv.slice(2);
  for (const [id, c] of Object.entries(CLIPS)) {
    if (pedidos.length && !pedidos.includes(id)) continue;
    const fuente = original(c.v); const wh = medidas(fuente); const luz = c.v === 'rutina' ? NEON : '';
    const filtro = c.entero ? 'null' : `${recorte(c.en, 4 / 3, wh)},${luz}scale=600:800:flags=lanczos,unsharp=5:5:.5:3:3:0`;
    ffmpeg('-ss', c.de, '-to', c.a, '-i', fuente, '-an', '-vf', `${filtro},fps=30`, '-c:v', 'libx264', '-preset', 'slow', '-crf', 23, '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(VIDEO, `${id}.mp4`));
    if (c.entero) { ffmpeg('-ss', c.de, '-i', fuente, '-frames:v', 1, '-q:v', 4, join(IMAGEN, `${id}.jpg`)); continue; }
    ffmpeg('-ss', c.foto, '-i', fuente, '-frames:v', 1, '-vf', filtro, '-q:v', 4, join(IMAGEN, `${id}.jpg`));
    const miniatura = (segundo, encuadre, alto, nombre) => ffmpeg('-ss', segundo, '-i', fuente, '-frames:v', 1, '-vf', `${recorte(encuadre, alto, wh)},${luz}scale=240:${240 * alto}:flags=lanczos,unsharp=5:5:.6`, '-c:v', 'libwebp', '-quality', 82, join(IMAGEN, `${nombre}.webp`));
    if (c.cerca) miniatura(c.foto, c.cerca, 1, id);
    c.pasos?.forEach(([t, ...encuadre], i) => miniatura(c.de + t, encuadre, 1, `${id}-${i + 1}`));
    if (c.mini) miniatura(c.mini[1], c.mini.slice(2), 1.25, `mini-${c.mini[0]}`);
  }
}
