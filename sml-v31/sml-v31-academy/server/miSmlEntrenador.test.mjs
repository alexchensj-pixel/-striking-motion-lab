// El entrenador con manoplas: los combos, cómo se mueve, qué toca cada día y cuándo habla. Ejecutar: npm run test:entrenador
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import { MODULES } from './academyContent.mjs';
import { cambia, VACIO } from './entreno.js';
import { FALLOS } from '../src/Client/clase/fallos.js';
import { combo, CORRIGE, escrito, llevaEscudo, NIVELES, PIEZA, TODOS } from '../src/Client/entrenador/combos.js';
import { cuerpo } from '../src/Client/entrenador/cuerpo.js';
import { BARRIGA, CABEZA, ejes, enElCuerpo, ESCUDO, hueco, LO_MAS_BAJO, postura, QUIETO, QUIETO_E, repeticion } from '../src/Client/entrenador/guion.js';
import { ETAPAS, motor, muestra, NOMBRE, PISTA } from '../src/Client/entrenador/motor.js';
import { agrupa, apuntes, comboDe, correccionDe, minutos, pasosDe, sesionDe, siguiente } from '../src/Client/entrenador/sesion.js';
import { combina, LEJOS } from '../src/Client/entrenador/tuyo.js';
import { canta, comoSuena, SE_LEE } from '../src/Client/entrenador/voz.js';

test('los 30 combos cumplen las reglas de las lecciones', () => {
  assert.equal(TODOS.length, 30); assert.equal(new Set(TODOS.map((c) => c.p.join())).size, 30); const lecciones = new Set(MODULES.flatMap((m) => m.lessons.map((l) => l.id)));
  for (const c of TODOS) {
    const q = c.p.map((x) => PIEZA[x]); assert.ok(q.every(Boolean) && c.p.length <= 6 && c.nuevo, c.id);
    for (let i = 1; i < q.length; i += 1) { const a = q[i - 1], b = q[i], sitio = `${c.id}: ${escrito(c)}`;
      if (a.clase === 'mano' && b.clase === 'mano' && a.lado === b.lado) assert.equal(a.n + b.n, '11', sitio); // la misma mano dos veces, solo en el doble jab
      if (a.clase === 'mano' && b.clase === 'defensa' && c.p[i] !== 'blo') assert.equal(a.lado, b.lado, sitio); // se sale hacia la última mano que ha pegado
      if (a.clase === 'defensa' && b.clase === 'mano') assert.equal(a.lado, b.lado, sitio); } // y se contesta con la de ese lado
    if (c.de) assert.ok(TODOS.indexOf(combo(c.de)) >= 0 && TODOS.indexOf(combo(c.de)) < TODOS.indexOf(combo(c.id)), `${c.id} viene de ${c.de}`);
  }
  const sabe = new Set(['juego-de-pies']); // nada sale antes del nivel en que se enseña
  for (const n of NIVELES) { n.pide.forEach((x) => { assert.ok(lecciones.has(x), x); sabe.add(x); }); n.combos.forEach((c) => c.p.forEach((x) => assert.ok(sabe.has(PIEZA[x].lec), `${c.id} usa ${x}`))); }
  assert.deepEqual(Object.keys(CORRIGE).sort(), Object.keys(FALLOS).sort()); Object.values(CORRIGE).forEach((x) => { assert.ok(x.aviso); x.combos.forEach((id) => assert.ok(combo(id), id)); }); // cada fallo del vídeo tiene su corrección
});

test('cada movimiento tiene nombre, pista y se puede decir en voz alta', () => {
  for (const x of Object.keys(PIEZA)) { assert.ok(NOMBRE[x] && PISTA[x] && SE_LEE[x], x); assert.doesNotMatch(comoSuena(canta([x])), /crochet|uppercut|teep|middle|\blow\b/i); }
});

const numeros = (o) => (typeof o === 'number' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(numeros) : []);
test('los movimientos van en orden, no saltan y siempre vuelven a la guardia', () => {
  for (const c of TODOS) for (const ritmo of [0.7, 1, 1.45]) for (const toque of [null, 'l', 'r']) {
    const r = repeticion(c.p, { ritmo, toque }), sitio = `${c.id} ${ritmo} ${toque}`; assert.equal(r.golpes.length, c.p.length + (toque ? 1 : 0)); r.golpes.reduce((a, g) => { assert.ok(g.t > a, sitio); return g.t; }, 0);
    for (const k of Object.values(r.pistas)) k.reduce((a, [t]) => { assert.ok(t >= a - 1e-9, `${sitio}: claves desordenadas`); return t; }, -2);
    let antes = null; for (let t = 0; t <= r.dura + 0.02; t += 0.02) { const p = postura(r.en(t), 0); assert.ok(numeros(p).every(Number.isFinite), sitio); if (antes) for (const l of ['l', 'r']) assert.ok(Math.hypot(...p.mano[l].map((v, i) => v - antes.mano[l][i])) / 0.02 < 8.5, `${sitio}: la mano salta en ${t.toFixed(2)}`); antes = p; }
    const fin = r.en(r.dura); for (const l of ['l', 'r']) assert.ok(Math.hypot(...fin[l].m.map((v, i) => v - r.quieto[l].m[i])) < 0.02, `${sitio}: no vuelve`); assert.equal(r.quieto, llevaEscudo(c.p) ? QUIETO_E : QUIETO);
  }
  for (const c of TODOS) for (let i = 1; i < c.p.length; i += 1) assert.ok(hueco(c.p[i - 1], c.p[i]) >= 0.5, `${c.p[i - 1]} → ${c.p[i]}`); // da tiempo a hacerlo
});

test('con las manos se pega en cruz: tu izquierda a su izquierda y tu derecha a su derecha', () => {
  const MIRA = { 1: ([, , z]) => z > 0.9, 2: ([, , z]) => z > 0.9, 3: ([x]) => x < -0.6, crd: ([x]) => x > 0.6, up: ([, y]) => y < -0.6, upi: ([, y]) => y < -0.6 }; // hacia ti, hacia el lado por el que llega el crochet y boca abajo
  const esMano = (x) => PIEZA[x]?.clase === 'mano', suya = (x) => (PIEZA[x].lado === 'I' ? 'l' : 'r'), lejos = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), sola = {};
  assert.deepEqual(Object.keys(PIEZA).filter(esMano).sort(), Object.keys(MIRA).sort());
  for (const x of Object.keys(MIRA)) {
    const r = repeticion([x]), [g] = r.golpes, k = suya(x), { m, n } = r.en(g.t)[k]; assert.deepEqual(g.manos, [k], x); assert.ok(MIRA[x](n), `${x}: hacia dónde mira`);
    assert.ok(m[0] * (k === 'l' ? 1 : -1) > 0 && Math.abs(m[0]) <= 0.1, `${x}: delante de su cara`); sola[x] = m;
  }
  for (const c of TODOS.filter((q) => !llevaEscudo(q.p))) for (const ritmo of [0.7, 1, 1.45]) { // con el escudo solo queda una manopla: tiene su propia prueba
    const r = repeticion(c.p, { ritmo }), sitio = (i) => `${c.id} ${ritmo}: ${c.p[i]}`;
    c.p.forEach((x, i) => {
      const s = r.en(r.golpes[i].t); if (esMano(x)) assert.ok(lejos(s[suya(x)].m, sola[x]) < 0.03, `${sitio(i)}: la manopla no está en su sitio cuando llegas`);
      if (['esd', 'esi', 'mld'].includes(x) && esMano(c.p[i - 1])) { const d = r.en(r.golpes[i].t + 0.05), viene = d.l.m[2] > d.r.m[2] ? 'l' : 'r'; assert.notEqual(viene, suya(c.p[i - 1]), `${sitio(i)}: ataca con la que acaba de recibir`); }
    });
    for (let t = 0; t < r.dura; t += 0.02) { const s = r.en(t), juntas = r.golpes.some((g) => g.manos?.length === 2 && Math.abs(g.t - t) < 0.75 * ritmo); assert.ok(juntas || lejos(s.l.m, s.r.m) > 0.2, `${c.id} ${ritmo}: las manoplas se atraviesan en ${t.toFixed(2)}`); }
  }
});

// Antes de tu turno, el combo de lado, con los dos muñecos.
const FIGURA = JSON.parse(readFileSync(new URL('../src/Assets/Muneco/figura.json', import.meta.url))), resuelve = cuerpo(FIGURA), junto = (piezas, ritmo = 1.05) => combina(piezas, { resuelve, centro: FIGURA.centro, ritmo });
test('las manoplas: una recibe y la otra espera en la barriga; con la rodilla y la patada al cuerpo, las dos juntas', () => {
  for (const x of ['1', '2', '3', 'crd', 'up', 'upi']) { const r = repeticion([x]), [g] = r.golpes, s = r.en(g.t), otra = g.manos[0] === 'l' ? 'r' : 'l'; assert.ok(s[otra].m[1] < 1.15 && s[otra].m[2] < 0.32, `${x}: la otra no está en la barriga`); assert.ok(s[g.manos[0]].m[1] - s[otra].m[1] > 0.15, x); }
  const alto = (x) => { const r = repeticion([x]), [g] = r.golpes; return r.en(g.t)[g.manos[0]].m[1]; }; assert.ok(alto('up') < alto('3') - 0.05 && alto('upi') < alto('3') - 0.05, 'el uppercut se recibe más abajo que el crochet');
  for (const x of ['rod', 'mid', 'dev']) { const r = repeticion([x]), [g] = r.golpes, s = r.en(g.t); assert.equal(g.manos.length, 2, x); assert.ok(Math.hypot(...s.l.m.map((v, i) => v - s.r.m[i])) < 0.24, `${x}: las dos juntas`); }
});
test('el low: de pie, al escudo pegado al muslo; el jab y el cross, a la otra manopla, que baja a la cintura cuando llega la patada', () => {
  const con = TODOS.filter((c) => llevaEscudo(c.p)); assert.deepEqual(con.map((c) => c.id), ['4c', '4f']); const lejos = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  for (const c of con) assert.ok(c.p.every((x) => ['1', '2', 'low', 'fuera'].includes(x)), `${c.id}: con el escudo en la izquierda no puede dar ni recibir nada con ella`);
  for (const c of con) for (const ritmo of [0.7, 1, 1.45]) for (const lado of [false, true]) {
    const r = repeticion(c.p, { ritmo, lado }), sitio = `${c.id} ${ritmo}`, golpe = (x) => r.golpes.find((g) => g.x === x), S = (t) => { const p = postura(r.en(t), 0); return { p, s: resuelve(enElCuerpo(p)) }; };
    for (const x of ['1', '2']) { const g = golpe(x), { r: m } = r.en(g.t); assert.deepEqual(g.manos, ['r'], sitio); assert.ok(m.n[2] > 0.9 && m.m[1] > 1.45 && Math.abs(m.m[0]) < 0.1, `${sitio}: la manopla no está delante de su cara en el ${x}`); }
    const g = golpe('low'); assert.deepEqual(g.manos, ['l'], sitio); assert.ok(r.en(g.t).brillo.l > 0.7 && r.en(g.t).brillo.r === 0, `${sitio}: se enciende el escudo`); assert.ok(r.en(g.t).r.m[1] < 1.15, `${sitio}: la manopla baja a la cintura`);
    for (let t = 0; t < r.dura; t += 0.05) {
      const { p, s } = S(t), { no, ar } = ejes(p.normal.l, p.arriba.l), centro = new Vector3(...p.mano.l), n = new Vector3(...no); assert.equal(p.escudo, 1); assert.ok(s.head.p.y > 1.5, `${sitio}: se agacha en ${t.toFixed(2)}`);
      const separa = Math.min(...Array.from({ length: 11 }, (_, i) => centro.clone().sub(s.thigh_l.p.clone().lerp(s.calf_l.p, i / 10)).dot(n) - ESCUDO.grueso / 2 - 0.085 + 0.0023 * i)); assert.ok(separa > -0.03 && separa < 0.04, `${sitio}: el escudo no va pegado a la pierna en ${t.toFixed(2)} (${(separa * 100).toFixed(1)} cm)`);
      const diana = centro.addScaledVector(new Vector3(...ar), ESCUDO.diana); assert.ok(diana.y > s.calf_l.p.y && diana.y < s.thigh_l.p.y, `${sitio}: la diana no está a la altura del muslo`);
    }
    assert.ok(lejos(r.en(r.dura).l.m, QUIETO_E.l.m) < 0.02);
  }
});
test('el teep: directo al peto, con las manos apartadas y la barriga libre', () => {
  for (const id of ['4a', '4b']) for (const ritmo of [0.7, 1, 1.45]) for (const escudo of [false, true]) {
    const r = repeticion(combo(id).p, { ritmo, escudo }), [g] = r.golpes; assert.ok(g.peto && !g.manos, id); assert.ok(r.en(g.t).brillo.peto > 0.7 && r.en(g.t).brillo.l + r.en(g.t).brillo.r === 0, `${id}: se enciende el peto`);
    for (const t of [g.t - 0.05, g.t, g.t + 0.08]) { const q = r.en(t); for (const l of escudo ? ['r'] : ['l', 'r']) assert.ok(q[l].m[1] > 1.35 && Math.abs(q[l].m[0]) > 0.2, `${id} ${ritmo}: la manopla ${l} tapa la barriga`); }
    const p = postura(r.en(g.t), 0), { p: donde, q } = resuelve(enElCuerpo(p)).spine_01, peto = new Vector3(...BARRIGA).applyQuaternion(q).add(donde); assert.ok(peto.y > 0.95 && peto.y < 1.1, `${id}: el peto, a la altura de la barriga`);
  }
});
test('desde tus ojos: cuando llega el teep o el low, en la imagen caben su cabeza y lo que tienes que golpear', () => {
  const enImagen = (p, punto) => { const c = new PerspectiveCamera(42, 1, 0.05, 30); c.position.set(...p.ojo); c.lookAt(...p.mira); c.updateMatrixWorld(); return 0.5 - punto.project(c).y / 2; };
  for (const [id, x] of [['4a', 'teep'], ['4b', 'teep'], ['4c', 'low'], ['4f', 'low']]) for (const ritmo of [0.7, 1, 1.45]) {
    const r = repeticion(combo(id).p, { ritmo }), g = r.golpes.find((q) => q.x === x), p = postura(r.en(g.t + 0.06), 0), s = resuelve(enElCuerpo(p)); assert.ok(p.abajo > 0.5, `${id}: no se aleja en una pantalla corta`);
    const bajo = x === 'low' ? new Vector3(...p.mano.l).addScaledVector(new Vector3(...ejes(p.normal.l, p.arriba.l).ar), ESCUDO.diana - 0.055) : new Vector3(BARRIGA[0], BARRIGA[1] - 0.10, BARRIGA[2]).applyQuaternion(s.spine_01.q).add(s.spine_01.p);
    const y = enImagen(p, bajo), alta = enImagen(p, s.head.p.clone().add(new Vector3(0, 0.13, 0))); assert.ok(y < LO_MAS_BAJO + 0.01 && y > LO_MAS_BAJO - 0.12, `${id} ${ritmo}: lo que golpeas acaba en ${y.toFixed(3)}`); assert.ok(alta > CABEZA - 0.05, `${id} ${ritmo}: el nombre del golpe le tapa la cabeza (${alta.toFixed(3)})`);
  }
});
test('el escudo no cambia a mitad de ronda: lo coge o lo deja en el descanso', () => {
  for (const c of TODOS) for (const s of [sesionDe(VACIO, { elegido: c.id }), sesionDe(VACIO, { elegido: c.id, fallo: 'patear' }), sesionDe(VACIO, { elegido: c.id, fallo: 'apoyar' })]) { const { ids } = s[7]; assert.ok(ids.includes(c.id) && ids.length >= 2, `${c.id}: ${ids}`); if (llevaEscudo(c.p)) assert.ok(ids.every((id) => combo(id).p.every((x) => ['1', '2', 'up', 'teep', 'low', 'fuera', 'entra'].includes(x))), `${c.id}: ${ids}`); else assert.ok(!ids.some((id) => llevaEscudo(combo(id).p)), `${c.id}: ${ids}`); }
  const [, , , nueva] = sesionDe(VACIO, { elegido: '4c' }), otra = sesionDe(VACIO)[3], m = motor({}), lleva = []; let ya = 0; const va = (hasta) => { for (; ya < hasta; ya += 1 / 30) lleva.push([ya, m.en(ya, hasta - ya).escudo]); };
  m.empieza(nueva, 0, false); va(40); m.para(otra); va(60); m.empieza(otra, ya, false); va(100); m.para(nueva); va(120); m.empieza(nueva, ya, false); va(130);
  const en = (a, b) => lleva.filter(([t]) => t > a && t < b).map(([, e]) => e); assert.ok(en(0.5, 40).every((e) => e === 1) && en(63, 100).every((e) => e === 0) && en(120.5, 130).every((e) => e === 1)); assert.ok(en(45, 60).at(-1) === 0 && en(105, 120).at(-1) === 1, 'cambia en el descanso, no al empezar');
});
test('de lado: cada golpe llega a su sitio, la mano que no pega se queda en la oreja y los pies no resbalan', () => {
  for (const c of TODOS) {
    const x = junto(c.p), sitio = `${c.id}: ${escrito(c)}`; let antes = null, resbala = { l: 0, r: 0 };
    for (const g of x.golpes) {
      assert.ok(!(g.falla > 0.01), `${sitio}: ${g.x} se queda a ${(g.falla * 100).toFixed(1)} cm`); const S = resuelve(x.en(g.t).tuya), otras = ['l', 'r'].filter((l) => PIEZA[g.x].clase === 'defensa' ? g.x !== 'blo' : PIEZA[g.x].clase === 'mano' ? (PIEZA[g.x].lado === 'I') !== (l === 'l') : PIEZA[g.x].clase === 'pierna' && (PIEZA[g.x].lado === 'I') !== (l === 'l'));
      for (const l of otras) { const v = new Vector3(...FIGURA.centro[`hand_${l}`]).applyQuaternion(S[`hand_${l}`].q).add(S[`hand_${l}`].p).sub(S.head.p).applyQuaternion(S.head.q.clone().invert()); assert.ok(Math.abs(v.x) > 0.06 && Math.abs(v.x) < 0.2 && Math.abs(v.y) < 0.09 && v.z < 0.2, `${sitio}: en ${g.x}, la otra mano no está en la oreja (${v.toArray().map((q) => (q * 100).toFixed(0))})`); }
    }
    for (let t = x.desde; t <= x.dura; t += 1 / 30) { const P = x.en(t).tuya; for (const l of ['l', 'r']) { const [, desde, p, , , , alto = 0] = P[`pie_${l}`][0], suelo = P[`pie_${l}`].length === 1 && desde === 's' && alto < 0.004, a = antes?.[l]; resbala[l] = suelo && a ? resbala[l] + Math.hypot(p[0] - a[0], p[1] - a[1]) : 0; assert.ok(resbala[l] < 0.04, `${sitio}: el pie resbala en ${t.toFixed(2)}`); antes = { ...antes, [l]: suelo ? p : null }; } }
    const fin = resuelve(x.en(x.dura).tuya), cero = resuelve(x.en(x.desde).tuya); for (const h of ['head', 'hand_l', 'hand_r', 'foot_l', 'foot_r']) assert.ok(fin[h].p.distanceTo(cero[h].p) < 0.03, `${sitio}: ${h} no vuelve a la guardia`); assert.ok(LEJOS > 1.4);
  }
});
test('la muestra: primero despacio, enciende cada ficha con su golpe y se calla en cuanto te toca', () => {
  for (const r of [...comboDe('5f'), ...comboDe('3a')].filter((q) => q.modo !== 'sorpresa')) {
    let ya = 0; const estados = [], sigue = muestra(r, junto, (e) => estados.push([ya, e])), { p } = combo(r.ids[0]); for (; ya < 20; ya += 1 / 30) { const [postura_, vista] = sigue(ya); assert.ok(numeros(postura_).every(Number.isFinite) && vista.tuya && vista.plano.ancho > 2); }
    const enteras = estados.filter(([, e]) => e.encendidas === p.length).map(([t]) => t), vacias = estados.filter(([, e]) => e.encendidas === 0).map(([t]) => t); assert.ok(enteras.length >= 2 && enteras[0] < 11, `${r.modo}: se ve entero antes de que te toque`);
    assert.ok(enteras[0] - vacias[0] > enteras[1] - vacias[1], 'la primera vez, más despacio'); estados.forEach(([, e], i) => { assert.equal(e.ahora, e.encendidas ? p[e.encendidas - 1] : null); if (i) assert.ok(e.encendidas === 0 || e.encendidas === estados[i - 1][1].encendidas + 1); });
  }
});
test('si te saltas el descanso, la ronda empieza igual', () => {
  const vistos = []; const m = motor({ di: () => {}, alCambiar: (e) => vistos.push(e) }); m.quieto(); m.para(); m.empieza(comboDe('1c')[1], 0, false); for (let ya = 0; ya < 8; ya += 1 / 30) m.en(ya, 40 - ya); assert.ok(vistos.some((e) => e.encendidas === 2));
});

test('la sesión: ocho rondas, ocho minutos; el primer día se empieza por lo que ya ha hecho en clase', () => {
  const hoy = sesionDe(VACIO); assert.equal(hoy.length, 8); assert.equal(minutos(hoy), 8); assert.deepEqual(agrupa(hoy).map((g) => [g.que, g.de, g.a]), [['Calentar', 1, 1], ['Para empezar', 2, 3], ['Combo nuevo', 4, 6], ['Repaso', 7, 7], ['Sin avisar', 8, 8]]); assert.equal(hoy[3].ids[0], '1d');
  for (const fallo of Object.keys(FALLOS)) { const s = sesionDe(VACIO, { fallo }); assert.equal(s.length, 8); assert.ok(s[1].fallo === fallo && s[2].fallo === fallo && s[1].aviso); const c = correccionDe(fallo); assert.equal(c.length, 4); assert.ok(c.every((r) => r.fallo === fallo && ['piezas', 'seguido'].includes(r.modo))); }
  assert.equal(sesionDe(VACIO, { elegido: '4c' })[3].ids[0], '4c'); assert.deepEqual(comboDe('2a').map((r) => r.modo), ['piezas', 'seguido', 'rapido', 'sorpresa']);
});

test('se avanza de combo en combo sin saltarse ninguno, aunque las correcciones usen otros más avanzados', () => {
  let e = cambia(VACIO, { combos: ['3a', '3f'] }); const orden = []; // ha empezado corrigiendo la esquiva
  for (let i = 0; i < 40; i += 1) { const s = sesionDe(e, { fallo: i % 2 ? 'esquivar' : null }), nuevo = s[3].ids[0]; orden.push(nuevo); const x = apuntes(s, new Set([1, 2, 3, 4, 5, 6, 7, 8])); assert.equal(x.nuevo, nuevo); assert.equal(x.sesion, true); e = cambia(e, x); assert.ok(e); }
  const seguidos = TODOS.map((c) => c.id).slice(3).filter((id) => !['3a', '3f'].includes(id)); assert.deepEqual(orden.slice(0, seguidos.length), seguidos); assert.ok(combo(siguiente(e).id)); assert.equal(e.sesiones, 40);
});

test('se apunta lo que de verdad ha hecho: medio combo nuevo no cuenta', () => {
  const s = sesionDe(VACIO); assert.equal(apuntes(s, new Set()), null); assert.equal(apuntes(s, new Set([1])), null); // solo calentar
  assert.deepEqual(apuntes(s, new Set([1, 2, 3, 4])), { combos: ['1a'] }); assert.deepEqual(apuntes(s, new Set([1, 2, 3, 4, 5])), { combos: ['1a', '1d'], nuevo: '1d' });
});

test('«por piezas» siempre acaba con el combo entero', () => { for (const c of TODOS) { const p = pasosDe(c.p); assert.equal(p[p.length - 1], c.p.length); p.reduce((a, n) => { assert.ok(n >= a && n - a <= 2); return n; }, 0); } });

// Una ronda entera sin pantalla: 40 segundos, 30 imágenes por segundo.
function ronda(r, { azar = () => 0.4, manda = () => {}, conVoz = true } = {}) {
  const x = { dice: [], sonidos: [], estados: [], pisa: 0 }; let ya = 0, pegando = false, pendiente = null;
  const m = motor({ di: (t, fin) => { x.dice.push([ya, t]); if (pegando) x.pisa += 1; pendiente = conVoz ? [ya + 0.2 + t.length * 0.06, fin] : null; }, golpe: (t) => x.sonidos.push([ya, t]), azar, alCambiar: (e) => { pegando = e.encendidas > 0 && e.encendidas < e.hay; x.estados.push([ya, e]); } });
  m.empieza(r, 0, conVoz);
  for (let i = 1; i <= 42 * 30; i += 1) { ya = i / 30; if (pendiente && ya >= pendiente[0]) { const [, f] = pendiente; pendiente = null; f?.(); } manda(m, ya); assert.ok(numeros(m.en(ya, Math.max(0, 40 - ya))).every(Number.isFinite)); }
  return x;
}
test('cada ronda da para varias repeticiones, y nunca habla mientras él pega', () => {
  for (const c of TODOS) for (const r of comboDe(c.id)) for (const conVoz of [true, false]) {
    const x = ronda(r, { conVoz }), sitio = `${c.id} ${r.modo}`, golpes = x.sonidos.length, enteras = x.estados.filter(([, e], i) => e.encendidas === e.hay && e.hay && x.estados[i - 1]?.[1].encendidas < e.hay).length;
    assert.ok(enteras >= 5 && enteras <= 22, `${sitio}: ${enteras} repeticiones`); assert.ok(golpes >= 8, sitio); assert.equal(x.pisa, 0, `${sitio}: habla mientras pega`); assert.ok(x.estados.every(([, e]) => e.encendidas <= e.hay && e.hay <= e.piezas.length && e.etapa in ETAPAS), sitio);
    const ultimo = x.estados[x.estados.length - 1][1]; assert.equal(ultimo.encendidas, 0, `${sitio}: acaba a medias`); assert.ok(x.dice.every(([t]) => t < 40), sitio);
  }
});
test('«sin avisar» no canta el combo: solo se ve lo que ya ha salido', () => {
  const x = ronda(sesionDe(VACIO)[7]); assert.ok(x.estados.every(([, e]) => e.oculto)); assert.deepEqual(x.dice.map(([, t]) => t), ['Sin avisar. Mira lo que te pongo y responde.']);
});
test('la corrección avisa al empezar, y con las manos la manopla va a buscarle la cara', () => {
  const x = ronda(correccionDe('guardia')[1]); assert.ok(x.sonidos.some(([, t]) => t === 'toque')); assert.ok(x.dice.some(([, t]) => CORRIGE.guardia.aviso.startsWith(t))); assert.ok(!ronda(correccionDe('esquivar')[1]).sonidos.some(([, t]) => t === 'toque'));
});
test('pausa, otra vez y más despacio', () => {
  const r = comboDe('2c')[1]; let quieto = 0;
  const x = ronda(r, { manda: (m, ya) => { if (Math.abs(ya - 10) < 0.01) { m.para(); quieto = 1; } if (Math.abs(ya - 16) < 0.01) m.sigue(ya); } }); const en = (a, b) => x.sonidos.filter(([t]) => t > a && t < b).length; assert.ok(quieto && en(0, 10) > 4 && en(13.5, 16) === 0 && en(16, 40) > 10, 'se para y sigue por donde iba');
  const y = ronda(r, { manda: (m, ya) => { if (Math.abs(ya - 15) < 0.01) m.otra(ya); } }); assert.ok(y.estados.some(([t, e]) => t >= 15 && e.etapa === 0) && y.dice.some(([t, s]) => t >= 15 && /^Por piezas/.test(s)), 'vuelve a empezar por piezas');
  const lento = ronda(r, { manda: (m, ya) => { if (ya < 0.05) { m.ritmo(-1); m.ritmo(-1); } } }), normal = ronda(r); assert.ok(lento.sonidos.length < normal.sonidos.length);
});
