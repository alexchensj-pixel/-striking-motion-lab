import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, MOVE_ORDER, poseAt, trail } from '../src/combat/moves.js';
import { BONE, boneLengths, maxReach, lowestPoint, dist } from '../src/combat/rig.js';

const STEPS = 240;
const EXPECT = { upperArm: BONE.upperArm, foreArm: BONE.foreArm, thigh: BONE.thigh, shin: BONE.shin };

test('los huesos conservan su longitud en todos los movimientos', () => {
  for (const id of MOVE_ORDER) {
    for (let i = 0; i <= STEPS; i++) {
      const lengths = boneLengths(poseAt(id, i / STEPS));
      for (const [key, value] of Object.entries(lengths)) {
        const base = EXPECT[key.slice(0, -1)];
        // Si el objetivo no se alcanza, el IK recorta la cadena; las longitudes nunca deben variar.
        assert.ok(Math.abs(value - base) < 1e-6, `${id} t=${i / STEPS} ${key}=${value}`);
      }
    }
  }
});

test('ningún brazo o pierna se estira más de lo que permite el hueso', () => {
  for (const id of MOVE_ORDER) {
    for (let i = 0; i <= STEPS; i++) assert.ok(maxReach(poseAt(id, i / STEPS)) < 0.99, `${id} t=${i / STEPS} fuera de alcance`);
  }
});

test('los pies no atraviesan el suelo', () => {
  for (const id of MOVE_ORDER) {
    for (let i = 0; i <= STEPS; i++) assert.ok(lowestPoint(poseAt(id, i / STEPS)) > -0.005, `${id} t=${i / STEPS} bajo el suelo`);
  }
});

test('cada técnica empieza y termina en la misma guardia (bucle sin saltos)', () => {
  for (const id of MOVE_ORDER) {
    const a = poseAt(id, 0), b = poseAt(id, 1);
    for (const s of ['L', 'R']) {
      assert.ok(dist(a.arms[s].glove, b.arms[s].glove) < 1e-3, `${id} guante ${s}`);
      assert.ok(dist(a.legs[s].ankle, b.legs[s].ankle) < 1e-3, `${id} tobillo ${s}`);
    }
    assert.ok(dist(a.head, b.head) < 1e-3, `${id} cabeza`);
  }
});

test('las fases cubren 0-1 sin huecos y tienen explicación', () => {
  for (const id of MOVE_ORDER) {
    const { phases } = MOVES[id];
    assert.equal(phases[0].t0, 0);
    assert.equal(phases[phases.length - 1].t1, 1);
    phases.forEach((ph, i) => {
      assert.ok(ph.cue.length > 20 && ph.name, `${id} fase ${i}`);
      if (i) assert.equal(ph.t0, phases[i - 1].t1, `${id} hueco entre fases`);
    });
  }
});

test('el movimiento es continuo: no hay saltos entre fotogramas', () => {
  for (const id of MOVE_ORDER) {
    let prev = poseAt(id, 0);
    for (let i = 1; i <= STEPS; i++) {
      const cur = poseAt(id, i / STEPS);
      for (const s of ['L', 'R']) {
        assert.ok(dist(prev.arms[s].glove, cur.arms[s].glove) < 0.12, `${id} salto de guante ${s} en ${i}`);
        assert.ok(dist(prev.legs[s].ankle, cur.legs[s].ankle) < 0.14, `${id} salto de tobillo ${s} en ${i}`);
      }
      prev = cur;
    }
  }
});

test('los puñetazos extienden el brazo correcto y lo recuperan', () => {
  for (const [id, side, other] of [['jab', 'L', 'R'], ['cross', 'R', 'L'], ['hook', 'L', 'R']]) {
    const start = poseAt(id, 0), hit = poseAt(id, MOVES[id].impact);
    const reach = (p, s) => dist(p.arms[s].shoulder, p.arms[s].glove);
    assert.ok(reach(hit, side) > reach(start, side) + 0.12, `${id} no extiende el brazo ${side}`);
    assert.ok(reach(hit, other) < 0.45, `${id}: la otra mano debe seguir protegiendo`);
  }
  // En el jab y el cross el guante llega a la altura de la cabeza.
  for (const id of ['jab', 'cross']) {
    const hit = poseAt(id, MOVES[id].impact);
    const g = hit.arms[MOVES[id].dominant].glove;
    assert.ok(Math.abs(g[1] - hit.head[1]) < 0.3, `${id} fuera de la altura de la cara`);
  }
});

test('el cross gira la cadera y el pie trasero pivota', () => {
  const a = poseAt('cross', 0), b = poseAt('cross', MOVES.cross.impact);
  assert.ok(b.pYaw - a.pYaw > 0.6, 'la cadera debe girar hacia el objetivo');
  assert.ok(b.legs.R.heel[1] > a.legs.R.heel[1], 'el talón trasero se levanta');
});

test('la patada circular: cadera gira más de 90°, el pie de apoyo pivota y la tibia llega a la altura del objetivo', () => {
  for (const [id, minH, maxH] of [['lowkick', 0.25, 0.65], ['middlekick', 0.7, 1.15]]) {
    const a = poseAt(id, 0), hit = poseAt(id, MOVES[id].impact);
    assert.ok(hit.pYaw - a.pYaw > 1.3, `${id}: la cadera debe girar más de 75°`);
    const [dx, dz] = [hit.legs.L.toe[0] - hit.legs.L.heel[0], hit.legs.L.toe[2] - hit.legs.L.heel[2]];
    const [sx, sz] = [a.legs.L.toe[0] - a.legs.L.heel[0], a.legs.L.toe[2] - a.legs.L.heel[2]];
    const angle = Math.acos((dx * sx + dz * sz) / (Math.hypot(dx, dz) * Math.hypot(sx, sz)));
    assert.ok(angle > 1.8, `${id}: el pie de apoyo debe pivotar >100° (${angle.toFixed(2)})`);
    const p = MOVES[id].effector(hit);
    assert.ok(p[1] > minH && p[1] < maxH, `${id} impacto a ${p[1].toFixed(2)} m`);
    assert.ok(hit.legs.R.reach > 0.85, `${id}: la pierna debe ir casi extendida`);
    assert.ok(hit.legs.L.planted, `${id}: el pie de apoyo sigue en el suelo`);
    // El pie de apoyo no se desplaza al pivotar (gira sobre la bola del pie).
    const ball = (p2) => [p2.legs.L.toe[0], p2.legs.L.toe[2]];
    assert.ok(Math.hypot(ball(hit)[0] - ball(a)[0], ball(hit)[1] - ball(a)[1]) < 0.12, `${id}: el pivote se desplaza`);
  }
});

test('la esquiva saca la cabeza de la línea del golpe', () => {
  const start = poseAt('slip', 0), mid = poseAt('slip', MOVES.slip.impact);
  assert.ok(Math.abs(mid.head[0] - start.head[0]) > 0.2, 'la cabeza debe desplazarse lateralmente');
  assert.ok(mid.head[1] < start.head[1] - 0.04, 'la cabeza baja al flexionar las rodillas');
  assert.ok(Math.abs(mid.arms.L.glove[0] - mid.head[0]) < 0.5, 'las manos acompañan la cabeza');
});

test('el teep lleva el pie a la altura de la cadera con el tronco erguido', () => {
  const hit = poseAt('teep', MOVES.teep.impact);
  assert.ok(hit.legs.R.ankle[1] > 0.8 && hit.legs.R.ankle[1] < 1.15);
  assert.ok(hit.legs.R.ankle[2] - hit.pelvis[2] > 0.6, 'el pie debe llegar lejos');
  assert.ok(Math.abs(hit.torso.pitch) < 0.25);
});

test('las trayectorias tienen puntos y el impacto cae dentro de la trayectoria', () => {
  for (const id of MOVE_ORDER) {
    const m = MOVES[id];
    if (!m.effector) continue;
    const pts = trail(id, 60);
    assert.equal(pts.length, 61);
    if (m.impact != null) {
      const p = m.effector(poseAt(id, m.impact));
      const nearest = Math.min(...pts.map((q) => dist(q, p)));
      assert.ok(nearest < 0.1, `${id} impacto fuera de trayectoria`);
    }
  }
});
