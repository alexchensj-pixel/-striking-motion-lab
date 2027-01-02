// Entrena conmigo: el vídeo y el entrenador 3D a la vez. Ejecutar: npm run test:entrenador
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cuerpo } from '../src/Client/entrenador/cuerpo.js';
import { alOtroLado, ejercicio, EJERCICIOS } from '../src/Client/entrenador/ejercicios.js';
import { compas, enVoz, EXPLOSIVA, JUNTOS, minutosDe, RONDA } from '../src/Client/entrenador/juntos.js';

const figura = JSON.parse(readFileSync(new URL('../src/Assets/Muneco/figura.json', import.meta.url))), resuelve = cuerpo(figura), hecho = (id) => ({ ...EJERCICIOS[id], ...ejercicio(id, { resuelve }) });
const lejos = (a, b) => a.distanceTo(b), clip = (n, x) => new URL(`../src/Assets/${x === 'mp4' ? 'Video' : 'Images'}/academy/${n}.${x}`, import.meta.url);
// lo que dura un mp4, en segundos: caja mvhd
const dura = (n) => { const b = readFileSync(clip(n, 'mp4')), i = b.indexOf('mvhd') + 4, v = b[i]; return v ? Number(b.readBigUInt64BE(i + 24)) / b.readUInt32BE(i + 20) : b.readUInt32BE(i + 16) / b.readUInt32BE(i + 12); };

test('las tres clases son las de sus lecciones, en rondas de dos minutos', () => {
  assert.equal(RONDA, 120); assert.deepEqual(JUNTOS.map((c) => [c.leccion, c.rondas.length, minutosDe(c)]), [['rutina', 8, 20], ['juego-de-pies', 5, 11], ['movilidad', 5, 11]]);
  for (const c of [...JUNTOS, EXPLOSIVA]) for (const r of c.rondas) { assert.ok(r.titulo && r.texto && EJERCICIOS[r.ejercicio], r.clip); assert.ok(existsSync(clip(r.clip, 'mp4')) && existsSync(clip(r.clip, 'jpg')), r.clip); }
  assert.equal(enVoz('1-2-3 y middle'), 'uno, dos, tres y middle'); assert.equal(enVoz('30 patadas'), '30 patadas');
});
test('la de fuerza va por tiempo, en tramos cortos', () => { assert.deepEqual([EXPLOSIVA.rondas.length, EXPLOSIVA.trabajo, EXPLOSIVA.descanso, minutosDe(EXPLOSIVA)], [8, 20, 40, 7]); assert.equal(new Set(EXPLOSIVA.rondas.map((r) => r.titulo)).size, 8); });
test('cada ejercicio dura lo mismo que su vídeo', () => { for (const c of [...JUNTOS, EXPLOSIVA]) for (const r of c.rondas) assert.ok(Math.abs(dura(r.clip) - EJERCICIOS[r.ejercicio].dura) < 0.05, `${r.clip}: ${dura(r.clip)}`); });

test('se repite sin saltos, sin hundirse y sin que la mano se quede lejos de la cabeza', () => {
  for (const id of Object.keys(EJERCICIOS)) {
    const e = hecho(id); let antes = null, primero = null;
    for (let i = 0; i <= Math.round(e.dura / 0.02); i += 1) {
      const t = Math.min(e.dura, i * 0.02), S = resuelve(e.en(t >= e.dura ? e.dura - 1e-6 : t)); primero ||= S;
      for (const k of ['pelvis', 'head', 'hand_l', 'hand_r', 'foot_l', 'foot_r']) { const p = S[k].p; assert.ok([p.x, p.y, p.z].every(Number.isFinite), `${id} ${t}`); assert.ok(p.y > 0, `${id} ${t.toFixed(2)}: ${k} bajo el suelo`); if (antes) assert.ok(lejos(p, antes[k].p) / 0.02 < 16, `${id} ${t.toFixed(2)}: ${k} salta a ${(lejos(p, antes[k].p) / 0.02).toFixed(1)} m/s`); }
      antes = S;
    }
    for (const k of ['pelvis', 'hand_l', 'hand_r', 'foot_l', 'foot_r']) assert.ok(lejos(antes[k].p, primero[k].p) < 0.03, `${id}: ${k} no acaba donde empieza (${lejos(antes[k].p, primero[k].p).toFixed(3)})`);
  }
});
test('en el segundo del golpe, el brazo o la pierna está estirado', () => {
  for (const id of Object.keys(EJERCICIOS)) { const e = hecho(id); for (const g of e.golpes.filter((x) => ['1', '2'].includes(x.x))) { const l = g.x === '1' ? 'l' : 'r', S = resuelve(e.en(g.t)); assert.ok(lejos(S[`hand_${l}`].p, S[`upperarm_${l}`].p) > 0.44, `${id} ${g.t}`); } }
  for (const [id, t, l] of [['patadas', 0.7, 'r'], ['patadas', 1.4, 'r'], ['frontales', 1.5, 'l'], ['frontales', 3.37, 'r'], ['bloqueo', 0.5, 'r'], ['bloqueo', 2, 'r'], ['uno-dos-tres-middle', 1.36, 'r']]) { const S = resuelve(hecho(id).en(t)); assert.ok(S[`foot_${l}`].p.y > 0.75, `${id} ${t}: el pie, a ${S[`foot_${l}`].p.y.toFixed(2)}`); }
});
test('del otro lado hace lo mismo, en espejo', () => {
  const e = hecho('patadas'); for (const t of [0, 0.35, 0.7]) { const a = resuelve(e.en(t)), b = resuelve(alOtroLado(e.en(t))); for (const [x, y] of [['foot_l', 'foot_r'], ['hand_r', 'hand_l'], ['pelvis', 'pelvis']]) { const p = b[y].p.clone(); p.x *= -1; assert.ok(lejos(a[x].p, p) < 0.02, `${t} ${x}`); } }
});
test('el entrenador sigue al vídeo y, si no hay vídeo, sigue solo', () => {
  let q; const c = compas(3); for (let i = 0; i < 300; i += 1) q = c(i / 60, true, ((i / 60) * 1.0 + 0.1) % 3); assert.ok(Math.abs(q - ((299 / 60 + 0.1) % 3)) < 0.02);
  const s = compas(3); for (let i = 0; i <= 240; i += 1) q = s(i / 60, true, null); assert.ok(Math.abs(q - 1) < 0.01); assert.equal(s(4.2, false, null), q); // en pausa no avanza
});
