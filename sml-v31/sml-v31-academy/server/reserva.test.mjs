import test from 'node:test';
import assert from 'node:assert/strict';
import { cuerpo, rechazo, tramo, validar, PREGUNTA } from './reserva.mjs';

const AHORA = Date.parse('2026-12-27T10:00:00Z');
const bien = { name: 'Marta', email: 'Marta@Ejemplo.com ', start_time: '2026-12-29T09:00:00Z', privacyAccepted: true };

test('tramo: un mes entero en una consulta, también en la semana del cambio de hora', () => {
  assert.ok(tramo('2027-01-01T00:00:00Z', '2027-02-01T00:00:00Z', AHORA).start);
  assert.ok(tramo('2027-10-24T22:00:00Z', '2027-10-31T23:00:00Z', AHORA).start); // 7 días y 1 hora: antes daba error
  assert.ok(tramo('2027-01-01T00:00:00Z', '2027-02-02T00:00:00Z', AHORA).error);
});

test('tramo: nunca pregunta por el pasado', () => {
  assert.equal(tramo('2026-12-21T00:00:00Z', '2026-12-28T00:00:00Z', AHORA).start.getTime(), AHORA + 60_000);
  assert.ok(tramo('2026-12-01T00:00:00Z', '2026-12-08T00:00:00Z', AHORA).vacio);
  assert.ok(tramo('nada', '2026-12-08T00:00:00Z', AHORA).error);
  assert.ok(tramo('2026-12-30T00:00:00Z', '2026-12-29T00:00:00Z', AHORA).error);
});

test('validar: limpia los datos y pide lo que falta con una frase', () => {
  const d = validar({ ...bien, zona: '  Retiro   o  Moratalaz ' }, AHORA);
  assert.deepEqual([d.name, d.email, d.zona], ['Marta', 'marta@ejemplo.com', 'Retiro o Moratalaz']);
  assert.match(validar({ ...bien, privacyAccepted: false }, AHORA).error, /privacidad/);
  assert.match(validar({ ...bien, name: ' ' }, AHORA).error, /nombre/);
  assert.match(validar({ ...bien, email: 'marta@' }, AHORA).error, /correo/);
  assert.match(validar({ ...bien, start_time: '2026-12-20T09:00:00Z' }, AHORA).error, /ya ha pasado/);
});

test('cuerpo: la zona viaja en la pregunta del evento; sin zona no se manda', () => {
  assert.deepEqual(cuerpo(validar({ ...bien, zona: 'Retiro' }, AHORA)).questions_and_answers, [{ question: PREGUNTA, answer: 'Zona: Retiro', position: 0 }]);
  assert.equal('questions_and_answers' in cuerpo(validar(bien, AHORA)), false);
  assert.equal('location' in cuerpo(validar(bien, AHORA)), false); // el evento no tiene sitio: Calendly pide no mandarlo
});

test('rechazo: el cliente nunca lee texto técnico', () => {
  const ocupada = rechazo(400, { message: 'The supplied parameters are invalid.', details: [{ code: 'already_filled', message: 'Esa hora está completa', parameter: 'event.start_time' }] });
  assert.equal(ocupada.codigo, 'ocupada');
  for (const [status, payload] of [[401, {}], [403, { title: 'Permission Denied' }], [429, {}], [500, null], [400, { details: 'x' }]]) assert.equal(rechazo(status, payload).codigo, 'calendly');
  for (const r of [ocupada, rechazo(403, {}), rechazo(400, { details: [{ parameter: 'invitee.email' }] })]) assert.doesNotMatch(r.error, /HTTP|\[|invalid|Calendly/i);
});
