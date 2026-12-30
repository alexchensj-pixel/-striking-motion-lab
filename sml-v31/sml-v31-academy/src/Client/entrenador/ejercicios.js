// EL ENTRENADOR HACE EL EJERCICIO CONTIGO. En cada ejercicio, en qué segundo de tu vídeo llega cada golpe: así pega a la vez que el vídeo.
// Los tiempos (`t`) están medidos fotograma a fotograma en los clips (scripts/clips-academy.mjs). Las posturas son las de las lecciones (tuyo.js) y, en los estiramientos, las del vídeo.
// Ejes de quien se mueve: x hacia su izquierda, y hacia arriba, z hacia delante. En metros, grados y segundos.
import { aire, alReves, caminoDelCodo, curva, enSitio, GUARDIA as G, HACE, otroLado, pesos, pies, pisa, quieto, respira } from './tuyo.js';
import { FUERZA } from './fuerza.js';

const CANALES = Object.keys(G), TRONCO = new Set(['pelvis', 'cadera', 'pecho', 'cabeza']), suave = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const solo = (claves, fuera) => Object.fromEntries(Object.entries(claves).filter(([c]) => !fuera.includes(c)));
const corre = (claves, z) => Object.fromEntries(Object.entries(claves).map(([c, k]) => [c, k.map(([q, v, p]) => [q, enSitio(c, v, z), p])]));
const MANOS_D = ['mano_r', 'codo_r', 'pron_r', 'encoge_r'];

// De frente, con los pies a la misma altura: para alternar las piernas.
const N = { ...G, pelvis: [0, 0.905, -0.02], cadera: [0, 3, 0], pecho: [0, 6, 0], cabeza: [0, 9, 0], pie_l: pisa(0.13, 0.02, 10), pie_r: pisa(-0.13, 0.02, -10) };
const aBase = (claves, base) => Object.fromEntries(Object.entries(claves).map(([c, k]) => { const [q, v] = k[k.length - 1]; return [c, q < 0.3 ? k : [...k.slice(0, -1).filter(([t]) => t < q - 0.1), [c.startsWith('pie') ? Math.max(q, 0.62) : q, v[0] === 'a' || c.startsWith('pie') ? base[c] : v]]]; })); // el pie baja al lado del otro
const FRONTAL = aBase(corre(HACE.teep(), 0.31), N), RODILLA = aBase(corre(solo(HACE.rod(), MANOS_D), -0.41), N); // el pie de apoyo se queda donde está
// Patadas seguidas con la misma pierna: el pie de apoyo no se mueve de su sitio, solo gira, y el otro toca el suelo y vuelve a salir.
const SEGUIDA = { ...G, pelvis: [0.045, 0.912, 0.12], cadera: [-6, 2, 0], pecho: [-16, 4, 0], cabeza: [0, 9, 0], pie_l: pisa(0.13, 0.30, 24, 8), pie_r: pisa(-0.14, 0.02, -32, 18) };
const recorta = (claves, a, b) => Object.fromEntries(Object.entries(claves).map(([c, k]) => [c, k.filter(([q]) => q >= a && q <= b)]).filter(([, k]) => k.length));
const PATADA = recorta(corre(HACE.mid(), -0.08), -0.36, 0.26);

// La escalera: el pie de delante pisa dentro y vuelve fuera. `a`: cuándo pisa dentro; `b`: cuándo sale; `c`: cuándo toca fuera; `d`: cuándo vuelve a entrar.
const DENTRO = pisa(0.10, 0.37, -4), FUERA = pisa(0.10, 0.05, -6, 24);
const escalera = (veces) => ({
  pie_l: veces.flatMap(([a, b, c, d]) => [[a, DENTRO], [b, DENTRO], [(b + c) / 2, pisa(0.10, 0.21, -5, 8, 0, 0.045)], [c, FUERA], [d, FUERA]]),
  avanza: veces.flatMap(([a, b, c, d]) => [[a + 0.06, 0.10], [b, 0.09], [c + 0.03, -0.075], [d, -0.07]]),
  baja: veces.flatMap(([a, b, c, d]) => [[a + 0.06, 0], [b, 0], [c + 0.03, 0.045], [d, 0.04]]),
});

// LOS ESTIRAMIENTOS: posturas enteras y despacio.
const suelto = (de, a, polo, flex = 0, dedos = 0) => ['a', 'm', [de, a[0], a[1]], { flex, polo, dedos }], mano = (...v) => ['m', v];
const SENTADO = { ...G, pelvis: [0, 0.135, -0.10], cadera: [0, -8, 0], pecho: [0, 2, 0], cabeza: [0, 20, 0], mano_l: mano(0.31, 0.32, 0.17), mano_r: mano(-0.31, 0.32, 0.17), codo_l: [0.9, -0.5, -0.5], codo_r: [0.9, -0.5, -0.5], pron_l: 60, pron_r: 60, encoge_l: 0, encoge_r: 0, pie_l: suelto(0.055, [0.10, 0.33], [1, 0.34, 0.25], 20), pie_r: suelto(-0.055, [0.10, 0.33], [1, 0.34, 0.25], 20) };
const APRIETA = { ...SENTADO, pecho: [0, 5, 0], mano_l: mano(0.33, 0.235, 0.17), mano_r: mano(-0.33, 0.235, 0.17), pie_l: suelto(0.055, [0.10, 0.33], [1, 0.02, 0.2], 20), pie_r: suelto(-0.055, [0.10, 0.33], [1, 0.02, 0.2], 20) };
const EN_BARRA = { ...G, pelvis: [0.08, 0.945, 0.0], cadera: [-4, -10, 4], pecho: [-16, -6, 4], cabeza: [0, 6, 0], pie_l: pisa(0.10, 0.0, 30), pie_r: suelto(-0.10, [1.03, 0.93], [0.25, 1, 0.2], 6) };
const GIRADO = { ...EN_BARRA, pelvis: [0.09, 0.955, 0.03], cadera: [48, -14, 10], pecho: [62, -10, 10], cabeza: [4, 6, 2], mano_r: ['w', [0.03, 0.02, 0.60]], codo_r: [0.55, -0.8, 0.2], pie_l: pisa(0.10, 0.0, 74, 6), pie_r: suelto(-0.06, [1.04, 0.93], [0.7, 0.75, 0.3], 10) };
const ABAJO = { ...G, pelvis: [0.02, 0.33, -0.17], cadera: [-6, 4, -6], pecho: [-8, 6, -4], cabeza: [-6, 8, 0], pie_l: suelto(0.17, [0.085, -0.30], [0.12, -0.10, 1], 40, -40), pie_r: suelto(-0.92, [0.09, -0.06], [0.1, 1, 0.25], 4) };
const ARRIBA = { ...ABAJO, pelvis: [0.0, 0.485, 0.02], cadera: [-14, -4, -10], pecho: [-34, 0, -6], cabeza: [-40, 6, 0], mano_r: ['w', [0.50, -0.02, 0.10]], codo_r: [0.4, -1, -0.2], pie_l: suelto(0.17, [0.085, -0.34], [0.10, -0.30, 1], 40, -40) };
const ZANCADA = { ...G, pelvis: [-0.30, 0.40, -0.10], cadera: [0, 22, -4], pecho: [-6, 24, -2], cabeza: [0, 0, 0], mano_l: ['c', [0.02, -0.26, 0.24]], mano_r: ['c', [0.04, -0.24, 0.26]], codo_l: [0.5, -1, 0.1], codo_r: [0.5, -1, 0.1], pie_r: pisa(-0.40, 0.02, -34), pie_l: pisa(0.58, 0.02, 26) };
const ENMEDIO = { ...ZANCADA, pelvis: [0, 0.66, -0.10], cadera: [0, 14, 0], pecho: [0, 16, 0], pie_r: pisa(-0.49, 0.02, -30), pie_l: pisa(0.49, 0.02, 30) };
const TUMBADO = { ...G, pelvis: [0, 0.115, 0], cadera: [0, -76, 0], pecho: [0, -84, 0], cabeza: [0, -44, 0], mano_l: ['c', [0.00, -0.20, 0.17]], mano_r: ['c', [0.03, -0.24, 0.17]], codo_l: [0.6, -0.8, -0.2], codo_r: [0.6, -0.8, -0.2], pie_l: suelto(0.12, [0.075, 0.92], [0.1, 0.2, 1], -10), pie_r: suelto(-0.25, [0.07, 0.03], [0.45, -1, 0.05], 50, -20) };
const RESPIRA = { ...TUMBADO, pecho: [0, -87, 0], cadera: [0, -78, 0], cabeza: [0, -46, 0] };
const espejo = (p) => Object.fromEntries(Object.entries(p).map(([c, v]) => [c.replace(/_([lr])$/, (_, l) => (l === 'l' ? '_r' : '_l')), alReves(c, v)]));

// `dura`: lo que dura el clip. `gira`: en el vídeo se le ve con el otro lado delante (está grabado en espejo). `colores`: el lado izquierdo de la pantalla es su izquierda, como en un espejo.
// `mira`: desde dónde se le ve, en grados: 0, de frente; 90, con él mirando a la derecha de la pantalla.
export const EJERCICIOS = {
  patadas: { dura: 2.833, colores: true, mira: 28, base: SEGUIDA, golpes: [0, 0.70, 1.40, 2.10].map((t) => ({ t, k: PATADA, s: 0.62 })) },
  frontales: { dura: 3.667, colores: true, mira: 42, base: N, golpes: [{ t: 1.50, k: FRONTAL }, { t: 3.37, k: otroLado(FRONTAL) }] },
  jab: { dura: 3.667, gira: true, colores: true, mira: 40, golpes: [0.18, 0.92, 1.64, 2.38, 3.09].map((t) => ({ t, x: '1' })) },
  'uno-dos': { dura: 3.833, gira: true, colores: true, mira: 40, golpes: [0.74, 2.02, 3.18].flatMap((t) => [{ t, x: '1' }, { t: t + 0.37, x: '2' }]) },
  bloqueo: { dura: 2.967, colores: true, mira: 62, base: { ...SEGUIDA, pie_l: pisa(0.13, 0.30, 14), pie_r: pisa(-0.15, -0.26, -44, 12), pelvis: [0.02, 0.905, 0.04], cadera: [-26, 3, 0], pecho: [-26, 5, 0] }, golpes: [0.50, 2.00].flatMap((t) => [
    { t, s: 0.8, k: { ...recorta(corre(HACE.mid(), -0.08), -0.5, 0.2), pie_r: [...recorta(corre(HACE.mid(), -0.08), -0.36, 0.1).pie_r, [0.26, aire(-0.12, 0.60, 0.92, { flex: 26, polo: [0.3, 0.5, 1] })], [0.46, pisa(-0.13, 0.44, -14, 10)]] } },
    { t: t + 0.72, k: { pelvis: quieto([0.10, 0.93, 0.14], -0.03, 0.08), cadera: quieto([14, -4, 3], -0.03, 0.08), pecho: quieto([6, 6, 1], -0.02, 0.08), pie_l: quieto(pisa(0.13, 0.30, 26, 4), -0.03, 0.08), pie_r: [[-0.26, pisa(-0.13, 0.44, -14, 18)], ...quieto(aire(-0.16, 0.76, 0.50, { flex: 8, polo: [0.4, 0.7, 1] }), -0.02, 0.07), [0.22, aire(-0.16, 0.40, 0.20, { flex: 22, polo: [0.2, 0.3, 1] })], [0.42, pisa(-0.15, -0.26, -44, 14)]] } }]) },
  crochets: { dura: 3.533, gira: true, colores: true, mira: 26, golpes: [{ t: 0.09, x: 'crd' }, { t: 0.74, x: '3' }, { t: 1.26, x: 'crd' }, { t: 1.90, x: '3' }, { t: 2.42, x: 'crd' }, { t: 3.06, x: '3' }] },
  'uno-dos-tres-middle': { dura: 4.133, gira: true, colores: true, mira: 46, golpes: [{ t: 0.05, x: '1' }, { t: 0.33, x: '2' }, { t: 0.70, x: '3' }, { t: 1.36, x: 'mid' }] },
  rodillas: { dura: 3.8, colores: true, mira: 52, base: N, golpes: [{ t: 1.71, k: RODILLA }, { t: 3.50, k: otroLado(RODILLA) }] },

  'nivel-1': { dura: 1.8, mira: -72, golpes: [], ...escalera([[0.83, 1.28, 1.44, 1.56], [1.72, 2.20, 2.36, 2.48]]) },
  'nivel-2': { dura: 2.5, mira: -72, golpes: [0.12, 0.95, 1.78].map((t) => ({ t, x: '1' })), ...escalera([[0.08, 0.36, 0.52, 0.66], [0.91, 1.19, 1.35, 1.49], [1.74, 2.02, 2.18, 2.32]]) },
  'nivel-3': { dura: 5, mira: -72, golpes: [-0.03, 1.66, 3.38].flatMap((t) => [{ t, x: '1' }, { t: t + 0.36, x: '2' }]), ...escalera([[-0.07, 0.72, 0.92, 1.42], [1.62, 2.40, 2.60, 3.12], [3.34, 4.14, 4.34, 4.72]]) },
  'nivel-4': { dura: 3.567, mira: -72, golpes: [0.36, 2.12].flatMap((t) => [{ t, x: '1' }, { t: t + 0.36, x: '2' }, { t: t + 0.76, x: '3' }]), ...escalera([[0.32, 0.92, 1.14, 1.84], [2.08, 2.68, 2.90, 3.66]]) },
  'nivel-5': { dura: 3.033, mira: -72, golpes: [{ t: 0.27, x: '1' }, { t: 0.62, x: '2' }, { t: 1.03, x: '3' }, { t: 1.88, x: 'up' }], ...escalera([[0.23, 0.82, 1.02, 1.22], [1.42, 2.34, 2.54, 2.94]]) },

  mariposa: { dura: 3.6, mira: 58, posturas: [[0, SENTADO], [0.75, APRIETA], [1.05, APRIETA], [1.8, SENTADO], [2.55, APRIETA], [2.85, APRIETA]] },
  barra: { dura: 3.6, mira: 78, apoyo: [-0.06, 0.875, 0.80], posturas: [[0, EN_BARRA], [0.7, GIRADO], [1.1, GIRADO], [1.75, EN_BARRA], [2.0, EN_BARRA], [2.65, GIRADO], [3.0, GIRADO], [3.5, EN_BARRA]] },
  apertura: { dura: 2.3, mira: 8, posturas: [[0, ARRIBA], [0.25, ARRIBA], [0.95, ABAJO], [1.45, ABAJO], [2.1, ARRIBA]] },
  zancadas: { dura: 4.6, mira: 0, posturas: [[0.35, ZANCADA], [0.85, ENMEDIO], [1.36, espejo(ZANCADA)], [1.95, ENMEDIO], [2.55, ZANCADA], [3.05, ENMEDIO], [3.6, espejo(ZANCADA)], [4.2, ENMEDIO]] },
  suelo: { dura: 2, mira: 74, posturas: [[0, TUMBADO], [1, RESPIRA]] },
  ...FUERZA,
};

// Las claves de un canal, golpe tras golpe: si no da tiempo a volver a la guardia, va derecho al siguiente.
function encadena(canal, golpes, base) {
  const k = [[-1e3, base[canal]]], brazo = !TRONCO.has(canal) && !canal.startsWith('pie');
  for (const { t, s = 1, claves } of golpes) {
    const suyas = claves[canal]; if (!suyas) continue; const nuevas = suyas.map(([q, v, pasa]) => Object.assign([t + q * s, v, pasa], { vuelve: q > 0.10 })), primera = nuevas[0][0];
    while (k.length > 1 && k[k.length - 1].vuelve && k[k.length - 1][0] > primera - 0.05) k.pop();
    const fin = k[k.length - 1], van = nuevas.filter(([q]) => q > fin[0] + 0.03), tarda = (brazo ? 0.26 : 0.32) * s;
    if (van.length && van[0][0] - fin[0] > tarda + 0.05) k.push([van[0][0] - tarda, fin[1]]);
    k.push(...van); if (suyas[suyas.length - 1][0] < 0.3) k.push(Object.assign([t + (suyas[suyas.length - 1][0] + (TRONCO.has(canal) ? 0.30 : 0.34)) * s, base[canal]], { vuelve: true }));
  }
  return k;
}
const vueltas = (lista, dura) => [-1, 0, 1].flatMap((n) => lista.map(([t, ...v]) => [t + n * dura, ...v]));

// El ejercicio entero, para repetirlo sin que se note dónde empieza. `en(q, reloj)`: su postura en el segundo `q` del clip.
// `id`: uno de los de arriba, o el ejercicio entero. `pisadas`: en las posturas, el pie que cambia de sitio se levanta.
export function ejercicio(id, { resuelve }) {
  const { dura, base = G, golpes = [], posturas, avanza, baja, pisadas, ...mas } = typeof id === 'string' ? EJERCICIOS[id] : id;
  const todos = [-1, 0, 1].flatMap((n) => golpes.map((g) => ({ ...g, t: g.t + n * dura }))).sort((a, b) => a.t - b.t);
  todos.forEach((g, i) => { g.claves = g.k || HACE[g.x](i ? !['2', 'crd', 'up'].includes(todos[i - 1].x) : true); });
  const pistas = Object.fromEntries(CANALES.map((c) => [c, posturas ? vueltas(posturas.map(([t, p]) => [t, p[c]]), dura) : mas[c] ? vueltas(mas[c], dura) : encadena(c, todos, base)]));
  // un pie que cambia de sitio se levanta: no resbala
  for (const c of ['pie_l', 'pie_r']) if ((!posturas || pisadas) && !mas[c]) { const k = pistas[c], con = [k[0]]; for (let j = 1; j < k.length; j += 1) { const [ta, a] = k[j - 1], [tb, b] = k[j]; if (a[0] === 's' && b[0] === 's') { const d = Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]); if (d > 0.03) { const de = Math.max(ta, tb - 0.24); if (de - ta > 0.03) con.push([de, a]); con.push([(de + tb) / 2, pisa((a[1][0] + b[1][0]) / 2, (a[1][1] + b[1][1]) / 2, (a[2] + b[2]) / 2, (a[3] + b[3]) / 2, 0, 0.018 + d * 0.1)]); } } con.push(k[j]); } pistas[c] = con; }
  const lee = Object.fromEntries(CANALES.map((c) => [c, c.startsWith('mano') ? pesos(pistas[c]) : c.startsWith('pie') ? pies(pistas[c]) : curva(pistas[c])])), va = avanza && curva(vueltas(avanza, dura)), cae = baja && curva(vueltas(baja, dura));
  const cruda = (q) => {
    const P = Object.fromEntries(CANALES.map((c) => { const v = lee[c](q); return [c, /pron|encoge/.test(c) ? v[0] : v]; })); if (!va) return P; const z = va(q)[0]; // al entrar en la escalera avanza el cuerpo entero, con lo que esté haciendo
    P.pelvis = [P.pelvis[0], P.pelvis[1] - cae(q)[0], P.pelvis[2] + z]; for (const l of ['l', 'r']) P[`mano_${l}`] = P[`mano_${l}`].map((e) => (e[1] === 'm' ? [e[0], 'm', [e[2][0], e[2][1], e[2][2] + z]] : e)); return P;
  };
  const ANTES = 0.8, { cuerpos, en } = caminoDelCodo(cruda, -ANTES, dura + ANTES, resuelve), n = Math.round(ANTES * 40);
  // en la última décima se junta con el principio, por si el codo ha acabado un poco distinto
  const cose = (P, Q, k) => { for (const l of ['l', 'r']) { P[`codo_${l}`] = P[`codo_${l}`].map((v, i) => v + (Q[`codo_${l}`][i] - v) * k); } return P; };
  return { dura, golpes, cuerpos: cuerpos.slice(n, cuerpos.length - n), en: (q, reloj = 0) => { const x = ((q % dura) + dura) % dura, k = suave((x - dura + 0.3) / 0.3); return respira(k > 0 ? cose(en(x), en(x - dura), k) : en(x), reloj); } };
}

// La misma postura con el otro lado: para la otra pierna, para zurdos y para los vídeos grabados en espejo. Es la de tuyo.js, ya con los pesos puestos.
export const alOtroLado = (P) => Object.fromEntries(Object.entries(P).map(([c, v]) => {
  const otro = c.replace(/_([lr])$/, (_, l) => (l === 'l' ? '_r' : '_l'));
  return [otro, /^(mano|pie)/.test(c) ? v.map(([k, ...x]) => [k, ...alReves(c, x)]) : alReves(c, v)];
}));
