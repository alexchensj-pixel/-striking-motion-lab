import { MODULES } from '../../server/academyContent.mjs';

// Las cuatro semanas del curso, sin el extra.
export const SEMANAS = MODULES.filter((m) => m.alAcabar);

// Todas las lecciones seguidas. Solo se numeran las del curso: ni los entrenamientos ni el extra.
let numero = 0; let entreno = 0;
export const LECCIONES = MODULES.flatMap((semana) => semana.lessons.map((l) => {
  const cuenta = !l.tipo && l.dia; if (cuenta) numero += 1; if (l.tipo) entreno += 1;
  return { ...l, semana, nombre: l.nombre || l.title, clave: l.clave || l.id, numero: cuenta ? numero : 0, sigla: cuenta ? String(numero).padStart(2, '0') : l.tipo ? `E${entreno}` : '+' };
}));
export const TOTAL = numero;
export const enlaceLeccion = (leccion) => `/academia?lesson=${encodeURIComponent(leccion.title)}`;
