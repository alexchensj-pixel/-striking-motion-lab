// ENTRENAR CON SU VÍDEO Y EL ENTRENADOR 3D A LA VEZ. Los textos son los de sus lecciones; aquí solo se dice qué clip y qué ejercicio va en cada ronda.
import { MODULES } from '../../../server/academyContent.mjs';

export const RONDA = 120; // dos minutos cada ronda
const PIERNA = 'Cambia. Ahora, la otra pierna.', GUARDIA = 'Cambia de guardia.', LADO = 'Cambia de lado.';
// `mitad`: lo que se dice a mitad de la ronda, si hay que hacerlo también con el otro lado. El vídeo y el entrenador se dan la vuelta en ese momento.
const CLASES = [
  { leccion: 'rutina', titulo: 'Entrenamiento rápido, sin material', descanso: 30, foto: 'rodillas-serie.jpg', rondas: [['patadas-serie', 'patadas', PIERNA], ['frontales-serie', 'frontales'], ['jab-serie', 'jab', GUARDIA], ['uno-dos', 'uno-dos'], ['bloqueo', 'bloqueo', PIERNA], ['crochets-serie', 'crochets'], ['manos-y-piernas', 'uno-dos-tres-middle'], ['rodillas-serie', 'rodillas']] },
  { leccion: 'juego-de-pies', titulo: 'Juego de pies en 5 niveles', descanso: 20, foto: 'nivel-3.jpg', rondas: ['nivel-1', 'nivel-2', 'nivel-3', 'nivel-4', 'nivel-5'].map((x) => [x, x]) },
  { leccion: 'movilidad', titulo: 'Flexibilidad para patear', descanso: 15, foto: 'barra.jpg', rondas: [['mariposa', 'mariposa'], ['barra', 'barra', PIERNA], ['apertura', 'apertura', LADO], ['zancadas', 'zancadas'], ['suelo', 'suelo', PIERNA]] },
];
// La de su vídeo de fuerza: tramos cortos y a tope, con pesas y sin guantes. Va en «Fuerza» y dentro de su lección, no con las de casa.
const EXPLOSIVIDAD = { leccion: 'fuerza', titulo: 'Fuerza explosiva', trabajo: 20, descanso: 40, guantes: false, foto: 'fz-slam.jpg', rondas: [
  ['fz-sentadilla', 0], ['fz-slam', 1], ['fz-golpes', 2, 'Golpes con mancuernas', 'Golpes al aire con muy poco peso, uno detrás de otro y sin perder velocidad.'], ['fz-empuje', 2, 'Empuje por encima de la cabeza', 'Empuja las mancuernas, o dos discos, por encima de la cabeza. Rápido y sin parar.'], ['fz-swing', 3], ['fz-rodilla', 4], ['fz-core', 5], ['fz-zancadas', 6]] };
const lecciones = MODULES.flatMap((m) => m.lessons);
export const JUNTOS = CLASES.map((c) => {
  const l = lecciones.find((x) => x.id === c.leccion), pasos = l.drill && l.id === 'juego-de-pies' ? l.drill.series : l.steps;
  return { trabajo: RONDA, ...c, material: l.material, rondas: c.rondas.map(([clip, ejercicio, mitad], i) => ({ clip, ejercicio, mitad, titulo: pasos[i].title.split(' · ')[0], texto: pasos[i].text })) };
});
const suya = lecciones.find((l) => l.id === EXPLOSIVIDAD.leccion);
export const EXPLOSIVA = { ...EXPLOSIVIDAD, material: suya.material, rondas: EXPLOSIVIDAD.rondas.map(([id, paso, titulo = suya.steps[paso].title, texto = suya.steps[paso].text]) => ({ clip: id, ejercicio: id, titulo, texto })) };
export const minutosDe = (c) => Math.round((c.rondas.length * c.trabajo + (c.rondas.length - 1) * c.descanso) / 60);
// «1-2-3» se lee «uno, dos, tres».
export const enVoz = (t) => t.replace(/\b\d(?:-\d)+\b/g, (x) => x.split('-').map((n) => ['', 'uno', 'dos', 'tres'][n]).join(', '));

// El segundo por el que va el ejercicio. Lo manda el vídeo; si el móvil no lo deja correr, sigue solo. Se acerca al vídeo poco a poco, para que el entrenador no dé tirones.
export function compas(dura) {
  let q = 0, antes = null; const vuelta = (x) => ((x % dura) + dura) % dura;
  return (ya, corre, video) => {
    const dt = antes === null ? 0 : Math.min(0.25, ya - antes); antes = ya; if (corre) q += dt;
    if (video !== null) { const falta = vuelta(video - q + dura / 2) - dura / 2; q += Math.abs(falta) > 0.15 || !corre ? falta : falta * 0.12; } q = vuelta(q); return q;
  };
}
