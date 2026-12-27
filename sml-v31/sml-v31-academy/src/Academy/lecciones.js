import { MODULES } from '../../server/academyContent.mjs';

// Todas las lecciones seguidas. Solo se numeran las del curso: ni los entrenamientos ni el extra.
let numero = 0;
export const LECCIONES = MODULES.flatMap((semana) => semana.lessons.map((l) => ({ ...l, semana, nombre: l.nombre || l.title, clave: l.clave || l.id, numero: l.tipo || !l.dia ? 0 : (numero += 1) })));
export const TOTAL = numero;
