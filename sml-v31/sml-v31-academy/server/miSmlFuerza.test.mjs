// Las rutinas de fuerza: lo que manda el entrenador y en qué orden sale. Ejecutar: npm run test:entrenador
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EJERCICIOS } from '../src/Client/entrenador/ejercicios.js';
import { cantidad, loQueViene, pasosDe, RUTINAS, trasElCircuito } from '../src/Client/entrenador/rutinas.js';

const [una] = RUTINAS, pasos = pasosDe(una), hace = (b, serie) => pasos.filter((p) => p.que === 'haz' && p.b === b && (!serie || p.serie === serie));
test('la rutina 1 es la que ha escrito el entrenador', () => {
  assert.deepEqual(una.bloques.map((b) => b.ejercicios.map((e) => [e.titulo, cantidad(e)])).slice(1), [
    [['Press de hombro', '4–8 reps'], ['Press de pecho', '4–8 reps'], ['Hip thrust', '4–8 reps']],
    [['Zancadas', '10 reps'], ['Burpees', '15 reps'], ['Elevación de rodillas', 'A tu ritmo']],
    [['Remo con goma', '10 reps'], ['Swing con pesa rusa', '30–40 s'], ['Pallof explosivo', '12 reps por lado']]]);
  assert.deepEqual(pasos.find((p) => p.que === 'calienta').segundos, [600, 900]);
});
test('tres series de cada uno con dos minutos entre series, y ninguno al acabar', () => {
  assert.equal(hace(1).length, 9); const d = pasos.filter((p) => p.que === 'descansa'); assert.equal(d.length, 8); assert.ok(d.every((p) => p.segundos === 120 && p.b === 1));
  for (const p of d) assert.equal(loQueViene(pasos, pasos.indexOf(p)).que, 'haz'); assert.equal(pasos[pasos.indexOf(hace(1).at(-1)) + 1].que, 'bloque');
});
test('los circuitos van seguidos: cuatro series y la quinta, si quiere', () => {
  assert.deepEqual(hace(2, 1).map((p) => p.e.id), ['zancada-delante', 'burpees', 'rodillas-arriba']); assert.deepEqual(hace(3, 1).map((p) => [p.e.id, p.lado]), [['remo-goma', 0], ['swing', 0], ['pallof', 1], ['pallof', 2]]);
  const otras = pasos.flatMap((p, i) => (p.que === 'otra' ? [i] : [])); assert.equal(otras.length, 2);
  assert.equal(pasos[otras[0] - 1].serie, 4); assert.equal(pasos[otras[0] + 1].serie, 5); assert.deepEqual([pasos[trasElCircuito(pasos, otras[0])].que, pasos[trasElCircuito(pasos, otras[0])].b], ['bloque', 3]); assert.equal(trasElCircuito(pasos, otras[1]), pasos.length);
});
test('cada ejercicio tiene su entrenador 3D y cada rutina, su foto', () => { for (const r of RUTINAS) { assert.ok(existsSync(new URL(`../src/Assets/Images/academy/${r.foto}`, import.meta.url))); for (const e of r.bloques.flatMap((b) => b.ejercicios)) assert.ok(EJERCICIOS[e.id], e.id); } });
