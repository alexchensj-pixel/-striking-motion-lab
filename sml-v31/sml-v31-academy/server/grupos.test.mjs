import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server';
import { CALENDARIO, clasesDeIcs } from './agenda.js';
import { agregar, atenderSolicitud, calendario, misPlazas, registrar, validar } from './demand.js';
import { almacenGrupos } from './gruposAlmacen.js';
import { apunte, ficha, filtro } from './gruposCrm.js';
import { cambiarGrupos, verGrupos } from './gruposPanel.js';
import { calendarioIcs, evento } from './icsDePrueba.mjs';
import { gruposDesdeApi } from '../src/Data/gruposApi.js';

const AHORA = Date.parse('2026-12-28T10:00:00Z');
// Tres grupos semanales en el calendario del entrenador: sábado y domingo a las 10:00 en un sitio y sábado a las 11:00 en otro.
const semanal = (uid, dia, hora, sitio, extra) => evento({ uid, empieza: `${dia}T${hora}`, acaba: `${dia}T${String(Number(hora.slice(0, 2)) + 1).padStart(2, '0')}${hora.slice(2)}`, regla: 'FREQ=WEEKLY', sitio, ...extra });
const TRES = [semanal('sab', '2026-12-05', '10:00', 'Estadio Metropolitano, Madrid'), semanal('dom', '2026-12-06', '10:00', 'Estadio Metropolitano, Madrid'), semanal('roma', '2026-12-05', '11:00', 'Parque de Roma, Madrid')];
const agenda = (ahora = AHORA, eventos = TRES) => clasesDeIcs(calendarioIcs(...eventos), ahora);
const [SAB, ROMA, DOM] = agenda().map((c) => c.grupo.id);
const plaza = { nombre: 'Marta', contacto: '600 000 001', consentimiento: true, grupo: SAB, empieza: '2027-01-02' };
const zona = { nombre: 'Luis', contacto: 'luis@ejemplo.com', consentimiento: true, zona: 'chamberi', dias: ['miercoles', 'lunes'], hora: '19:00', frecuencia: 1 };
const memoria = () => { const a = { datos: [], gente: {}, eventos: TRES, leer: async () => a.datos, escribir: async (r) => { a.datos = r; }, fijas: async () => a.gente, guardarFijas: async (f) => { a.gente = f; }, pedidas: [], horas: async () => a.pedidas, guardarHoras: async (h) => { a.pedidas = h; }, clases: async (ahora) => agenda(ahora, a.eventos) }; return a; };
const publico = (a, ahora = AHORA) => agregar(a.datos, { fijas: a.gente, clases: agenda(ahora, a.eventos), ahora });
const llenas = (a) => publico(a).clases.filter((c) => !c.libres).map((c) => c.id);
const mirar = (body, ahora = AHORA) => validar(body, { ahora, clases: agenda(ahora) });

test('fechas: se ofrecen las clases de las próximas semanas, con un día de margen y sus plazas', () => {
  const dias = (iso) => agregar([], { clases: agenda(Date.parse(iso)), ahora: Date.parse(iso) }).clases.filter((c) => c.grupo !== ROMA).slice(0, 3).map((c) => c.fecha);
  assert.deepEqual(dias('2027-01-01T08:59:00Z'), ['2027-01-02', '2027-01-03', '2027-01-09']);
  assert.deepEqual(dias('2027-01-01T09:01:00Z'), ['2027-01-03', '2027-01-09', '2027-01-10']);
  assert.deepEqual(dias('2027-03-27T23:30:00Z'), ['2027-04-03', '2027-04-04', '2027-04-10']); // noche del cambio de hora
  const p = publico(memoria());
  assert.deepEqual([p.clases[0], p.grupos.length, p.clases.at(-1).fecha <= '2027-02-01'], [{ id: `${SAB}|2027-01-02`, grupo: SAB, fecha: '2027-01-02', hora: '10:00', fin: '11:00', ubicacion: 'Estadio Metropolitano', mapa: 'Estadio Metropolitano, Madrid', libres: 4 }, 3, true]);
  assert.equal(gruposDesdeApi(p).clases[0].grupo.dias, 'Sábados'); // y la web las entiende
});

test('apuntarse a un grupo abierto: el sitio, la hora y la zona los pone el calendario, no el formulario', () => {
  const v = mirar({ ...plaza, zona: 'latina', hora: '07:00' });
  assert.deepEqual([v.valor.zona, v.valor.hora, v.valor.dias, v.valor.empieza, v.valor.ubicacion], ['metropolitano', '10:00', ['sabado'], '2027-01-02', 'Estadio Metropolitano']);
  assert.match(mirar({ ...plaza, grupo: 'otro' }).error, /ya no está abierto/);
  for (const empieza of ['2027-01-03', '2026-12-26', '2030-01-05', undefined, 'x']) assert.match(mirar({ ...plaza, empieza }).error, /Ese día/);
  assert.match(mirar({ ...plaza, consentimiento: false }).error, /consentimiento/);
  assert.match(mirar({ ...plaza, contacto: '12345' }).error, /teléfono o un email/);
  assert.match(mirar({ ...plaza, web: 'spam' }).error, /no válida/);
});

test('zona sin grupo: guarda barrio, días en orden y el sitio que le viene bien', async () => {
  const a = memoria();
  const r = await registrar({ ...zona, sitio: '  Parque   Santander ' }, a, AHORA);
  assert.equal(r.status, 201);
  assert.deepEqual(a.datos.map((x) => [x.dia, x.sitio]), [['lunes', 'Parque Santander'], ['miercoles', 'Parque Santander']]);
  assert.deepEqual(r.cuerpo, { ok: true, registradas: 2, mejor: { dia: 'lunes', solicitudes: 1 } });
  assert.match(mirar({ ...zona, dias: [] }).error, /un día/);
  assert.match(mirar({ ...zona, zona: '' }).error, /barrio/);
});

test('la misma persona no ocupa dos plazas, escriba como escriba su teléfono', async () => {
  const a = memoria();
  assert.equal((await registrar(plaza, a, AHORA)).status, 201);
  const otra = await registrar({ ...plaza, contacto: '+34 600000001' }, a, AHORA);
  assert.deepEqual([otra.status, otra.cuerpo.codigo, a.datos.length], [409, 'repetida', 1]);
  assert.equal((await registrar({ ...plaza, empieza: '2027-01-09' }, a, AHORA)).status, 201); // otro día, sí
});

test('plazas: a la cuarta persona se cierra ese día y solo ese día', async () => {
  const a = memoria();
  for (let i = 1; i <= 4; i += 1) assert.equal((await registrar({ ...plaza, contacto: `60000000${i}` }, a, AHORA)).status, 201);
  const quinta = await registrar({ ...plaza, contacto: '600000005' }, a, AHORA);
  assert.deepEqual([quinta.status, quinta.cuerpo.codigo], [409, 'llena']);
  assert.deepEqual(llenas(a), [`${SAB}|2027-01-02`]);
  assert.equal((await registrar({ ...plaza, contacto: '600000005', empieza: '2027-01-09' }, a, AHORA)).status, 201);
  a.datos[0].estado = 'descartada'; // alguien se cae: su plaza vuelve a salir
  assert.deepEqual(llenas(a), []);
});

test('lo público no lleva nombres ni contactos, y quien ya tiene grupo no cuenta como demanda', async () => {
  const a = memoria();
  await registrar(plaza, a, AHORA); await registrar(zona, a, AHORA); await registrar({ ...zona, contacto: '600000009', dias: ['lunes'] }, a, AHORA);
  const p = publico(a);
  assert.deepEqual(p.combinaciones.map((c) => [c.zona, c.dia, c.solicitudes, c.estado]), [['chamberi', 'lunes', 2, 'buscando'], ['chamberi', 'miercoles', 1, 'buscando']]);
  assert.doesNotMatch(JSON.stringify(p), /Marta|Luis|ejemplo|600 ?000/);
});

test('con tres personas que coinciden hay grupo, quieran venir uno o más días por semana; con cuatro, lista de espera', async () => {
  const a = memoria(); const lunes = { ...zona, dias: ['lunes'] };
  const estado = () => publico(a).combinaciones.map((c) => [c.solicitudes, c.estado])[0];
  for (let i = 1; i <= 3; i += 1) await registrar({ ...lunes, contacto: `60000000${i}`, frecuencia: i, sitio: i === 2 ? 'Parque Santander' : '' }, a, AHORA);
  assert.deepEqual(estado(), [3, 'listo']);
  const [z] = (await verGrupos(a, AHORA)).zonas;
  assert.equal(z.listos[0].texto, 'Ya son 3 los lunes a las 19:00. Puedes abrir el grupo.');
  assert.match(decodeURIComponent(z.listos[0].enlace), /dates=20270104T190000.*Parque\+Santander/);
  assert.equal(z.personas.some((p) => p.avisar), false); // aún no hay nada que avisar
  assert.match(apunte((await registrar({ ...lunes, contacto: '600000004' }, a, AHORA)).solicitud), /Ya son 4 los lunes: hay gente para abrir el grupo\./);
  assert.deepEqual(estado(), [4, 'completo']);
  // el entrenador lo pone en su calendario: deja de buscarse gente, se puede coger plaza y en el panel queda el mensaje escrito para cada uno
  a.eventos = [...TRES, semanal('nuevo', '2027-01-04', '19:00', 'Parque Santander, Madrid')];
  assert.deepEqual([publico(a).combinaciones, publico(a).clases.some((c) => c.ubicacion === 'Parque Santander')], [[], true]);
  const abierto = (await verGrupos(a, AHORA)).zonas[0];
  assert.deepEqual([abierto.listos, abierto.personas[0].avisar], [[], 'Hola, Luis. Soy Alex, de Striking Motion Lab. Ya está abierto el grupo que pediste: lunes a las 19:00, en Parque Santander. Coge tu plaza aquí: https://strikingmotionlab.com/?grupo=chamberi']);
});

test('freno: treinta solicitudes en una hora y se para', async () => {
  const a = memoria();
  for (let i = 10; i < 40; i += 1) await registrar({ ...zona, contacto: `6000000${i}` }, a, AHORA);
  assert.equal((await registrar({ ...zona, contacto: '600000099' }, a, AHORA)).status, 429);
  assert.equal((await registrar({ ...zona, contacto: '600000099' }, a, AHORA + 37e5)).status, 201);
});

test('calendario del móvil: hora correcta en invierno y en verano', () => {
  const cita = (id, ahora = AHORA) => calendario(id, { clases: agenda(ahora), ahora });
  assert.match(cita(`${SAB}|2027-01-02`), /DTSTART:20270102T090000Z\r\nDTEND:20270102T100000Z/);
  assert.match(cita(`${ROMA}|2027-07-03`, Date.parse('2027-06-20T10:00:00Z')), /DTSTART:20270703T090000Z/);
  assert.ok(cita(`${SAB}|2027-01-02`).split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  for (const mala of ['', SAB, 'otro|2027-01-02', `${SAB}|2027-13-40`, `${SAB}|2027-01-02|x`, null]) assert.equal(cita(mala), null);
});

test('CRM: la ficha usa las opciones que ya tiene la tabla y nunca da acceso a Mi SML', async () => {
  const a = memoria();
  const uno = (await registrar(plaza, a, AHORA)).solicitud; const dos = (await registrar({ ...zona, sitio: 'Parque Santander' }, a, AHORA)).solicitud;
  assert.deepEqual(ficha(uno), { Nombre: 'Marta', 'Teléfono': '600 000 001', Zona: 'Estadio Metropolitano', Disponibilidad: 'Sábados 10:00', Notas: 'Web, 28/12/2026. Se apunta al grupo de Estadio Metropolitano. Empieza el sábado 2 de enero a las 10:00.', Origen: 'Web', Estado: 'Nuevo', Formato: 'Grupo reducido', Frecuencia: '1x semana' });
  assert.equal(apunte(dos), 'Web, 28/12/2026. Busca grupo en Chamberí: lunes y miércoles a las 19:00, 1 día/semana. Sitio que le viene bien: Parque Santander. Es la primera persona en ese horario. Email: luis@ejemplo.com');
  assert.deepEqual(['Teléfono', 'Email Mi SML'].filter((k) => k in ficha(dos)), []);
  assert.match(apunte((await registrar({ ...zona, contacto: '600000009' }, a, AHORA)).solicitud), /Ya son 2 de 3 los lunes\./);
  assert.match(filtro("o'neil@ejemplo.com"), /o\\'neil/);
});

test('panel del entrenador: quién empieza cada día, quién busca grupo en cada barrio y liberar una plaza', async () => {
  const a = memoria();
  for (let i = 1; i <= 4; i += 1) await registrar({ ...plaza, nombre: `Persona ${i}`, contacto: `60000000${i}` }, a, AHORA);
  await registrar({ ...plaza, grupo: DOM, empieza: '2027-01-03' }, a, AHORA);
  await registrar({ ...zona, sitio: 'Parque Santander' }, a, AHORA);
  const v = await verGrupos(a, AHORA);
  assert.deepEqual(v.clases.map((c) => [c.titulo, c.detalle, c.personas.length]), [
    ['Sábado 2 de enero, de 10:00 a 11:00', 'Estadio Metropolitano · 4 de 4 plazas', 4],
    ['Domingo 3 de enero, de 10:00 a 11:00', 'Estadio Metropolitano · 1 de 4 plazas', 1],
  ]);
  assert.deepEqual(v.zonas.map((z) => [z.titulo, z.detalle, z.personas[0].nombre, z.personas[0].contacto, z.personas[0].pide]), [['Buscan grupo en Chamberí', '1 persona', 'Luis', 'luis@ejemplo.com', 'Lunes y miércoles a las 19:00 · 1 día/semana · Parque Santander']]);
  assert.deepEqual(llenas(a), [`${SAB}|2027-01-02`]);
  const sin = await cambiarGrupos({ quitar: v.clases[0].personas[1].envio }, a, AHORA);
  assert.deepEqual([llenas(a), sin.clases[0].personas.map((p) => p.nombre)], [[], ['Persona 1', 'Persona 3', 'Persona 4']]);
  assert.equal(await cambiarGrupos({ quitar: 'no-existe' }, a, AHORA), null);
  assert.deepEqual((await verGrupos(a, Date.parse('2027-01-03T20:00:00Z'))).clases.map((c) => c.id), [`${DOM}|2027-01-03`]); // lo de ayer ya no sale
});

test('si el entrenador cambia o quita una clase con gente, cada uno lo ve y en el panel queda el mensaje escrito', async () => {
  const a = memoria();
  const llave = (await registrar(plaza, a, AHORA)).cuerpo.plaza;
  const [, dom, roma] = TRES;
  a.eventos = [semanal('sab', '2026-12-05', '10:00', 'Estadio Metropolitano, Madrid'), evento({ uid: 'sab', cambia: '2027-01-02T10:00', empieza: '2027-01-02T12:00', acaba: '2027-01-02T13:00', sitio: 'Parque de Roma, Madrid' }), dom, roma];
  const mia = () => misPlazas(a.datos, [llave], agenda(AHORA, a.eventos), AHORA)[0];
  assert.deepEqual([mia().clase.hora, mia().clase.ubicacion, mia().antes, mia().anulada], ['12:00', 'Parque de Roma', { fecha: '2027-01-02', hora: '10:00' }, undefined]);
  const movida = (await verGrupos(a, AHORA)).clases[0];
  assert.deepEqual([movida.titulo, movida.personas[0].pide], ['Sábado 2 de enero, de 12:00 a 13:00', 'Se apuntó para el sábado 2 de enero a las 10:00, en Estadio Metropolitano. Avísale del cambio.']);
  assert.ok(movida.personas[0].avisar.endsWith(`ahora es el sábado 2 de enero a las 12:00, en Parque de Roma. Si no te viene bien, elige otro día aquí: https://strikingmotionlab.com/?plaza=${encodeURIComponent(`${SAB}|2027-01-02|${llave}`)}`));

  a.eventos = [dom, roma];
  assert.deepEqual([mia().anulada, mia().clase.fecha, mia().clase.ubicacion], [true, '2027-01-02', 'Estadio Metropolitano']);
  const [quitada] = (await verGrupos(a, AHORA)).clases;
  assert.deepEqual([quitada.titulo, quitada.alerta], ['Sábado 2 de enero, de 10:00 a 11:00', 'Esta clase ya no está en tu calendario. Avísales.']);
  const cambio = await atenderSolicitud({ plaza: llave, grupo: DOM, empieza: '2027-01-03' }, a, AHORA); // y elige otro día sin escribir a nadie
  assert.deepEqual([cambio.status, a.datos.length, a.datos[0].grupo], [200, 1, DOM]);
});

test('no encuentra hora para la individual: dice cuándo puede, le llega al entrenador y no cuenta como gente que busca grupo', async () => {
  const a = memoria(); const hora = { nombre: 'Sara', contacto: '600 000 007', consentimiento: true, dias: ['jueves', 'martes'], partes: ['noche'], nota: ' A partir de las 21:30. ' };
  const r = await atenderSolicitud(hora, a, AHORA);
  assert.deepEqual([r.status, r.cuerpo, a.datos, publico(a).combinaciones], [201, { ok: true }, [], []]);
  assert.deepEqual(ficha(r.solicitud), { Nombre: 'Sara', 'Teléfono': '600 000 007', Notas: 'Web, 28/12/2026. No encuentra hora para la sesión individual. Puede: martes y jueves, por la noche. Dice: A partir de las 21:30.', Origen: 'Web', Estado: 'Nuevo', Disponibilidad: 'Martes y jueves, por la noche', Formato: '1:1' });
  const [bloque] = (await verGrupos(a, AHORA)).horas;
  assert.deepEqual([bloque.detalle, bloque.personas[0].pide, bloque.personas[0].avisar], ['1 persona', 'Martes y jueves, por la noche · A partir de las 21:30.', 'Hola, Sara. Soy Alex, de Striking Motion Lab. Me dijiste que no encontrabas hora para tu sesión. Te puedo hacer un hueco el ']);
  await atenderSolicitud({ ...hora, contacto: '+34600000007', dias: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'], partes: ['tarde', 'manana'], nota: '' }, a, AHORA); // lo repite: vale lo último
  assert.deepEqual((await verGrupos(a, AHORA)).horas[0].personas.map((p) => p.pide), ['Cualquier día, por la mañana y por la tarde']);
  for (const mal of [{ dias: [] }, { partes: [] }, { partes: ['madrugada'] }, { dias: 'martes' }]) assert.match((await atenderSolicitud({ ...hora, ...mal }, a, AHORA)).cuerpo.error, /qué días puedes/);
  assert.match((await atenderSolicitud({ ...hora, consentimiento: false }, a, AHORA)).cuerpo.error, /consentimiento/);
  assert.deepEqual((await cambiarGrupos({ quitar: a.pedidas[0].envio }, a, AHORA)).horas, []);
  assert.equal(await cambiarGrupos({ quitar: 'no-existe' }, a, AHORA), null);
});

test('gente fija: el entrenador la pone en su panel y la web solo ofrece las plazas que quedan, todos los días', async () => {
  const a = memoria();
  const v = await cambiarGrupos({ grupo: SAB, fijas: 3 }, a, AHORA);
  assert.deepEqual(v.fijas.find((g) => g.id === SAB), { id: SAB, sitio: 'Estadio Metropolitano', cuando: 'Sábados · 10:00', fijas: 3, capacidad: 4 });
  assert.equal((await registrar(plaza, a, AHORA)).status, 201);
  assert.equal((await registrar({ ...plaza, contacto: '600000002' }, a, AHORA)).cuerpo.codigo, 'llena');
  assert.deepEqual(llenas(a), [`${SAB}|2027-01-02`]);
  assert.equal((await verGrupos(a, AHORA)).clases[0].detalle, 'Estadio Metropolitano · 1 de 1 plazas');
  await cambiarGrupos({ grupo: ROMA, fijas: 4 }, a, AHORA); // completo sin que se haya apuntado nadie por la web
  assert.deepEqual(llenas(a).filter((id) => id.startsWith(ROMA)).slice(0, 2), [`${ROMA}|2027-01-02`, `${ROMA}|2027-01-09`]);
  for (const mal of [{ grupo: 'otro', fijas: 1 }, { grupo: SAB, fijas: 5 }, { grupo: SAB, fijas: -1 }, { grupo: SAB, fijas: '2' }, {}]) assert.equal(await cambiarGrupos(mal, a, AHORA), null);
  assert.deepEqual(a.gente, { [SAB]: 3, [ROMA]: 4 });
});

test('mi plaza: con su llave la ve, cambia de día o la deja libre; sin ella, nada', async () => {
  const a = memoria();
  const alta = await registrar(plaza, a, AHORA); const llave = alta.cuerpo.plaza;
  assert.match(llave, /^[0-9a-f-]{36}$/);
  const suyas = (llaves) => misPlazas(a.datos, llaves, agenda(), AHORA).map((p) => [p.llave, p.clase.id]);
  assert.deepEqual([suyas([llave, 'otra']), suyas([''])], [[[llave, `${SAB}|2027-01-02`]], []]);
  // el domingo está lleno: el cambio no sale y el sábado sigue siendo suyo
  for (let i = 1; i <= 4; i += 1) await registrar({ ...plaza, grupo: DOM, empieza: '2027-01-03', contacto: `61000000${i}` }, a, AHORA);
  const lleno = await atenderSolicitud({ plaza: llave, grupo: DOM, empieza: '2027-01-03' }, a, AHORA);
  assert.deepEqual([lleno.status, lleno.cuerpo.codigo, lleno.solicitud, suyas([llave]).length], [409, 'llena', undefined, 1]);
  // otro sábado: cambia de una vez, con llave nueva, y el día viejo queda libre
  const cambio = await atenderSolicitud({ plaza: llave, grupo: SAB, empieza: '2027-01-09' }, a, AHORA);
  assert.deepEqual([cambio.status, a.datos.filter((r) => r.grupo === SAB).map((r) => [r.nombre, r.contacto, r.empieza])], [200, [['Marta', '600 000 001', '2027-01-09']]]);
  assert.notEqual(cambio.cuerpo.plaza, llave);
  assert.equal(apunte(cambio.solicitud), 'Web, 28/12/2026. Cambia de día en el grupo de Estadio Metropolitano: del sábado 2 de enero al sábado 9 de enero a las 10:00.');
  assert.doesNotMatch(JSON.stringify(cambio.cuerpo), /Marta|600 ?000/);
  // la deja libre, a última hora
  const tarde = Date.parse('2027-01-09T07:00:00Z');
  const fuera = await atenderSolicitud({ plaza: cambio.cuerpo.plaza }, a, tarde);
  assert.deepEqual([fuera.status, fuera.cuerpo, a.datos.some((r) => r.nombre === 'Marta' && r.grupo === SAB)], [200, { ok: true }, false]);
  assert.equal(apunte(fuera.solicitud), 'Web, 09/01/2027. Deja libre su plaza del grupo de Estadio Metropolitano: no viene el sábado 9 de enero. Avisa con menos de 24 h.');
  for (const nada of [llave, 'x', '']) assert.deepEqual([(await atenderSolicitud({ plaza: nada }, a, AHORA)).status, (await atenderSolicitud({ plaza: nada }, a, AHORA)).cuerpo.codigo], [404, 'sin-plaza']);
  // una clase que ya ha empezado no se toca
  const otra = (await registrar(plaza, a, AHORA)).cuerpo.plaza;
  assert.equal((await atenderSolicitud({ plaza: otra }, a, Date.parse('2027-01-02T09:00:00Z'))).status, 404);
});

test('calendario: con la llave, la cita lleva el enlace para cambiar de día; una llave rara no se cuela', () => {
  const cita = (llave) => calendario(`${SAB}|2027-01-02`, { clases: agenda(), ahora: AHORA, llave, origen: 'https://sml.test' });
  const con = cita('3f2b8c1e-0000-4000-8000-000000000000');
  assert.ok(con.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(con.replace(/\r\n /g, '').includes(`aquí: https://sml.test/?plaza=${SAB}%7C2027-01-02%7C3f2b8c1e-0000-4000-8000-000000000000\r\n`));
  for (const llave of ['corta', 'x\r\nATTENDEE:mal@ejemplo.com', 'a'.repeat(80), null]) assert.doesNotMatch(cita(llave), /plaza=|ATTENDEE/);
});

// La función de verdad, con el almacén de Netlify en local y un Airtable de mentira: aquí no sale nada a internet.
test('función: guarda, avisa al CRM, no pisa fichas y reintenta si el CRM estaba caído', async () => {
  const carpeta = await mkdtemp(join(tmpdir(), 'sml-grupos-'));
  const blobs = new BlobsServer({ directory: carpeta, token: 't' });
  const { port } = await blobs.start();
  const antes = { fetch: globalThis.fetch, contexto: process.env.NETLIFY_BLOBS_CONTEXT, base: process.env.AIRTABLE_BASE_ID, token: process.env.AIRTABLE_TOKEN, error: console.error };
  const url = `http://localhost:${port}`;
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: url, uncachedEdgeURL: url, siteID: 's', token: 't' })).toString('base64');
  process.env.AIRTABLE_BASE_ID = 'appPrueba'; process.env.AIRTABLE_TOKEN = 'pat_prueba';
  let modo = 'bien'; const crm = []; const registro = [];
  console.error = (...x) => registro.push(x.join(' '));
  globalThis.fetch = async (destino, o = {}) => {
    if (String(destino).startsWith('https://calendar.google.com/')) { assert.ok(String(destino).includes(encodeURIComponent(CALENDARIO))); return new Response(calendarioIcs(...TRES)); }
    if (!String(destino).startsWith('https://api.airtable.com/')) { assert.ok(String(destino).startsWith(url)); return antes.fetch(destino, o); }
    const cuerpo = o.body ? JSON.parse(o.body).fields : null;
    if (modo === 'caido') return Response.json({}, { status: 503 });
    if (modo === 'opciones' && cuerpo?.Origen) return Response.json({ error: { type: 'INVALID_MULTIPLE_CHOICE_OPTIONS' } }, { status: 422 });
    if (cuerpo) crm.push([o.method, String(destino).split('/v0/')[1], cuerpo]);
    if (o.method === 'GET') return Response.json({ records: modo === 'existe' ? [{ id: 'recYA', fields: { Notas: 'Prefiere tardes.' } }] : [] });
    return Response.json({ id: 'recNUEVA' });
  };
  try {
    const { default: funcion } = await import('../netlify/functions/grupos.mjs');
    const pide = async (body, extra = '') => { const r = await funcion(new Request(`https://sml.test/api/grupos${extra}`, body ? { method: 'POST', body: JSON.stringify(body) } : {})); return { status: r.status, tipo: r.headers.get('content-type'), texto: await r.text() }; };
    // La función ofrece lo que hay en el calendario del entrenador, y nada más.
    const ofrece = JSON.parse((await pide()).texto).clases;
    const [clase, siguiente] = ofrece.filter((c, _, todas) => c.grupo === todas[0].grupo);
    assert.deepEqual(new Set(ofrece.map((c) => c.grupo)), new Set([SAB, ROMA, DOM]));
    const real = { ...plaza, grupo: clase.grupo, empieza: clase.fecha };

    const alta = await pide(real);
    const { plaza: llave, ...resto } = JSON.parse(alta.texto);
    assert.deepEqual([alta.status, resto, llave.length], [201, { ok: true, registradas: 1 }, 36]);
    assert.deepEqual(crm.map(([m, ruta, f]) => [m, ruta, f.Nombre, f.Estado]), [['POST', 'appPrueba/Contactos', 'Marta', 'Nuevo']]);
    assert.equal((await pide({ ...real, contacto: '+34600000001' })).status, 409);
    assert.equal(crm.length, 1);

    modo = 'existe';
    assert.equal((await pide({ ...zona, contacto: '600000002' })).status, 201);
    assert.deepEqual([crm[1][0], crm[1][1], Object.keys(crm[1][2])], ['PATCH', 'appPrueba/Contactos/recYA', ['Notas']]);
    assert.match(crm[1][2].Notas, /^Prefiere tardes\.\n\nWeb, .*Chamberí/);

    modo = 'opciones';
    assert.equal((await pide({ ...zona, contacto: '600000003' })).status, 201);
    assert.deepEqual(['Origen', 'Estado', 'Formato', 'Frecuencia'].filter((k) => k in crm[2][2]), []);

    modo = 'caido';
    assert.equal((await pide({ ...zona, nombre: 'Nora', contacto: '600000004' })).status, 201); // el cliente ha terminado igual
    assert.equal(crm.length, 3);
    const publico = await pide(); // sigue caído: el mapa funciona y la solicitud sigue esperando
    assert.equal(publico.status, 200);
    assert.doesNotMatch(publico.texto, /Marta|Nora|600 ?000|ejemplo/);
    modo = 'bien'; await pide();
    assert.equal(crm[3][2].Nombre, 'Nora');
    await pide(); assert.equal(crm.length, 4); // y no se repite
    assert.doesNotMatch(registro.join(' '), /Nora|600 ?000/); // el registro interno no lleva datos personales

    // Marta vuelve a la web: ve su plaza, cambia de día y después la deja libre. Todo queda anotado en su ficha, sin fichas nuevas.
    modo = 'existe';
    assert.deepEqual(JSON.parse((await pide(null, `?plazas=${llave},inventada`)).texto).mias.map((p) => [p.llave, p.clase.id]), [[llave, clase.id]]);
    assert.equal('mias' in JSON.parse((await pide()).texto), false);
    const cambio = await pide({ plaza: llave, grupo: siguiente.grupo, empieza: siguiente.fecha });
    assert.deepEqual([cambio.status, crm.length, crm[4][0], /Cambia de día/.test(crm[4][2].Notas)], [200, 5, 'PATCH', true]);
    assert.doesNotMatch(cambio.texto, /Marta|600 ?000/);
    const almacen = almacenGrupos();
    assert.deepEqual((await verGrupos(almacen)).clases.map((c) => [c.id, c.personas.map((p) => p.nombre)]), [[siguiente.id, ['Marta']]]); // lo ve el entrenador
    const nueva = JSON.parse(cambio.texto).plaza;
    assert.deepEqual([(await pide({ plaza: llave })).status, (await pide({ plaza: nueva })).status, crm.length, /Deja libre su plaza/.test(crm[5][2].Notas)], [404, 200, 6, true]);
    modo = 'bien'; assert.equal((await pide(real)).status, 201); // y puede volver a apuntarse
    const [dia] = (await verGrupos(almacen)).clases;
    assert.equal((await cambiarGrupos({ quitar: dia.personas[0].envio }, almacen)).clases.length, 0);
    await cambiarGrupos({ grupo: clase.grupo, fijas: 4 }, almacen);
    assert.equal(JSON.parse((await pide()).texto).clases.find((c) => c.id === clase.id).libres, 0); // la gente fija que pone en su panel cierra el grupo en la web
    assert.equal((await pide(real)).status, 409);

    const sinHora = await pide({ nombre: 'Sara', contacto: '600000008', consentimiento: true, dias: ['martes'], partes: ['noche'] });
    assert.deepEqual([sinHora.status, crm.at(-1)[2].Formato, (await verGrupos(almacen)).horas[0].personas[0].nombre], [201, '1:1', 'Sara']);
    assert.doesNotMatch((await pide()).texto, /Sara/);

    const ics = await pide(null, `?clase=${encodeURIComponent(clase.id)}`);
    assert.deepEqual([ics.status, ics.tipo], [200, 'text/calendar; charset=utf-8']);
    assert.equal((await pide(null, '?clase=nada')).status, 404);
  } finally {
    globalThis.fetch = antes.fetch; console.error = antes.error;
    for (const [k, v] of [['NETLIFY_BLOBS_CONTEXT', antes.contexto], ['AIRTABLE_BASE_ID', antes.base], ['AIRTABLE_TOKEN', antes.token]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
    await blobs.stop(); await rm(carpeta, { recursive: true, force: true });
  }
});
