// LO QUE HACE EL ENTRENADOR EN CADA REPETICIÓN: dónde pone cada manopla, cómo se mueve y desde dónde lo ves tú.
// Son solo números, en metros y segundos: los dibuja manoplas.js. Ejes: x hacia tu derecha, y hacia arriba, z hacia ti.
// `l` es su mano izquierda (la de tu derecha) y `r` la otra. De cada manopla: m, dónde está (cuando él se acerca, va con él); n, hacia dónde mira; u, hacia dónde queda su parte de arriba; e, hacia dónde queda el codo (x, hacia fuera).
import { llevaEscudo, PIEZA } from './combos.js';

export const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-6))); return k * k * (3 - 2 * k); };
export const mezcla = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : Object.fromEntries(Object.keys(a).map((q) => [q, mezcla(a[q], b[q], k)])));
const mas = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const espejo = (p) => ({ m: [-p.m[0], p.m[1], p.m[2]], n: [-p.n[0], p.n[1], p.n[2]], u: [-p.u[0], p.u[1], p.u[2]], e: p.e });
const manopla = (m, n, u, e = [0.8, -0.8, -0.2]) => ({ m, n, u, e });

// Dónde cae cada cosa en la imagen, de arriba (0) abajo (1): dónde le empieza la cabeza y dónde acaba lo más bajo que se golpea, el peto en el teep y la diana del escudo en el low.
export const CABEZA = 0.278, LO_MAS_BAJO = 0.865;
// Quieto: las dos juntas, delante de la barbilla, y un poco inclinado hacia ti. Es de donde sale y adonde vuelve todo.
const BARBILLA = manopla([0.113, 1.375, 0.34], [-0.22, 0.06, 1], [-0.14, 1, -0.06]);
export const QUIETO = { r: espejo(BARBILLA), l: BARBILLA, torso: 0, inclina: 0.07, ladea: 0, paso: 0, giro: 0, pies: { l: [0, 0], r: [0, 0] }, ojo: [0, 1.50, 1.74], mira: [0, 1.40, 0], rueda: 0, escudo: 0, abajo: 0 }; // `abajo`: si hay que ver hasta el peto o el escudo; en una pantalla corta, se aleja lo justo
// CÓMO SUJETA. Una recibe y la otra espera en la barriga, plana: así se ve cuál es la que toca.
// Con las manos se pega EN CRUZ: tu izquierda a su izquierda y tu derecha a su derecha. Aquí, su izquierda; la derecha es el espejo.
const ESPERA = manopla([0.105, 1.100, 0.235], [-0.10, -0.90, 0.42], [-0.34, 0.40, 0.85], [0.6, -0.5, -0.8]);
const ESPERA_R = espejo(ESPERA);
const BAJA = manopla([0.205, 1.29, 0.20], [-0.16, -0.42, 0.90], [-0.24, 0.90, 0.42]), BAJA_R = espejo(BAJA); // baja pegada al cuerpo y por fuera: así no se cruza con la que sube
const RECTO = manopla([0.072, 1.495, 0.42], [-0.06, 0, 1], [-0.12, 1, 0]), RECTO_R = espejo(RECTO); // recta, delante de su cara
const GANCHO = manopla([0.088, 1.480, 0.42], [-0.707, 0, 0.707], [-0.10, 1, 0.02]); // a la altura de la cara, girada a 45° hacia el lado por el que llega el crochet
const DEBAJO = manopla([0.085, 1.385, 0.42], [-0.04, -0.707, 0.707], [0, 0.707, 0.707]); // más baja y a 45°, mirando al suelo y a ti
// EL ESCUDO, para el low. Lo lleva en la izquierda, cogido por el asa: de pie, pegado por fuera al muslo de delante y girado hacia la patada. La otra manopla espera junto a su cara y recibe el jab y el cross.
// Con él, `l` es el escudo: m, su centro; n, hacia dónde mira; u, hacia dónde queda el asa. `diana`: cuánto por encima del centro le das, a la altura del muslo; `asa`: cuánto sobresale.
export const ESCUDO = { alto: 0.62, ancho: 0.37, grueso: 0.13, abomba: 0.012, diana: 0.11, asa: 0.040 };
export const QUIETO_E = { ...QUIETO, l: manopla([0.216, 0.535, 0.160], [0.63, 0, 0.78], [-0.02, 1, -0.06], [0.30, -0.45, -1]), r: manopla([-0.125, 1.455, 0.27], [0.10, 0.02, 1], [0.04, 1, -0.04]), ojo: [0, 1.49, 2.32], mira: [0, 1.31, 0], escudo: 1, abajo: 1 }; // un poco más lejos, para que se vea también el escudo
// EL TEEP va al peto: las manos, junto a la cara y con el codo fuera, dejan la barriga libre.
const JUNTO = manopla([0.225, 1.445, 0.15], [-0.10, 0.02, 1], [0.04, 1, -0.04], [0.9, -0.75, -0.3]);
export const BARRIGA = [0, 0.046, 0.239]; // el centro del peto, medido desde su cintura
// Las dos juntas para una patada al cuerpo que llega por tu derecha: el cuerpo se gira hacia ella, los codos pegados y las manoplas en forma de A, a 45° y delante de las costillas.
const GIRA = 0.64, costilla = (lado) => manopla([Math.sin(GIRA) * 0.30 + Math.cos(GIRA) * 0.104 * lado, 1.235, Math.cos(GIRA) * 0.30 - Math.sin(GIRA) * 0.104 * lado], [0.73, 0, 0.68], [-0.20 * lado * Math.cos(GIRA), 1, 0.20 * lado * Math.sin(GIRA)], [0.25, -1, -0.1]);
const COSTADO = { l: costilla(1), r: costilla(-1) };
const PETO = manopla([0.101, 1.085, 0.30], [-0.05, -0.50, 0.86], [-0.10, 0.86, 0.50]); // las dos delante del peto, para la rodilla
const LUNA = [manopla([0.315, 1.47, 0.26], [-0.55, 0, 0.85], [-0.12, 1, 0.1]), manopla([0.03, 1.565, 0.50], [-0.80, -0.12, 0.60], [-0.80, 0.42, 0.25]), manopla([-0.315, 1.51, 0.28], [-0.85, 0, 0.12], [-0.75, 0.55, 0.05])]; // su crochet: sale por tu derecha, pasa por encima y acaba a tu izquierda
const RECOGE = manopla([-0.05, 1.67, 0.21], [-0.30, 0, 1], [-0.30, 1, 0]); // y vuelve por delante de su cara, para dejar sitio a la derecha
const BARRE = [manopla([-0.42, 0.98, 0.24], [0.70, 0, 0.72], [-0.25, -1, 0.10]), manopla([-0.16, 1.00, 0.54], [0.90, 0.10, 0.42], [0.10, -1, 0.55])]; // su patada: entra baja, por tu izquierda
const POR_FUERA = { l: manopla([0.33, 1.13, 0.42], [0.30, 0, 0.95], [0.95, 0, -0.30]), r: manopla([-0.37, 1.20, 0.38], [0.45, 0, 0.89], [-0.89, 0, 0.45]) }; // para poner los dedos hacia abajo, y para volver, la manopla da la vuelta por fuera
const APARTE = manopla([-0.205, 1.255, 0.27], [0.30, 0.18, 1], [0.35, 1, 0]);

// Lo que se ve en cada movimiento. `t`: el instante en que llega tu golpe (o el suyo); `r`: el ritmo (1, normal; más, más lento); `pon(qué, llega, hasta, cómo, tarda)`; `antes`: con cuánto tiempo enseña la manopla.
// La manopla no espera el golpe quieta ni se echa atrás: va hacia él. `paso`: cuánto se acerca él; las manoplas van con su cuerpo.
const EMPUJA = 0.05;
function recibe(t, r, pon, antes, manos, torso, { paso = 0.05, cede, tarda = 0.25, arco } = {}) {
  const cuales = Object.keys(manos), [una] = cuales; for (const k of cuales) pon(k, t - antes, t + 0.06, manos[k], tarda * r, arco);
  if (cuales.length === 1) pon(una === 'l' ? 'r' : 'l', t - antes, t + 0.06, una === 'l' ? ESPERA_R : ESPERA, 0.28 * r, una === 'l' ? BAJA_R : BAJA);
  pon('torso', t - 0.03, t + 0.03, torso, 0.28 * r); if (paso) pon('paso', t - 0.03, t + 0.05, paso, 0.30 * r); return { ...(cede ? { cede } : { empuja: EMPUJA }), manos: cuales };
}
const HACE = {
  1: (t, r, pon, a) => recibe(t, r, pon, a, { l: RECTO }, -0.26),
  2: (t, r, pon, a) => recibe(t, r, pon, a, { r: RECTO_R }, 0.26),
  3: (t, r, pon, a) => recibe(t, r, pon, a, { l: GANCHO }, -0.12, { paso: 0.15 }), // los golpes cortos los recibe más cerca
  crd: (t, r, pon, a) => recibe(t, r, pon, a, { r: espejo(GANCHO) }, 0.12, { paso: 0.15 }),
  up: (t, r, pon, a) => recibe(t, r, pon, a, { r: espejo(DEBAJO) }, 0.18, { paso: 0.17 }),
  upi: (t, r, pon, a) => recibe(t, r, pon, a, { l: DEBAJO }, -0.18, { paso: 0.17 }),
  teep: (t, r, pon, a) => { // va directo al peto: aparta las manos, te deja la barriga y, al empujarle, se va un poco atrás
    pon('inclina', t - 0.05, t + 0.1, 0.10, 0.4 * r); pon('mira', t - 0.04, t + 0.16, [0, 1.365, 0], 0.38 * r); pon('ojo', t - 0.04, t + 0.16, [0.02, 1.49, 1.96], 0.38 * r); pon('abajo', t - 0.04, t + 0.16, 1, 0.38 * r); pon('torso', t - 0.03, t + 0.03, 0, 0.28 * r); pon('paso', t - 0.03, t + 0.02, 0, 0.34 * r); pon('paso', t + 0.10, t + 0.18, -0.12, 0.09);
    pon('l', t - a, t + 0.10, JUNTO, 0.30 * r); pon('r', t - a, t + 0.10, espejo(JUNTO), 0.30 * r); return { peto: true };
  },
  rod: (t, r, pon, a) => { // las dos delante del peto, de cerca e inclinado hacia ti: la rodilla entra hacia delante
    pon('inclina', t - 0.05, t + 0.1, 0.30, 0.4 * r); pon('mira', t - 0.12, t + 0.2 * r, [0, 1.24, 0], 0.4 * r); return recibe(t, r, pon, a, { l: PETO, r: espejo(PETO) }, 0, { paso: 0.15 });
  },
  mid: (t, r, pon, a) => { pon('ojo', t, t + 0.12, [-0.07, 1.47, 1.82], 0.4 * r); pon('mira', t - 0.05, t + 0.18 * r, [0.06, 1.35, 0], 0.4 * r); return recibe(t, r, pon, a, COSTADO, GIRA, { paso: 0.04 }); },
  dev: (t, r, pon, a) => { pon('ojo', t, t + 0.12, [0.07, 1.47, 1.82], 0.4 * r); pon('mira', t - 0.05, t + 0.18 * r, [-0.06, 1.35, 0], 0.4 * r); return recibe(t, r, pon, a, { l: espejo(COSTADO.r), r: espejo(COSTADO.l) }, -GIRA, { paso: 0.04 }); },
  low: (t, r, pon, a) => { // no se agacha: gira el cuerpo hacia la patada y la recibe en el escudo; la otra mano, abajo
    pon('torso', t - 0.05, t + 0.05, 0.30, 0.34 * r); pon('ojo', t - 0.04, t + 0.14, [-0.03, 1.47, 2.70], 0.42 * r); pon('mira', t - 0.06, t + 0.18 * r, [0.05, 1.24, 0], 0.42 * r); pon('r', t - a, t + 0.08, ESPERA_R, 0.28 * r, BAJA_R); pon('paso', t - 0.06, t + 0.10, 0, 0.42 * r); return { cede: [-0.016, 0, -0.020], manos: ['l'] };
  },
  esd: (t, r, pon) => { // su recto viene a tu cara y tú sales hacia tu derecha, por fuera
    pon('l', t + 0.02, t + 0.09, manopla([0.035, 1.51, 0.68], [-0.05, -0.04, 1], [-0.30, 1, 0]), 0.30 * r); pon('paso', t, t + 0.10, 0.34, 0.34 * r); pon('torso', t, t + 0.06, -0.34, 0.3 * r);
    pon('ojo', t - 0.02, t + 0.14 * r, [0.27, 1.37, 1.70], 0.30 * r); pon('mira', t - 0.02, t + 0.14 * r, [0.07, 1.42, 0], 0.30 * r); pon('rueda', t - 0.02, t + 0.10 * r, 0.09, 0.30 * r); return { suyo: true };
  },
  esi: (t, r, pon) => {
    pon('r', t + 0.02, t + 0.09, espejo(manopla([0.035, 1.51, 0.68], [-0.05, -0.04, 1], [-0.30, 1, 0])), 0.30 * r); pon('paso', t, t + 0.10, 0.34, 0.34 * r); pon('torso', t, t + 0.06, 0.34, 0.3 * r);
    pon('ojo', t - 0.02, t + 0.14 * r, [-0.27, 1.37, 1.70], 0.30 * r); pon('mira', t - 0.02, t + 0.14 * r, [-0.07, 1.42, 0], 0.30 * r); pon('rueda', t - 0.02, t + 0.10 * r, -0.09, 0.30 * r); return { suyo: true };
  },
  mld: (t, r, pon) => { // su crochet pasa por encima: bajas, cruzas por debajo y subes en el otro lado
    pon('l', t - 0.22 * r, t - 0.22 * r, LUNA[0], 0.30 * r); pon('l', t + 0.19 * r, t + 0.24 * r, LUNA[2], 0.41 * r, LUNA[1]); pon('l', t + 0.52 * r, t + 0.54 * r, QUIETO.l, 0.28 * r, RECOGE); pon('torso', t - 0.22 * r, t - 0.22 * r, 0.16, 0.2 * r); pon('torso', t + 0.19 * r, t + 0.22 * r, -0.62, 0.41 * r); pon('r', t - 0.2 * r, t + 0.26 * r, APARTE, 0.25 * r); pon('paso', t - 0.06, t + 0.10, 0.23, 0.30 * r);
    pon('ojo', t - 0.03, t + 0.07 * r, [0.08, 1.135, 1.715], 0.37 * r); pon('ojo', t + 0.44 * r, t + 0.80 * r, [0.24, 1.48, 1.70], 0.36 * r); pon('mira', t - 0.03, t + 0.07 * r, [0.03, 1.36, 0], 0.37 * r); pon('mira', t + 0.44 * r, t + 0.80 * r, [-0.03, 1.41, 0], 0.36 * r); pon('rueda', t, t + 0.05 * r, -0.07, 0.38 * r); return { suyo: true };
  },
  blo: (t, r, pon) => { // su patada entra baja por tu izquierda: la para tu rodilla
    pon('r', t - 0.24 * r, t - 0.24 * r, BARRE[0], 0.36 * r, POR_FUERA.r); pon('r', t, t + 0.06, BARRE[1], 0.24 * r); pon('r', t + 0.50 * r, t + 0.50 * r, QUIETO.r, 0.42 * r, POR_FUERA.r); pon('torso', t, t + 0.05, 0.42, 0.4 * r); pon('paso', t, t + 0.08, 0.26, 0.4 * r); pon('ladea', t, t + 0.05, 0.08, 0.3 * r);
    pon('ojo', t - 0.02, t + 0.12, [0.03, 1.55, 1.80], 0.4 * r); pon('mira', t - 0.05, t + 0.14 * r, [-0.06, 1.22, 0], 0.4 * r); return { suyo: true, para: true, cede: [-0.03, 0, -0.05], manos: ['r'] };
  },
  fuera: (t, r, pon) => { pon('ojo', t + 0.10 * r, t + 0.34 * r, [0, 1.50, 2.22], 0.34 * r); pon('paso', t + 0.10, t + 0.2 * r, 0.05, 0.3 * r); return { pies: true }; },
  entra: (t, r, pon) => { pon('ojo', t, t + 0.45 * r, [0, 1.49, 1.66], 0.34 * r); return { pies: true }; },
  piv: (t, r, pon) => { pon('giro', t + 0.12 * r, t + 0.24 * r, 0.72, 0.36 * r); return { pies: true }; }, // le ves de lado un instante, y se gira hacia ti
};
// Con el escudo en la izquierda, el jab también va a la otra manopla.
const CON_ESCUDO = { 1: (t, r, pon, a) => recibe(t, r, pon, a, { r: RECTO_R }, 0.10) };
// La manopla que va a buscarte la oreja al acabar: si la mano no está ahí, lo notas.
const TOCA = (lado, t, r, pon) => { const p = manopla([0.165, 1.50, 0.68], [-0.48, 0, 0.88], [-0.15, 1, 0]); pon(lado, t, t + 0.07, lado === 'l' ? p : espejo(p), 0.26 * r); pon('paso', t, t + 0.10, 0.42, 0.32 * r); pon('torso', t, t + 0.05, lado === 'l' ? -0.30 : 0.30, 0.3 * r); };

// Cuánto pasa entre un movimiento y el siguiente, a ritmo normal: lo que se tarda en hacer el primero y llegar al segundo.
const TIPO = (x) => ({ mld: 'luna', blo: 'para', fuera: 'fuera', entra: 'entra', piv: 'gira', esd: 'esquiva', esi: 'esquiva' }[x] || PIEZA[x].clase);
export const HUECO = {
  mano: { mano: 0.50, pierna: 0.74, esquiva: 0.70, luna: 0.78, para: 0.92, fuera: 0.55, gira: 0.66 },
  pierna: { mano: 0.88, fuera: 0.82 },
  esquiva: { mano: 0.50 }, luna: { mano: 0.52 }, para: { pierna: 0.86 },
  fuera: { entra: 0.80 }, entra: { mano: 0.52 }, gira: { mano: 1.02 },
};
export const hueco = (a, b) => HUECO[TIPO(a)][TIPO(b)];

// De «llega aquí a esta hora» a posturas seguidas. Entre dos cosas, si da tiempo, vuelve a la guardia; si no, hace el gesto de volver.
function claves(metas_, quieto, vuelve) {
  const metas = metas_.map((m) => ({ ...m })).filter((m, i, todas) => { const s = m.arco && m.valor === quieto && todas.find((o) => o.valor !== quieto && Math.abs(o.llega - m.llega) < 0.2); if (!s) return true; Object.assign(s, { arco: m.arco, llega: Math.max(s.llega, m.llega), tarda: m.tarda }); return false; }); // si iba a volver por un arco y ya le toca otra cosa, va derecha a ella por ese arco
  const k = [[-1, quieto]]; let fin = -1, valor = quieto;
  for (const { llega: a, hasta, valor: v, tarda, arco } of metas) {
    const llega = Math.max(a, fin + 0.04), sale = Math.max(fin, llega - tarda);
    if (valor !== quieto && sale - fin > vuelve) k.push([fin + vuelve, quieto], [sale, quieto]);
    else if (valor === v && llega - fin > 0.15 && v !== ESPERA && v !== ESPERA_R) k.push([(fin + llega) / 2, mezcla(v, quieto, 0.35)]);
    else if (sale > fin) k.push([sale, valor]);
    k.push([llega, v, valor === v ? undefined : arco]); fin = Math.max(llega, hasta); if (fin > llega) k.push([fin, v]); valor = v;
  }
  if (valor !== quieto) k.push([fin + vuelve, quieto]);
  return k;
}
// Los pies van detrás del cuerpo, a pasitos: con él quieto no se mueven, y si se acerca de verdad, sale antes el de delante y luego llega el otro.
const pisa = (k, t) => { const v = valorEn(k, t); return v - Math.min(0.06, Math.max(-0.06, v)); };
const pie = (k, t) => { const a = pisa(k, t - 0.03), b = pisa(k, t + 0.03); return [(a + b) / 2, Math.min(0.035, Math.abs(b - a) * 0.9)]; };
const bezier = (p, c, q, k) => mezcla(mezcla(p, c, k), mezcla(c, q, k), k);
function valorEn(k, t) {
  let i = k.length - 1; while (i > 0 && k[i][0] > t) i -= 1; if (i === k.length - 1 || t <= k[0][0]) return k[i][1];
  const [t0, a] = k[i], [t1, b, arco] = k[i + 1]; if (!arco) return mezcla(a, b, suave(t0, t1, t));
  const q = (t - t0) / (t1 - t0), e = q < 0.5 ? 1.6 * q * q + 0.2 * q : 1 - (1.6 * (1 - q) ** 2 + 0.2 * (1 - q)); // el arco pasa por en medio, a buena velocidad
  const c = Object.fromEntries(Object.keys(a).map((x) => [x, arco[x].map((v, j) => (x === 'm' ? 2 * v - (a[x][j] + b[x][j]) / 2 : v))])); return bezier(a, c, b, e);
}

// Una repetición. `ritmo`: 1 es el normal y 1,4 el de aprender. `toque`: con qué mano te busca la cara al acabar. `avisa`: false cuando no canta el combo; entonces enseña antes la manopla.
// `escudo`: si lo lleva; en «por piezas», también antes de llegar al low.
// `lado`: visto de lado se acerca de verdad, para los golpes cortos y para atacarte. Desde tus ojos se queda más lejos, para que lo veas entero.
const ENTRA = { 3: 0.20, crd: 0.20, up: 0.26, upi: 0.22, teep: 0.40, low: 0.26, esd: 0.34, esi: 0.34, mld: 0.42, blo: 0.46 };
export function repeticion(piezas, { ritmo: r = 1, toque = null, avisa = true, lado = false, escudo = llevaEscudo(piezas) } = {}) {
  const quieto = escudo ? QUIETO_E : QUIETO, metas = Object.fromEntries(Object.keys(QUIETO).filter((k) => k !== 'pies').map((k) => [k, []])); const pon = (que, llega, hasta, valor, tarda, arco) => { if (!escudo || que !== 'l') metas[que].push({ llega, hasta, valor, tarda, arco }); }; // el escudo no se mueve del muslo
  const golpes = []; let t = (avisa ? 0.52 : 0.72) * r;
  piezas.forEach((x, i) => { if (i) t += hueco(piezas[i - 1], x) * r; golpes.push({ t, x, ...((escudo && CON_ESCUDO[x]) || HACE[x])(t, r, lado ? (que, a, b, v, tarda, ...f) => (que === 'paso' ? pon(que, a, b, v + (ENTRA[x] || 0), tarda * 1.4, ...f) : pon(que, a, b, v, tarda, ...f)) : pon, avisa ? 0.09 * r : i ? 0.16 * r : 0.42 * r) }); });
  let dura = t + 0.80 * Math.max(0.8, r);
  if (toque) { const q = t + 0.74 * r; const con = escudo ? 'r' : toque; TOCA(con, q, r, pon); golpes.push({ t: q, x: 'toque', cede: [0, 0, 0], manos: [con] }); dura = q + 0.70 * Math.max(0.8, r); }
  Object.values(metas).forEach((m) => m.sort((a, b) => a.llega - b.llega));
  const pistas = Object.fromEntries(Object.entries(metas).map(([k, m]) => [k, claves(m, quieto[k], (['ojo', 'mira', 'rueda', 'abajo'].includes(k) ? 0.52 : 0.36) * r)]));
  dura = Math.max(dura, ...Object.values(pistas).map((k) => k[k.length - 1][0]));
  return {
    golpes, dura, pistas, quieto,
    en(q) { // cómo está todo en el segundo `q`
      const s = Object.fromEntries(Object.entries(pistas).map(([k, c]) => [k, valorEn(c, q)])); const brillo = { l: 0, r: 0, peto: 0 }; let agita = 0;
      for (const { t: h, cede, empuja, manos = [], suyo, peto } of golpes) {
        if (!cede && !empuja && !peto) continue; const c = suave(h - 0.01, h + 0.035, q) * (1 - suave(h + 0.05, h + 0.24, q)), luz = suave(h - 0.22, h - 0.06, q) * (1 - suave(h + 0.06, h + 0.2, q)) * (0.75 + 1.1 * c); agita += c * (suyo ? 2 : 1);
        const va = empuja && empuja * (suave(h - 0.13, h, q) * (1 - suave(h + 0.02, h + 0.20, q)) - 0.35 * suave(h, h + 0.03, q) * (1 - suave(h + 0.03, h + 0.12, q))); // va hacia el golpe y, al chocar, tiembla un poco
        for (const l of manos) { s[l] = { ...s[l], m: cede ? mas(s[l].m, cede, c) : mas(s[l].m, s[l].n, va) }; if (!suyo) brillo[l] = Math.max(brillo[l], luz); }
        if (peto) brillo.peto = Math.max(brillo.peto, luz);
      }
      return { ...s, pies: { l: pie(pistas.paso, q + 0.08), r: pie(pistas.paso, q - 0.08) }, brillo, agita };
    },
  };
}

// La postura completa, para enElCuerpo() y manoplas.js: lo de arriba más el vaivén de quien está vivo. `reloj` no se para nunca, tampoco entre repeticiones.
export function postura(s, reloj) {
  const v = Math.sin(reloj * Math.PI * 1.8), b = Math.sin(reloj * Math.PI * 3.6); const { l, r } = s;
  return {
    mano: { l: mas(l.m, [0.005 * v, -0.008 * b, s.paso - 0.006 * v]), r: mas(r.m, [0.005 * v, 0.008 * b, s.paso + 0.006 * v]) }, normal: { l: l.n, r: r.n }, arriba: { l: l.u, r: r.u }, codo: { l: l.e, r: r.e }, pies: s.pies,
    torso: s.torso + 0.05 * v, inclina: s.inclina, ladea: s.ladea + 0.012 * v, bota: 0.006 * b, paso: s.paso, giro: s.giro, escudo: s.escudo || 0, abajo: s.abajo || 0, brillo: s.brillo || { l: 0, r: 0, peto: 0 }, ojo: mas(s.ojo, [0, 0.004, 0.012], s.agita || 0), mira: s.mira, rueda: s.rueda,
  };
}

// Y de ahí, su cuerpo entero para cuerpo.js: la cadera acompaña al pecho, si se inclina dobla las rodillas, y siempre te mira.
const G = 180 / Math.PI, largo = (v) => Math.hypot(...v), normaliza = (v) => v.map((x) => x / largo(v)), punto = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
export const ejes = (n, u) => { const no = normaliza(n); return { no, ar: normaliza(mas(u, no, -punto(u, no))) }; }; // hacia dónde mira la manopla y hacia dónde queda su parte de arriba, a escuadra
export const PISA = { l: [0.12, 0.13, -4, 0], r: [-0.16, -0.40, -40, 8] }; // dónde pisa cada pie, hacia dónde mira y cuánto levanta el talón
export function enElCuerpo({ mano, normal, arriba, codo, pies, torso, inclina, ladea, bota, paso, escudo = 0 }) {
  const baja = Math.max(0, inclina - 0.07), t = torso * G; const P = { pelvis: [0, 0.892 + bota - 0.16 * baja, -0.17 + paso - 0.16 * baja], cadera: [t * 0.62 - 12, 2 + inclina * G * 0.45, -ladea * G * 0.4], pecho: [t, 2 + inclina * G, -ladea * G], cabeza: [0, 4, 0], ...Object.fromEntries(['l', 'r'].map((l) => { const [x, z, gira, talon] = PISA[l], [delante, alto, alLado = 0, vuelta = 0] = pies[l]; return [`pie_${l}`, [[1, 's', [x + alLado, z + delante], gira + vuelta, talon, 0, alto]]]; })) };
  for (const l of ['l', 'r']) { const { no, ar } = ejes(normal[l], arriba[l]); P[`mano_${l}`] = [[1, 'm', mas(mas(mano[l], ar, mezcla(-0.108, ESCUDO.alto / 2 + ESCUDO.asa + 0.074, l === 'l' ? escudo : 0)), no, mezcla(-0.047, -0.030, l === 'l' ? escudo : 0))]]; P[`codo_${l}`] = codo[l]; P[`pron_${l}`] = 0; } // la muñeca, detrás de la manopla; con el escudo, encima, en el asa
  return P;
}
