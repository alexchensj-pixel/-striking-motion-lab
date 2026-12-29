// El entrenador con manoplas: los combos, cómo se mueve, qué toca cada día y cuándo habla. Ejecutar: npm run test:entrenador
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES } from './academyContent.mjs';
import { cambia, VACIO } from './entreno.js';
import { FALLOS } from '../src/Client/clase/fallos.js';
import { combo, CORRIGE, escrito, NIVELES, PIEZA, TODOS } from '../src/Client/entrenador/combos.js';
import { hueco, postura, QUIETO, repeticion } from '../src/Client/entrenador/guion.js';
import { ETAPAS, motor, NOMBRE, PISTA } from '../src/Client/entrenador/motor.js';
import { agrupa, apuntes, comboDe, correccionDe, minutos, pasosDe, sesionDe, siguiente } from '../src/Client/entrenador/sesion.js';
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
    const fin = r.en(r.dura); for (const l of ['l', 'r']) assert.ok(Math.hypot(...fin[l].m.map((v, i) => v - QUIETO[l].m[i])) < 0.02, `${sitio}: no vuelve`);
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
  for (const c of TODOS) for (const ritmo of [0.7, 1, 1.45]) {
    const r = repeticion(c.p, { ritmo }), sitio = (i) => `${c.id} ${ritmo}: ${c.p[i]}`;
    c.p.forEach((x, i) => {
      const s = r.en(r.golpes[i].t); if (esMano(x)) assert.ok(lejos(s[suya(x)].m, sola[x]) < 0.03, `${sitio(i)}: la manopla no está en su sitio cuando llegas`);
      if (['esd', 'esi', 'mld'].includes(x) && esMano(c.p[i - 1])) { const d = r.en(r.golpes[i].t + 0.05), viene = d.l.m[2] > d.r.m[2] ? 'l' : 'r'; assert.notEqual(viene, suya(c.p[i - 1]), `${sitio(i)}: ataca con la que acaba de recibir`); }
    });
    for (let t = 0; t < r.dura; t += 0.02) { const s = r.en(t), juntas = r.golpes.some((g) => g.manos?.length === 2 && Math.abs(g.t - t) < 0.75 * ritmo); assert.ok(juntas || lejos(s.l.m, s.r.m) > 0.2, `${c.id} ${ritmo}: las manoplas se atraviesan en ${t.toFixed(2)}`); }
  }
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
  const x = ronda(sesionDe(VACIO)[7]); assert.ok(x.estados.every(([, e]) => e.oculto)); assert.deepEqual(x.dice.map(([, t]) => t), ['Sin avisar. Mira las manoplas y responde.']);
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
