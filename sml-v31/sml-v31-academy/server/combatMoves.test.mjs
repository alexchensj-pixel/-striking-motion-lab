// El laboratorio 3D: que las fases, los textos y las señales cuadren con lo que hace el muñeco.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { movimiento } from '../src/Muneco/movimiento.js';
import { MOVES, MOVE_ORDER, cualMove, impactos, objetivo, rival } from '../src/combat/moves.js';

const recurso = (nombre) => readFileSync(new URL(`../src/Assets/Muneco/${nombre}`, import.meta.url));
const FIGURA = JSON.parse(recurso('figura.json'));
const datos = Object.fromEntries(MOVE_ORDER.map((id) => { const b = gunzipSync(recurso(`${id}.bin`)); return [id, new Int16Array(b.buffer, b.byteOffset, b.length / 2)]; }));
const mov = Object.fromEntries(MOVE_ORDER.map((id) => [id, { ...movimiento(FIGURA, id, datos[id]), id }]));
const lejos = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const partes = (p) => ({ cabeza: p.head, pelvis: p.pelvis, ...Object.fromEntries(['L', 'R'].flatMap((s) => [
  ...Object.entries(p.arms[s]).map(([k, v]) => [`${k}${s}`, v]), ...Object.entries(p.legs[s]).map(([k, v]) => [`${k}${s}`, v])])) });
const instantes = (id) => Array.from({ length: mov[id].cuadros + 1 }, (_, i) => i / mov[id].cuadros); // el último es otra vez el primero

test('están las mismas técnicas en la lista, en los textos y en el muñeco', () => {
  assert.deepEqual([...MOVE_ORDER].sort(), Object.keys(MOVES).sort());
  assert.deepEqual([...MOVE_ORDER].sort(), Object.keys(FIGURA.tecnicas).sort());
  assert.deepEqual(['guard', 'hook', 'slip', 'lowkick', 'middlekick', 'jab', 'nada', null].map(cualMove), ['guardia', 'crochet', 'esquiva', 'low-kick', 'middle-kick', 'jab', 'jab', 'jab']);
});

test('las fases cubren el movimiento entero, en orden y con su texto', () => {
  for (const id of MOVE_ORDER) {
    const m = MOVES[id]; assert.ok(m.label && m.phases.length === 4 && m.labels.length >= 2, id);
    assert.ok(Math.abs(m.dura - mov[id].dura) < 1e-6, `${id}: las fases duran ${m.dura} s y el muñeco, ${mov[id].dura} s`);
    m.phases.forEach((f, i) => {
      assert.equal(f.t0, i ? m.phases[i - 1].t1 : 0, `${id} · ${f.name}`);
      assert.ok(f.t0 <= f.ver && f.ver < f.t1, `${id} · ${f.name}: se para dentro de su fase`);
      assert.ok(f.name && /\.$/.test(f.cue), `${id} · ${f.name}: falta el texto`);
    });
    assert.equal(m.phases.at(-1).t1, 1, id);
  }
});

test('el muñeco empieza y acaba en guardia, no da saltos y no se hunde en el suelo', () => {
  for (const id of MOVE_ORDER) for (const l of [1, 0]) {
    assert.equal(datos[id].length, 2 * mov[id].cuadros * (FIGURA.huesos.length * 7 + FIGURA.corrige.length), `${id}.bin`);
    let antes;
    for (const t of instantes(id)) {
      const p = partes(mov[id].pose(l, t)); const donde = `${id}${l ? '' : ' (así no)'}, segundo ${(t * mov[id].dura).toFixed(2)}`;
      for (const [k, v] of Object.entries(p)) {
        assert.ok(v.every(Number.isFinite), `${donde}: ${k}`);
        if (antes) assert.ok(lejos(v, antes[k]) < 0.32, `${donde}: ${k} salta ${lejos(v, antes[k]).toFixed(2)} m`); // 0,32 m por fotograma son 9,6 m/s: una patada
      }
      for (const k of ['heelL', 'heelR', 'toeL', 'toeR']) assert.ok(p[k][1] > -0.015, `${donde}: ${k} bajo el suelo`);
      antes = p;
    }
    const p = mov[id].pose(l, 0);
    for (const s of ['L', 'R']) assert.ok(p.arms[s].glove[1] > p.shoulder[s][1], `${id}: empieza con las manos arriba`);
  }
});

test('el impacto se marca cuando el golpe llega, y el objetivo está delante', () => {
  for (const id of MOVE_ORDER.filter((x) => MOVES[x].impacts.length && MOVES[x].impactLabel !== 'PASA')) {
    const m = MOVES[id];
    impactos(mov[id], 1).forEach(({ t }, i) => {
      const parte = m.effectors[m.impacts[i].de || 0]; const alcance = (x) => { const p = mov[id].pose(1, x); const e = parte(p); return Math.hypot(e[0] - p.pelvis[0], e[2] - p.pelvis[2]); };
      const cerca = instantes(id).filter((x) => Math.abs(x - t) * mov[id].dura < 0.3).map(alcance);
      assert.ok(alcance(t) > 0.97 * Math.max(...cerca), `${id}: en el impacto ${i + 1} llega a ${alcance(t).toFixed(2)} m y puede llegar a ${Math.max(...cerca).toFixed(2)} m`);
      const fase = m.phases.findIndex((f) => t >= f.t0 && t < f.t1); assert.equal(fase, m.numerados ? i : 2, `${id}: el impacto cae en «${m.phases[fase].name}»`);
    });
    if (m.target) assert.ok(objetivo(mov[id]).center[2] > 0.5, `${id}: objetivo`);
  }
});

test('en las defensas, el puño del rival pasa sin tocar la cabeza y pasaría por donde estaba', () => {
  const defensas = MOVE_ORDER.filter((id) => rival(mov[id]));
  assert.deepEqual(defensas, ['esquiva', 'media-luna', 'esquivar-y-responder']);
  for (const id of defensas) {
    const { donde } = rival(mov[id]); const quieta = mov[id].pose(1, 0).head;
    const llega = Array.from({ length: 261 }, (_, i) => i / 260).filter((t) => donde(t)[3] > 0.5);
    const hueco = Math.min(...llega.map((t) => lejos(donde(t).slice(0, 3), mov[id].pose(1, t).head)));
    assert.ok(hueco > 0.24, `${id}: pasa a ${hueco.toFixed(2)} m`); // la cabeza y el guante juntos ocupan unos 0,2 m
    assert.ok(Math.min(...llega.map((t) => lejos(donde(t).slice(0, 3), quieta))) < 0.1, `${id}: sin moverse, le daría`);
  }
});
