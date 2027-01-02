import test from 'node:test';
import assert from 'node:assert/strict';
import { deRespaldo } from './agenda.js';
import { cuerpo, enlaces, rechazo, sobraLaNota, tramo, validar, PREGUNTA } from './reserva.mjs';
import { DONDE, dondeQueda, lugarElegido, notaReserva } from '../src/Data/Reserva.js';
import { existingPlans, kitInicio, packs } from '../src/Data/Programs.js';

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
  const d = validar({ ...bien, donde: 'casa', sitio: '  Calle   Mayor 1,  3.º B ', telefono: ' 600 000 001 ', personas: 2 }, AHORA);
  assert.deepEqual([d.name, d.email, d.donde, d.sitio, d.telefono, d.personas], ['Marta', 'marta@ejemplo.com', 'casa', 'Calle Mayor 1, 3.º B', '600 000 001', 2]);
  assert.deepEqual([validar({ ...bien, donde: 'constructor', personas: 7 }, AHORA)].map((x) => [x.donde, x.personas]), [['', 1]]);
  assert.match(validar({ ...bien, telefono: '600 00' }, AHORA).error, /teléfono/);
  assert.match(validar({ ...bien, telefono: 'llámame al 600000001' }, AHORA).error, /teléfono/);
  assert.match(validar({ ...bien, privacyAccepted: false }, AHORA).error, /privacidad/);
  assert.match(validar({ ...bien, name: ' ' }, AHORA).error, /nombre/);
  assert.match(validar({ ...bien, email: 'marta@' }, AHORA).error, /correo/);
  assert.match(validar({ ...bien, start_time: '2026-12-20T09:00:00Z' }, AHORA).error, /ya ha pasado/);
});

test('cuerpo: el sitio, el teléfono y si son dos viajan en la pregunta del evento; sin datos no se manda', () => {
  const d = validar({ ...bien, donde: 'parque', sitio: 'Parque de Roma', telefono: '600 000 001', personas: 2 }, AHORA);
  assert.deepEqual(cuerpo(d).questions_and_answers, [{ question: PREGUNTA, answer: 'Dos personas (en pareja) · Sitio: en un parque, Parque de Roma · Teléfono: 600 000 001', position: 0 }]);
  assert.equal('questions_and_answers' in cuerpo(d, ''), false); // si Calendly no reconoce la pregunta, se reserva sin ella
  assert.equal(notaReserva({ personas: 1, donde: 'casa', sitio: '', telefono: '' }), 'Sitio: en casa');
  assert.equal('questions_and_answers' in cuerpo(validar(bien, AHORA)), false);
  assert.equal('location' in cuerpo(validar(bien, AHORA)), false); // el evento no tiene sitio: Calendly pide no mandarlo
});

test('plan mensual: la primera sesión llega con el plan apuntado, para uno, y solo si el plan existe', () => {
  const d = validar({ ...bien, plan: 'striker', personas: 2, donde: 'casa', sitio: 'Calle Mayor 1', telefono: '600000001' }, AHORA);
  assert.equal(cuerpo(d).questions_and_answers[0].answer, 'Plan: Striker (2 sesiones por semana, 200 €/mes) · Sitio: en casa, Calle Mayor 1 · Teléfono: 600000001');
  assert.match(notaReserva({ plan: 'arsenal' }), /^Plan: Arsenal \(1 sesión por semana, 110 €\/mes\)$/);
  for (const plan of ['1-1', 'duo', 'private', 'nada', 'constructor', 7, {}]) assert.deepEqual([validar({ ...bien, plan, personas: 2 }, AHORA)].map((x) => [x.plan, x.personas]), [['', 2]], String(plan));
});

test('desde Mi SML: el entrenador lee que es su alumno y que va donde siempre, sin teléfono ni dirección', () => {
  const d = validar({ ...bien, alumno: true, donde: 'siempre', sitio: '', telefono: '' }, AHORA);
  assert.equal(cuerpo(d).questions_and_answers[0].answer, 'Reserva desde Mi SML · Sitio: donde siempre');
  assert.equal(lugarElegido('siempre', ''), 'Donde siempre');
  assert.equal(validar({ ...bien, alumno: 'sí' }, AHORA).alumno, false);
});

test('packs: cada uno lleva una sesión que existe y cuesta menos que el kit y esa sesión por separado, como dice la web', () => {
  assert.deepEqual(packs.map((p) => [p.id, p.precio]), [['starter', 79], ['private', 99]]);
  for (const p of packs) assert.ok(p.precio < kitInicio.precio + existingPlans.find((x) => x.tipo === 'formato' && x.id === p.formato).precio, p.id);
});

test('rechazo: el cliente nunca lee texto técnico', () => {
  const ocupada = rechazo(400, { message: 'The supplied parameters are invalid.', details: [{ code: 'already_filled', message: 'Esa hora está completa', parameter: 'event.start_time' }] });
  assert.equal(ocupada.codigo, 'ocupada');
  for (const [status, payload] of [[401, {}], [403, { title: 'Permission Denied' }], [429, {}], [500, null], [400, { details: 'x' }]]) assert.equal(rechazo(status, payload).codigo, 'calendly');
  for (const r of [ocupada, rechazo(403, {}), rechazo(400, { details: [{ parameter: 'invitee.email' }] })]) assert.doesNotMatch(r.error, /HTTP|\[|invalid|Calendly/i);
});

test('después de reservar: enlaces para cambiar la hora, y solo si son de Calendly', () => {
  assert.deepEqual(enlaces({ resource: { reschedule_url: 'https://calendly.com/reschedulings/A', cancel_url: 'https://calendly.com/cancellations/A' } }), { cambiar: 'https://calendly.com/reschedulings/A', cancelar: 'https://calendly.com/cancellations/A' });
  assert.deepEqual(enlaces({ resource: { reschedule_url: 'https://otro.com/x', cancel_url: 'javascript:alert(1)' } }), { cambiar: undefined, cancelar: undefined });
  assert.deepEqual(enlaces(null), { cambiar: undefined, cancelar: undefined });
});

// Las funciones de verdad con un Calendly de mentira: no se crea ninguna reserva. Mañana de madrugada nunca hay grupo.
const deMadrugada = `${new Date(Date.now() + 864e5).toISOString().slice(0, 10)}T03:00:00.000Z`;
test('función: reserva con el sitio dentro y, si Calendly no reconoce la pregunta, reserva igual y lo avisa', async () => {
  const antes = { fetch: globalThis.fetch, Netlify: globalThis.Netlify, error: console.error }; const pedidos = []; let modo = 'bien';
  globalThis.Netlify = { env: { get: () => 'token_prueba' } }; console.error = () => {};
  globalThis.fetch = async (url, o) => {
    assert.equal(url, 'https://api.calendly.com/invitees'); const b = JSON.parse(o.body); pedidos.push(b);
    if (modo === 'pregunta' && b.questions_and_answers) return Response.json({ details: [{ parameter: 'questions_and_answers', code: 'invalid' }] }, { status: 400 });
    return Response.json({ resource: { reschedule_url: 'https://calendly.com/reschedulings/A' } }, { status: 201 });
  };
  try {
    const { default: funcion } = await import('../netlify/functions/calendly-book.mjs');
    const pide = async (extra) => { const r = await funcion(new Request('https://sml.test/api/calendly/book', { method: 'POST', body: JSON.stringify({ ...bien, start_time: deMadrugada, donde: 'casa', sitio: 'Calle Mayor 1', telefono: '600000001', ...extra }) })); return [r.status, await r.json()]; };
    assert.deepEqual(await pide(), [201, { ok: true, sinNota: false, cambiar: 'https://calendly.com/reschedulings/A' }]);
    assert.match(pedidos[0].questions_and_answers[0].answer, /^Sitio: en casa, Calle Mayor 1 · Teléfono: 600000001$/);
    modo = 'pregunta'; const r = await pide(); assert.deepEqual([r[0], r[1].sinNota, pedidos.length, 'questions_and_answers' in pedidos[2]], [201, true, 3, false]);
    assert.ok(sobraLaNota(400, { details: [{ parameter: 'questions_and_answers' }] }));
    assert.deepEqual(await pide({ website: 'spam' }), [202, { ok: true }]); assert.equal(pedidos.length, 3);
  } finally { globalThis.fetch = antes.fetch; globalThis.Netlify = antes.Netlify; console.error = antes.error; }
});

test('horario: las horas que chocan con una clase de grupo no se ofrecen ni se pueden reservar', async () => {
  const antes = { fetch: globalThis.fetch, Netlify: globalThis.Netlify, error: console.error }; let pedidos = 0;
  globalThis.Netlify = { env: { get: () => 'token_prueba' } }; console.error = () => {};
  const clase = deRespaldo().find((c, _, todas) => c.inicio > Date.now() + 864e5 && todas.every((x) => x === c || x.acaba <= c.inicio - 36e5 || x.inicio >= c.acaba)); // con la hora de antes libre
  const [antesDe, encima, casi, despues] = [clase.inicio - 36e5, clase.inicio, clase.acaba - 9e5, clase.acaba].map((t) => new Date(t).toISOString());
  globalThis.fetch = async (url) => { pedidos += 1; assert.ok(String(url).startsWith('https://api.calendly.com/')); return Response.json({ collection: [antesDe, encima, casi, despues].map((start_time) => ({ start_time, status: 'available', invitees_remaining: 1 })) }); };
  try {
    const { default: horas } = await import('../netlify/functions/calendly-availability.mjs');
    const { default: reservar } = await import('../netlify/functions/calendly-book.mjs');
    const r = await horas(new Request(`https://sml.test/api/calendly/availability?start=${antesDe}&end=${despues}`));
    const quedan = (await r.json()).collection;
    assert.deepEqual([r.status, quedan.some((h) => [encima, casi].includes(h.start_time)), quedan[0]], [200, false, { start_time: antesDe, status: 'available' }]);
    const choca = await reservar(new Request('https://sml.test/api/calendly/book', { method: 'POST', body: JSON.stringify({ ...bien, start_time: casi }) }));
    assert.deepEqual([choca.status, (await choca.json()).codigo, pedidos], [409, 'ocupada', 1]); // a Calendly ni se le pregunta
  } finally { globalThis.fetch = antes.fetch; globalThis.Netlify = antes.Netlify; console.error = antes.error; }
});

test('con la reserva hecha, cada sitio dice quién va a dónde', () => {
  assert.equal(dondeQueda('casa', 'Calle Mayor 1'), 'Voy yo a tu casa: Calle Mayor 1.');
  assert.match(dondeQueda('parque', 'Retiro'), /^Nos vemos en Retiro\./);
  assert.equal(dondeQueda('otro', 'Gimnasio Norte'), 'Voy yo a Gimnasio Norte.');
  assert.equal(dondeQueda('siempre', ''), 'Donde siempre.');
  assert.equal(dondeQueda('', ''), DONDE);
});
