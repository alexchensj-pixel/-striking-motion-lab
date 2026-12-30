// LA SEMANA DE QUIEN APRENDE A DISTANCIA. Une lo que ya hay: las lecciones de cada día, el nivel de manoplas de esa semana y el vídeo que se graba al final.
// Las cinco semanas del curso y los cinco niveles de combos van a la par: en cada semana solo se pega con lo que ya se ha explicado.
import { LECCIONES, SEMANAS } from '../Academy/lecciones.js';
import { NIVELES } from './entrenador/combos.js';

// Qué se graba cada semana: lo que pide el entrenamiento de ese día en su lección.
export const GRABA = ['medio minuto pegando al aire, como te salga', 'medio minuto de 1-2', 'medio minuto de 1-2-3', 'medio minuto de sombra libre', 'cinco middles con cada pierna', 'medio minuto de 1-2, como en la semana 1'];
export const ULTIMA = SEMANAS.length;

const manoplas = (entreno, n) => NIVELES[n - 1].combos.filter((c) => entreno?.combos?.[c.id]?.veces).length >= 2;
const grabado = (entreno, n) => (entreno?.clases || []).some((c) => c.semana === n || (n > 0 && c.semana > n)); // de los vídeos antiguos solo se guardan los últimos: si hay uno de una semana posterior, el de esta ya pasó

// `completadas`: claves de las lecciones hechas. `entreno`: vídeos y combos. `saltados`: lo que ha dejado para otro momento.
export function semanas({ completadas = [], entreno = null, saltados = [] } = {}) {
  return SEMANAS.map((s, i) => {
    const n = i + 1, suyas = LECCIONES.filter((l) => l.semana === s), dia = (d) => suyas.filter((l) => l.dia === d).map((l) => ({ id: l.clave, tipo: l.tipo ? 'entreno' : 'leccion', leccion: l, hecho: completadas.includes(l.clave) }));
    const mas = (id, tipo, hecho) => ({ id: `${id}-${n}`, tipo, n, hecho, saltado: !hecho && saltados.includes(`${id}-${n}`) });
    const dias = [dia(1), [...dia(2), mas('manoplas', 'manoplas', manoplas(entreno, n))], [...dia(3), mas('video', 'video', grabado(entreno, n))]], pasos = dias.flat();
    return { n, titulo: s.cambio, idea: s.description, alAcabar: s.alAcabar, dias, pasos, hechos: pasos.filter((p) => p.hecho).length };
  });
}
// Lo primero que falta. Lo que se ha saltado sigue en la lista, pero no frena. null: ha terminado.
export function siguientePaso(todas) {
  for (const s of todas) { const p = s.pasos.find((x) => !x.hecho && !x.saltado); if (p) return { ...p, semana: s.n, dia: s.dias.findIndex((d) => d.includes(p)) + 1 }; }
  return null;
}
export const puntoDePartida = (entreno) => grabado(entreno, 0);
