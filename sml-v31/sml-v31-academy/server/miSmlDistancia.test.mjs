import test from 'node:test';
import assert from 'node:assert/strict';
import { combo, CORRIGE, NIVELES } from '../src/Client/entrenador/combos.js';
import { correccionDe, minutos, prueba, sesionDeSemana } from '../src/Client/entrenador/sesion.js';
import { GRABA, puntoDePartida, semanas, siguientePaso, ULTIMA } from '../src/Client/semana.js';

const usados = (rondas) => [...new Set(rondas.flatMap((r) => r.ids))], hechos = (n) => ({ clases: [], combos: Object.fromEntries(NIVELES.slice(0, n).flatMap((x) => x.combos.map((c) => [c.id, { veces: 2 }]))) });
test('cada semana solo pone combos que ya se han explicado, con cualquier fallo y lleve lo que lleve', () => {
  for (const n of [1, 2, 3, 4, 5]) for (const fallo of [null, ...Object.keys(CORRIGE)]) for (const e of [{ combos: {}, clases: [] }, hechos(n - 1), hechos(n)]) {
    const r = sesionDeSemana(e, n, { fallo }); assert.equal(r.length, 8); assert.ok(usados(r).every((id) => combo(id).nivel <= n), `semana ${n}, ${fallo}: ${usados(r)}`);
    assert.equal(new Set(r.filter((x) => x.que === 'Combo nuevo').flatMap((x) => x.ids)).size, 2); assert.ok(r.filter((x) => x.que === 'Combo nuevo').every((x) => combo(x.ids[0]).nivel === n)); assert.ok(r.at(-1).ids.length >= 1);
  }
});
test('la primera sesión empieza por el jab y llega al 1-2', () => {
  const r = sesionDeSemana({ combos: {}, clases: [] }, 1); assert.equal(r[0].ids[0], '1a'); assert.ok(usados(r).includes('1c')); assert.equal(minutos(r), 8);
});
test('repitiendo sesiones, acaba pasando por los seis combos de su semana', () => {
  for (const n of [1, 2, 3, 4, 5]) { const e = hechos(n - 1); for (let i = 0; i < 6; i++) usados(sesionDeSemana(e, n)).forEach((id) => { e.combos[id] = { veces: (e.combos[id]?.veces || 0) + 1 }; }); assert.ok(NIVELES[n - 1].combos.every((c) => e.combos[c.id]), `semana ${n}`); }
});
test('la corrección a distancia no pasa de su semana si tiene con qué; la del alumno no cambia', () => {
  assert.deepEqual(usados(correccionDe('cruzar', 1)), ['1a']); assert.deepEqual(usados(correccionDe('cruzar', 5)), ['1a', '5d']); assert.deepEqual(usados(correccionDe('cruzar')), ['1a', '5d']);
  for (const f of Object.keys(CORRIGE)) for (const n of [1, 2, 3, 4, 5]) assert.equal(correccionDe(f, n).length, 4);
});
test('la prueba sin cuenta: dos rondas del primer combo', () => { assert.deepEqual(prueba().map((r) => r.ids), [['1a'], ['1a']]); });

test('la semana: orden, lo que se salta no frena y al final no queda nada', () => {
  let e = { clases: [], combos: {} }, completadas = [], saltados = []; const orden = [];
  assert.equal(GRABA.length, ULTIMA + 1);
  for (let i = 0; i < 100; i++) {
    const p = siguientePaso(semanas({ completadas, entreno: e, saltados })); if (!p) break; orden.push(p.id);
    if (p.tipo === 'manoplas') { if (p.n === 2) saltados = [...saltados, p.id]; else e = { ...e, combos: { ...e.combos, ...Object.fromEntries(NIVELES[p.n - 1].combos.slice(0, 2).map((c) => [c.id, { veces: 1 }])) } }; } else if (p.tipo === 'video') e = { ...e, clases: [{ semana: p.n }, ...e.clases] }; else completadas = [...completadas, p.id];
  }
  assert.equal(orden.length, 35); assert.equal(new Set(orden).size, 35); assert.deepEqual(orden.slice(0, 7).filter((x) => /-1$/.test(x) && /manoplas|video/.test(x)), ['manoplas-1', 'video-1']);
  assert.equal(semanas({ completadas, entreno: e, saltados }).reduce((n, s) => n + s.hechos, 0), 34); assert.equal(puntoDePartida(e), false); assert.equal(puntoDePartida({ clases: [{ semana: 0 }] }), true);
});
