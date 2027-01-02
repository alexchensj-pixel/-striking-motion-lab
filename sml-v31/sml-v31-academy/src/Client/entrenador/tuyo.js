// LO QUE HACES TÚ, visto de lado: el muñeco que pega el combo antes de que te toque.
// Las posturas son las de los muñecos de las lecciones (scripts/muneco/tecnicas.py), medidas en los vídeos del entrenador. Aquí se encadenan, y cada golpe llega de verdad a su manopla.
// Ejes de quien pega: x hacia su izquierda, y hacia arriba, z hacia el entrenador. En metros, grados y segundos.
import { Vector3 } from 'three';
import { PIEZA } from './combos.js';
import { BARRIGA, ejes, enElCuerpo, ESCUDO, PISA, postura, repeticion } from './guion.js';

export const LEJOS = 1.62; // lo que hay entre los dos al empezar
const V = (v) => new Vector3(...v), suave = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const pisa = (x, z, gira, talon = 0, ladea = 0, alto = 0) => ['s', [x, z], gira, talon, ladea, alto], aire = (x, y, z, mas) => ['a', 'm', [x, y, z], mas];

// La mano en la oreja ('o'): el guante la tapa y el codo cae. La del hombro que va delante queda unos centímetros más adelantada, que es donde llega sin levantar el codo.
const ATRAS = [0.136, -0.122, 0.070], DELANTE = [0.078, -0.090, 0.118];
const enLaOreja = (P, mas = { l: 0, r: 0 }) => { for (const [l, s] of [['l', -1], ['r', 1]]) { const k = suave(s * (P.pecho[0] - P.cabeza[0]) / 36), v = ATRAS.map((x, i) => x + (DELANTE[i] - x) * k + (i === 2 ? mas[l] : 0)); P[`mano_${l}`] = P[`mano_${l}`].map((e) => (e[1] === 'o' ? [e[0], 'c', v] : e)); } return P; };
const pesaOreja = (P, l) => Math.min(1, Math.max(0, P[`mano_${l}`].reduce((t, [w, desde]) => t + (desde === 'o' ? w : 0), 0)));
const LIBRE = 0.145; // si el hombro sube hasta la oreja, la mano se aparta hacia delante: el brazo no se dobla más que esto
// La guardia: las dos manos en las orejas, con el codo abajo.
const G = {
  pelvis: [-0.02, 0.898, -0.17], cadera: [-36, 3, -2], pecho: [-32, 5, -3], cabeza: [-6, 10, 0], mano_l: ['o'], mano_r: ['o'], codo_l: [-0.13, -0.64, 0.76], codo_r: [0.05, -0.80, 0.60], pron_l: 12, pron_r: 8, encoge_l: -8, encoge_r: 0, // el hombro de delante, suelto: así el codo cae
  pie_l: pisa(0.10, 0.27, -4), pie_r: pisa(-0.15, -0.29, -48, 9),
};
const CANALES = Object.keys(G), TRONCO = new Set(['pelvis', 'cadera', 'pecho', 'cabeza']), PL = G.pie_l, PR = G.pie_r;
// La misma postura vista en un espejo: para lo que se hace con la otra pierna.
const alReves = (canal, v) => (canal === 'pelvis' ? [-v[0], v[1], v[2]] : ['cadera', 'pecho', 'cabeza'].includes(canal) ? [-v[0], v[1], -v[2]] : canal.startsWith('mano') ? (v[0] === 'm' ? ['m', [-v[1][0], v[1][1], v[1][2]]] : v) : canal.startsWith('pie') ? (v[0] === 's' ? pisa(-v[1][0], v[1][1], -v[2], v[3], v[4], v[5]) : ['a', v[1], v[1] === 'm' ? [-v[2][0], v[2][1], v[2][2]] : v[2], v[3]]) : v);
const otroLado = (claves) => Object.fromEntries(Object.entries(claves).map(([c, k]) => [c.replace(/_([lr])$/, (_, l) => (l === 'l' ? '_r' : '_l')), k.map(([t, v, p]) => [t, alReves(c, v), p])]));

// CADA MOVIMIENTO: por canal, [cuándo, cómo], contando desde que llega el golpe. «pasa»: la mano no se para ahí.
const quieto = (v, a, b) => [[a, v], [b, v]];
const MEDIO = { l: [['w', [-0.05, 0.045, 0.30]], 0.48], r: [['w', [-0.045, 0.03, 0.31]], 0.45] }; // el puño va recto, con el codo por debajo
function recto(l, meta, sale = -0.30, vuelve = 0.36) {
  const [medio, k] = MEDIO[l], espera = 0.03, va = (x) => sale - sale * x, de = (x) => espera + (vuelve - espera) * x, bajo = [0.10, -1, 0], medioLado = [0.30, -1, 0], arriba = [0.95, -0.55, 0];
  return {
    [`mano_${l}`]: [[sale, G[`mano_${l}`]], [va(k), medio, 'pasa'], ...quieto(meta, 0, espera), [de(1 - k), medio, 'pasa'], [vuelve, G[`mano_${l}`]]],
    [`codo_${l}`]: [[sale, G[`codo_${l}`]], [va(0.36), bajo], [va(0.67), medioLado], ...quieto(arriba, 0, espera), [de(0.33), medioLado], [de(0.64), bajo], [vuelve, G[`codo_${l}`]]],
    [`pron_${l}`]: [[sale * 0.7, G[`pron_${l}`]], ...quieto(62, 0, espera), [vuelve * 0.9, G[`pron_${l}`]]], [`encoge_${l}`]: [[sale * 0.9, G[`encoge_${l}`]], ...quieto(8, 0, espera), [vuelve * 0.8, G[`encoge_${l}`]]],
  };
}
const BAJO = { pelvis: [-0.030, 0.742, -0.175], cadera: [-40, 5, -6], pecho: [-40, 13, -22], cabeza: [-2, 12, -10], pie_r: pisa(-0.15, -0.29, -42, 24) }; // lo más bajo de la esquiva a la derecha
const BAJO_I = { pelvis: [0.030, 0.745, -0.115], cadera: [-25, 6, 6], pecho: [-24, 14, 21], cabeza: [-8, 12, 10], pie_r: pisa(-0.15, -0.29, -44, 26) };
const FRENTE = [0.55, -0.8, 0.2]; // el codo de la mano que se estira hacia él en la patada y en la rodilla
const MIDDLE = {
  pelvis: [[-0.60, [0.02, 0.895, -0.02]], [-0.34, [0.075, 0.945, 0.16]], ...quieto([0.10, 0.985, 0.34], 0, 0.07), [0.38, [0.06, 0.930, 0.13]]], cadera: [[-0.54, [-32, 2, -1]], ...quieto([90, -22, 14], 0, 0.07), [0.42, [8, -4, 2]]], pecho: [[-0.50, [-42, 4, -2]], ...quieto([72, -36, 14], 0, 0.07), [0.46, [-14, -2, 0]]], cabeza: quieto([2, 8, 4], 0, 0.10),
  pie_l: [[-0.44, pisa(0.13, 0.38, 8)], [-0.32, pisa(0.13, 0.38, 24, 34)], ...quieto(pisa(0.13, 0.38, 136, 32), 0, 0.07), [0.40, pisa(0.13, 0.38, 24, 16)], [0.56, pisa(0.13, 0.38, 4)]],
  pie_r: [[-0.46, pisa(-0.15, -0.27, -40, 38)], [-0.32, aire(-0.22, 0.37, 0.12, { flex: 34, polo: [0.4, 0.2, 1] })], [-0.18, aire(-0.12, 0.66, 0.44, { flex: 38, polo: [0.6, 0.35, 1] })], ...quieto(aire(0.25, 1.195, 1.30, { flex: 46, polo: [0.7, 0.75, 0.3] }), 0, 0.06), [0.24, aire(0.06, 0.66, 0.92, { flex: 34, polo: [0.5, 0.5, 0.8] })], [0.42, aire(-0.16, 0.30, 0.20, { flex: 26, polo: [0.4, 0.2, 1] })], [0.64, PR]],
  mano_r: [[-0.42, ['c', [0.06, -0.06, 0.24]]], ...quieto(['w', [0.07, -0.05, 0.42]], 0, 0.08), [0.48, G.mano_r]], codo_r: [[-0.42, [0.7, -0.8, 0]], ...quieto(FRENTE, 0, 0.08), [0.48, G.codo_r]],
};
const HACE = {
  1: () => ({ pelvis: [[-0.30, [-0.02, 0.888, -0.185]], ...quieto([-0.02, 0.886, -0.055], 0, 0.04)], cadera: [[-0.30, [-38, 3, -2]], ...quieto([-46, 4, -1], 0, 0.04)], pecho: [[-0.28, [-38, 6, -2]], ...quieto([-58, 6, 0], 0.01, 0.05)], cabeza: quieto([-8, 13, 0], 0.01, 0.05), ...recto('l', ['m', [0.02, 1.475, 0.755]]), pie_r: [[-0.26, pisa(-0.15, -0.29, -46, 12)], ...quieto(pisa(-0.15, -0.29, -42, 20), 0.01, 0.05)] }),
  2: () => ({ pelvis: quieto([0.005, 0.874, -0.03], 0, 0.04), cadera: quieto([24, 5, 0], -0.02, 0.04), pecho: quieto([48, 7, 2], 0, 0.04), cabeza: quieto([2, 13, 0], 0, 0.04), ...recto('r', ['m', [-0.03, 1.455, 0.85]], -0.34), pie_r: quieto(pisa(-0.15, -0.29, 6, 58), -0.02, 0.05) }),
  3: (antes) => ({
    pelvis: [[-0.22, [0.02, 0.878, -0.08]], ...quieto([-0.03, 0.888, -0.165], 0, 0.07)], cadera: [...(antes ? [] : [[-0.34, [-26, 4, 0]]]), ...quieto([-82, 2, -3], -0.02, 0.07)], pecho: [...(antes ? [] : [[-0.32, [-22, 6, 2]]]), ...quieto([-97, 4, -4], 0, 0.07)], cabeza: quieto([-10, 12, 0], 0, 0.07),
    mano_l: [[-0.42, ['c', [0.105, -0.160, 0.150]]], [-0.21, ['m', [0.235, 1.42, 0.27]]], ...quieto(['m', [0.035, 1.455, 0.425]], 0, 0.06), [0.42, G.mano_l]], codo_l: [[-0.42, [0.6, -1, 0]], [-0.23, [0.5, -0.25, -1]], ...quieto([0.05, 0.06, -1], 0, 0.06), [0.42, G.codo_l]], pron_l: [[-0.24, 8], ...quieto(4, 0, 0.06), [0.42, 12]],
    pie_l: [[-0.40, pisa(0.10, 0.27, -4, 3)], ...quieto(pisa(0.10, 0.27, -74, 52), -0.02, 0.07), [0.42, PL]], pie_r: quieto(pisa(-0.15, -0.29, -58, 3), 0, 0.07),
  }),
  crd: (antes) => ({ // el de atrás: gira la cadera y el brazo acompaña
    pelvis: quieto([0.005, 0.876, -0.05], 0, 0.07), cadera: [...(antes ? [[-0.34, [-46, 4, -3]]] : []), ...quieto([30, 3, 2], -0.02, 0.07)], pecho: [...(antes ? [[-0.32, [-54, 7, -6]]] : []), ...quieto([62, 5, 4], 0, 0.07)], cabeza: quieto([6, 12, 0], 0, 0.07),
    mano_r: [[-0.42, ['c', [0.115, -0.160, 0.110]]], [-0.21, ['m', [-0.270, 1.42, 0.20]]], ...quieto(['m', [-0.030, 1.455, 0.440]], 0, 0.06), [0.42, G.mano_r]], codo_r: [[-0.42, [0.6, -1, 0]], [-0.23, [0.7, -0.25, -0.8]], ...quieto([0.35, 0.05, -1], 0, 0.06), [0.42, G.codo_r]], pron_r: [[-0.24, 8], ...quieto(4, 0, 0.06), [0.42, 8]],
    pie_r: quieto(pisa(-0.15, -0.29, 8, 60), -0.02, 0.07),
  }),
  up: () => ({
    pelvis: [[-0.27, [-0.05, 0.838, -0.175]], ...quieto([0, 0.905, -0.05], 0, 0.06)], cadera: [[-0.28, [-44, 5, -5]], ...quieto([20, -2, 0], -0.02, 0.06)], pecho: [[-0.26, [-52, 10, -11]], ...quieto([38, -3, 2], 0, 0.06)], cabeza: [[-0.26, [-6, 12, -3]], ...quieto([0, 8, 0], 0, 0.06)],
    mano_r: [[-0.48, G.mano_r], ...quieto(['p', [0.150, 0.035, 0.285]], -0.27, -0.23), ...quieto(['m', [-0.055, 1.455, 0.335]], 0, 0.05), [0.42, G.mano_r]], codo_r: [[-0.48, G.codo_r], ...quieto([0.30, -1, -0.7], -0.27, -0.23), ...quieto([0.12, -1, 0.35], 0, 0.05), [0.42, G.codo_r]], pron_r: [[-0.48, 8], ...quieto(-50, -0.27, -0.23), ...quieto(-78, 0, 0.05), [0.42, 8]],
    pie_r: [[-0.28, pisa(-0.15, -0.29, -46, 6)], ...quieto(pisa(-0.15, -0.29, -8, 40), -0.02, 0.06)],
  }),
  upi: () => ({
    pelvis: [[-0.27, [0.035, 0.842, -0.130]], ...quieto([-0.02, 0.905, -0.10], 0, 0.06)], cadera: [[-0.28, [-20, 5, 5]], ...quieto([-66, 0, -2], -0.02, 0.06)], pecho: [[-0.26, [-14, 10, 10]], ...quieto([-78, -2, -3], 0, 0.06)], cabeza: [[-0.26, [-6, 12, 3]], ...quieto([-8, 8, 0], 0, 0.06)],
    mano_l: [[-0.48, G.mano_l], ...quieto(['p', [0.150, 0.035, 0.285]], -0.27, -0.23), ...quieto(['m', [0.030, 1.455, 0.400]], 0, 0.05), [0.42, G.mano_l]], codo_l: [[-0.48, G.codo_l], ...quieto([0.30, -1, -0.7], -0.27, -0.23), ...quieto([0.12, -1, 0.35], 0, 0.05), [0.42, G.codo_l]], pron_l: [[-0.48, 12], ...quieto(-50, -0.27, -0.23), ...quieto(-78, 0, 0.05), [0.42, 12]],
    pie_l: [[-0.30, pisa(0.10, 0.27, -2, 2)], ...quieto(pisa(0.10, 0.27, -42, 34), -0.02, 0.06), [0.42, PL]],
  }),
  teep: () => ({
    pelvis: [...quieto([-0.095, 0.942, -0.30], -0.32, -0.24), ...quieto([-0.075, 0.938, -0.075], 0, 0.08), [0.34, [-0.09, 0.938, -0.27]]], cadera: [...quieto([-28, -6, -2], -0.34, -0.24), ...quieto([-10, -34, -2], 0, 0.08), [0.34, [-28, -8, -2]]], pecho: [...quieto([-34, -8, -3], -0.34, -0.24), ...quieto([-26, -50, -3], 0, 0.08), [0.34, [-34, -12, -3]]], cabeza: [[-0.30, [-4, 8, 0]], ...quieto([-4, 4, 0], 0, 0.08)],
    pie_r: [[-0.50, pisa(-0.15, -0.29, -50, 3)], ...quieto(pisa(-0.15, -0.29, -56, 10), 0, 0.08)], pie_l: [[-0.56, pisa(0.10, 0.27, -4, 16)], ...quieto(aire(0.055, 0.525, 0.135, { flex: 26, polo: [0.05, 0.5, 1] }), -0.30, -0.24), ...quieto(aire(0, 1.0, 0.83, { flex: 10, dedos: -24, polo: [0.05, 0.6, 1] }), 0, 0.07), [0.34, aire(0.055, 0.560, 0.150, { flex: 22, polo: [0.05, 0.5, 1] })], [0.62, PL]],
    mano_l: [[-0.24, G.mano_l], ...quieto(['m', [0.215, 1.13, 0.11]], 0, 0.08), [0.40, G.mano_l]], codo_l: [[-0.24, G.codo_l], ...quieto([0.7, -0.4, -0.8], 0, 0.08), [0.40, G.codo_l]], pron_l: [[-0.24, 12], ...quieto(45, 0, 0.08), [0.40, 12]],
  }),
  low: () => ({
    pelvis: [[-0.62, [-0.03, 0.892, -0.18]], [-0.34, [0.14, 0.868, 0.13]], ...quieto([0.24, 0.838, 0.27], 0, 0.08), [0.40, [0.17, 0.875, 0.17]]], cadera: [[-0.56, [-38, 3, -2]], [-0.34, [-18, 3, 2]], ...quieto([74, -4, 9], 0, 0.08), [0.44, [4, 0, 2]]], pecho: [[-0.56, [-44, 6, -3]], [-0.32, [-20, 6, 2]], ...quieto([46, -2, 13], 0, 0.08), [0.48, [-10, 4, 2]]], cabeza: quieto([-2, 10, 0], 0, 0.1),
    pie_l: [[-0.40, pisa(0.36, 0.51, 50)], [-0.28, pisa(0.36, 0.51, 58, 4)], ...quieto(pisa(0.36, 0.51, 82, 10), 0, 0.08), [0.38, pisa(0.36, 0.51, 46, 4)], [0.56, pisa(0.36, 0.51, 34, 2)]],
    pie_r: [[-0.38, pisa(-0.13, -0.24, -34, 38)], [-0.21, aire(-0.22, 0.34, 0.04, { flex: 30, polo: [0.6, 0.1, 1] })], ...quieto(aire(0.20, 0.47, 1.10, { flex: 46, polo: [0.2, 0.25, 1] }), 0, 0.06), [0.32, aire(-0.14, 0.30, 0.22, { flex: 26, polo: [0.4, 0.1, 1] })], [0.56, pisa(-0.10, -0.16, -38, 14)]],
    mano_r: [[-0.58, G.mano_r], [-0.32, ['c', [-0.06, -0.10, 0.26]]], ...quieto(['p', [0.62, -0.02, 0.16]], 0, 0.08), [0.46, G.mano_r]], codo_r: [[-0.58, G.codo_r], [-0.32, [0.8, -0.6, 0.2]], ...quieto([0.4, -0.7, -0.7], 0, 0.08), [0.46, G.codo_r]],
  }),
  mid: () => MIDDLE,
  dev: () => { // la otra pierna: el pie que ha bloqueado baja atrás, patea, y al bajar se queda delante; el de apoyo vuelve a su sitio
    const m = otroLado(MIDDLE); return { ...m, pie_l: [[-0.54, pisa(0.15, -0.27, 40, 20)], ...m.pie_l.slice(1, 5), [0.24, aire(-0.02, 0.62, 0.86, { flex: 34, polo: [0.4, 0.5, 0.9] })], [0.48, PL]], pie_r: [...m.pie_r.slice(0, 4), [0.50, pisa(-0.13, 0.38, -40, 12)], [0.78, PR]] };
  },
  rod: () => ({
    pelvis: [[-0.52, [-0.01, 0.898, 0.02]], ...quieto([0.05, 0.985, 0.52], 0, 0.08), [0.42, [0.03, 0.935, 0.22]]], cadera: [[-0.50, [-32, 2, -1]], ...quieto([20, -30, 3], 0, 0.08), [0.44, [-20, -4, 0]]], pecho: [[-0.50, [-40, 4, -2]], ...quieto([12, -38, 3], 0, 0.08), [0.48, [-30, -4, 0]]], cabeza: quieto([0, 5, 0], 0, 0.1),
    pie_l: [[-0.50, pisa(0.10, 0.43, 0, 2)], [-0.32, pisa(0.10, 0.43, 10, 16)], ...quieto(pisa(0.10, 0.43, 42, 26), 0, 0.08), [0.42, pisa(0.10, 0.43, 6, 6)]],
    pie_r: [[-0.46, pisa(-0.15, -0.26, -38, 40)], [-0.24, aire(-0.10, 0.52, 0.03, { flex: 36, polo: [0.1, 0.2, 1] })], ...quieto(aire(-0.05, 0.745, 0.655, { flex: 44, polo: [0.05, 0, 1] }), 0, 0.07), [0.30, aire(-0.10, 0.50, 0.12, { flex: 34, polo: [0.1, 0.2, 1] })], [0.58, PR]],
    mano_r: [[-0.42, ['c', [0.06, -0.06, 0.24]]], ...quieto(['w', [0.07, 0, 0.42]], 0, 0.08), [0.46, G.mano_r]], codo_r: [[-0.42, [0.7, -0.8, 0]], ...quieto(FRENTE, 0, 0.08), [0.46, G.codo_r]],
  }),
  esd: () => Object.fromEntries(Object.entries(BAJO).map(([c, v]) => [c, [[-0.36, G[c]], ...quieto(v, -0.02, 0.12)]])), esi: () => Object.fromEntries(Object.entries(BAJO_I).map(([c, v]) => [c, [[-0.36, G[c]], ...quieto(v, -0.02, 0.12)]])),
  mld: () => ({ // baja recto por el lado de su mano, cruza por debajo y sube en el otro
    pelvis: [[-0.30, [0.035, 0.868, -0.165]], ...quieto([-0.022, 0.648, -0.215], 0, 0.05), ...quieto([-0.075, 0.852, -0.175], 0.36, 0.42)], cadera: [[-0.30, [-34, 4, 3]], ...quieto([-38, 18, -1], 0, 0.05), ...quieto([-42, 4, -5], 0.36, 0.42)], pecho: [[-0.30, [-32, 7, 7]], ...quieto([-41, 37, -1], 0, 0.05), ...quieto([-50, 8, -14], 0.36, 0.42)], cabeza: [[-0.30, [-6, 10, 3]], ...quieto([-5, 14, 0], 0, 0.05), ...quieto([-4, 11, -6], 0.36, 0.42)],
    pie_r: [[-0.34, PR], ...quieto(pisa(-0.15, -0.29, -44, 30), 0, 0.05), ...quieto(pisa(-0.15, -0.29, -46, 13), 0.36, 0.42)],
  }),
  blo: () => ({
    pelvis: [[-0.38, [-0.08, 0.900, -0.22]], ...quieto([-0.105, 0.922, -0.245], -0.03, 0.12)], cadera: quieto([-22, -3, -3], -0.03, 0.12), pecho: quieto([-30, 5, -1], -0.02, 0.12), pie_r: [[-0.38, pisa(-0.15, -0.29, -50, 4)], ...quieto(pisa(-0.15, -0.29, -52, 8), -0.03, 0.12)], pie_l: [[-0.34, pisa(0.10, 0.27, -4, 16)], ...quieto(aire(0.235, 0.715, 0.070, { flex: 10, polo: [0.55, 0.6, 1] }), -0.04, 0.12), [0.40, PL]],
  }),
  piv: () => ({ pelvis: [[-0.26, G.pelvis], ...quieto([-0.02, 0.886, -0.16], -0.06, 0.02)], pie_l: [[-0.26, PL], [-0.04, pisa(0.10, 0.27, -4, 16)], [0.17, PL]], pie_r: [[-0.24, PR], [-0.13, pisa(-0.15, -0.29, -48, 4, 0, 0.045)], [0.06, pisa(-0.15, -0.29, -48, 4, 0, 0.045)], [0.17, PR]] }), // gira sobre la punta del pie de delante; el de atrás se levanta y le sigue
};

// DE LAS CLAVES AL MOVIMIENTO. La misma curva que los muñecos de las lecciones: en cada clave se para, y si va seguida en la misma dirección, pasa sin pararse.
const busca = (ts, t) => { let i = 0; while (i < ts.length - 2 && ts[i + 1] <= t) i += 1; return i; };
function curva(claves) {
  const ts = claves.map((c) => c[0]), vs = claves.map((c) => [].concat(c[1])), n = ts.length, m = vs.map((v) => v.map(() => 0)), d = vs.slice(1).map((v, i) => v.map((x, k) => (x - vs[i][k]) / (ts[i + 1] - ts[i])));
  for (let i = 1; i < n - 1; i += 1) { const a = ts[i] - ts[i - 1], b = ts[i + 1] - ts[i], p = 2 * b + a, q = b + 2 * a; m[i] = d[i].map((y, k) => { const x = d[i - 1][k]; return x * y > 0 ? (p + q) / (p / x + q / y) : 0; }); }
  return (t) => { if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1]; const i = busca(ts, t), h = ts[i + 1] - ts[i], x = (t - ts[i]) / h, x2 = x * x, x3 = x2 * x; return vs[i].map((v, k) => (2 * x3 - 3 * x2 + 1) * v + (x3 - 2 * x2 + x) * h * m[i][k] + (3 * x2 - 2 * x3) * vs[i + 1][k] + (x3 - x2) * h * m[i + 1][k]); };
}
// Las manos y los pies en el aire: cuánto pesa cada clave. Cada una puede estar medida desde un sitio distinto del cuerpo.
function pesos(claves) {
  const ts = claves.map((c) => c[0]), n = ts.length, va = claves.map((c, j) => (c[2] && j && j < n - 1 ? 6 * ((ts[j] - ts[j - 1]) / (ts[j + 1] - ts[j - 1])) * ((ts[j + 1] - ts[j]) / (ts[j + 1] - ts[j - 1])) / (ts[j + 1] - ts[j - 1]) : 0));
  return (t) => {
    if (n === 1 || t <= ts[0]) return [[1, ...claves[0][1]]]; if (t >= ts[n - 1]) return [[1, ...claves[n - 1][1]]]; const i = busca(ts, t), h = ts[i + 1] - ts[i], k = (t - ts[i]) / h, w = new Map(), pon = (j, x) => { if (x) w.set(j, (w.get(j) || 0) + x); };
    pon(i, (1 + 2 * k) * (1 - k) ** 2); pon(i + 1, k * k * (3 - 2 * k)); const a = k * (1 - k) ** 2 * h * va[i], b = k * k * (k - 1) * h * va[i + 1]; if (a) { pon(i + 1, a); pon(i - 1, -a); } if (b) { pon(i + 2, b); pon(i, -b); }
    return [...w].filter(([, x]) => Math.abs(x) > 1e-6).map(([j, x]) => [x, ...claves[j][1]]);
  };
}
// Los pies: seguidos en el suelo, de paso en paso; si uno de los dos está en el aire, se mezclan.
function pies(claves) {
  const ts = claves.map((c) => c[0]), mezcla = pesos(claves), tramos = []; let de = 0; for (let i = 1; i <= claves.length; i += 1) if (i === claves.length || claves[i][1][0] !== 's' || claves[i - 1][1][0] !== 's') { if (claves[de][1][0] === 's') tramos.push([de, i - 1, curva(claves.slice(de, i).map(([t, [, [x, z], ...f]]) => [t, [x, z, ...f]]))]); de = i; }
  return (t) => { const i = ts.length > 1 ? busca(ts, t) : 0, tr = tramos.find(([a, b]) => (t <= ts[0] ? a === 0 : t >= ts[ts.length - 1] ? b === ts.length - 1 : a <= i && b >= i + 1)); if (!tr) return mezcla(t); const [x, z, ...f] = tr[2](t); return [[1, 's', [x, z], ...f]]; };
}
// `puntas`: los extremos no se mueven de donde están.
const alisa = (lista, lado, puntas = false) => lista.map((_, i) => { const n = puntas ? Math.min(lado, i, lista.length - 1 - i) : lado; let x = 0, todo = 0; for (let j = -n; j <= n; j += 1) { const k = Math.exp(-((2.4 * j / Math.max(1, n)) ** 2) / 2); todo += k; x += k * lista[Math.min(lista.length - 1, Math.max(0, i + j))]; } return x / todo; });

// EL CODO. Con la mano en la oreja, la muñeca queda casi encima del hombro, y ahí el codo puede caer a cualquier lado de golpe.
// Por eso se mira antes el combo entero y se elige el camino: abajo, por delante del cuerpo y sin saltos. En los golpes manda la postura de la lección.
const CADA = 1 / 40, GIROS = 40, SENO = Array.from({ length: GIROS }, (_, g) => Math.sin(g / GIROS * 2 * Math.PI)), COSENO = SENO.map((_, g) => Math.cos(g / GIROS * 2 * Math.PI));
function caminoDelCodo(tuya, desde, dura, resuelve) {
  const n = Math.ceil((dura - desde) / CADA) + 2, sale = {}, sueltos = Array.from({ length: n }, (_, i) => tuya(desde + i * CADA)), aparta = { l: [], r: [] };
  for (const P of sueltos) { const S = resuelve(enLaOreja({ ...P })), f = V([0, 0, 1]).applyQuaternion(S.head.q); for (const l of ['l', 'r']) { const d = S[`hand_${l}`].p.clone().sub(S[`upperarm_${l}`].p), a = d.dot(f), q = a * a - d.lengthSq() + LIBRE * LIBRE; aparta[l].push(pesaOreja(P, l) > 0.02 && d.length() < LIBRE && q > 0 ? Math.max(0, Math.sqrt(q) - a) : 0); } }
  for (const l of ['l', 'r']) aparta[l] = alisa(aparta[l], 4); const cuerpos = sueltos.map((P, i) => [resuelve(enLaOreja({ ...P }, { l: aparta.l[i], r: aparta.r[i] })), P]);
  for (const l of ['l', 'r']) {
    const s = l === 'l' ? 1 : -1, visto = [], sitios = []; let c = V([0, 1, 0]);
    const coste = cuerpos.map(([S, P]) => { // por dónde puede andar el codo sin mover la mano: una vuelta entera alrededor de la línea del hombro a la muñeca
      const h = S[`upperarm_${l}`].p, e = S[`lowerarm_${l}`].p.clone().sub(h), brazo = S[`hand_${l}`].p.clone().sub(h), lejos = brazo.length(), k = brazo.normalize(), largo = S[`hand_${l}`].p.distanceTo(S[`lowerarm_${l}`].p), medio = e.dot(k), radio = Math.sqrt(Math.max(0, e.lengthSq() - medio * medio)), pecho = S.spine_03.q.clone().invert();
      c = c.clone().addScaledVector(k, -c.dot(k)).normalize(); const b = k.clone().cross(c), suyo = Math.atan2(e.dot(b), e.dot(c)), [kp, cp, bp] = [k, c, b].map((v) => v.clone().applyQuaternion(pecho)); visto.push([c, b]);
      const oreja = pesaOreja(P, l), fila = [], lado = V([s, 0, 0]).applyQuaternion(S.head.q), cara = S[`hand_${l}`].p.clone().sub(S.head.p).dot(lado); // cuánto manda la oreja; si no, la postura de la lección
      sitios.push(SENO.map((se, g) => {
        const co = COSENO[g], en = (q) => k[q] * medio + radio * (co * c[q] + se * b[q]), x = (kp.x * medio + radio * (co * cp.x + se * bp.x)) * s, z = kp.z * medio + radio * (co * cp.z + se * bp.z), y = en('y');
        const guante = cara + 0.09 * ((k.x * lejos - en('x')) * lado.x + (k.y * lejos - y) * lado.y + (k.z * lejos - en('z')) * lado.z) / largo; // a qué distancia del centro de la cabeza queda el guante
        fila.push(oreja * (y - 0.15 * z + 1.6 * Math.max(0, 0.02 - z) + 0.6 * Math.max(0, x - 0.10) + 1.6 * Math.max(0, -x - 0.06) + 3 * Math.max(0, 0.115 - guante)) / 0.28 + (1 - oreja) * 2 * (1 - co * Math.cos(suyo) - se * Math.sin(suyo))); return [en('x'), y, en('z')];
      })); return fila;
    });
    for (const i of [0, n - 1]) { const g = coste[i].indexOf(Math.min(...coste[i])); coste[i] = coste[i].map((v, j) => (j === g ? v : v + 1e3)); } // empieza y acaba en la misma guardia
    // el camino más barato de principio a fin: ni malas posturas ni prisas
    let mejor = coste[0].slice(); const viene = [];
    for (let i = 1; i < n; i += 1) {
      const fila = [], de = []; for (let g = 0; g < GIROS; g += 1) { const [x, y, z] = sitios[i][g]; let v = Infinity, j = 0; for (let q = -6; q <= 6; q += 1) { const o = (g + q + GIROS) % GIROS, a = sitios[i - 1][o], w = mejor[o] + 40 * ((x - a[0]) ** 2 + (y - a[1]) ** 2 + (z - a[2]) ** 2); if (w < v) { v = w; j = q; } } fila.push(v + coste[i][g]); de.push(j); } mejor = fila; viene.push(de);
    }
    let g = mejor.indexOf(Math.min(...mejor)); const hacia = Array(n); for (let i = n - 1; i >= 0; i -= 1) { const [c_, b_] = visto[i]; hacia[i] = c_.clone().multiplyScalar(COSENO[g]).addScaledVector(b_, SENO[g]); if (i) g = (g + viene[i - 1][g] + GIROS) % GIROS; }
    for (let i = n - 1, k; (k = suave(1 - (n - 1 - i) / 12)) > 0 && i > 0; i -= 1) hacia[i].lerp(hacia[0], k); // y acaba con el codo exactamente donde lo tenía al empezar
    const [x, y, z] = ['x', 'y', 'z'].map((q) => alisa(hacia.map((v) => v[q]), 4)); sale[l] = hacia.map((_, i) => { const v = V([x[i], y[i], z[i]]).applyQuaternion(cuerpos[i][0].spine_03.q.clone().invert()); return [v.x * s, v.y, v.z]; });
  }
  return { cuerpos: cuerpos.map(([S]) => S), en: (q) => { const x = Math.min(n - 1.001, Math.max(0, (q - desde) / CADA)), i = Math.floor(x), en_ = (lista) => (Array.isArray(lista[i]) ? lista[i].map((v, j) => v + (lista[i + 1][j] - v) * (x - i)) : lista[i] + (lista[i + 1] - lista[i]) * (x - i)); return enLaOreja({ ...tuya(q), codo_l: en_(sale.l), codo_r: en_(sale.r) }, { l: en_(aparta.l), r: en_(aparta.r) }); } };
}

// Dónde le da cada golpe: qué parte del cuerpo tuyo y en qué manoplas suyas.
const DA = { 1: ['mano', 'l'], 3: ['mano', 'l'], upi: ['mano', 'l'], 2: ['mano', 'r'], crd: ['mano', 'r'], up: ['mano', 'r'], teep: ['planta', 'l'], low: ['espinilla', 'r', 0.76], mid: ['espinilla', 'r'], dev: ['espinilla', 'l'], rod: ['rodilla', 'r'] }; // con la espinilla, a qué altura: de la rodilla (0) al tobillo (1)
const GRUESO = { mano: 0.076, codo: 0.05, espinilla: 0.046, rodilla: 0.062, planta: 0.018 }; // del hueso (o del centro del guante) a lo que toca
const APOYA = { mid: -0.44, dev: -0.44, low: -0.40, rod: -0.50, 3: -0.14, upi: -0.14 }; // cuándo está ya en su sitio nuevo el primer pie; en los demás, a la vez que llega el golpe
// Los sitios donde le das, vistos desde él: el centro de la manopla, el escudo a la altura del muslo o el centro del peto. De cada uno, dónde está y hacia dónde mira.
function dianas({ peto, manos }, s, resuelve) {
  if (peto) { const { p, q } = resuelve(enElCuerpo(s)).spine_01; return [[V(BARRIGA).applyQuaternion(q).add(p), V([0, 0, 1]).applyQuaternion(q)]]; }
  return manos.map((k) => { const { no, ar } = ejes(s.normal[k], s.arriba[k]), n = V(no), c = V(s.mano[k]); return [k === 'l' && s.escudo ? c.addScaledVector(V(ar), ESCUDO.diana).addScaledVector(n, ESCUDO.grueso / 2 + ESCUDO.abomba) : c.addScaledVector(n, 0.03), n]; });
}
const enSitio = (canal, v, z) => (canal === 'pelvis' ? [v[0], v[1], v[2] + z] : v[0] === 's' ? [v[0], [v[1][0], v[1][1] + z], ...v.slice(2)] : v[1] === 'm' ? [v[0], v[1], [v[2][0], v[2][1], v[2][2] + z], v[3]] : v[0] === 'm' ? [v[0], [v[1][0], v[1][1], v[1][2] + z]] : v);

// `rival` y `mas`: en vez del entrenador con manoplas, otra persona que recibe, y golpes que no están en las lecciones (Academy/arsenal).
// El combo entero, con los dos. `resuelve`: el cálculo de cuerpo.js. `centro`: dónde queda el centro del guante desde la muñeca. `ritmo`: 1 es el normal; más, más lento.
export function combina(piezas, { resuelve, centro, ritmo: r = 1, rival, lejos = LEJOS, mas = {} }) {
  const hace = { ...HACE, ...mas.hace }, da = { ...DA, ...mas.da }, el = rival ? rival(piezas, r) : repeticion(piezas, { ritmo: r, lado: true }), pistas = Object.fromEntries(CANALES.map((c) => [c, [[-1, G[c]]]])); let raiz = 0, vuelta = null; // `raiz`: cuánto te has acercado
  // Un golpe sale del anterior: si no da tiempo, el cuerpo no vuelve antes a la guardia. `desde`: cuándo empieza a moverse para el nuevo.
  const junta = (canal, nuevas, desde) => {
    const k = pistas[canal], ultima = k[k.length - 1], brazo = /mano|codo|pron|encoge/.test(canal), enGuardia = (c) => JSON.stringify(c[1]) === JSON.stringify(G[canal]);
    if (brazo && ultima.vuelve && nuevas[1] && enGuardia(ultima) && enGuardia(nuevas[0]) && ultima[0] > nuevas[0][0]) { // todavía está volviendo del golpe anterior: que llegue a la oreja, sin tirones
      const quedo = k.findLast((c) => !c.vuelve)[0], fin = Math.min(ultima[0], nuevas[1][0] - 0.1 * r), cabe = (fin - quedo) / (ultima[0] - quedo); if (cabe > 0.6) { for (const c of k) if (c.vuelve && c[0] > quedo) c[0] = quedo + (c[0] - quedo) * cabe; nuevas = nuevas.slice(1); desde = fin; }
    }
    while (k.length > 1 && k[k.length - 1].vuelve && k[k.length - 1][0] > desde) k.pop();
    const fin = k[k.length - 1], van = nuevas.filter(([t]) => t > fin[0] + 0.03); const tarda = !van.length ? 0 : r * (brazo ? 0.28 : canal === 'pelvis' ? Math.max(0.34, 0.8 * Math.hypot(...van[0][1].map((v, i) => v - fin[1][i]))) : 0.34);
    if (van.length && van[0][0] - fin[0] > tarda + 0.06) k.push([van[0][0] - tarda, fin[1]]); // hasta que le toca, ni la mano se va de la oreja ni el cuerpo se adelanta
    k.push(...van);
  };
  const toca = (S, parte, l, donde = 0.66) => { if (parte === 'mano') return S[`hand_${l}`].p.clone().add(V(centro[`hand_${l}`]).applyQuaternion(S[`hand_${l}`].q)); if (parte === 'codo') return S[`lowerarm_${l}`].p.clone(); if (parte === 'planta') return S[`ball_${l}`].p.clone(); const ro = S[`calf_${l}`].p; return parte === 'rodilla' ? ro.clone() : ro.clone().lerp(S[`foot_${l}`].p, donde); };

  piezas.forEach((x, i) => {
    const golpe = el.golpes[i], { t } = golpe, antes = raiz, claves = structuredClone(hace[x]?.(i ? !['2', 'crd', 'up'].includes(piezas[i - 1]) : true) || {}); let hacia = raiz;
    if (x === 'fuera') hacia = raiz - 0.44; if (x === 'entra') hacia = raiz + 0.26;
    if (da[x]) { // cuánto hay que acercarse, y hacia dónde va la mano o el pie para dar justo en su sitio
      const [parte, l, donde] = da[x], s = !rival && postura(el.en(t), 0), meta = V([0, 0, 0]), n = V([0, 0, 0]), mano = parte === 'mano', codo = parte === 'codo', canal = `${mano ? 'mano' : 'pie'}_${l}`;
      const sitios = rival ? el.diana(i) : dianas(golpe, s, resuelve); for (const [c, h] of sitios) { meta.add(V([-c.x, c.y, lejos - c.z])); n.add(V([-h.x, h.y, -h.z])); } meta.divideScalar(sitios.length); n.normalize(); meta.addScaledVector(n, GRUESO[parte]);
      const P = Object.fromEntries(CANALES.map((c) => { const v = (claves[c]?.find(([q]) => q >= -0.05) || [0, G[c]])[1]; return [c, /mano|pie/.test(c) ? [[1, ...structuredClone(v)]] : structuredClone(v)]; }));
      const mueve = (z) => { for (const c of CANALES) if (/mano|pie/.test(c)) P[c] = [[1, ...enSitio(c, P[c][0].slice(1), z)]]; P.pelvis = enSitio('pelvis', P.pelvis, z); }, error = () => meta.clone().sub(toca(resuelve(enLaOreja({ ...P })), parte, l, donde)), falta = error().z;
      let lean = 0; if (!mano || Math.abs(falta - raiz) > 0.13) hacia = falta; mueve(hacia); if (mano) { lean = Math.max(-0.09, Math.min(0.09, (falta - hacia) * 0.8)); P.pelvis = enSitio('pelvis', P.pelvis, lean); } // con las manos, si falta poco basta con echar el cuerpo; con las piernas, el paso es exacto
      if (codo) { for (let j = 0; j < 6; j += 1) { const f = error().z; mueve(f); hacia += f; } golpe.falla = Math.abs(error().z); } // el codo va pegado al cuerpo: lo que se acerca es el cuerpo
      else { const de = P[canal][0][mano ? 2 : 3], inicio = [...de], h0 = hacia; for (let j = 0; j < 16; j += 1) { const f = error(), p = P[canal][0][mano ? 2 : 3]; if (!mano) resuelve(enLaOreja({ ...P }))[`foot_${l}`].p.toArray().forEach((v, q) => { p[q] = v; }); p[0] += f.x; p[1] += f.y; if (!mano) { mueve(f.z); hacia += f.z; } else if (j < 8) p[2] += f.z; else { P.pelvis = enSitio('pelvis', P.pelvis, f.z); lean += f.z; } }
      const p = P[canal][0][mano ? 2 : 3], va = [p[0] - inicio[0], p[1] - inicio[1], p[2] - inicio[2] - (hacia - h0)]; golpe.falla = error().length(); if (lean) claves.pelvis = claves.pelvis.map(([q, v]) => [q, q > -0.05 && q < 0.1 ? enSitio('pelvis', v, lean) : v]);
      claves[canal] = claves[canal].map(([q, v, pasa]) => { const k = q > -0.05 && q < 0.1 ? 1 : q < 0 && q > -0.24 ? 0.5 : 0, w = structuredClone(v), m = w[0] === 'm' ? w[1] : w[1] === 'm' ? w[2] : null; if (m && k) va.forEach((a, j) => { m[j] += a * k; }); return [q, w, pasa]; }); }
    }
    // Si cambia de sitio, da el paso: hacia delante, primero el pie de delante; hacia atrás, primero el de atrás. Al patear, primero el de apoyo.
    const pierna = da[x] && !['mano', 'codo'].includes(da[x][0]), cambia = Math.abs(hacia - antes) > 0.03, atras = hacia < antes, primero = pierna ? `pie_${da[x][1] === 'l' ? 'r' : 'l'}` : atras ? 'pie_r' : 'pie_l', segundo = primero === 'pie_l' ? 'pie_r' : 'pie_l';
    let llega = APOYA[x] ?? (x === 'teep' ? -0.44 : -0.02), trae = pierna ? 0.12 : 0.24, viaje = [-Math.min(0.5, Math.max(0.32, -llega + 0.1)), 0]; if (x === 'fuera') { llega = -0.03; trae = 0.15; viaje = [-0.24, 0.16]; } if (x === 'entra') { llega = -0.02; trae = 0.18; viaje = [-0.24, 0.12]; }
    if (!da[x] && cambia) { claves.pelvis = [...(i && PIEZA[piezas[i - 1]].clase === 'pierna' ? [] : [[viaje[0], G.pelvis]]), [viaje[1], G.pelvis]]; claves[primero] = [[llega, G[primero]]]; claves[segundo] = [[trae, G[segundo]]]; }
    if (da[x] && cambia) { claves[primero] ||= [[llega, G[primero]]]; claves[segundo] ||= [[0.02, G[segundo]]]; }
    for (const [canal, k] of Object.entries(claves)) {
      const pie = canal.startsWith('pie'), ultima = k[k.length - 1][0], nuevas = k.map(([q, v, pasa]) => { const z = !cambia ? hacia : pie && v[0] === 's' ? (q >= (canal === primero ? llega : trae) - 1e-6 ? hacia : antes) : antes + (hacia - antes) * suave((q - viaje[0]) / (viaje[1] - viaje[0])), c = [t + q * r, enSitio(canal, v, z), pasa]; c.vuelve = q > 0.10; return c; });
      if (ultima < 0.2) { const g = [t + (cambia && canal === segundo && ultima < trae - 0.1 ? trae : ultima + (TRONCO.has(canal) ? 0.28 : 0.36)) * r, enSitio(canal, G[canal], hacia)]; g.vuelve = true; nuevas.push(g); }
      const paso = pie && cambia && nuevas.find((c, j) => (k[j]?.[1][0] ?? 's') === 's'), primera = nuevas[0][0]; junta(canal, nuevas, Math.min(primera - 0.06, TRONCO.has(canal) || pie ? t - 0.32 * r : Infinity, paso ? paso[0] - 0.28 * r : Infinity));
    }
    if (x === 'piv') vuelta = { t, eje: [-PL[1][0], LEJOS - PL[1][1] - raiz] }; // alrededor de la punta de tu pie de delante
    raiz = hacia;
  });

  // Al acabar, a la guardia, donde estaba al empezar.
  const ultimo = el.golpes[el.golpes.length - 1]; let dura = el.dura;
  for (const c of CANALES.filter((q) => !q.startsWith('pie'))) { const k = pistas[c], [t, v] = k[k.length - 1], fin = enSitio(c, G[c], raiz); if (JSON.stringify(v) !== JSON.stringify(fin)) k.push([t + 0.34 * r, fin]); }
  if (Math.abs(raiz) > 0.001) { // un paso cada pie: hacia atrás sale primero el de atrás
    let llega = ultimo.t + ({ dev: 0.86, mid: 0.66, low: 0.58, rod: 0.60, teep: 0.64 }[ultimo.x] || 0.40) * r; const sale = llega;
    for (const c of raiz > 0 ? ['pie_r', 'pie_l'] : ['pie_l', 'pie_r']) { const k = pistas[c], [t, v] = k[k.length - 1]; llega = Math.max(llega, t + 0.02) + (0.17 + 0.22 * Math.hypot(v[1][0] - G[c][1][0], v[1][1] - G[c][1][1])) * r; k.push([llega, G[c]]); }
    const k = pistas.pelvis, [t, v] = k[k.length - 1]; k.push([Math.max(sale, t + 0.02), v], [Math.max(llega - 0.04, sale + 0.40 * r), G.pelvis]);
  }
  for (const c of ['pie_l', 'pie_r']) { // un pie que cambia de sitio se levanta: no resbala
    const k = pistas[c], con = [k[0]]; for (let j = 1; j < k.length; j += 1) { const [ta, a] = k[j - 1], [tb, b] = k[j]; if (a[0] === 's' && b[0] === 's') { const d = Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]); if (d > 0.012) { const dura_ = Math.min(tb - ta, (0.17 + d * 0.22) * r), sale = tb - dura_, alto = 0.014 + Math.min(0.04, d * 0.12); if (sale - ta > 0.03) con.push([sale, a]); for (const [q, w, h] of [[0.22, 0.07, 0.75], [0.5, 0.5, 1], [0.78, 0.93, 0.6]]) con.push([sale + dura_ * q, pisa(...[0, 1].map((e) => a[1][e] + (b[1][e] - a[1][e]) * w), a[2] + (b[2] - a[2]) * w, a[3] + (b[3] - a[3]) * w - 4 * h, 0, alto * h)]); } } con.push(k[j]); } pistas[c] = con;
  }
  const lee = Object.fromEntries(CANALES.map((c) => [c, c.startsWith('mano') ? pesos(pistas[c]) : c.startsWith('pie') ? pies(pistas[c]) : curva(pistas[c])])), solo = /pron|encoge/;
  dura = Math.max(dura, ...CANALES.map((c) => pistas[c][pistas[c].length - 1][0])); const desde = Math.min(0, ...CANALES.map((c) => pistas[c][1]?.[0] ?? 0)); // antes del primer movimiento, en guardia: así no hay salto entre una repetición y la siguiente
  const cruda = (q) => Object.fromEntries(CANALES.map((c) => { const v = lee[c](q); return [c, solo.test(c) ? v[0] : v]; })), { cuerpos, en: tuya } = caminoDelCodo(cruda, desde, dura, resuelve), plano = planoDe(cuerpos, el, desde);
  return { golpes: el.golpes, desde, dura, pistas, plano, en: (q, reloj = 0) => { const suya = el.en(q), sale = { suya, tuya: respira(tuya(q), reloj), plano, centro: plano.centro(q) }; if (vuelta) { const { pies: suyos, giro } = pivota(vuelta, q, r, suya.pies); sale.suya = { ...suya, pies: suyos }; sale.giro = giro; } return sale; } };
}

// El vaivén de quien está vivo: `reloj` no se para nunca, tampoco entre repeticiones.
const respira = (P, reloj) => { const v = Math.sin(reloj * Math.PI * 1.7), b = Math.sin(reloj * Math.PI * 3.4), [x, y, z] = P.pelvis, [gira, inclina, ladea] = P.pecho; return { ...P, pelvis: [x + 0.004 * v, y + 0.005 * b, z + 0.005 * v], pecho: [gira + 1.3 * v, inclina + 0.5 * b, ladea] }; };

// CUANDO PIVOTAS: giras tú, luego él se recoloca con cuatro pasitos para tenerte otra vez enfrente, y la cámara os sigue.
const GIRO = -0.6, entre = (a, b, x) => suave((x - a) / (b - a)), gira2 = ([x, z], [cx, cz], a) => { const dx = x - cx, dz = z - cz; return [cx + dx * Math.cos(a) + dz * Math.sin(a), cz - dx * Math.sin(a) + dz * Math.cos(a)]; };
const PASOS = { l: [[0.18, 0.40], [0.55, 0.75]], r: [[0.36, 0.58], [0.73, 0.93]] }; // a su izquierda: primero el pie de ese lado
function pivota({ t, eje }, q, r, pies) {
  const x = (q - t) / r, camara = entre(0.10, 0.98, x), suyo = entre(0.20, 0.90, x), tuyo = entre(-0.22, 0.16, x), salida = {};
  for (const l of ['l', 'r']) { const [[a, b], [c, d]] = PASOS[l], va = 0.5 * entre(a, b, x) + 0.5 * entre(c, d, x), alto = 0.045 * [[a, b], [c, d]].reduce((h, [de, fin]) => h + (x > de && x < fin ? Math.sin(Math.PI * (x - de) / (fin - de)) : 0), 0), [bx, bz] = PISA[l], [nx, nz] = gira2([bx, bz + pies[l][0]], eje, GIRO * (va - suyo)); salida[l] = [nz - bz, Math.max(alto, pies[l][1]), nx - bx, GIRO * (va - suyo) * 180 / Math.PI]; }
  return { pies: salida, giro: { eje, tuyo: GIRO * (tuyo - camara), suyo: GIRO * (suyo - camara) } };
}

// DÓNDE MIRA LA CÁMARA: en medio de los dos, siguiéndolos despacio, y tan lejos como haga falta para que nadie se corte.
const OCUPA = { head: 0.13, hand_l: 0.12, hand_r: 0.12, lowerarm_l: 0.05, lowerarm_r: 0.05, pelvis: 0.16, spine_03: 0.15, foot_l: 0.10, foot_r: 0.10, ball_l: 0.09, ball_r: 0.09 };
function planoDe(cuerpos, el, desde) {
  const tras = cuerpos.map((S) => LEJOS - Math.min(...Object.entries(OCUPA).map(([h, m]) => S[h].p.z - m))), suyos = cuerpos.map((_, i) => el.en(desde + i * CADA).pies.r[0] - 0.56), centro = alisa(tras.map((x, i) => (x + suyos[i]) / 2), 24, true);
  const ancho = 2 * Math.max(...centro.map((c, i) => Math.max(tras[i] - c, c - suyos[i]))); return { ancho, centro: (q) => { const x = Math.min(centro.length - 1.001, Math.max(0, (q - desde) / CADA)), i = Math.floor(x); return centro[i] + (centro[i + 1] - centro[i]) * (x - i); } };
}
export { aire, alReves, caminoDelCodo, curva, enSitio, G as GUARDIA, HACE, otroLado, pesos, pies, pisa, quieto, recto, respira };
