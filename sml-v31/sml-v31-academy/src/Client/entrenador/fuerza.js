// LOS EJERCICIOS DE FUERZA del entrenador 3D: sus posturas y con qué material. Los ejes y los canales son los de ejercicios.js.
// `hierro`: qué lleva en las manos. `pulgar`: hacia dónde lo tiene al agarrar («dentro» o «arriba»). `ancla`: de dónde tira la goma. `banco`: dónde está, [ancho, largo, z], y a qué altura.
import { aire, GUARDIA as G, pisa } from './tuyo.js';

const manos = (desde, [x, y, z], codo) => ({ mano_l: [desde, [x, y, z]], mano_r: [desde, [desde === 'm' ? -x : x, y, z]], codo_l: codo, codo_r: codo, encoge_l: 0, encoge_r: 0 });
const DE_PIE = { ...G, pelvis: [0, 0.93, -0.01], cadera: [0, 2, 0], pecho: [0, 3, 0], cabeza: [0, 6, 0], pie_l: pisa(0.17, 0.05, 10), pie_r: pisa(-0.17, 0.05, -10) };

const HOMBROS = { ...DE_PIE, pelvis: [0, 0.90, -0.02], ...manos('p', [0.29, 0.27, 0.13], [0.35, -1, 0.25]) }, EN_ALTO = { ...DE_PIE, pelvis: [0, 0.94, -0.01], cabeza: [0, 2, 0], ...manos('p', [0.25, 0.86, 0.01], [1, -0.3, 0.3]) };

const TUMBADO = { ...G, pelvis: [0, 0.565, 0.05], cadera: [0, -82, 0], pecho: [0, -86, 0], cabeza: [0, -72, 0], pie_l: pisa(0.25, 0.50, 14), pie_r: pisa(-0.25, 0.50, -14) };
const EN_EL_PECHO = { ...TUMBADO, ...manos('p', [0.36, 0.17, 0.17], [0.9, -0.5, -1]) }, ESTIRADO = { ...TUMBADO, ...manos('p', [0.23, 0.23, 0.62], [1, -0.4, -0.3]) };

const CADERA_ABAJO = { ...G, pelvis: [0, 0.235, -0.02], cadera: [0, -44, 0], pecho: [0, -54, 0], cabeza: [0, -18, 0], ...manos('k', [0.30, 0.06, 0.10], [1, -0.2, -0.6]), pie_l: pisa(0.19, 0.60, 12), pie_r: pisa(-0.19, 0.60, -12) };
const CADERA_ARRIBA = { ...CADERA_ABAJO, pelvis: [0, 0.525, 0.04], cadera: [0, -90, 0], pecho: [0, -86, 0], cabeza: [0, -48, 0] };

const PASO = { ...DE_PIE, pelvis: [0, 0.50, 0.44], cadera: [0, 2, 0], pecho: [0, 4, 0], pie_l: pisa(0.15, 0.94, 6), pie_r: pisa(-0.15, 0.05, -4, 52) };
const VA = { ...DE_PIE, pelvis: [0, 0.80, 0.20], pie_l: pisa(0.15, 0.62, 8, 4, 0, 0.13), pie_r: pisa(-0.15, 0.05, -6, 26) }, VA_D = { ...VA, pie_l: pisa(0.15, 0.05, 6, 26), pie_r: pisa(-0.15, 0.62, -8, 4, 0, 0.13) };
const PASO_D = { ...PASO, pie_l: pisa(0.15, 0.05, 4, 52), pie_r: pisa(-0.15, 0.94, -6) };

const SUELTO = { ...DE_PIE, ...manos('m', [0.29, 0.93, 0.05], [0.4, 0, -1]) }, APOYA = ['m', [0.23, 0.115, 0.40]];
const EN_EL_SUELO = (codo) => manos(...APOYA, codo);
const AGACHADO = { ...DE_PIE, pelvis: [0, 0.40, -0.10], cadera: [0, 48, 0], pecho: [0, 72, 0], cabeza: [0, 40, 0], ...EN_EL_SUELO([0.6, -0.6, -0.6]), pie_l: pisa(0.17, 0.02, 14, 30), pie_r: pisa(-0.17, 0.02, -14, 30) };
const PLANCHA = { ...AGACHADO, pelvis: [0, 0.50, -0.12], cadera: [0, 74, 0], pecho: [0, 80, 0], cabeza: [0, 58, 0], pie_l: pisa(0.13, -0.99, 0, 72), pie_r: pisa(-0.13, -0.99, 0, 72) };
const PECHO_ABAJO = { ...PLANCHA, pelvis: [0, 0.27, -0.10], cadera: [0, 82, 0], pecho: [0, 86, 0], cabeza: [0, 62, 0], ...EN_EL_SUELO([0.7, -0.5, -0.8]) };
const SALTO = { ...DE_PIE, pelvis: [0, 1.10, 0], cadera: [0, 0, 0], pecho: [0, -3, 0], cabeza: [0, -4, 0], ...manos('p', [0.22, 0.78, 0.03], [1, -0.3, 0.3]), pie_l: pisa(0.15, 0.03, 8, 34, 0, 0.13), pie_r: pisa(-0.15, 0.03, -8, 34, 0, 0.13) };
const CAE = { ...SUELTO, pelvis: [0, 0.80, -0.08], cadera: [0, 14, 0], pecho: [0, 18, 0], ...manos('m', [0.30, 0.95, 0.10], [0.4, 0, -1]) };

const RODILLA_I = { ...DE_PIE, pelvis: [-0.03, 0.945, 0], pecho: [-8, 4, 0], mano_l: ['p', [0.13, -0.02, 0.10]], mano_r: ['p', [0.08, 0.24, 0.32]], codo_l: [0.5, -0.4, -1], codo_r: [0.5, -1, -0.2], pie_l: aire(0.12, 0.53, 0.28, { flex: 0 }), pie_r: pisa(-0.12, 0.05, -5, 16) };
const RODILLA_D = { ...DE_PIE, pelvis: [0.03, 0.945, 0], pecho: [8, 4, 0], mano_r: ['p', [0.13, -0.02, 0.10]], mano_l: ['p', [0.08, 0.24, 0.32]], codo_r: [0.5, -0.4, -1], codo_l: [0.5, -1, -0.2], pie_r: aire(-0.12, 0.53, 0.28, { flex: 0 }), pie_l: pisa(0.12, 0.05, 5, 16) };

const FIRME = { ...DE_PIE, pelvis: [0, 0.86, -0.08], cadera: [0, 8, 0], pecho: [0, 6, 0], pie_l: pisa(0.20, 0.05, 12), pie_r: pisa(-0.20, 0.05, -12) };
const TIRA_LARGO = { ...FIRME, pecho: [0, 9, 0], ...manos('m', [0.13, 1.18, 0.44], [0.5, -1, 0]) }, TIRA_ATRAS = { ...FIRME, pecho: [0, 1, 0], ...manos('m', [0.25, 1.08, 0.08], [0.35, -0.2, -1]) };

const SEPARADO = { pie_l: pisa(0.27, 0.05, 18), pie_r: pisa(-0.27, 0.05, -18) }, JUNTAS = (y, z) => manos('m', [0.036, y, z], [0.8, -0.6, 0]);
const ATRAS = { ...DE_PIE, ...SEPARADO, pelvis: [0, 0.80, -0.24], cadera: [0, 48, 0], pecho: [0, 60, 0], cabeza: [0, 34, 0], ...JUNTAS(0.62, -0.02) };
const PASA = { ...DE_PIE, ...SEPARADO, pelvis: [0, 0.88, -0.10], cadera: [0, 22, 0], pecho: [0, 28, 0], cabeza: [0, 16, 0], ...JUNTAS(0.86, 0.36) };
const DELANTE = { ...DE_PIE, ...SEPARADO, pelvis: [0, 0.925, 0.02], cadera: [0, -3, 0], pecho: [0, -3, 0], cabeza: [0, 2, 0], ...JUNTAS(1.37, 0.57) };

const AL_PECHO = { ...FIRME, ...manos('m', [0.030, 1.27, 0.24], [0.9, -0.7, 0]) }, FUERA = { ...FIRME, ...manos('m', [0.030, 1.29, 0.51], [0.8, -0.8, 0]) };

export const FUERZA = {
  'press-hombro': { dura: 2.4, mira: 24, hierro: 'mancuernas', pulgar: 'dentro', posturas: [[0, HOMBROS], [0.35, HOMBROS], [0.72, EN_ALTO], [1.05, EN_ALTO], [2.1, HOMBROS]] },
  'press-pecho': { dura: 2.4, mira: 62, hierro: 'mancuernas', pulgar: 'dentro', banco: [0.28, 1.16, -0.36, 0.45], posturas: [[0, EN_EL_PECHO], [0.35, EN_EL_PECHO], [0.72, ESTIRADO], [1.05, ESTIRADO], [2.1, EN_EL_PECHO]] },
  'hip-thrust': { dura: 2.4, mira: 72, hierro: 'barra', pulgar: 'dentro', banco: [1.10, 0.30, -0.47, 0.41], posturas: [[0, CADERA_ABAJO], [0.35, CADERA_ABAJO], [0.75, CADERA_ARRIBA], [1.25, CADERA_ARRIBA], [2.1, CADERA_ABAJO]] },
  'zancada-delante': { dura: 3.6, mira: 60, posturas: [[0, DE_PIE], [0.38, VA], [0.75, PASO], [0.95, PASO], [1.30, VA], [1.65, DE_PIE], [1.80, DE_PIE], [2.18, VA_D], [2.55, PASO_D], [2.75, PASO_D], [3.10, VA_D], [3.45, DE_PIE]] },
  burpees: { dura: 4.2, mira: 66, pulgar: 'dentro', pisadas: true, posturas: [[0, SUELTO], [0.65, AGACHADO], [0.75, AGACHADO], [1.10, PLANCHA], [1.45, PECHO_ABAJO], [1.60, PECHO_ABAJO], [1.95, PLANCHA], [2.30, AGACHADO], [2.45, AGACHADO], [2.95, SALTO], [3.30, CAE], [3.85, SUELTO]] },
  'rodillas-arriba': { dura: 0.84, mira: 48, posturas: [[0.10, RODILLA_I], [0.18, RODILLA_I], [0.52, RODILLA_D], [0.60, RODILLA_D]] },
  'remo-goma': { dura: 2.2, mira: 58, hierro: 'gomas', pulgar: 'arriba', ancla: [0, 1.20, 2.4], posturas: [[0, TIRA_LARGO], [0.30, TIRA_LARGO], [0.75, TIRA_ATRAS], [1.15, TIRA_ATRAS], [1.9, TIRA_LARGO]] },
  swing: { dura: 1.7, mira: 66, hierro: 'pesa', pulgar: 'dentro', posturas: [[0, DELANTE], [0.10, DELANTE], [0.48, PASA], [0.80, ATRAS], [0.88, ATRAS], [1.18, PASA], [1.58, DELANTE]] },
  pallof: { dura: 2, mira: 30, hierro: 'goma', pulgar: 'arriba', ancla: [-2.4, 1.24, 0.24], posturas: [[0, AL_PECHO], [0.35, AL_PECHO], [0.62, FUERA], [1.10, FUERA], [1.75, AL_PECHO]] },
};
