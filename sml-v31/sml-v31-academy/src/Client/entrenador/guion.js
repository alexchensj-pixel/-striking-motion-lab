// LO QUE HACE EL ENTRENADOR EN CADA REPETICIÓN: dónde pone cada manopla, cómo se mueve y desde dónde lo ves tú.
// Son solo números, en metros y segundos: los dibuja manoplas.js. Ejes: x hacia tu derecha, y hacia arriba, z hacia ti.
// `l` es su mano izquierda (la de tu derecha) y `r` la otra. De cada manopla: m, dónde está; n, hacia dónde mira; u, hacia dónde queda su parte de arriba.
import { PIEZA } from './combos.js';

export const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-6))); return k * k * (3 - 2 * k); };
export const mezcla = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : Object.fromEntries(Object.keys(a).map((q) => [q, mezcla(a[q], b[q], k)])));
const mas = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const espejo = (p) => ({ m: [-p.m[0], p.m[1], p.m[2]], n: [-p.n[0], p.n[1], p.n[2]], u: [-p.u[0], p.u[1], p.u[2]] });
const otro = ([x, ...resto]) => [-x, ...resto];

// Quieto, en guardia. Es de donde sale y adonde vuelve todo.
export const QUIETO = {
  r: { m: [-0.165, 1.35, 0.35], n: [0.38, 0.12, 1], u: [0.35, 1, 0] }, l: { m: [0.175, 1.31, 0.32], n: [-0.38, 0.12, 1], u: [-0.35, 1, 0] },
  torso: 0, inclina: 0, ladea: 0, paso: 0, giro: 0, ojo: [0, 1.50, 1.74], mira: [0, 1.40, 0], rueda: 0,
};
// Con las manos se pega EN CRUZ: tu izquierda a su izquierda y tu derecha a su derecha. Por eso las pone cerca del centro, delante de su cara. Aquí, su izquierda; la derecha es el espejo.
const RECTO = { m: [0.080, 1.485, 0.50], n: [-0.20, 0, 1], u: [-0.28, 1, 0] };
const GANCHO = { m: [0.060, 1.465, 0.47], n: [-0.88, 0.02, 0.48], u: [-0.12, 1, 0.12] }; // la palma hacia dentro: el crochet le llega por ese lado
const DEBAJO = { m: [0.095, 1.36, 0.50], n: [0, -0.92, 0.40], u: [0, 0.40, 0.92] }; // boca abajo, para el uppercut
const COSTADO = { l: { m: [0.33, 1.25, 0.32], n: [0.90, 0, 0.42], u: [-0.05, 1, 0] }, r: { m: [0.20, 1.33, 0.42], n: [0.80, 0, 0.60], u: [-0.10, 1, 0] } }; // las dos juntas, a la altura de las costillas
const LUNA = [{ m: [0.315, 1.47, 0.36], n: [-0.55, 0, 0.85], u: [-0.12, 1, 0.1] }, { m: [0.03, 1.565, 0.72], n: [-0.80, -0.12, 0.60], u: [-0.80, 0.42, 0.25] }, { m: [-0.315, 1.51, 0.46], n: [-0.85, 0, 0.12], u: [-0.75, 0.55, 0.05] }]; // su crochet: sale por tu derecha, pasa por encima y acaba a tu izquierda
const RECOGE = { m: [-0.05, 1.67, 0.21], n: [-0.30, 0, 1], u: [-0.30, 1, 0] }; // y vuelve por delante de su cara, para dejar sitio a la derecha
const BARRE = [{ m: [-0.42, 0.98, 0.30], n: [0.70, 0, 0.72], u: [-0.25, -1, 0.10] }, { m: [-0.16, 1.00, 0.80], n: [0.90, 0.10, 0.42], u: [0.10, -1, 0.55] }]; // su patada: entra baja, por tu izquierda
const APARTE = { m: [-0.205, 1.255, 0.31], n: [0.30, 0.18, 1], u: [0.35, 1, 0] };

// Lo que se ve en cada movimiento. `t`: el instante en que llega tu golpe (o el suyo); `r`: el ritmo (1, normal; más, más lento); `pon(qué, llega, hasta, cómo, tarda)`; `antes`: con cuánto tiempo enseña la manopla.
const recibe = (t, r, pon, antes, manos, torso, cede) => { for (const [k, p] of Object.entries(manos)) pon(k, t - antes, t + 0.06, p, 0.25 * r); pon('torso', t - 0.03, t + 0.03, torso, 0.28 * r); return { cede, manos: Object.keys(manos) }; };
const HACE = {
  1: (t, r, pon, a) => recibe(t, r, pon, a, { l: RECTO }, -0.26, [0, 0.004, -0.06]),
  2: (t, r, pon, a) => recibe(t, r, pon, a, { r: espejo(RECTO) }, 0.26, [0, 0.004, -0.06]),
  3: (t, r, pon, a) => recibe(t, r, pon, a, { l: GANCHO }, -0.12, [0.07, 0.004, -0.02]),
  crd: (t, r, pon, a) => recibe(t, r, pon, a, { r: espejo(GANCHO) }, 0.12, [-0.07, 0.004, -0.02]),
  up: (t, r, pon, a) => recibe(t, r, pon, a, { r: espejo(DEBAJO) }, 0.18, [0, 0.07, -0.01]),
  upi: (t, r, pon, a) => recibe(t, r, pon, a, { l: DEBAJO }, -0.18, [0, 0.07, -0.01]),
  teep: (t, r, pon, a) => { // las dos en la barriga: te empujan y se va un poco atrás
    pon('inclina', t - 0.05, t + 0.1, 0.10, 0.4 * r); pon('mira', t - 0.12, t + 0.22 * r, [0, 1.28, 0], 0.4 * r); pon('ojo', t, t + 0.12, [0.02, 1.49, 1.82], 0.35 * r); pon('paso', t + 0.10, t + 0.18, -0.12, 0.09);
    const p = { m: [0.082, 1.11, 0.36], n: [-0.10, 0.02, 1], u: [-0.18, 1, 0] }; return recibe(t, r, pon, a, { l: p, r: espejo(p) }, 0, [0, 0.01, -0.10]);
  },
  rod: (t, r, pon, a) => { // de cerca y mirando hacia abajo: la rodilla entra hacia delante
    pon('paso', t - 0.05, t + 0.16, 0.14, 0.4 * r); pon('inclina', t - 0.05, t + 0.1, 0.12, 0.4 * r); pon('mira', t - 0.12, t + 0.2 * r, [0, 1.24, 0], 0.4 * r);
    const p = { m: [0.078, 1.13, 0.50], n: [-0.06, -0.50, 0.86], u: [-0.12, 0.86, 0.50] }; return recibe(t, r, pon, a, { l: p, r: espejo(p) }, 0, [0, 0.04, -0.07]);
  },
  mid: (t, r, pon, a) => { pon('ojo', t, t + 0.12, [-0.07, 1.47, 1.82], 0.4 * r); pon('mira', t - 0.05, t + 0.18 * r, [0.06, 1.35, 0], 0.4 * r); pon('ladea', t, t + 0.1, 0.05, 0.3 * r); return recibe(t, r, pon, a, COSTADO, 0.32, [-0.06, 0.004, -0.02]); },
  dev: (t, r, pon, a) => { pon('ojo', t, t + 0.12, [0.07, 1.47, 1.82], 0.4 * r); pon('mira', t - 0.05, t + 0.18 * r, [-0.06, 1.35, 0], 0.4 * r); pon('ladea', t, t + 0.1, -0.05, 0.3 * r); return recibe(t, r, pon, a, { l: espejo(COSTADO.r), r: espejo(COSTADO.l) }, -0.32, [0.06, 0.004, -0.02]); },
  low: (t, r, pon, a) => { // la manopla baja al muslo, con los dedos hacia el suelo, y se agacha con ella
    pon('inclina', t - a, t + 0.08, 0.42, 0.34 * r); pon('ladea', t - a, t + 0.08, -0.20, 0.34 * r); pon('ojo', t, t + 0.12, [-0.05, 1.46, 1.90], 0.4 * r); pon('mira', t - 0.12, t + 0.2 * r, [0.05, 1.13, 0], 0.36 * r);
    return recibe(t, r, pon, a, { l: { m: [0.30, 0.85, 0.37], n: [0.74, 0, 0.67], u: [0.12, -1, 0.05] } }, -0.10, [-0.05, 0.004, -0.02]);
  },
  esd: (t, r, pon) => { // su recto viene a tu cara y tú sales hacia tu derecha, por fuera
    pon('l', t + 0.02, t + 0.09, { m: [0.035, 1.51, 1.02], n: [-0.05, -0.04, 1], u: [-0.30, 1, 0] }, 0.30 * r); pon('paso', t, t + 0.10, 0.34, 0.34 * r); pon('torso', t, t + 0.06, -0.34, 0.3 * r);
    pon('ojo', t - 0.02, t + 0.14 * r, [0.27, 1.37, 1.70], 0.30 * r); pon('mira', t - 0.02, t + 0.14 * r, [0.07, 1.42, 0], 0.30 * r); pon('rueda', t - 0.02, t + 0.10 * r, 0.09, 0.30 * r); return { suyo: true };
  },
  esi: (t, r, pon) => {
    pon('r', t + 0.02, t + 0.09, espejo({ m: [0.035, 1.51, 1.02], n: [-0.05, -0.04, 1], u: [-0.30, 1, 0] }), 0.30 * r); pon('paso', t, t + 0.10, 0.34, 0.34 * r); pon('torso', t, t + 0.06, 0.34, 0.3 * r);
    pon('ojo', t - 0.02, t + 0.14 * r, [-0.27, 1.37, 1.70], 0.30 * r); pon('mira', t - 0.02, t + 0.14 * r, [-0.07, 1.42, 0], 0.30 * r); pon('rueda', t - 0.02, t + 0.10 * r, -0.09, 0.30 * r); return { suyo: true };
  },
  mld: (t, r, pon) => { // su crochet pasa por encima: bajas, cruzas por debajo y subes en el otro lado
    pon('l', t - 0.22 * r, t - 0.22 * r, LUNA[0], 0.30 * r); pon('l', t + 0.19 * r, t + 0.24 * r, LUNA[2], 0.41 * r, LUNA[1]); pon('l', t + 0.52 * r, t + 0.54 * r, QUIETO.l, 0.28 * r, RECOGE); pon('torso', t - 0.22 * r, t - 0.22 * r, 0.16, 0.2 * r); pon('torso', t + 0.19 * r, t + 0.22 * r, -0.62, 0.41 * r); pon('r', t - 0.2 * r, t + 0.26 * r, APARTE, 0.25 * r); pon('paso', t - 0.06, t + 0.10, 0.23, 0.30 * r);
    pon('ojo', t - 0.03, t + 0.07 * r, [0.08, 1.135, 1.715], 0.37 * r); pon('ojo', t + 0.44 * r, t + 0.80 * r, [0.24, 1.48, 1.70], 0.36 * r); pon('mira', t - 0.03, t + 0.07 * r, [0.03, 1.36, 0], 0.37 * r); pon('mira', t + 0.44 * r, t + 0.80 * r, [-0.03, 1.41, 0], 0.36 * r); pon('rueda', t, t + 0.05 * r, -0.07, 0.38 * r); return { suyo: true };
  },
  blo: (t, r, pon) => { // su patada entra baja por tu izquierda: la para tu rodilla
    pon('r', t - 0.24 * r, t - 0.24 * r, BARRE[0], 0.30 * r); pon('r', t, t + 0.06, BARRE[1], 0.24 * r); pon('torso', t, t + 0.05, 0.42, 0.4 * r); pon('paso', t, t + 0.08, 0.26, 0.4 * r); pon('ladea', t, t + 0.05, 0.08, 0.3 * r);
    pon('ojo', t - 0.02, t + 0.12, [0.03, 1.55, 1.80], 0.4 * r); pon('mira', t - 0.05, t + 0.14 * r, [-0.06, 1.22, 0], 0.4 * r); return { suyo: true, para: true, cede: [-0.03, 0, -0.05], manos: ['r'] };
  },
  fuera: (t, r, pon) => { pon('ojo', t + 0.10 * r, t + 0.34 * r, [0, 1.50, 2.22], 0.34 * r); pon('paso', t + 0.10, t + 0.2 * r, 0.05, 0.3 * r); return { pies: true }; },
  entra: (t, r, pon) => { pon('ojo', t, t + 0.45 * r, [0, 1.49, 1.66], 0.34 * r); return { pies: true }; },
  piv: (t, r, pon) => { pon('giro', t + 0.12 * r, t + 0.24 * r, 0.72, 0.36 * r); return { pies: true }; }, // le ves de lado un instante, y se gira hacia ti
};
// La manopla que va a buscarte la cara al acabar: si la mano no está arriba, lo notas.
const TOCA = (lado, t, r, pon) => { const p = { m: [0.135, 1.475, 1.10], n: [-0.30, 0, 0.95], u: [-0.15, 1, 0] }; pon(lado, t, t + 0.07, lado === 'l' ? p : espejo(p), 0.26 * r); pon('paso', t, t + 0.10, 0.42, 0.32 * r); pon('torso', t, t + 0.05, lado === 'l' ? -0.30 : 0.30, 0.3 * r); };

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
function claves(metas, quieto, vuelve) {
  const k = [[-1, quieto]]; let fin = -1, valor = quieto;
  for (const { llega: a, hasta, valor: v, tarda, arco } of metas) {
    const llega = Math.max(a, fin + 0.04), sale = Math.max(fin, llega - tarda);
    if (valor !== quieto && sale - fin > vuelve) k.push([fin + vuelve, quieto], [sale, quieto]);
    else if (valor === v && llega - fin > 0.15) k.push([(fin + llega) / 2, mezcla(v, quieto, 0.55)]);
    else if (sale > fin) k.push([sale, valor]);
    k.push([llega, v, arco]); fin = Math.max(llega, hasta); if (fin > llega) k.push([fin, v]); valor = v;
  }
  if (valor !== quieto) k.push([fin + vuelve, quieto]);
  return k;
}
const bezier = (p, c, q, k) => mezcla(mezcla(p, c, k), mezcla(c, q, k), k);
function valorEn(k, t) {
  let i = k.length - 1; while (i > 0 && k[i][0] > t) i -= 1; if (i === k.length - 1 || t <= k[0][0]) return k[i][1];
  const [t0, a] = k[i], [t1, b, arco] = k[i + 1]; if (!arco) return mezcla(a, b, suave(t0, t1, t));
  const q = (t - t0) / (t1 - t0), e = q < 0.5 ? 1.6 * q * q + 0.2 * q : 1 - (1.6 * (1 - q) ** 2 + 0.2 * (1 - q)); // el arco pasa por en medio, a buena velocidad
  const c = Object.fromEntries(Object.keys(a).map((x) => [x, arco[x].map((v, j) => (x === 'm' ? 2 * v - (a[x][j] + b[x][j]) / 2 : v))])); return bezier(a, c, b, e);
}

// Una repetición. `ritmo`: 1 es el normal y 1,4 el de aprender. `toque`: con qué mano te busca la cara al acabar. `avisa`: false cuando no canta el combo; entonces enseña antes la manopla.
export function repeticion(piezas, { ritmo: r = 1, toque = null, avisa = true } = {}) {
  const metas = Object.fromEntries(Object.keys(QUIETO).map((k) => [k, []])); const pon = (que, llega, hasta, valor, tarda, arco) => metas[que].push({ llega, hasta, valor, tarda, arco });
  const golpes = []; let t = (avisa ? 0.52 : 0.72) * r;
  piezas.forEach((x, i) => { if (i) t += hueco(piezas[i - 1], x) * r; golpes.push({ t, x, ...HACE[x](t, r, pon, avisa ? 0.09 * r : i ? 0.16 * r : 0.42 * r) }); });
  let dura = t + 0.80 * Math.max(0.8, r);
  if (toque) { const q = t + 0.74 * r; TOCA(toque, q, r, pon); golpes.push({ t: q, x: 'toque', cede: [0, 0, 0], manos: [toque] }); dura = q + 0.70 * Math.max(0.8, r); }
  Object.values(metas).forEach((m) => m.sort((a, b) => a.llega - b.llega));
  const pistas = Object.fromEntries(Object.entries(metas).map(([k, m]) => [k, claves(m, QUIETO[k], (k === 'ojo' || k === 'mira' || k === 'rueda' ? 0.52 : 0.36) * r)]));
  dura = Math.max(dura, ...Object.values(pistas).map((k) => k[k.length - 1][0]));
  return {
    golpes, dura, pistas,
    en(q) { // cómo está todo en el segundo `q`
      const s = Object.fromEntries(Object.entries(pistas).map(([k, c]) => [k, valorEn(c, q)])); const brillo = { l: 0, r: 0 }; let agita = 0;
      for (const { t: h, cede, manos = [], suyo } of golpes) {
        if (!cede) continue; const c = suave(h - 0.01, h + 0.035, q) * (1 - suave(h + 0.05, h + 0.24, q)), luz = suave(h - 0.22, h - 0.06, q) * (1 - suave(h + 0.06, h + 0.2, q)) * (0.75 + 1.1 * c); agita += c * (suyo ? 2 : 1);
        for (const l of manos) { s[l] = { ...s[l], m: mas(s[l].m, cede, c) }; if (!suyo) brillo[l] = Math.max(brillo[l], luz); }
      }
      return { ...s, brillo, agita };
    },
  };
}

// La postura completa para manoplas.js: lo de arriba más el vaivén de quien está vivo. `reloj` no se para nunca, tampoco entre repeticiones.
export function postura(s, reloj) {
  const v = Math.sin(reloj * Math.PI * 1.8), b = Math.sin(reloj * Math.PI * 3.6); const { l, r } = s;
  return {
    mano: { l: mas(l.m, [0.005 * v, -0.008 * b, -0.006 * v]), r: mas(r.m, [0.005 * v, 0.008 * b, 0.006 * v]) }, normal: { l: l.n, r: r.n }, arriba: { l: l.u, r: r.u },
    torso: s.torso + 0.05 * v, inclina: s.inclina, ladea: s.ladea + 0.012 * v, bota: 0.006 * b, paso: s.paso, giro: s.giro, brillo: s.brillo || { l: 0, r: 0 }, ojo: mas(s.ojo, [0, 0.004, 0.012], s.agita || 0), mira: s.mira, rueda: s.rueda,
  };
}
