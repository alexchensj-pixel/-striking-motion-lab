// LOS MOVIMIENTOS DEL ARSENAL: los siete codos, lo que falta para los cinco combos y la rutina de cadera.
// Se escriben igual que los golpes de las lecciones (Client/entrenador/tuyo.js): por canal, [cuándo, cómo], contando desde que llega el golpe.
// Los codos están escritos con el brazo de atrás (derecho). Ejes: x hacia su izquierda, y hacia arriba, z hacia delante. Metros, grados y segundos.
import { ejercicio } from '../../Client/entrenador/ejercicios.js';
import { aire, alReves, enSitio, GUARDIA as G, otroLado, pisa, quieto, recto } from '../../Client/entrenador/tuyo.js';

const PR = G.pie_r, PL = G.pie_l;
// El brazo doblado: `m`, dónde queda la mano vista desde el pecho [fuera, arriba, delante]; `c`, hacia dónde apunta el codo.
const brazo = (pasos) => ({ mano_r: pasos.map(([t, m, , pasa]) => [t, m === 'o' ? ['o'] : ['p', m], pasa]), codo_r: pasos.map(([t, , c]) => [t, c || G.codo_r]), pron_r: [[pasos[0][0], 8], ...quieto(20, -0.04, 0.10)], encoge_r: quieto(12, -0.04, 0.10) }); // el hombro sube y tapa la barbilla
const DIAGONAL = {
  pelvis: [[-0.30, [-0.03, 0.880, -0.18]], ...quieto([0.01, 0.880, -0.03], 0, 0.05)], cadera: [[-0.30, [-42, 3, -2]], ...quieto([34, 4, 2], -0.02, 0.10)], pecho: [[-0.28, [-46, 2, -8]], [0, [58, 9, 6]], [0.12, [74, 15, 9]]], cabeza: quieto([4, 11, 0], 0, 0.10),
  ...brazo([[-0.20, [0.17, 0.42, 0.10], [0.75, 0.85, 0.1], 'pasa'], [0, [0.12, 0.35, 0.20], [0.66, 0.80, 0.56]], [0.13, [0.02, 0.18, 0.23], [0.85, -0.50, 0.45]]]),
  pie_r: quieto(pisa(-0.15, -0.29, 4, 54), -0.02, 0.10),
};
const HORIZONTAL = {
  pelvis: [[-0.30, [-0.03, 0.882, -0.18]], ...quieto([0.01, 0.884, -0.03], 0, 0.05)], cadera: [[-0.30, [-44, 3, -2]], ...quieto([38, 3, 1], -0.02, 0.10)], pecho: [[-0.28, [-50, 5, -3]], [0, [64, 5, 2]], [0.12, [84, 5, 2]]], cabeza: quieto([4, 10, 0], 0, 0.10),
  ...brazo([[-0.20, [0.15, 0.31, 0.17], [1, 0.62, -0.15], 'pasa'], [0, [0.12, 0.32, 0.20], [0.72, 0.50, 0.62]], [0.13, [0.08, 0.32, 0.22], [0.8, 0.46, 0.6]]]),
  pie_r: quieto(pisa(-0.15, -0.29, 8, 58), -0.02, 0.10),
};
const ASCENDENTE = {
  pelvis: [[-0.26, [-0.04, 0.838, -0.16]], ...quieto([0.01, 0.908, -0.02], 0, 0.08)], cadera: [[-0.26, [-42, 6, -4]], ...quieto([28, -3, 0], -0.02, 0.08)], pecho: [[-0.24, [-46, 12, -8]], ...quieto([44, -2, 4], 0, 0.08)], cabeza: quieto([2, 6, 0], 0, 0.08),
  ...brazo([[-0.24, [0.17, 0.27, 0.17], [0.12, -1, 0.30]], [-0.09, [0.18, 0.33, 0.14], [0.35, -0.1, 1], 'pasa'], ...quieto(0, 0, 0.08).map(([t]) => [t, [0.20, 0.45, 0.08], [0.36, -0.42, 1]])]),
  pie_r: quieto(pisa(-0.15, -0.29, -4, 60), -0.02, 0.08),
};
const LANZA = {
  pelvis: [[-0.30, [-0.02, 0.862, -0.19]], ...quieto([0.01, 0.872, 0.21], 0, 0.10)], cadera: [[-0.30, [-40, 4, -2]], ...quieto([20, 10, 0], 0, 0.10)], pecho: [[-0.30, [-38, 8, -3]], ...quieto([42, 13, 0], 0, 0.10)], cabeza: quieto([2, 18, 0], 0, 0.10),
  ...brazo([[-0.18, [0.16, 0.36, 0.17], [0.3, 0.1, 1]], ...quieto(0, 0, 0.10).map(([t]) => [t, [0.10, 0.45, 0.17], [0.62, 0.62, 0.72]])]),
  pie_l: [[-0.30, PL], [-0.03, pisa(0.10, 0.57, -4)], [0.22, pisa(0.10, 0.57, -4)], [0.52, PL]], pie_r: [...quieto(pisa(-0.15, -0.20, -14, 58), 0, 0.12), [0.40, PR]],
};
const ATRAS = { // primero el brazo se cruza por delante y luego el codo vuelve por donde ha venido, hacia fuera y hacia atrás
  pelvis: [[-0.34, [0.02, 0.872, -0.08]], ...quieto([-0.04, 0.892, -0.20], 0, 0.10)], cadera: [[-0.34, [14, 4, 0]], ...quieto([-62, 2, -3], -0.02, 0.10)], pecho: [[-0.34, [44, 12, 4]], ...quieto([-92, 3, -10], 0, 0.10)], cabeza: [[-0.34, [4, 10, 0]], [-0.14, [-112, 8, 0]], ...quieto([-162, 8, 0], 0, 0.10)], // la cabeza va por delante: primero mira y luego suelta el codo
 
  ...brazo([[-0.34, [0.02, 0.17, 0.25], [0.55, -0.3, 0.9]], [-0.12, [0.09, 0.22, 0.21], [1, 0, 0.5], 'pasa'], ...quieto(0, 0, 0.10).map(([t]) => [t, [0.17, 0.32, 0.18], [0.92, 0.26, 0.32]])]),
  pie_l: quieto(pisa(0.10, 0.27, -44, 22), -0.02, 0.10), pie_r: quieto(pisa(-0.15, -0.29, -92, 0), -0.02, 0.10),
};
const DESCENDENTE = {
  pelvis: [...quieto([0.0, 0.935, -0.08], -0.26, -0.20), [0, [0.01, 0.868, 0.0]], [0.12, [0.01, 0.838, 0.01]]], cadera: [[-0.24, [-20, -4, 0]], ...quieto([24, 8, 0], 0, 0.12)], pecho: [[-0.22, [-10, -12, 8]], [0, [38, 11, 0]], [0.12, [42, 20, 0]]], cabeza: [[-0.22, [0, 2, 0]], ...quieto([2, 14, 0], 0, 0.12)],
  ...brazo([[-0.22, [0.17, 0.40, -0.06], [0.42, 1, 0.42]], [0, [0.13, 0.39, 0.16], [0.58, 0.62, 0.70]], [0.13, [0.14, 0.30, 0.20], [0.55, -0.65, 0.75]]]),
  pie_l: [...quieto(pisa(0.10, 0.27, -4, 26), -0.26, -0.18), [0, PL]], pie_r: [[-0.24, pisa(-0.15, -0.29, -34, 44)], ...quieto(pisa(-0.15, -0.29, -10, 48), 0, 0.12)],
};
// En giro: el pie de delante pisa cruzado, el cuerpo gira por la espalda y el codo de atrás llega solo. Después se deshace.
const GIRANDO = {
  pelvis: [[-0.62, G.pelvis], [-0.42, [-0.07, 0.868, 0.02]], ...quieto([-0.05, 0.888, 0.36], 0, 0.08), [0.42, [-0.06, 0.872, 0.04]], [0.72, G.pelvis]],
  cadera: [[-0.62, G.cadera], [-0.40, [-92, 5, -2]], ...quieto([-204, 2, -2], 0, 0.08), [0.42, [-96, 5, -2]], [0.74, G.cadera]],
  pecho: [[-0.62, G.pecho], [-0.38, [-104, 10, -4]], ...quieto([-254, 2, -4], 0, 0.08), [0.42, [-100, 9, -3]], [0.74, G.pecho]],
  cabeza: [[-0.62, G.cabeza], [-0.36, [-70, 10, 0]], [-0.16, [-268, 8, 0]], ...quieto([-332, 8, 0], 0, 0.08), [0.40, [-90, 10, 0]], [0.74, G.cabeza]],
  ...brazo([[-0.34, [0.13, 0.24, 0.20], [0.6, -0.7, 0.7]], [-0.12, [0.12, 0.26, 0.20], [1, 0.05, 0.1], 'pasa'], ...quieto(0, 0, 0.08).map(([t]) => [t, [0.17, 0.34, 0.17], [0.92, 0.22, 0.35]]), [0.44, 'o']]),
  pie_l: [[-0.66, PL], [-0.44, pisa(-0.17, 0.32, -76)], [-0.24, pisa(-0.17, 0.32, -120, 26)], ...quieto(pisa(-0.17, 0.32, -186, 30), 0, 0.10), [0.40, pisa(-0.17, 0.32, -84, 8)], [0.72, PL]],
  pie_r: [[-0.44, pisa(-0.15, -0.29, -80, 34)], [-0.22, pisa(0.14, 0.02, -150, 20, 0, 0.09)], ...quieto(pisa(0.06, 0.76, -226, 8), 0, 0.12), [0.26, pisa(0.12, 0.10, -150, 14, 0, 0.08)], [0.50, PR]],
};
// Lo que falta para los combos. El codo de delante es el horizontal con el otro brazo, sin cambiar de guardia: como el crochet.
const CODO_DELANTE = {
  pelvis: [[-0.24, [0.02, 0.878, -0.08]], ...quieto([-0.03, 0.888, -0.15], 0, 0.07)], cadera: [[-0.30, [-24, 4, 0]], ...quieto([-78, 2, -3], -0.02, 0.10)], pecho: [[-0.28, [-18, 6, 2]], [0, [-84, 5, -3]], [0.10, [-98, 5, -3]]], cabeza: quieto([-10, 12, 0], 0, 0.10),
  mano_l: [[-0.20, ['p', [0.15, 0.27, 0.17]], 'pasa'], [0, ['p', [0.12, 0.31, 0.20]]], [0.11, ['p', [0.09, 0.30, 0.22]]]], codo_l: [[-0.20, [1, 0.40, -0.15]], [0, [1, 0.46, 0.15]], [0.11, [1, 0.42, 0.35]]], pron_l: quieto(20, -0.04, 0.10), encoge_l: quieto(12, -0.04, 0.10),
  pie_l: quieto(pisa(0.10, 0.27, -66, 48), -0.02, 0.10), pie_r: quieto(pisa(-0.15, -0.29, -58, 3), 0, 0.07),
};
const CROSS_CUERPO = { // para pegar abajo se baja con las rodillas, no solo con el brazo
  pelvis: [[-0.26, [-0.02, 0.800, -0.14]], ...quieto([0.005, 0.735, -0.02], 0, 0.05)], cadera: quieto([26, 9, 0], -0.02, 0.05), pecho: quieto([50, 20, 4], 0, 0.05), cabeza: quieto([2, 8, 0], 0, 0.05), ...recto('r', ['m', [-0.02, 1.13, 0.84]], -0.34), pie_l: quieto(pisa(0.10, 0.27, 0), 0, 0.05), pie_r: quieto(pisa(-0.15, -0.29, 4, 62), -0.02, 0.06),
};
export const CODOS_K = { diagonal: DIAGONAL, horizontal: HORIZONTAL, ascendente: ASCENDENTE, lanza: LANZA, atras: ATRAS, descendente: DESCENDENTE, giro: GIRANDO };
export const DE_COMBO = {
  hace: { cod: () => HORIZONTAL, coi: () => CODO_DELANTE, '2c': () => CROSS_CUERPO },
  da: { cod: ['codo', 'r'], coi: ['codo', 'l'], '2c': ['mano', 'r'] },
};

// LA OTRA PERSONA, en los combos: en guardia. `diana`: por golpe, el punto donde le llega y hacia dónde mira esa parte, visto desde ella.
const HUECO = { mano: 0.44, codo: 0.52, pierna: 0.92 }, TRAS_PIERNA = 0.98;
const clase = (x) => (['cod', 'coi'].includes(x) ? 'codo' : ['teep', 'mid', 'dev', 'low', 'rod'].includes(x) ? 'pierna' : 'mano');
export const ENTRE = 1.34; // lo que hay entre los dos: llegas al jab con un paso corto
export const recibe = (resuelve, donde) => {
  const GUARDIA = ejercicio({ dura: 1, posturas: [[0, G]] }, { resuelve }).en(0), S = resuelve(GUARDIA), V = (p, x, y, z) => p.clone().set(p.x + x, p.y + y, p.z + z), n = (x, z) => S.head.p.clone().set(x, 0, z).normalize();
  const DIANA = { // el golpe de su derecha te da en tu izquierda
    cara: { mano: [V(S.head.p, 0, -0.005, 0.115), n(0, 1)], codo: [V(S.head.p, 0, -0.04, 0.10), n(0, 1)], 3: [V(S.head.p, -0.075, -0.02, 0.075), n(-0.6, 0.8)] },
    cuerpo: { teep: [V(S.spine_01.p, 0.02, 0.02, 0.135), n(0, 1)], '2c': [V(S.spine_02.p, 0.02, 0.03, 0.14), n(0, 1)], rod: [V(S.spine_01.p, 0.02, 0.01, 0.13), n(0, 1)], mid: [V(S.spine_02.p, 0.14, 0.03, 0.06), n(0.8, 0.6)], dev: [V(S.spine_02.p, -0.11, 0.03, 0.09), n(-0.6, 0.8)] },
    pierna: { low: [S.thigh_l.p.clone().lerp(S.calf_l.p, 0.66).add(n(0.7, 0.7).multiplyScalar(0.075)), n(0.7, 0.7)] },
  };
  return (piezas, r) => {
    let t = 0.75 * r; const golpes = piezas.map((x, i) => { if (i) t += (clase(x) === 'pierna' ? HUECO.pierna : clase(piezas[i - 1]) === 'pierna' ? TRAS_PIERNA : HUECO[clase(x)]) * r; return { t, x }; });
    const diana = (i) => { const sitio = DIANA[donde[i]]; return [sitio[piezas[i]] || sitio[clase(piezas[i])]]; };
    // Al recibir, el cuerpo cede un poco y vuelve. Va después del golpe: cuando llega, todavía está en su sitio.
    const en = (q) => {
      const P = structuredClone(GUARDIA); let cara = 0, tronco = 0, pierna = 0;
      golpes.forEach((g, i) => { const x = (q - g.t) / 0.42, k = x > 0 && x < 1 ? Math.sin(Math.PI * Math.sqrt(x)) : 0; if (donde[i] === 'cara') cara += k; else if (donde[i] === 'cuerpo') tronco += k; else pierna += k; });
      P.cabeza = [P.cabeza[0], P.cabeza[1] - 9 * cara, P.cabeza[2]]; P.pecho = [P.pecho[0], P.pecho[1] - 4 * cara + 9 * tronco, P.pecho[2] + 5 * pierna]; P.pelvis = [P.pelvis[0], P.pelvis[1] - 0.012 * tronco - 0.022 * pierna, P.pelvis[2] - 0.022 * cara - 0.05 * tronco - 0.015 * pierna];
      return { P, pies: { l: [0, 0], r: [0, 0] } };
    };
    return { golpes, dura: t + 1.0 * r, diana, en };
  };
};

// LA RUTINA DE CADERA: posturas enteras, despacio, a los dos lados.
const espejo = (p) => Object.fromEntries(Object.entries(p).map(([c, v]) => [c.replace(/_([lr])$/, (_, l) => (l === 'l' ? '_r' : '_l')), alReves(c, v)]));
const pie = (x, y, z, polo, flex = 0, dedos = 0) => aire(x, y, z, { flex, polo, dedos }), suelo = (x, y, z) => ['m', [x, y, z]];
const JUNTAS = { mano_l: ['p', [0.075, 0.06, 0.30]], mano_r: ['p', [0.075, 0.06, 0.30]], codo_l: [0.8, -0.8, 0], codo_r: [0.8, -0.8, 0], pron_l: 10, pron_r: 10, encoge_l: 0, encoge_r: 0 };
const BASE = { ...G, ...JUNTAS, pelvis: [0, 0.74, -0.06], cadera: [0, 8, 0], pecho: [0, 8, 0], cabeza: [0, 8, 0], pie_l: pisa(0.42, 0.02, 34), pie_r: pisa(-0.42, 0.02, -34) };
const SENTADILLA = { ...BASE, pelvis: [0, 0.47, -0.14], cadera: [0, 16, 0], pecho: [0, 18, 0], cabeza: [0, 4, 0], pie_l: pisa(0.48, 0.02, 40), pie_r: pisa(-0.48, 0.02, -40) };
const LADO = { ...SENTADILLA, pelvis: [-0.16, 0.36, -0.02], cadera: [-46, 6, 0], pecho: [-50, 12, 0], cabeza: [-40, 6, 0], pie_r: pisa(-0.48, 0.02, -52), pie_l: pisa(0.56, -0.12, -50, 62) };
const CERRADA = { ...BASE, pelvis: [-0.13, 0.905, 0], cadera: [-14, -6, -6], pecho: [-10, 2, -2], pie_r: pisa(-0.17, 0.02, -14), pie_l: pie(-0.02, 0.62, 0.34, [-0.15, 0.6, 1], 18), mano_l: ['w', [0.38, -0.12, 0.20]], codo_l: [0.6, -0.8, -0.3], mano_r: ['o'], codo_r: G.codo_r };
const ABIERTA = { ...CERRADA, cadera: [6, -4, -8], pecho: [4, 2, -4], pie_l: pie(0.44, 0.60, 0.06, [1, 0.45, 0.30], 14), mano_l: ['w', [0.40, -0.06, 0.12]] };
const APOYADO = { ...BASE, pelvis: [-0.10, 0.60, -0.16], cadera: [0, 78, 0], pecho: [0, 112, 0], cabeza: [0, 104, 0], pie_r: pisa(-0.14, 0.02, -8), pie_l: pisa(0.12, -0.34, 6, 44), mano_l: suelo(0.17, 0.135, 0.52), mano_r: suelo(-0.30, 0.135, 0.52), codo_l: [0.9, 0.2, 0.5], codo_r: [0.9, 0.2, 0.5], pron_l: 60, pron_r: 60 };
const PIERNA_ATRAS = { ...APOYADO, pelvis: [-0.10, 0.655, -0.10], cadera: [10, 78, 14], pie_l: pie(0.34, 1.12, -0.72, [0.4, 0.1, 1], 44, -10) };
const PIERNA_DOBLA = { ...APOYADO, pelvis: [-0.10, 0.655, -0.10], cadera: [22, 76, 22], pie_l: pie(0.06, 1.06, -0.44, [1, 0.1, 0.5], 40, -10) };
const RODILLAS = { ...BASE, pelvis: [0, 0.500, -0.02], cadera: [0, 0, 0], pecho: [0, 4, 0], pie_l: pie(0.13, 0.085, -0.41, [0.1, -0.2, 1], 52, -44), pie_r: pie(-0.13, 0.085, -0.41, [0.1, -0.2, 1], 52, -44) };
const UN_PIE = { ...RODILLAS, pelvis: [0, 0.490, 0.02], pie_l: pisa(0.17, 0.42, 8) };
const EMPUJA = { ...UN_PIE, pelvis: [0.02, 0.462, 0.17], cadera: [0, -8, 0], pecho: [0, -4, 0], pie_l: pisa(0.17, 0.42, 8), mano_r: ['o'], codo_r: G.codo_r, mano_l: ['w', [0.18, -0.10, 0.34]] };
const COSACA = { ...SENTADILLA, pelvis: [-0.27, 0.300, -0.16], cadera: [0, 24, -4], pecho: [2, 30, -2], cabeza: [0, 2, 0], pie_r: pisa(-0.40, 0.02, -34, 12), pie_l: pie(0.56, 0.085, 0.06, [0.15, 1, 0.3], -22) };
const GIRADA = { ...COSACA, pelvis: [-0.22, 0.165, -0.10], cadera: [38, -2, 0], pecho: [66, 6, 0], cabeza: [70, 4, 0], pie_r: pie(-0.50, 0.080, -0.30, [1, 0.20, 0.8], 40), pie_l: pie(0.60, 0.085, 0.08, [0.1, 1, 0.2], -20) };
const PUENTE = { ...BASE, pelvis: [0.02, 0.70, -0.20], cadera: [0, 66, 0], pecho: [0, 104, 0], cabeza: [0, 84, 0], pie_l: pisa(0.52, 0.0, 26), pie_r: pisa(-0.52, 0.0, -26), mano_l: suelo(0.20, 0.135, 0.38), mano_r: suelo(-0.20, 0.135, 0.38), codo_l: [0.9, 0.2, 0.4], codo_r: [0.9, 0.2, 0.4], pron_l: 60, pron_r: 60 };
const PUENTE_LADO = { ...PUENTE, pelvis: [0.02, 0.69, -0.18], cadera: [-10, 64, 0], pecho: [-26, 100, 0], mano_l: suelo(-0.12, 0.135, 0.38), mano_r: suelo(-0.50, 0.135, 0.30) };

// Cada parte: [postura, cuánto tarda en llegar, cuánto aguanta]. Se encadenan y al final vuelve a empezar.
export const FLUJO = [
  ['sentadilla', [[SENTADILLA, 1.0, 1.6]]],
  ['lado', [[LADO, 0.9, 0.9], [SENTADILLA, 0.8, 0.1], [espejo(LADO), 0.9, 0.9], [SENTADILLA, 0.8, 0.1]]],
  ['rodilla', [[BASE, 0.6, 0], [CERRADA, 0.7, 0.25], [ABIERTA, 0.7, 0.6], [BASE, 0.7, 0.05], [espejo(CERRADA), 0.7, 0.25], [espejo(ABIERTA), 0.7, 0.6], [BASE, 0.7, 0]]],
  ['atras', [[APOYADO, 1.1, 0.1], [PIERNA_ATRAS, 0.9, 0.5], [PIERNA_DOBLA, 0.8, 0.6], [APOYADO, 0.9, 0.05], [espejo(APOYADO), 0.6, 0.05], [espejo(PIERNA_ATRAS), 0.9, 0.5], [espejo(PIERNA_DOBLA), 0.8, 0.6], [espejo(APOYADO), 0.9, 0]]],
  ['rodillas', [[RODILLAS, 1.2, 0.3], [UN_PIE, 0.9, 0], [EMPUJA, 0.7, 0.9], [UN_PIE, 0.6, 0], [RODILLAS, 0.8, 0], [espejo(UN_PIE), 0.9, 0], [espejo(EMPUJA), 0.7, 0.9], [espejo(UN_PIE), 0.6, 0]]],
  ['cosaca', [[SENTADILLA, 1.2, 0], [COSACA, 0.9, 0.9], [GIRADA, 1.0, 1.1], [COSACA, 0.9, 0], [SENTADILLA, 0.9, 0], [espejo(COSACA), 0.9, 0.9], [espejo(GIRADA), 1.0, 1.1], [espejo(COSACA), 0.9, 0]]],
  ['puente', [[PUENTE, 1.2, 0.8], [PUENTE_LADO, 0.7, 0.8], [PUENTE, 0.7, 0], [espejo(PUENTE_LADO), 0.7, 0.8], [PUENTE, 0.7, 0], [BASE, 1.1, 0.3]]],
];
export function flujo() {
  const posturas = [], partes = []; let t = 0;
  for (const [id, pasos] of FLUJO) { partes.push({ id, t }); for (const [p, tarda, aguanta] of pasos) { t += tarda; posturas.push([t, p]); if (aguanta) posturas.push([t += aguanta, p]); } }
  return { dura: t, posturas, partes };
}
export { enSitio, espejo, otroLado };
