// Utilidades para declarar fichas de ejercicio. Todas las fichas son inmutables.
import { SPORTS } from './taxonomy.mjs';

export const ALL = SPORTS;
export const b = (sec, work) => ({ sec, work });
export const SAFE_SOLO = 'Trabaja a un ritmo que te permita mantener la técnica y respirar con control. Detente si aparece dolor, mareo o pérdida de equilibrio.';
export const SAFE_PARTNER = 'Contacto ligero y controlado: acordad la intensidad antes de empezar y deteneos ante cualquier molestia. Nadie golpea a máxima potencia.';
export const SAFE_BAG = 'Usa guantes y vendas adecuados y no golpees a máxima potencia hasta dominar la técnica. Si notas dolor en muñeca, hombro o espinilla, para y baja la intensidad.';

// `videoId` es opcional: apunta a lessonVideos.js cuando exista un vídeo. Sin vídeo, la ficha funciona igual.
export const ex = (o) => Object.freeze({
  videoId: null, partner: false, supervision: 'ninguna', safety: SAFE_SOLO,
  prerequisites: { lessons: [], exercises: [] }, ...o,
});
