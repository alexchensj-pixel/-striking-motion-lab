import test from 'node:test';
import assert from 'node:assert/strict';
import { abrirEnGoogle, clasesDeIcs, deRespaldo, leerAgenda, sitioDe } from './agenda.js';
import { calendarioIcs, evento } from './icsDePrueba.mjs';
import { sinGrupo } from './reserva.mjs';
import { porSitio, ZONAS } from '../src/Data/Grupos.js';
import { BARRIOS, buscarBarrios } from '../src/Data/Barrios.js';

const AHORA = Date.parse('2026-12-28T10:00:00Z');
const metro = { uid: 'metro', empieza: '2026-12-13T09:30', acaba: '2026-12-13T10:30', regla: 'FREQ=WEEKLY;BYDAY=SU', sitio: 'Estadio Metropolitano, Madrid', titulo: 'Grupal Metropolitano' };
const leer = (...e) => clasesDeIcs(calendarioIcs(...e.map(evento)), AHORA);
const corto = (c) => [c.fecha, c.hora, c.fin, c.ubicacion];

test('un grupo semanal sale con su día, su hora y su sitio, también al cambiar la hora en marzo', () => {
  const clases = leer(metro);
  assert.deepEqual(clases.slice(0, 2).map(corto), [['2027-01-03', '09:30', '10:30', 'Estadio Metropolitano'], ['2027-01-10', '09:30', '10:30', 'Estadio Metropolitano']]);
  assert.equal(clases.length, 9); // nueve semanas
  const { grupo } = clases[0];
  assert.deepEqual([grupo.dias, grupo.hora, grupo.zona, grupo.capacidad, grupo.frecuencia], ['Domingos', '09:30', 'metropolitano', 4, 1]);
  const marzo = clasesDeIcs(calendarioIcs(evento(metro)), Date.parse('2027-03-20T10:00:00Z'));
  assert.deepEqual(marzo.slice(0, 2).map((c) => [c.hora, new Date(c.inicio).toISOString()]), [['09:30', '2027-03-21T08:30:00.000Z'], ['09:30', '2027-03-28T07:30:00.000Z']]);
});

test('lo que el entrenador borra, cancela o mueve un día cambia solo ese día', () => {
  const clases = leer({ ...metro, quita: '2027-01-10T09:30' },
    { ...metro, regla: null, cambia: '2027-01-03T09:30', empieza: '2027-01-02T10:00', acaba: '2027-01-02T11:30', sitio: 'Casa de Campo, Madrid', detalle: 'Solo 2 plazas' },
    { ...metro, regla: null, cambia: '2027-01-17T09:30', empieza: '2027-01-17T09:30', acaba: '2027-01-17T10:30', estado: 'CANCELLED' });
  assert.deepEqual(clases.slice(0, 2).map((c) => [c.id.split('|')[1], ...corto(c), c.plazas]), [['2027-01-03', '2027-01-02', '10:00', '11:30', 'Casa de Campo', 2], ['2027-01-24', '2027-01-24', '09:30', '10:30', 'Estadio Metropolitano', 4]]);
  assert.deepEqual([clases[0].grupo.dias, clases[0].grupo.hora], ['Domingos', '09:30']); // el grupo sigue siendo el de siempre
  assert.equal(new Set(clases.map((c) => c.grupo.id)).size, 1);
});

test('«este evento y los siguientes» sigue siendo el mismo grupo', () => {
  const clases = leer({ ...metro, regla: 'FREQ=WEEKLY;UNTIL=20270116T225959Z;BYDAY=SU' }, { ...metro, uid: 'metro_R20270117T083000', empieza: '2027-01-17T11:00', acaba: '2027-01-17T12:00' });
  assert.deepEqual(clases.slice(0, 4).map((c) => `${c.fecha} ${c.hora}`), ['2027-01-03 09:30', '2027-01-10 09:30', '2027-01-17 11:00', '2027-01-24 11:00']);
  assert.equal(new Set(clases.map((c) => c.grupo.id)).size, 1);
});

test('varios días, días sueltos, avisos de todo el día y plazas; el título no sale de aquí', () => {
  const clases = leer({ uid: 'a', empieza: '2026-12-29T19:00', acaba: '2026-12-29T20:00', regla: 'FREQ=WEEKLY;BYDAY=TU,TH', sitio: 'Parque Santander', titulo: 'Grupo de Marta · 6 plazas' },
    { uid: 'b', empieza: '2027-01-09T12:00', acaba: '2027-01-09T13:00', sitio: 'San Sebastián de los Reyes, Madrid' },
    { uid: 'c', empieza: '2027-01-04T18:00', acaba: '2027-01-04T19:00', regla: 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO', sitio: 'Aluche' });
  const grupos = new Map(clases.map((c) => [c.grupo.id, c.grupo]));
  assert.deepEqual([...grupos.values()].map((g) => [g.dias, g.hora, g.zona, g.capacidad, g.frecuencia]), [['Martes y jueves', '19:00', 'chamberi', 6, 2], ['Algunos lunes', '18:00', 'latina', 4, 1], ['Sábado 9 de enero', '12:00', '', 4, 1]]);
  assert.doesNotMatch(JSON.stringify(clases), /Marta/);
  const reyes = calendarioIcs(evento(metro), ['BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20270106', 'DTEND;VALUE=DATE:20270107', 'UID:reyes', 'SUMMARY:Reyes', 'END:VEVENT']);
  assert.equal(clasesDeIcs(reyes, AHORA).some((c) => c.fecha === '2027-01-06'), false);
});

test('el sitio, escrito a mano o elegido en Google, cae en su distrito', () => {
  for (const [lugar, titulo, ubicacion, zona] of [
    ['Estadio Metropolitano, Madrid', '', 'Estadio Metropolitano', 'metropolitano'],
    ['Riyadh Air Metropolitano, Av. de Luis Aragonés, 4, San Blas-Canillejas, 28022 Madrid, España', '', 'Riyadh Air Metropolitano', 'metropolitano'],
    ['Parque de Roma, C. del Dr. Esquerdo, Retiro, 28007 Madrid, España', '', 'Parque de Roma', 'retiro'],
    ['C. de Alcalá, 12, Centro, 28014 Madrid, España', '', 'C. de Alcalá, 12', 'centro'],
    ['Parque de Andalucía, 28100 Alcobendas, Madrid', '', 'Parque de Andalucía', ''],
    ['San Sebastián de los Reyes, Madrid', 'Grupo Sanse', 'San Sebastián de los Reyes', ''],
    ['Calle Goya, 3, Getafe', '', 'Calle Goya, 3', ''],
    ['las tablas', '', 'las tablas', 'fuencarral'],
    ['Polideportivo, 28050 Madrid', '', 'Polideportivo', 'hortaleza'],
    ['', 'Grupal Metropolitano', 'Estadio Metropolitano', 'metropolitano'],
    ['Madrid', 'Grupo Malasaña', 'Malasaña', 'centro'],
    ['', 'Grupo', '', ''],
  ]) assert.deepEqual([sitioDe(lugar, titulo).ubicacion, sitioDe(lugar, titulo).zona], [ubicacion, zona], `${lugar} / ${titulo}`);
});

test('la copia: vale unos minutos, se pone al día sola y aguanta si Google falla', async () => {
  let guardada = null; let pedidas = 0; let responde = () => new Response(calendarioIcs(evento(metro)));
  const copia = { leer: async () => guardada, guardar: async (c) => { guardada = JSON.parse(JSON.stringify(c)); } };
  const pedir = async (url, { signal }) => { pedidas += 1; assert.ok(signal); assert.equal(url, 'https://calendar.google.com/calendar/ical/x%40group.calendar.google.com/public/basic.ics'); return responde(); };
  const ver = async (min, extra) => (await leerAgenda(copia, { ahora: AHORA + min * 6e4, id: 'x@group.calendar.google.com', pedir, sinApuntar: [], ...extra })).map((c) => c.hora)[0];
  const silencio = console.error; console.error = () => {};
  try {
    responde = () => new Response('Not found', { status: 404 });
    assert.deepEqual([await ver(0), pedidas], [deRespaldo(AHORA)[0].hora, 1]); // nunca se ha leído: los de respaldo
    assert.deepEqual([await ver(0.5), pedidas], [deRespaldo(AHORA)[0].hora, 1]); // y no se insiste en cada visita
    responde = () => new Response(calendarioIcs(evento(metro)));
    assert.deepEqual([await ver(2), pedidas], ['09:30', 2]);
    responde = () => new Response(calendarioIcs(evento({ ...metro, empieza: '2026-12-13T12:00', acaba: '2026-12-13T13:00' })));
    assert.deepEqual([await ver(4), pedidas], ['09:30', 2]); // aún vale la copia
    assert.deepEqual([await ver(4, { fresca: 0 }), pedidas], ['12:00', 3]); // al apuntarse se mira al momento
    responde = () => { throw new TypeError('sin red'); };
    assert.deepEqual([await ver(9), pedidas], ['12:00', 4]); // sigue con lo último
    responde = () => new Response('<!doctype html><title>Google</title>');
    assert.deepEqual([await ver(11), pedidas], ['12:00', 5]);
    responde = () => new Response(calendarioIcs());
    assert.deepEqual([await ver(15), pedidas], [undefined, 6]); // calendario vacío: no hay grupos abiertos, y no se inventan
    assert.equal((await leerAgenda({ leer: async () => { throw new Error('blobs'); }, guardar: async () => { throw new Error('blobs'); } }, { ahora: AHORA, id: 'x@group.calendar.google.com', sinApuntar: [], pedir: async () => new Response(calendarioIcs(evento(metro))) })).length, 9);
  } finally { console.error = silencio; }
  assert.deepEqual(await leerAgenda(copia, { ahora: AHORA, id: '', pedir }), deRespaldo(AHORA)); // sin calendario conectado
});

test('un grupo que aún no está en el calendario sigue saliendo; cuando el entrenador lo pone, manda el suyo', async () => {
  const web = async (...eventos) => [...new Set((await leerAgenda({ leer: async () => null, guardar: async () => {} }, { ahora: AHORA, id: 'x@group.calendar.google.com', sinApuntar: ['roma-sabado', 'roma-domingo'], pedir: async () => new Response(calendarioIcs(...eventos.map(evento))) })).map((c) => `${c.ubicacion} · ${c.grupo.dias} · ${c.hora}`))];
  assert.deepEqual(await web(metro), ['Parque de Roma · Sainz de Baranda · Sábados · 11:00', 'Estadio Metropolitano · Domingos · 09:30', 'Parque de Roma · Sainz de Baranda · Domingos · 11:00']); // por orden de día
  const roma = { ...metro, uid: 'roma', empieza: '2026-12-12T12:00', acaba: '2026-12-12T13:00', regla: 'FREQ=WEEKLY;BYDAY=SA', sitio: 'Parque de Roma, C. del Dr. Esquerdo, Retiro, 28007 Madrid, España', titulo: 'Grupo' };
  assert.deepEqual(await web(metro, roma), ['Parque de Roma · Sábados · 12:00', 'Estadio Metropolitano · Domingos · 09:30']);
});

test('una sesión individual nunca se ofrece encima de un grupo', () => {
  const clases = leer(metro);
  const horas = ['08:15', '08:30', '08:45', '09:30', '10:15', '10:30'].map((h) => `2027-01-03T${h}:00+01:00`);
  assert.deepEqual(horas.map((h) => sinGrupo(h, clases)), [true, true, false, false, false, true]);
});

test('en la web, los días de un mismo sitio van juntos', () => {
  assert.deepEqual(porSitio(leer(metro, { ...metro, uid: 'otro', empieza: '2026-12-12T09:30', acaba: '2026-12-12T10:30', regla: 'FREQ=WEEKLY;BYDAY=SA' })).map((s) => [s.ubicacion, s.zona, s.cuando]), [['Estadio Metropolitano', 'metropolitano', 'Sábados y domingos · 09:30']]);
  assert.equal(porSitio(leer(metro, { ...metro, uid: 'otro', empieza: '2026-12-10T19:00', acaba: '2026-12-10T20:00', regla: 'FREQ=WEEKLY;BYDAY=TH' }))[0].cuando, 'Jueves 19:00 · Domingos 09:30');
});

test('abrir un grupo: Google se abre con todo escrito', () => {
  const q = new URL(abrirEnGoogle({ dia: 'lunes', hora: '19:00', sitio: 'Parque Santander', zona: 'Chamberí' }, AHORA, 'x@group.calendar.google.com')).searchParams;
  assert.deepEqual([q.get('dates'), q.get('recur'), q.get('location'), q.get('ctz'), q.get('src')], ['20270104T190000/20270104T200000', 'RRULE:FREQ=WEEKLY', 'Parque Santander, Chamberí, Madrid', 'Europe/Madrid', 'x@group.calendar.google.com']);
});

test('barrios: cada uno en un distrito que existe, sin repetir, y se encuentran sin tildes', () => {
  assert.deepEqual(BARRIOS.filter((b) => !ZONAS.some((z) => z.id === b.zona)), []);
  assert.equal(new Set(BARRIOS.map((b) => b.nombre)).size, BARRIOS.length);
  assert.deepEqual(buscarBarrios('malasana').map((b) => b.zona), ['centro']);
  assert.deepEqual(buscarBarrios('t'), []);
  assert.equal(buscarBarrios('sanchinarro')[0].zona, 'hortaleza');
});
