import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { FOTOGRAMAS, LUZ, fotograma } from '../src/Spatial/guionPelicula.js';

test('el fotograma que toca existe siempre, también cuando el teléfono rebota por arriba', () => {
  for (let y = -600; y < 20000; y += 7) { const f = fotograma(y); assert.ok(f >= 0 && f < FOTOGRAMAS, `${f} en ${y}`); }
  assert.equal(fotograma(0), 0);
  assert.ok(LUZ > 0 && LUZ < 1);
});

test('el pasillo avanza sin saltos y empalma consigo mismo', () => {
  for (let y = 0; y < 6000; y += 5) { const d = Math.abs(fotograma(y + 5) - fotograma(y)); assert.ok(Math.min(d, FOTOGRAMAS - d) < 1, `salto en ${y}`); }
});

test('los dos pasillos están enteros, y la imagen fija es de la misma versión', () => {
  const lee = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url)), donde = lee('src/Spatial/proyector.js');
  for (const forma of ['alta', 'ancha']) {
    const version = new RegExp(`${forma}: '/(pelicula/v\\d+)/'`).exec(donde)[1];
    const d = lee(`public/${version}/${forma}-bruma.sml`), largo = d.readUInt32LE(0), ind = JSON.parse(d.subarray(4, 4 + largo));
    assert.equal(ind.n, FOTOGRAMAS, `${forma}: fotogramas`);
    assert.deepEqual([...ind.i].sort((a, b) => a - b), Array.from({ length: FOTOGRAMAS }, (_, k) => k), `${forma}: faltan dibujos`);
    assert.equal(4 + largo + ind.b.reduce((a, b) => a + b, 0), d.length, `${forma}: archivo cortado`);
    assert.ok(lee('src/Spatial/SpatialApp.jsx').includes(`/${version}/${forma}-cartel.webp`) && lee(`public/${version}/${forma}-cartel.webp`).length > 1000);
    assert.deepEqual(readdirSync(new URL(`../public/${version}`, import.meta.url)).filter((f) => f.startsWith(forma)).sort(), [`${forma}-bruma.sml`, `${forma}-cartel.webp`]);
  }
});
