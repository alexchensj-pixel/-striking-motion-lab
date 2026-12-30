// De las posturas al movimiento: cada pieza del arsenal, lista para dibujar. No dibuja nada: así también se puede probar sin pantalla.
import { combina } from '../../Client/entrenador/tuyo.js';
import { ejercicio } from '../../Client/entrenador/ejercicios.js';
import { CODOS, COMBOS } from './contenido.js';
import { CODOS_K, DE_COMBO, ENTRE, flujo, recibe } from './posturas.js';

// Al pasar de estar de pie a estar de rodillas, el pie se queda por encima del suelo.
const PISO = 0.014;
const sobreElSuelo = (P, resuelve) => {
  const S = resuelve(P); for (const l of ['l', 'r']) { const sube = PISO - S[`ball_${l}`].p.y; if (sube > 0) P[`pie_${l}`] = P[`pie_${l}`].map(([k, que, ...f]) => (que === 's' ? [k, que, f[0], f[1], f[2] || 0, f[3] || 0, (f[4] || 0) + sube] : [k, que, f[0], [f[1][0], f[1][1] + sube, f[1][2]], f[2]])); }
  return P;
};

export function movimientos({ resuelve, centro }) {
  const hechos = new Map(), una = (id, haz) => { if (!hechos.has(id)) hechos.set(id, haz()); return hechos.get(id); };
  const codo = (id) => una(id, () => {
    const c = CODOS.find((x) => x.id === id), { cuerpos, en, dura } = ejercicio({ dura: c.dura, golpes: [{ t: c.t, k: CODOS_K[id] }] }, { resuelve });
    const punto = (q) => resuelve(en(q)).lowerarm_r.p, [a, b] = c.traza, traza = Array.from({ length: 33 }, (_, i) => punto(c.t + a + (b - a) * i / 32));
    if (b <= 0.02) { const fin = traza[32], v = fin.clone().sub(traza[29]).normalize(); traza.push(fin.clone().addScaledVector(v, 0.07), fin.clone().addScaledVector(v, 0.15)); } // si el codo se para ahí, la flecha sigue un poco: se ve hacia dónde iba
    return { dura, cuerpos, en: (q, reloj) => ({ tu: en(q, reloj) }), marcas: [{ t: c.t, punto: punto(c.t), texto: 'CODO', parte: 'lowerarm_r' }], traza: { puntos: traza, de: c.t + a, a: c.t + b } };
  });
  const combo = (id) => una(id, () => {
    const c = COMBOS.find((x) => x.id === id); let otro = null; const hecho = combina(c.p, { resuelve, centro, ritmo: 1, lejos: ENTRE, mas: DE_COMBO, rival: (p, r) => { otro = recibe(resuelve, c.donde)(p, r); return otro; } });
    const { desde, golpes } = hecho, dura = Math.max(hecho.dura, golpes.at(-1).t + 0.9) + 0.35, cuerpos = Array.from({ length: Math.ceil((dura - desde) * 15) }, (_, i) => resuelve(hecho.en(Math.min(hecho.dura, desde + i / 15)).tuya));
    // de donde está quien recibe a donde está quien pega: enfrente y mirándole
    const marcas = golpes.map((g, i) => { const { x, y, z } = otro.diana(i)[0][0]; return { t: g.t - desde, punto: { x: -x, y, z: ENTRE - z }, texto: c.donde[i].toUpperCase() }; });
    return { dura: dura - desde, cuerpos, golpes, marcas, lejos: ENTRE, en: (q, reloj) => { const t = Math.min(hecho.dura, q + desde); return { tu: hecho.en(t, reloj).tuya, otro: otro.en(q + desde).P }; } };
  });
  const cadera = () => una('movilidad', () => { const { dura, posturas, partes } = flujo(), e = ejercicio({ dura, posturas, pisadas: true }, { resuelve }); return { dura, partes, cuerpos: e.cuerpos, en: (q, reloj) => ({ tu: sobreElSuelo(e.en(q, reloj), resuelve) }), marcas: [] }; });
  const guardia = () => una('guardia', () => recibe(resuelve, ['cara'])(['1'], 1).en(0).P); // la otra persona, quieta
  return { codo, combo, cadera, guardia };
}
