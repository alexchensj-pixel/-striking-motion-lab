// Qué técnicas nombra un texto. Lo usan el entrenador IA (para leer su lección) y MI SML (para abrirlas en 3D).
import { MODULES } from './academyContent.mjs';

// Nombres con los que se pide cada técnica, además del suyo. «Gancho» es crochet o uppercut según quién lo diga: salen los dos.
const NOMBRES = {
  guardia: ['guardia'],
  desplazamientos: ['desplazamiento', 'desplazarse', 'footwork'],
  jab: ['jab', 'directo adelantado'],
  cross: ['cross', 'directo', 'directo trasero'],
  crochet: ['crochet', 'hook', 'gancho'],
  esquiva: ['esquiva', 'esquivar', 'slip'],
  uppercut: ['uppercut', 'upper', 'gancho'],
  combinaciones: ['1-2', '1-2-3', 'uno dos'],
  'juego-de-pies': ['juego de pies'],
  movilidad: ['movilidad de cadera', 'flexibilidad'],
  teep: ['teep', 'patada frontal', 'frontales', 'push kick'],
  'low-kick': ['low kick', 'lowkick', 'patada baja'],
  'middle-kick': ['middle kick', 'middle', 'patada media', 'patada circular'],
  rodillas: ['rodillazo', 'golpe de rodilla'],
  bloqueo: ['bloqueo de patada', 'bloquear la patada', 'bloquear una patada', 'bloquear patadas'],
  'manos-y-piernas': ['manos y piernas'],
  salir: ['pivote', 'pivotar', 'paso lateral'],
  fuerza: ['transferencia de fuerza'],
};
// Sin tildes, sin signos y en singular, para que «Patadas bajas» y «patada baja» sean lo mismo.
const llano = (texto) => ` ${String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/([a-z]{3})s\b/g, '$1')} `;
const LECCIONES = [...MODULES.flatMap((m) => m.lessons), { id: 'esquiva', title: 'Esquiva' }].filter((l) => NOMBRES[l.id]).map((l) => ({ // la esquiva aún no tiene lección, pero sí muñeco
  id: l.id, nombres: NOMBRES[l.id].map(llano),
  suelto: llano((l.nombre || l.title).split(' ')[0]), // «Rodillas» o «Bloqueo», escritos solos en una lista: «jab, bloqueo»
}));

// Los `id` de las lecciones nombradas, en el orden en que aparecen. La guardia va la última: casi todos los textos acaban en ella.
export function mencionadas(texto) {
  const todo = llano(texto); const trozos = String(texto || '').split(/[,;.:\n/+·•()]|\sy\s|\s[-–—]\s/).map(llano);
  return LECCIONES.map(({ id, nombres, suelto }) => {
    const sitios = nombres.map((n) => todo.indexOf(n)).filter((i) => i >= 0);
    if (!sitios.length && suelto.trim().length > 3 && trozos.includes(suelto)) sitios.push(todo.indexOf(suelto));
    return { id, sitio: id === 'guardia' ? 1e6 : Math.min(...sitios), esta: sitios.length > 0 };
  }).filter((l) => l.esta).sort((a, b) => a.sitio - b.sitio).map((l) => l.id);
}
