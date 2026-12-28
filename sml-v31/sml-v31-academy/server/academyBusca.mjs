// Qué técnicas nombra un texto. Lo usan el entrenador IA (para leer su lección) y MI SML (para abrirlas en 3D).
import { MODULES } from './academyContent.mjs';

// Nombres con los que se pide cada técnica, además del suyo. «Gancho» es crochet o uppercut según quién lo diga: salen los dos.
const NOMBRES = {
  guardia: ['guardia'],
  desplazamientos: ['desplazamiento', 'desplazarse', 'footwork'],
  jab: ['jab', 'directo adelantado'],
  cross: ['cross', 'directo', 'directo trasero'],
  crochet: ['crochet', 'hook', 'gancho'],
  uppercut: ['uppercut', 'upper', 'gancho'],
  combinaciones: ['1-2', '1-2-3', 'uno dos'],
  'juego-de-pies': ['juego de pies'],
  esquiva: ['esquiva', 'esquivar', 'esquivo', 'slip'],
  'media-luna': ['media luna', 'bob and weave', 'weave'],
  'pegar-y-esquivar': ['pegar y esquivar', 'golpear y esquivar', '1-2 y esquiva', '2-1 y esquiva', 'combinacion y esquiva'],
  'esquivar-y-responder': ['esquivar y responder', 'esquiva y uppercut', 'media luna y crochet', 'contraataque', 'contragolpe'],
  movilidad: ['movilidad de cadera', 'flexibilidad'],
  teep: ['teep', 'patada frontal', 'frontales', 'push kick'],
  'low-kick': ['low kick', 'lowkick', 'patada baja'],
  'middle-kick': ['middle kick', 'middle', 'patada media', 'patada circular'],
  rodillas: ['rodillazo', 'golpe de rodilla'],
  bloqueo: ['bloqueo de patada', 'bloquear la patada', 'bloquear una patada', 'bloquear patadas'],
  'manos-y-piernas': ['manos y piernas', 'combinaciones con patada', 'combinacion con patada'],
  salir: ['pivote', 'pivotar', 'paso lateral'],
  fuerza: ['transferencia de fuerza'],
};
// Palabras que solo cuentan si van solas en una lista: «jab, bloqueo». Dentro de una frase pueden ser otra cosa: «flexiona las rodillas».
const SOLAS = { combinaciones: 'combinaciones', 'juego-de-pies': 'juego', movilidad: 'movilidad', rodillas: 'rodillas', bloqueo: 'bloqueo', salir: 'salir' };
// Sin tildes, sin signos y en singular, para que «Patadas bajas» y «patada baja» sean lo mismo.
const llano = (texto) => ` ${String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/([a-z]{3})s\b/g, '$1')} `;
const LECCIONES = MODULES.flatMap((m) => m.lessons).filter((l) => NOMBRES[l.id]).map(({ id }) => ({ id, nombres: NOMBRES[id].map(llano), sola: SOLAS[id] && llano(SOLAS[id]) }));

// Los `id` de las lecciones nombradas, en el orden en que aparecen. La guardia va la última: casi todos los textos acaban en ella.
export function mencionadas(texto) {
  const todo = llano(texto); const trozos = String(texto || '').split(/[,;.:\n/+·•()]|\sy\s|\s[-–—]\s/).map(llano);
  return LECCIONES.map(({ id, nombres, sola }) => {
    const donde = nombres.map((n) => [todo.indexOf(n), n.length]).filter(([i]) => i >= 0);
    if (!donde.length && sola && trozos.includes(sola)) donde.push([todo.indexOf(sola), 0]);
    const [sitio, largo] = donde.sort(([a, x], [b, y]) => a - b || y - x)[0] || [];
    return { id, sitio: id === 'guardia' ? 1e6 : sitio, largo, esta: donde.length > 0 };
  }).filter((l) => l.esta).sort((a, b) => a.sitio - b.sitio || b.largo - a.largo).map((l) => l.id); // si dos empiezan igual, la más concreta: «1-2 y esquiva» antes que «1-2»
}
