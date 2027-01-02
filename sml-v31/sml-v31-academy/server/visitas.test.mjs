import test from 'node:test';
import assert from 'node:assert/strict';
import { almacenVisitas, claveVisita, guardarVisita, verVisitas } from './visitas.js';

const AHORA = Date.parse('2026-12-28T10:00:00Z');
const DIA = 864e5;
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const memoria = () => { const claves = new Set(); return { claves, set: async (k) => { claves.add(k); }, list: async ({ prefix }) => ({ blobs: [...claves].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }) }; };
let n = 0;
const nuevo = () => `visita${String(n += 1).padStart(6, '0')}`;
const visita = (store, pasos, { de = '', agente = IPHONE, hace = 0, id = nuevo() } = {}) => guardarVisita(store, { id, pasos, de }, { agente, ahora: AHORA - hace * DIA });

test('la clave lo lleva todo y nada que diga quién es', () => {
  const clave = (extra, agente = IPHONE) => claveVisita({ id: 'abcdef123456', pasos: ['hora', 'calendario', 'inventado'], de: 'www.google.com', ...extra }, { agente, ahora: AHORA });
  assert.equal(clave(), '2026-12-28/abcdef123456/google/movil/calendario-hora');
  assert.equal(clave({ de: '' }, PC), '2026-12-28/abcdef123456/directo/ordenador/calendario-hora');
  assert.equal(clave({ de: 'l.instagram.com', pasos: [] }), '2026-12-28/abcdef123456/instagram/movil/');
  assert.equal(clave({ de: '' }, `${IPHONE} Instagram 360.0`).split('/')[2], 'instagram');
  assert.deepEqual(['gemini.google.com', 'chatgpt.com', 'wa.me', 'www.tiktok.com', 'm.facebook.com', 'otro.es', 'propia', 'interna'].map((de) => clave({ de }).split('/')[2]), ['ia', 'ia', 'whatsapp', 'tiktok', 'facebook', 'otra', 'propia', 'interna']);
  assert.deepEqual(['propia', 'interna'].map((de) => clave({ de }, `${IPHONE} Instagram 360.0`).split('/')[2]), ['propia', 'instagram']); // en la primera ya se contó; desde la Academia, no
  assert.equal(claveVisita({ id: 'abcdef123456', pasos: [] }, { agente: PC, ahora: Date.parse('2026-12-28T23:30:00Z') }).slice(0, 10), '2026-12-29'); // el día de Madrid
});

test('robots y envíos raros no cuentan', async () => {
  const store = memoria();
  for (const agente of ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'HeadlessChrome/143', 'curl/8.5', '']) assert.equal(await visita(store, ['calendario'], { agente }), false);
  for (const mal of [null, {}, { id: 'corto', pasos: [] }, { id: 'abcdef123456' }, { id: '../../../../otra', pasos: [] }, { id: 'ABCDEF 123456', pasos: [] }]) assert.equal(await guardarVisita(store, mal, { agente: PC, ahora: AHORA }), false);
  assert.equal(store.claves.size, 0);
});

test('resumen: quien vuelve a la pestaña cuenta una vez, y cada paso incluye a los que llegaron más lejos', async () => {
  const store = memoria();
  await visita(store, []);
  await visita(store, ['precios'], { de: 'www.google.es' });
  await visita(store, ['calendario'], { de: 'www.google.es', agente: PC }); // fue directo del botón de la portada
  const id = nuevo();
  await visita(store, ['precios', 'calendario'], { id }); await visita(store, ['precios', 'calendario', 'hora', 'reserva'], { id });
  await visita(store, ['calendario', 'hora', 'calendly']); await visita(store, ['calendario', 'hora', 'fallo']);
  await visita(store, ['plaza'], { hace: 6 }); await visita(store, ['barrio', 'otrahora'], { hace: 7 }); await visita(store, ['reserva'], { hace: 27 }); await visita(store, ['reserva'], { hace: 28 });
  const v = await verVisitas(store, AHORA);
  assert.deepEqual([v[7].visitas, v[7].movil, v[7].camino], [7, 6, { precios: 5, calendario: 4, hora: 3, reserva: 1 }]);
  assert.deepEqual(v[7].sueltos, { calendly: 1, fallo: 1, plaza: 1, barrio: 0, otrahora: 0, sanblas: 0 });
  assert.deepEqual(v[7].fuentes, [['directo', 5], ['google', 2]]);
  assert.deepEqual([v[28].visitas, v[28].camino.reserva, v[28].sueltos.otrahora, v.empieza], [9, 2, 1, undefined]);
});

test('quien pasa de una página de la web a otra entra una vez, y lo que hace en la segunda también cuenta', async () => {
  const store = memoria();
  await visita(store, ['sanblas'], { de: 'www.google.com' }); await visita(store, ['calendario', 'hora', 'reserva'], { de: 'propia', agente: PC });
  const v = (await verVisitas(store, AHORA))[7];
  assert.deepEqual([v.visitas, v.movil, v.camino.reserva, v.sueltos.sanblas, v.fuentes], [1, 1, 1, 1, [['google', 1]]]);
});

test('sin visitas todavía, y contando desde hace poco', async () => {
  const store = memoria();
  assert.deepEqual([(await verVisitas(store, AHORA))[28].visitas, (await verVisitas(store, AHORA)).empieza], [0, undefined]);
  await visita(store, [], { hace: 3 });
  assert.equal((await verVisitas(store, AHORA)).empieza, '2026-12-25');
  assert.notEqual(almacenVisitas('production'), almacenVisitas('deploy-preview')); // la vista previa no ensucia las cuentas
  assert.equal(almacenVisitas(undefined), almacenVisitas('deploy-preview'));
});
