import test from 'node:test';
import assert from 'node:assert/strict';
import { almacenCurso, une } from './curso.js';
import { apuntaPregunta, PREGUNTAS_AL_DIA } from './tope.js';
import { cambia, VACIO } from './entreno.js';
import { atender, RUTA_ME } from './miSml.js';

const tienda = () => { const m = new Map(); return { m, get: async (k) => (m.has(k) ? JSON.parse(m.get(k)) : null), setJSON: async (k, v) => { m.set(k, JSON.stringify(v)); } }; };
const negado = () => Promise.reject(Object.assign(new Error('x'), { code: 'ACADEMY_ACCESS_DENIED' }));
const sinFicha = { leer: negado, guardar: negado };
const curso = (completed, practiced = {}) => ({ academy: { completed, practiced } });

test('sin ficha, el curso se guarda con su cuenta y nadie ve el de otro', async () => {
  const t = tienda(), a = almacenCurso(t, sinFicha);
  await a.guardar({ sub: 'auth0|a' }, curso(['Jab']));
  assert.deepEqual((await a.leer({ sub: 'auth0|a' })).progress.academy.completed, ['Jab']);
  const otro = await a.leer({ sub: 'auth0|b' });
  assert.deepEqual([otro.progress.academy.completed, otro.distancia], [[], true]);
  await assert.rejects(a.leer({ sub: '' }), { code: 'ACADEMY_ACCESS_DENIED' });
  await assert.rejects(a.guardar({ sub: 'auth0|a' }, null), { code: 'INVALID_PROGRESS' });
});
test('si empieza a venir a clase, lo que llevaba a distancia se une a su ficha', async () => {
  const t = tienda(); await almacenCurso(t, sinFicha).guardar({ sub: 's' }, curso(['Jab'], { Jab: { count: 3, minutes: 9 } }));
  const guardado = [], conFicha = almacenCurso(t, { leer: async () => ({ progress: curso(['Teep'], { Jab: { count: 1, minutes: 12 } }), scope: 'x' }), guardar: async (_, p) => { guardado.push(p); return { savedAt: 'hoy', progress: p }; } });
  const r = await conFicha.leer({ sub: 's' });
  assert.deepEqual(r.progress.academy.completed.sort(), ['Jab', 'Teep']); assert.equal(r.progress.academy.practiced.Jab.count, 3); assert.equal(r.progress.academy.practiced.Jab.minutes, 12); assert.equal(r.distancia, undefined);
  await conFicha.guardar({ sub: 's' }, curso(['Teep'])); assert.equal(guardado.length, 1);
});
test('un fallo de la ficha no se toma por «no tiene ficha»', async () => {
  const cae = () => Promise.reject(Object.assign(new Error('x'), { code: 'AIRTABLE' })), t = tienda(), a = almacenCurso(t, { leer: cae, guardar: cae });
  await assert.rejects(a.leer({ sub: 's' }), { code: 'AIRTABLE' }); await assert.rejects(a.guardar({ sub: 's' }, curso(['Jab'])), { code: 'AIRTABLE' }); assert.equal(t.m.size, 0);
});
test('unir no pierde nada y aguanta uno vacío', () => { assert.deepEqual(une(null, null).academy.completed, []); assert.deepEqual(une(curso(['A']), curso(['A', 'B'])).academy.completed, ['A', 'B']); });

test('el tope del entrenador IA es por persona y por día, en hora de Madrid', async () => {
  const t = tienda(), hoy = new Date('2027-01-10T12:00:00Z');
  for (let i = 0; i < PREGUNTAS_AL_DIA; i++) assert.equal(await apuntaPregunta(t, 'a', hoy), true);
  assert.equal(await apuntaPregunta(t, 'a', hoy), false); assert.equal(await apuntaPregunta(t, 'b', hoy), true);
  assert.equal(await apuntaPregunta(t, 'a', new Date('2027-01-10T23:30:00Z')), true); // ya es día 11 en Madrid
});
test('el vídeo recuerda su semana, y una rara no entra', () => {
  const c = { fecha: new Date().toISOString(), dura: 30, visto: 90, ven: ['manos'], primero: 'guardia', veces: { guardia: 2 } };
  assert.equal(cambia({ ...VACIO }, { clase: { ...c, semana: 0 } }).clases[0].semana, 0);
  assert.equal(cambia({ ...VACIO }, { clase: { ...c, semana: 9 } }).clases[0].semana, undefined);
  assert.equal('semana' in cambia({ ...VACIO }, { clase: c }).clases[0], false);
});
test('con cuenta y sin ficha: entra a distancia y solo recibe lo suyo', async () => {
  const identidad = { sub: 'auth0|d', email: 'x@example.com', email_verified: false };
  const pide = (fuente) => atender({ method: 'GET', pathname: RUTA_ME, authorization: 'Bearer t' }, { verify: async () => identidad, log: () => {}, fuente });
  const r = await pide({ obtener: async () => ({ estado: 'forbidden' }), aDistancia: async (id) => ({ de: id.sub }) });
  assert.deepEqual([r.status, r.body], [200, { session: 'valid', data: 'distancia', entreno: { de: 'auth0|d' }, confirmado: false }]);
});
