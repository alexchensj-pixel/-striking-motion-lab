// Prepara los vídeos de SML Academy a partir de los originales. Necesita ffmpeg.
//   node scripts/clips-academy.mjs            todos
//   node scripts/clips-academy.mjs uppercut   solo ese
// ORIGINALES=carpeta busca ahí primero. En material/videos-originales hay una copia a 720p de los 17 de las técnicas; los que
// hay en la web salen de los que exportó el entrenador, con el mismo nombre y casi todos a 1080p.
//
// Los 17 vídeos de las técnicas van ENTEROS, con los textos, círculos y flechas que puso el entrenador: esa es la explicación, y no se
// recorta nunca. Los 6 de defensa salen de su vídeo de esquivas, partido por ejercicios, y el de la pared, del de los codos. Los
// entrenamientos usan trozos cortos sin texto (`-serie`), que se repiten durante la ronda.
//
// `de`/`a`: segundos del original. `en`: centro (x, y) y ancho del recorte, en % del original (el recorte es 3:4).
// `rotulos`: cada texto del vídeo: segundo en que aparece, en que se va, qué dice y dónde esperar. Si no da tiempo a leerlo, la imagen se
// queda quieta en ese segundo lo que falte. Los que están en pantalla todo el vídeo no necesitan espera: siguen ahí cuando se repite.
// `quita`: tramo que se salta porque el cuerpo está quieto. `funde`: segundos del final que se mezclan con los de antes de `de`, para que
// un trozo corto se repita sin que se note el corte. `px`: ancho (600 si no se indica).
// `foto`: segundo de la portada; `cerca`: centro y ancho de su miniatura, solo en los que se usan en un entrenamiento.
// `tapa`: [x, y, ancho, alto] de un resto de texto que se borra, en puntos del original. `sigue`: [segundo, x, segundo, x], si la imagen acompaña a quien se mueve.
// `pasos`: fotos de cada paso (`id-1`, `id-2`…): segundo del clip y encuadre.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO = join(RAIZ, 'src/Assets/Video/academy'); const IMAGEN = join(RAIZ, 'src/Assets/Images/academy');
const original = (id) => [process.env.ORIGINALES, join(RAIZ, 'material/videos-originales'), VIDEO].filter(Boolean).flatMap((carpeta) => ['mp4', 'mov'].map((ext) => join(carpeta, `${id}.${ext}`))).find(existsSync);

export const CLIPS = {
  // Las técnicas: los 11 vídeos del entrenador, enteros.
  'guardia': { v: 'guardia', de: 0, a: 18.9, en: [50, 39.5, 92], px: 960, foto: 2.633, rotulos: [
    [0, 3.9, 'Abrimos con nuestra pierna dominante de manera que los hombros estén alineados con las rodillas'],
    [4.133, 7.99, 'La pierna trasera mirando un poco hacia fuera en diagonal para permitirnos patear más rápido y el pie de alante hacia delante', 5.933],
    [8.467, 12.32, 'Bajamos un poco nuestro centro de gravedad flexionando un poco las rodillas y trata como si te pusieras una cinta alrededor de tu cabeza y los codos cerrados tocando las costillas para protegernos la zona media', 10.733],
    [13.067, 18.9, 'Cargamos el 70-80% de nuestro peso en la pierna de atrás de manera que la pierna delante la tenemos más ligera lo que nos permite bloquear más facil las low kick o mantener distancia con el teep', 15],
  ], pasos: [[2.64, 40, 57.8, 38], [5.94, 39, 66.5, 28], [12.07, 41, 53.5, 27], [26.54, 41, 57.8, 38]] },
  'desplazamientos': { v: 'desplazamientos', de: 0.1, a: 5.5, en: [50, 40.25, 83.5], px: 960, foto: 3.067, rotulos: [
    [0.1, 5.5, 'Para desplazarme primero se mueve el pie más cercano a la dirección hacia la que vas. Después acompaña el otro pie para recuperar la postura.'],
  ], pasos: [[2.97, 46, 57.5, 38], [3.44, 48, 57.5, 38]] },
  'jab-1': { v: 'jab-1', de: 0, a: 11.6, en: [50, 41.25, 88], px: 720, foto: 1.9, rotulos: [
    [0, 2.2, 'Avanzamos con un pasito corto mientras sacamos el jab con la mano delantera como si tratáramos de impulsarnos hacia delante', 1.9],
    [3.533, 7.07, 'Los nudillos deben de quedar alineado con tu hombro a la altura de tu barbilla para cubrirte el mentón', 4.6],
    [7.733, 11.6, 'Y giramos ligeramente el puño al final para poder conectar con los 2 primeros nudillos (dedo corazón e índice)', 9.5],
  ], pasos: [[1.57, 45, 58.2, 42], [7.17, 40, 51.5, 30], [12.47, 36, 50.5, 24], [14.04, 50, 65.5, 30]] },
  'jab-2': { v: 'jab-2', de: 0, a: 5.7, en: [57, 65.25, 62], px: 720, foto: 2.433, rotulos: [
    [0, 5.7, 'Mantén tu rodilla por detrás de tu pie adelantado. Doy un pasito corto acompañando el jab'],
  ], pasos: [[2.44, 39, 69, 27]] },
  'cross': { v: 'cross-1', de: 0, a: 8.5, en: [50, 43, 95], px: 720, foto: 1, rotulos: [
    [0, 3.67, 'Empujo la fuerza con el hombro derecho hacia delante metiendo cintura y rodando el golpe de manera que mi brazo quede en extensión completa', 1.5],
    [4, 8.5, 'La fuerza empieza empujando el suelo con la pierna trasera. Secuencia: 1. Empuje del pie trasero. 2. Giro de cadera. 3. Rotación del torso. 4. Sale el hombro. 5. Extensión del brazo. 6. Impacto.', 5.5],
  ], pasos: [[11.74, 31, 70.5, 28], [11.8, 33, 62.5, 32], [11.87, 36, 54, 30], [12.1, 38, 61.5, 46]] },
  'crochet': { v: 'crochet', de: 0, a: 10, en: [50.3, 43.75, 89.5], px: 960, foto: 2, rotulos: [
    [0, 3.03, 'Empuja el suelo con el pie delantero y gira la cadera, transfiriendo el peso del pie adelantado al pie de atrás', 2],
    [4.533, 10, 'El brazo debe de estar a la altura de tu barbilla aprox'],
  ], pasos: [[1.24, 44, 70.5, 24], [1.4, 42, 64, 38], [7.2, 39, 57, 26]] },
  'crochet-atras': { v: 'crochet-atras', de: 0, a: 7.1, en: [50, 42, 87], px: 960, foto: 2.932, rotulos: [
    [0, 3.63, 'La potencia viene de la cadena: pie → cadera → torso → brazo'],
    [3.7, 7.1, '1. Gira el pie trasero. 2. La cadera rota fuerte. 3. El hombro derecho acompaña el golpe. No empujes el golpe solo con el brazo', 4.933],
  ], pasos: [[4.54, 29, 63.5, 36], [4.74, 36.5, 56.5, 24]] },
  'teep': { v: 'teep', de: 0, a: 6.6, en: [50, 41.25, 96], px: 960, foto: 1.4, rotulos: [
    [0, 1.77, '1. Cargo el 80-90% de mi peso en el pie de atrás inclinando ligeramente mi tronco hacia atrás para poder mantenerme en equilibrio y levanto el pie adelantado de manera que mi rodilla esté a la altura de mi cintura', 1.4],
    [2, 6.6, '2. Estiro la pierna tratando de impactar con la bola del pie con un golpe seco'],
  ], pasos: [[1, 57, 62, 40], [1.4, 54.5, 60, 35], [9.47, 41, 57.6, 58], [9.84, 54.5, 58, 36]] },
  'low-kick': { v: 'low-kick', de: 0, a: 14.9, en: [50, 45.75, 97], px: 960, foto: 9.434, rotulos: [
    [0, 14.9, 'Para pegar una low kick avanzamos con el pie adelantado saliendo en diagonal hacia fuera cargando el 90% de nuestro peso en esa pie'],
  ], pasos: [[6.8, 46, 64, 58], [7, 40.5, 67, 23], [9.4, 31, 60.4, 42], [10.9, 30, 60.5, 44]] },
  'middle-kick': { v: 'middle-kick', de: 0, a: 15.9, en: [50.5, 41.25, 94], px: 960, foto: 2.25, rotulos: [
    [0, 3.53, '1. Avanzo con el pie adelantado'], [3.6, 7.13, '2. Me elevo de puntillas'], [7.333, 10.13, '3. Meto y roto la cintura hacia la dirección de la patada'], [10.267, 15.37, '4. Suelto la pierna'],
  ], pasos: [[2.24, 47, 58.7, 40], [5.64, 47, 66, 24], [7.7, 47, 58.7, 40], [14.5, 57, 58.7, 40]] },
  'rodillas': { v: 'rodillas', de: 0, a: 11.8, en: [50, 43.25, 93.5], px: 960, foto: 2.8, rotulos: [
    [0, 2.87, 'Avanzo con el pie adelantado mientras me elevo de puntillas cargando el 60-70% del peso en ese pie', 2.8],
    [3.5, 11.8, 'Meto cintura e impacto con la rodilla tratando de “afilar” mi rodilla tocando mi trasero con el talón'],
  ], pasos: [[2.8, 39.5, 61, 52], [6.74, 42, 61, 50], [9.94, 42, 61, 32], [11.64, 39.5, 61, 52]] },
  // La defensa: los 6 ejercicios de su vídeo de esquivas. El texto está en pantalla de principio a fin.
  'esquiva-1': { v: 'esquiva-1', de: 0, a: 6.133, en: [50, 50.5, 100], px: 960, foto: 2.17, rotulos: [
    [0, 6.133, 'Simula la esquiva lateral. Toca la rodilla contraria para reproducir el gesto de la esquiva.'],
  ], pasos: [[1.4, 50, 65.6, 74], [2.17, 50, 65.6, 74]] },
  'esquiva-2': { v: 'esquiva-2', de: 0, a: 5.667, en: [50, 50.5, 100], px: 960, foto: .634, rotulos: [
    [0, 5.667, 'Esquiva lateral en guardia. Repite el movimiento manteniendo las manos arriba.'],
  ], pasos: [[.64, 50, 65.6, 74], [1.1, 50, 65.6, 74], [1.67, 50, 65.6, 74]] },
  'media-luna': { v: 'media-luna', de: 0, a: 7.433, en: [50, 50.5, 100], px: 960, foto: 5.1, rotulos: [
    [0, 7.433, 'Media luna. Dibuja una media luna con la cintura para salir de la línea de ataque.'],
  ], pasos: [[4.77, 50, 65.6, 74], [5.07, 50, 65.6, 74], [5.2, 50, 65.6, 74], [5.5, 50, 65.6, 74]] },
  'pegar-y-esquivar': { v: 'pegar-y-esquivar', de: 0, a: 10.567, en: [50, 50.5, 100], px: 960, foto: 6.834, rotulos: [
    [0, 10.567, 'Combinación + esquiva. 1-2 + esquiva / 2-1 + esquiva.'],
  ], pasos: [[5.84, 50, 65.6, 74], [6.27, 50, 65.6, 74], [6.84, 50, 65.6, 74], [8.84, 50, 65.6, 74], [9.37, 50, 65.6, 74]] },
  'esquiva-uppercut': { v: 'esquiva-uppercut', de: 0, a: 5.933, en: [50, 50.5, 100], px: 960, foto: 3.134, rotulos: [
    [0, 5.933, 'Esquiva + uppercut. Defiende y enlaza el contraataque.'],
  ], pasos: [[2.8, 50, 65.6, 74], [3.14, 50, 65.6, 74]] },
  'media-luna-crochet': { v: 'media-luna-crochet', de: 0, a: 7.767, en: [50, 50.5, 100], px: 960, foto: 5.767, rotulos: [
    [0, 7.767, 'Media luna + crochet. Enlaza el movimiento de cintura con el golpe.'],
  ], pasos: [[5.07, 50, 65.6, 74], [5.77, 50, 65.6, 74]] },
  // El ejercicio de la pared: su vídeo «¿Abres los codos al golpear?», con el pasillo sin el efecto espejo y la parte oscura aclarada.
  'pared': { v: 'pared', de: 0, a: 12.533, en: [50, 50, 100], px: 960, foto: 5, rotulos: [
    [0, 3.4, 'Utiliza una pared. Ponte de lado, con la mano de atrás junto a ella.'],
    [3.4, 6.467, 'Primero, el puño. El codo va por debajo y no toca la pared.'],
    [6.467, 9.267, 'Vuelve por el mismo camino. Otra vez, sin tocar la pared.'],
    [9.267, 12.533, 'Repite con intención. Si el codo toca la pared, lo estás abriendo.'],
  ], pasos: [[.2, 62, 54.5, 74], [5, 47, 61, 74], [6.2, 47, 61, 74], [7.6, 57, 61, 74]] },
  // Trozos cortos y de cerca de esos mismos vídeos, para los entrenamientos.
  'desplazamientos-serie': { v: 'desplazamientos', de: .3, a: 5, funde: .2, en: [42, 57.3, 34], px: 720, foto: 3.07, cerca: [45, 57.5, 38] },
  'cross-serie': { v: 'cross-1', de: .2, a: 5, quita: [1.633, 3.767], funde: .2, en: [37, 61.3, 43], px: 720, foto: 1, cerca: [38, 61.5, 46] },
  'teep-serie': { v: 'teep', de: .367, a: 4.533, funde: .2, en: [40.7, 57.6, 57], px: 720, foto: 1.967, cerca: [41, 57.6, 58] },
  'low-kick-serie': { v: 'low-kick', de: 11.5, a: 14.767, funde: .25, en: [47, 63.9, 52], px: 720, foto: 12.18, cerca: [30.5, 60.6, 43] },
  'middle-serie': { v: 'middle-kick', de: 13.2, a: 15.7, funde: .25, en: [55.5, 59.2, 39], px: 720, foto: 14.5, cerca: [57, 58.7, 40] },
  'esquiva-serie': { v: 'defensa-series', de: .3, a: 2.567, funde: .2, en: [50, 50, 100], px: 720, foto: 1.75, cerca: [47, 54.5, 90] },
  'media-luna-serie': { v: 'defensa-series', de: 2.967, a: 5, funde: .2, en: [50, 50, 100], px: 720, foto: 3.4, cerca: [50, 60, 90] },
  'uno-dos-esquiva-serie': { v: 'defensa-series', de: 5.4, a: 7.633, funde: .2, en: [50, 50, 100], px: 720, foto: 6.63, cerca: [50, 57, 90] },
  'dos-uno-esquiva-serie': { v: 'defensa-series', de: 8.033, a: 11, funde: .2, en: [50, 50, 100], px: 720, foto: 9.6, cerca: [50, 51, 90] },
  'esquiva-uppercut-serie': { v: 'defensa-series', de: 11.4, a: 13.9, funde: .2, en: [50, 50, 100], px: 720, foto: 12.35, cerca: [50, 50.5, 90] },
  'media-luna-crochet-serie': { v: 'defensa-series', de: 14.3, a: 17.967, funde: .2, en: [50, 50, 100], px: 720, foto: 15.7, cerca: [50, 57, 90] },
  'sombra-serie': { v: 'defensa-series', de: 18.367, a: 24.767, funde: .3, en: [50, 50, 100], px: 720, foto: 19.4, cerca: [50, 58, 84] },
  // Trozos de sus otros vídeos, para los entrenamientos y para las lecciones que aún no tienen vídeo propio.
  'jab-serie': { v: 'rutina', de: 14.167, a: 17.817, en: [30, 57, 50], foto: 15.75, cerca: [30, 52, 34] },
  'uno-dos': { v: 'rutina', de: 19.267, a: 23.1, en: [32, 57, 50], foto: 20.4, cerca: [32, 52, 34] },
  'crochets-serie': { v: 'rutina', de: 28.4, a: 31.933, en: [22, 57, 50], foto: 28.6, cerca: [17, 53, 34] },
  'frontales-serie': { v: 'rutina', de: 10.3, a: 13.95, en: [26, 57, 52], foto: 13.67, cerca: [25, 53, 38] },
  'patadas-serie': { v: 'rutina', de: 6.2, a: 9.033, en: [26, 57, 52], foto: 6.9, cerca: [19, 53, 36] },
  'rodillas-serie': { v: 'rutina', de: 39, a: 42.8, en: [23, 58, 52], foto: 40.6, cerca: [17, 54, 34] },
  'zancadas': { v: 'movilidad', de: 20.4, a: 25, en: [36, 69, 66], foto: 20.8, cerca: [36, 69, 50] },
  'mariposa': { v: 'movilidad', de: 3.7, a: 7.3, en: [32, 57, 56], foto: 5 },
  'barra': { v: 'movilidad', de: 9.3, a: 12.9, en: [56, 45, 62], foto: 10.2 },
  'apertura': { v: 'movilidad', de: 14.9, a: 17.2, en: [50, 72.5, 58], foto: 14.95 },
  'suelo': { v: 'movilidad', de: 30.6, a: 32.6, funde: .3, en: [54, 72, 84], foto: 32 },
  'nivel-1': { v: 'sincronizacion', de: 2.5, a: 4.3, en: [54, 62, 52], foto: 3.6, cerca: [53, 60, 38] },
  'nivel-2': { v: 'sincronizacion', de: 5.033, a: 7.533, en: [53, 62, 54], foto: 5.2, cerca: [52, 59, 40] },
  'nivel-3': { v: 'sincronizacion', de: 8.967, a: 13.967, en: [54, 62, 56], foto: 9.3, cerca: [53, 60, 42] },
  'nivel-4': { v: 'sincronizacion', de: 16.267, a: 19.833, en: [59, 62, 58], foto: 17.45, cerca: [60, 60, 42], pasos: [[.4, 63, 60.3, 44], [.77, 63, 60.3, 44], [1.13, 64, 60.3, 44], [1.67, 66, 60.3, 44]] },
  'nivel-5': { v: 'sincronizacion', de: 23.167, a: 26.2, en: [55, 62, 60], foto: 25.15, cerca: [54, 60, 42] },
  'uppercut': { v: 'transferencia', de: 40.1, a: 44.067, en: [50, 57, 50], foto: 42.03, cerca: [50, 52, 32], pasos: [[1.55, 51, 57.8, 44], [1.67, 51, 57.8, 44], [1.8, 52, 57.8, 44], [1.93, 53, 57.8, 44]] },
  'uppercut-lado': { v: 'sincronizacion', de: 21.4, a: 22.733, en: [54, 62, 56], foto: 21.9 },
  'pivote': { v: 'transferencia', de: 47.367, a: 53, en: [52, 57, 54], foto: 49.17, pasos: [[1.1, 58, 57.5, 42], [1.7, 52, 58, 42], [2, 45, 58, 42], [2.3, 40, 58, 42]] },
  'paso-lateral-jab': { v: 'transferencia', de: 55.367, a: 58.5, en: [44, 57, 52], foto: 56.13, pasos: [[.7, 38, 58, 42]] },
  'bloqueo': { v: 'rutina', de: 24.3, a: 27.267, en: [53, 59, 90], foto: 25.6, cerca: [50, 52, 70], pasos: [[1, 50, 56.5, 100], [1.23, 50, 56.5, 100], [1.6, 50, 56.5, 100], [2, 50, 56.5, 100]] },
  'manos-y-piernas': { v: 'rutina', de: 32.267, a: 36.4, en: [29, 57, 54], foto: 33.7, cerca: [26, 53, 38], pasos: [[.35, 26, 54, 42], [1.03, 25, 54, 42], [1.43, 22, 54, 42], [1.8, 24, 54, 42]] },
  'rodilla-y-crochet': { v: 'rutina', de: 46.6, a: 48.9, en: [23, 59, 46], foto: 47.35, pasos: [[1.3, 18, 59.5, 35]] },
  // La fuerza explosiva, ejercicio por ejercicio, para hacerla con el entrenador 3D al lado.
  'fz-sentadilla': { v: 'transferencia', de: 1, a: 4.5, funde: .15, en: [65.3, 64.3, 69.4], foto: 2 },
  'fz-slam': { v: 'transferencia', de: 9.4, a: 12.833, funde: .15, en: [65.3, 62.2, 69.4], tapa: [300, 458, 110, 40], foto: 9.65 },
  'fz-golpes': { v: 'transferencia', de: 15, a: 17.767, funde: .1, en: [65.3, 61.2, 69.4], foto: 15.7 },
  'fz-empuje': { v: 'transferencia', de: 18.667, a: 21.667, funde: .1, en: [65.3, 61.2, 69.4], foto: 19.45 },
  'fz-swing': { v: 'transferencia', de: 24.5, a: 28.167, funde: .15, en: [65.3, 57.3, 69.4], foto: 26 },
  'fz-rodilla': { v: 'transferencia', de: 30, a: 31.633, funde: .1, en: [70.1, 56.8, 59.7], sigue: [30, 613, 31.62, 284], foto: 30.8 },
  'fz-core': { v: 'transferencia', de: 32.5, a: 35.033, funde: .15, en: [62, 64.3, 69.4], foto: 34.15 },
  'fz-zancadas': { v: 'transferencia', de: 35.367, a: 37.567, funde: .1, en: [62, 61.2, 69.4], foto: 36.5 },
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
const acompana = (corte, [t0, x0, t1, x1], W) => { const [w, h, , y] = corte.slice(5).split(':').map(Number); return `crop=${w}:${h}:'clip(${x0 - w / 2}+(${x1 - x0})*(t-${t0})/${t1 - t0},0,${W - w})':${y}`; };
const LECTURA = 4.5; // palabras por segundo que lee una persona sin prisa
// Dónde se para la imagen y cuánto, para que dé tiempo a leer: [segundo del original, segundos de espera].
export const esperas = ({ rotulos = [] }) => rotulos.flatMap(([ini, fin, texto, para]) => {
  const falta = texto.split(/\s+/).length / LECTURA + 0.3 - (fin - ini);
  return para && falta > 0 ? [[para, Math.ceil(falta * 30 - 1e-6) / 30]] : [];
});
// Del segundo del clip al del original, contando lo que se espera y lo que se quita.
export const enOriginal = (c, t) => {
  let s = c.de + t;
  for (const [para, dura] of esperas(c)) { if (s <= para) break; s = Math.max(para, s - dura); }
  return s + (c.quita && s >= c.quita[0] ? c.quita[1] - c.quita[0] : 0);
};
// El tramo del clip: con sus esperas, o sin lo que `quita` y con el final fundido con el principio.
const montaje = (c) => {
  const { de, a, quita, funde = 0 } = c; const F = 0.1; const paradas = esperas(c);
  const trozo = (n, x, y, dura) => `[e${n}]trim=${x.toFixed(3)}:${y.toFixed(3)},setpts=PTS-STARTPTS,fps=30,settb=AVTB${dura ? `,tpad=stop_mode=clone:stop_duration=${dura.toFixed(3)}` : ''}[t${n}]`;
  const mezcla = (x, y, dura, desde, sale) => `[${x}][${y}]xfade=fade:${dura}:${desde.toFixed(3)}[${sale}]`;
  const trozos = []; const mezclas = []; let ultimo = 't0'; let dura = a - de;
  if (paradas.length) {
    const cortes = [de, ...paradas.map(([para]) => para + 1 / 60), a]; // el fotograma de la espera es el último de su trozo
    cortes.slice(1).forEach((y, i) => trozos.push(trozo(i, cortes[i], y, paradas[i]?.[1])));
    mezclas.push(`${trozos.map((_, i) => `[t${i}]`).join('')}concat=n=${trozos.length}:v=1[c]`); ultimo = 'c';
  } else trozos.push(quita ? trozo(0, de, quita[0] + F / 2) : trozo(0, de, a));
  if (quita) { trozos.push(trozo(1, quita[1] - F / 2, a)); mezclas.push(mezcla('t0', 't1', F, quita[0] - de - F / 2, 'm')); ultimo = 'm'; dura -= quita[1] - quita[0]; }
  if (funde) { trozos.push(trozo(trozos.length, de - funde, de)); mezclas.push(mezcla(ultimo, `t${trozos.length - 1}`, funde, dura - funde, 'f')); ultimo = 'f'; }
  return `split=${trozos.length}${trozos.map((_, i) => `[e${i}]`).join('')};${[...trozos, ...mezclas].join(';')};[${ultimo}]format=yuv420p[v]`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pedidos = process.argv.slice(2);
  for (const [id, c] of Object.entries(CLIPS)) {
    if (pedidos.length && !pedidos.includes(id)) continue;
    const fuente = original(c.v); const wh = medidas(fuente); const luz = LUZ[c.v] || ''; const px = c.px || 600;
    const filtro = c.entero ? 'null' : `${c.tapa ? `delogo=${['x', 'y', 'w', 'h'].map((k, i) => `${k}=${c.tapa[i]}`).join(':')},` : ''}${c.sigue ? acompana(recorte(c.en, 4 / 3, wh), c.sigue, wh[0]) : recorte(c.en, 4 / 3, wh)},${luz}scale=${px}:${px * 4 / 3}:flags=lanczos,unsharp=5:5:${c.rotulos ? .25 : .5}:3:3:0`; // con texto, menos: si no, le sale un halo
    ffmpeg('-i', fuente, '-an', '-map_metadata', -1, '-filter_complex', `[0:v]${filtro},fps=30,${montaje(c)}`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'slow', '-crf', c.px ? 25 : 23, '-profile:v', 'high', '-movflags', '+faststart', join(VIDEO, `${id}.mp4`));
    const imagen = (segundo, vf, calidad, nombre) => ffmpeg('-ss', Math.max(segundo - 0.012, 0), '-i', fuente, '-frames:v', 1, '-map_metadata', -1, '-vf', vf, ...calidad, join(IMAGEN, nombre));
    imagen(c.entero ? c.de : c.foto, c.sigue ? filtro.replaceAll('(t-', `(t+${c.foto}-`) : filtro, ['-q:v', 4], `${id}.jpg`);
    const miniatura = (segundo, encuadre, alto, nombre) => imagen(segundo, `${recorte(encuadre, alto, wh)},${luz}scale=240:${240 * alto}:flags=lanczos,unsharp=5:5:.6`, ['-c:v', 'libwebp', '-quality', 82], `${nombre}.webp`);
    if (c.cerca) miniatura(c.foto, c.cerca, 1, id);
    c.pasos?.forEach(([t, ...encuadre], i) => miniatura(enOriginal(c, Math.floor(t * 30 + 1e-6) / 30), encuadre, 1, `${id}-${i + 1}`)); // el mismo fotograma en el que se para el vídeo
  }
}
