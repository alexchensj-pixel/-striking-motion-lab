import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { LARGO, plano, ritmo } from '../src/Spatial/guionPelicula.js';

// Medidas reales de la portada en un teléfono de 430 × 780 (sin decimales).
const movil = { alto: 780, hero: 1499, camino: 1499 + 1248, ocho: { top: 6600, alto: 1560 }, reserva: { top: 15600, hueco: 1170 } };
const ordenador = { ...movil, alto: 900, hero: 950, camino: 950 + 1440, ocho: null, reserva: { top: 9400, hueco: 1350 } };
const todo = (m, hasta = 18000) => Array.from({ length: hasta / 5 }, (_, i) => ({ y: i * 5, ...plano(i * 5, m) }));

test('arriba del todo está el luchador en guardia, a plena luz', () => {
  for (const m of [movil, ordenador]) { const p = plano(0, m); assert.equal(p.toma, 'portada'); assert.equal(p.luz, 1); }
});

test('cada fotograma que se pide existe, y la luz va de 0 a 1', () => {
  for (const m of [movil, ordenador, { ...movil, ocho: null, reserva: null }]) for (const p of todo(m)) {
    assert.ok(LARGO[p.toma], `${p.toma} en ${p.y}`);
    assert.ok(p.f >= 0 && p.f <= LARGO[p.toma], `${p.toma} ${p.f} en ${p.y}`);
    assert.ok(p.luz >= 0 && p.luz <= 1, `luz ${p.luz} en ${p.y}`);
  }
});

test('de una escena a otra siempre se pasa por negro: nunca hay un corte a la vista', () => {
  for (const m of [movil, ordenador]) { const t = todo(m); for (let i = 1; i < t.length; i += 1) if (t[i].toma !== t[i - 1].toma) assert.ok(Math.min(t[i].luz, t[i - 1].luz) < .05 && Math.max(t[i].luz, t[i - 1].luz) < .12, `corte en ${t[i].y}: ${t[i - 1].toma} ${t[i - 1].luz} → ${t[i].toma} ${t[i].luz}`); }
});

test('la luz nunca da saltos entre dos posiciones vecinas', () => {
  for (const m of [movil, ordenador]) { const t = todo(m); for (let i = 1; i < t.length; i += 1) assert.ok(Math.abs(t[i].luz - t[i - 1].luz) < .12, `salto en ${t[i].y}`); }
});

test('el guante ya ha llenado la pantalla y se ha hecho de noche cuando entra el primer titular', () => {
  const t = todo(movil).filter((p) => p.toma === 'golpe');
  const lleno = t.find((p) => p.f >= 142), titular = movil.camino - movil.alto; // el titular asoma por abajo
  assert.ok(lleno && lleno.y <= titular + 20 && lleno.luz > .9, JSON.stringify(lleno));
  assert.ok(plano(movil.camino - movil.alto * .8, movil).luz < .25);
});

test('detrás de los textos siempre está el túnel, a media luz como mucho', () => {
  for (const y of [3200, 5000, 9000, 12000, 16900]) { const p = plano(y, movil); assert.equal(p.toma, 'bruma'); assert.ok(p.luz <= .7); }
});

test('sin el bloque del 8 o sin sitio para el saludo, esas escenas no salen', () => {
  const t = todo({ ...movil, ocho: null, reserva: { top: 15600, hueco: 0 } });
  assert.ok(!t.some((p) => p.toma === 'ocho' || p.toma === 'saludo'));
});

test('con menos sitio libre, el golpe no llega a empezar', () => {
  assert.ok(!todo({ ...movil, camino: movil.hero + 100 }).some((p) => p.toma === 'golpe'));
});

test('ritmo: recta a trozos, sin salirse por los lados', () => {
  const r = [[0, 0], [1, 10], [2, 40]];
  assert.deepEqual([-1, 0, .5, 1, 1.5, 2, 9].map((x) => ritmo(x, r)), [0, 0, 5, 10, 25, 40, 40]);
});

const MEDIOS = { golpe: [[105, 143]], ocho: [[9, 19], [59, 77]], saludo: [[27, 43]] }; // los impares que se ruedan: scripts/pelicula/planes.py
test('las diez tomas están enteras, y la foto de la portada es de la misma versión', () => {
  const lee = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url)), donde = lee('src/Spatial/proyector.js');
  for (const forma of ['alta', 'ancha']) {
    const version = new RegExp(`${forma}: '/(pelicula/v\\d+)/'`).exec(donde)[1];
    for (const [toma, n] of Object.entries(LARGO)) {
      const d = lee(`public/${version}/${forma}-${toma}.sml`), largo = d.readUInt32LE(0), ind = JSON.parse(d.subarray(4, 4 + largo)), desde = toma === 'golpe' ? 28 : 0; // lo anterior al 28 no se llega a ver
      assert.equal(ind.n, n, `${forma}-${toma}: fotogramas`);
      const pares = ['golpe', 'ocho', 'saludo'].includes(toma), deben = Array.from({ length: n - desde }, (_, k) => k + desde).filter((i) => !pares || i % 2 === 0 || MEDIOS[toma].some(([a, b]) => i >= a && i <= b));
      assert.deepEqual([...ind.i].sort((a, b) => a - b), deben, `${forma}-${toma}: faltan fotogramas`);
      if (ind.a) assert.equal(ind.a.length, n, `${forma}-${toma}: falta el ancla de algún fotograma`);
      assert.equal(Boolean(ind.a), ['golpe', 'portada', 'saludo'].includes(toma), `${forma}-${toma}: el ancla es solo para lo que se acerca; en las demás, la imagen sale doble`);
      assert.equal(4 + largo + ind.b.reduce((a, b) => a + b, 0), d.length, `${forma}-${toma}: archivo cortado`);
    }
    assert.ok(lee('src/Spatial/SpatialApp.jsx').includes(`/${version}/${forma}-cartel.webp`) && lee(`public/${version}/${forma}-cartel.webp`).length > 10000);
  }
});
