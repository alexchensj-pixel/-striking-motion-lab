// Lo que el alumno guarda por su cuenta: qué salió en sus vídeos y qué ha entrenado. Ejecutar: npm run test:entreno
import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from './miSml.js';
import { almacenEntreno, cambia, enTexto, RUTA_ENTRENO, VACIO } from './entreno.js';

const AHORA = '2026-12-28T12:00:00.000Z';
const clase = (mas = {}) => ({ fecha: '2026-12-27T10:00:00.000Z', dura: 48, visto: 97, ven: ['manos', 'cuerpo'], primero: 'esquivar', veces: { esquivar: 3 }, ...mas });

test('un vídeo guarda solo números; con la misma fecha, se corrige en vez de repetirse', () => {
  const e = cambia(VACIO, { clase: { ...clase(), nombre: 'no debe guardarse', puntos: [[1, 2]] } }, AHORA);
  assert.deepEqual(e.clases, [clase()]); assert.equal(e.sesiones, 0);
  const otra = cambia(e, { clase: clase({ primero: null, veces: { esquivar: 1 } }) }, AHORA);
  assert.equal(otra.clases.length, 1); assert.equal(otra.clases[0].primero, null);
  let muchas = VACIO; for (let i = 0; i < 25; i += 1) muchas = cambia(muchas, { clase: clase({ fecha: `2026-11-${String(i + 1).padStart(2, '0')}T10:00:00.000Z` }) }, AHORA);
  assert.equal(muchas.clases.length, 20); assert.equal(muchas.clases[0].fecha, '2026-11-25T10:00:00.000Z'); // el más nuevo, primero
  assert.deepEqual(muchas.clases.slice(-2).map((c) => c.fecha.slice(8, 10)), ['07', '01']); // el primero de todos no se olvida: es con el que se compara
});

test('lo que no tiene sentido no se guarda', () => {
  for (const mal of [null, 5, {}, { clase: null }, { clase: clase({ fecha: 'ayer' }) }, { clase: clase({ fecha: '2027-06-01T10:00:00.000Z' }) }, { clase: clase({ dura: 0 }) }, { clase: clase({ dura: 1e9 }) }, { clase: clase({ ven: ['nariz'] }) }, { clase: clase({ primero: 'inventado' }) },
    { clase: clase({ veces: { esquivar: -1 } }) }, { clase: clase({ veces: { inventado: 2 } }) }, { combos: [] }, { combos: ['9z'] }, { combos: '1a' }, { combos: ['1a'], nuevo: '3b' }, { combos: Array(31).fill('1a') }]) assert.equal(cambia(VACIO, mal, AHORA), null, JSON.stringify(mal));
});

test('entrenar suma veces, recuerda por qué combo nuevo va y solo cuenta la sesión entera', () => {
  let e = cambia(VACIO, { combos: ['3a', '3f', '1d', '1d'], nuevo: '1d', sesion: true }, AHORA);
  assert.deepEqual([e.va, e.sesiones, e.ultima, e.combos['1d'].veces], ['1d', 1, AHORA, 1]);
  e = cambia(e, { combos: ['3a'] }, AHORA); // solo una corrección, a medias
  assert.deepEqual([e.va, e.sesiones, e.combos['3a'].veces], ['1d', 1, 2]);
});

// Netlify Blobs, de mentira. `fuerte: false`: un sitio donde no hay lectura al momento.
const blobs = ({ fuerte = true } = {}) => { const m = new Map(); return { m, async get(k, { consistency } = {}) { if (consistency === 'strong' && !fuerte) throw Object.assign(new Error('x'), { name: 'BlobsConsistencyError' }); return m.has(k) ? structuredClone(m.get(k)) : null; }, async setJSON(k, v) { m.set(k, structuredClone(v)); }, async delete(k) { m.delete(k); } }; };

test('cada persona tiene lo suyo y puede borrarlo', async () => {
  for (const fuerte of [true, false]) {
    const store = blobs({ fuerte }), a = almacenEntreno(store); assert.deepEqual(await a.lee('auth0|A'), VACIO);
    await a.cambia('auth0|A', { clase: clase() }); await a.cambia('auth0|A', { combos: ['1a'], nuevo: '1a', sesion: true });
    const suyo = await a.lee('auth0|A'); assert.deepEqual([suyo.clases.length, suyo.sesiones, suyo.va], [1, 1, '1a']); assert.deepEqual(await a.lee('auth0|B'), VACIO);
    assert.equal(await a.cambia('auth0|A', { combos: ['nada'] }), null); assert.equal((await a.lee('auth0|A')).sesiones, 1); // un cambio malo no toca nada
    await a.borra('auth0|A'); assert.equal(store.m.size, 0);
  }
});

test('la dirección de la web guarda siempre en quien ha entrado, mande lo que mande', async () => {
  const verify = async (t) => { if (t === 'A') return { sub: 'auth0|A' }; throw { kind: 'invalid' }; }, hecho = [];
  const fuente = { cambiarEntreno: async (sub, x) => { hecho.push(['cambia', sub]); return cambia(VACIO, x, AHORA); }, borrarEntreno: async (sub) => { hecho.push(['borra', sub]); return VACIO; } };
  const pide = (method, body, authorization = 'Bearer A') => atender({ method, pathname: RUTA_ENTRENO, authorization, body }, { verify, fuente, log: () => {} });
  const bien = await pide('POST', { combos: ['1a'], sub: 'auth0|B' }); assert.equal(bien.status, 200); assert.equal(bien.body.entreno.combos['1a'].veces, 1);
  assert.equal((await pide('POST', { combos: ['9z'] })).status, 400); assert.equal((await pide('POST', [])).status, 400); assert.equal((await pide('POST', undefined)).status, 400);
  assert.equal((await pide('DELETE')).status, 200); assert.equal((await pide('PUT', {})).status, 405);
  assert.equal((await pide('POST', { combos: ['1a'] }, '')).status, 401); assert.equal((await pide('POST', { combos: ['1a'] }, 'Bearer B')).status, 401);
  assert.ok(hecho.every(([, sub]) => sub === 'auth0|A')); assert.equal(hecho.length, 3);
});

test('el entrenador IA lo recibe en palabras: sin nombres internos, sin dar por vista una parte que no se veía y sin contar lo que pasó una vez', () => {
  assert.equal(enTexto(VACIO), ''); assert.equal(enTexto(null), '');
  let e = cambia(VACIO, { clase: clase({ veces: { esquivar: 3, guardia: 1 } }) }, AHORA); e = cambia(e, { combos: ['3f'], nuevo: '3f' }, AHORA); const t = enTexto(e);
  assert.match(t, /al esquivar se dobla por la cintura \(3 veces\)/); assert.match(t, /no se han mirado: pies/); assert.match(t, /Sin fallos repetidos en: manos\./); assert.match(t, /1 · 2 · media luna → · crochet atrás \(1 vez\)/);
  assert.doesNotMatch(t, /se le bajan|mld|undefined|NaN/);
});
