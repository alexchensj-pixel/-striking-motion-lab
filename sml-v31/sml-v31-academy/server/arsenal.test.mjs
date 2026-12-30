// El arsenal de la Academy: los siete codos, los cinco combos y la rutina de cadera, medidos sobre el muñeco.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cuerpo } from '../src/Client/entrenador/cuerpo.js';
import { CARA, CODOS, COMBOS, CUERPO, PIERNA } from '../src/Academy/arsenal/contenido.js';
import { CODOS_Y_COMBOS } from './codosContent.mjs';
import { movimientos } from '../src/Academy/arsenal/movimientos.js';
import { CODOS_K, FLUJO } from '../src/Academy/arsenal/posturas.js';

const FIGURA = JSON.parse(readFileSync(new URL('../src/Assets/Muneco/figura.json', import.meta.url))), resuelve = cuerpo(FIGURA), hace = movimientos({ resuelve, centro: FIGURA.centro });
const enteros = (S, sitio) => Object.entries(S).forEach(([h, { p, q }]) => assert.ok([...p.toArray(), ...q.toArray()].every(Number.isFinite), `${sitio}: ${h}`));

test('cada codo, cada combo y la rutina tienen su lección, con cada paso en su segundo', () => {
  assert.deepEqual([CODOS.length, COMBOS.length], [7, 5]); assert.deepEqual(CODOS.map((c) => c.id), Object.keys(CODOS_K));
  for (const c of COMBOS) { assert.equal(c.p.length, c.donde.length); assert.equal(c.p.length, c.golpes.length); assert.ok(c.donde.every((d) => [CARA, CUERPO, PIERNA].includes(d))); }
  const L = CODOS_Y_COMBOS.lessons; assert.deepEqual(L.map((l) => l.clips[0].en3d.join()), [...CODOS.map((c) => `codo,${c.id}`), ...COMBOS.map((c) => `combo,${c.id}`), 'cadera,movilidad']);
  for (const l of L) {
    const [parte, pieza] = l.clips[0].en3d, dura = hace[parte](pieza).dura, ts = l.steps.map((s) => s.t); assert.deepEqual(ts, [...ts].sort((a, b) => a - b), l.title); assert.ok(ts[0] > 0 && ts.at(-1) < dura - 0.3, l.title);
    if (parte === 'codo') assert.equal(ts[2], CODOS.find((c) => c.id === pieza).t, `${l.title}: el paso 3 es cuando llega`);
    if (parte === 'combo') { assert.deepEqual(ts, hace.combo(pieza).marcas.map((m) => Number(m.t.toFixed(2))), `${l.title}: cada paso, cuando llega su golpe`); assert.equal(l.steps.length, COMBOS.find((c) => c.id === pieza).golpes.length); }
    if (parte === 'cadera') assert.equal(l.steps.length, FLUJO.length);
  }
});
test('en el codo hacia atrás y en el codo en giro se mira antes de pegar', () => {
  const mira = (id, q) => { const P = hace.codo(id).en(q, 0).tu; return P.cabeza[0]; }; const falta = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
  assert.ok(falta(mira('giro', 1.55), 0) < 35, 'en giro: ve a quien tiene delante'); assert.ok(falta(mira('atras', 1.20), 180) < 35, 'hacia atrás: ve a quien tiene detrás'); assert.ok(mira('atras', 1.08) < -90, 'la cabeza va antes que el codo');
});
test('cada codo llega a la cara de quien está enfrente, ni por encima de la cabeza ni al hombro', () => {
  const S = resuelve(hace.guardia()), cabeza = S.head.p.y; for (const c of CODOS) { const y = hace.codo(c.id).marcas[0].punto.y; assert.ok(y > cabeza - 0.10 && y < cabeza + 0.05, `${c.id}: llega a ${y.toFixed(2)} y la cara está en ${cabeza.toFixed(2)}`); }
});
test('cada codo: al llegar, el brazo está doblado y lo que va delante es el codo, no la mano', () => {
  for (const c of CODOS) {
    const x = hace.codo(c.id), S = resuelve(x.en(c.t, 0).tu), codo = S.lowerarm_r.p, mano = S.hand_r.p, hombro = S.upperarm_r.p; for (let q = 0; q <= x.dura; q += 0.05) enteros(resuelve(x.en(q, 0).tu), `${c.id} ${q.toFixed(2)}`);
    assert.ok(mano.distanceTo(hombro) < 0.24, `${c.id}: el brazo no está doblado`); const va = codo.clone().sub(S.pelvis.p); const lejos = Math.hypot(va.x, va.z), manoLejos = Math.hypot(mano.x - S.pelvis.p.x, mano.z - S.pelvis.p.z); assert.ok(lejos > manoLejos + 0.1, `${c.id}: la mano llega antes que el codo`);
    if (c.id === 'atras') assert.ok(codo.z < hombro.z - 0.2, 'hacia atrás'); else assert.ok(codo.z > S.pelvis.p.z + 0.2, `${c.id}: no llega delante`);
  }
  const alto = (id, q) => { const c = CODOS.find((x) => x.id === id); return resuelve(hace.codo(id).en(c.t + q, 0).tu).lowerarm_r.p.y; };
  assert.ok(alto('ascendente', 0) > alto('ascendente', -0.24) + 0.3, 'el ascendente sube'); assert.ok(alto('descendente', 0.1) < alto('descendente', -0.21) - 0.3, 'el descendente baja'); assert.ok(alto('diagonal', 0.12) < alto('diagonal', -0.2) - 0.2, 'el diagonal cae'); assert.ok(Math.abs(alto('horizontal', 0) - alto('horizontal', -0.18)) < 0.08, 'el horizontal no sube ni baja');
});
test('cada golpe de los combos llega justo a su sitio y los pies no se hunden', () => {
  for (const c of COMBOS) {
    const x = hace.combo(c.id); assert.equal(x.marcas.length, c.p.length); x.golpes.forEach((g) => assert.ok(g.falla < 0.01, `${c.id}: ${g.x} se queda a ${(g.falla * 100).toFixed(1)} cm`));
    x.marcas.forEach((m, i) => { const alto = { [CARA]: [1.4, 1.7], [CUERPO]: [0.95, 1.3], [PIERNA]: [0.4, 0.8] }[c.donde[i]]; assert.ok(m.punto.y > alto[0] && m.punto.y < alto[1], `${c.id}: ${c.golpes[i]} da en ${m.punto.y.toFixed(2)}`); });
    for (let q = 0; q <= x.dura; q += 0.05) { const { tu, otro } = x.en(q, 0); for (const [n, P] of [['pega', tu], ['recibe', otro]]) { const S = resuelve(P); enteros(S, `${c.id} ${n}`); for (const l of ['l', 'r']) assert.ok(S[`ball_${l}`].p.y > 0, `${c.id}: el pie de quien ${n} se hunde en ${q.toFixed(2)}`); } }
  }
});
test('la rutina: nada atraviesa el suelo y acaba como empieza', () => {
  const x = hace.cadera(); assert.ok(x.dura > 40 && x.dura < 70); const MINIMO = { head: 0.12, hand_l: 0.09, hand_r: 0.09, calf_l: 0.035, calf_r: 0.035, pelvis: 0.12, ball_l: 0.005, ball_r: 0.005 };
  for (let q = 0; q < x.dura; q += 0.05) { const S = resuelve(x.en(q, 0).tu); enteros(S, `cadera ${q.toFixed(2)}`); for (const [h, m] of Object.entries(MINIMO)) assert.ok(S[h].p.y > m, `${h} atraviesa el suelo en ${q.toFixed(2)}: ${S[h].p.y.toFixed(3)}`); }
  const a = resuelve(x.en(0, 0).tu), b = resuelve(x.en(x.dura - 0.001, 0).tu); for (const h of ['head', 'hand_l', 'hand_r', 'foot_l', 'foot_r']) assert.ok(a[h].p.distanceTo(b[h].p) < 0.03, h);
});
