import test from 'node:test';
import assert from 'node:assert/strict';
import { acceso, bonoVigente, obtener, obtenerPorContactoId, listarClientes, crearAnalisisMovimiento, crearBorradorRutina, crearInformeSesion, publicarAnalisisMovimiento, publicarRutina } from './miSmlAirtable.js';
import { PRIORIDADES } from '../src/Data/Prioridades.js';

test('Airtable: identidad Auth0 devuelve solo sus datos y filtra análisis visibles', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const calls = [];
  const fake = async (table, query) => {
    calls.push({ table, query });
    if (table === 'Contactos') return { records: [{ id: 'recC', fields: { Nombre: 'Ana', 'Auth0 ID': 'auth0|A', 'Bonos y planes': [{id:'recP'}], Pagos: [{id:'recG'}], Sesiones: [{id:'recS'}], 'SML — Movement Analysis': [{id:'recM1'},{id:'recM2'}] } }] };
    if (table === 'Bonos y planes') return { records: [{id:'recP', fields: {'Tipo':'Progresión','Clases contratadas':8,'Clases realizadas':3,'Estado pago':'Pagado','Precio':185,'Sesiones restantes':5}}] };
    if (table === 'Pagos') return { records: [{id:'recG', fields: {'Importe':0,'Estado':'Pagado'}}] };
    if (table === 'Sesiones') return { records: [{id:'recS', fields: {'Sesión':'S1'}}] };
    if (table === 'SML — Movement Analysis') return { records: [{id:'recM1', fields: {'Análisis':'Visible interno','Visible al cliente':true,'Texto cliente — Observación':'Control de distancia','Hipótesis entrenador':'NO MOSTRAR','Prioridad':'NO MOSTRAR'}},{id:'recM2', fields: {'Análisis':'Privado','Visible al cliente':false,'Texto cliente — Observación':'Oculto'}}] };
    throw new Error(table);
  };
  const r = await obtener({sub:'auth0|A'}, {fetchTable:fake});
  assert.equal(r.estado, 'connected');
  assert.deepEqual(r.client.clases, {contratadas:8, realizadas:3, restantes:5});
  assert.equal(r.client.nombre, 'Ana');
  assert.equal(r.client.movementAnalysis.length, 1);
  assert.equal(calls[0].table, 'Contactos');
  assert.equal('_admin' in r.client, false, 'el cliente no debe recibir metadatos internos');
  assert.equal('_meta' in r.client, false, 'el cliente no debe recibir IDs internos del contacto');
  assert.equal('adminMovementAnalysis' in r.client, false, 'el cliente no debe recibir análisis de administración');
  assert.deepEqual(r.client.movementAnalysis[0], {
    id: 'recM1',
    'Texto cliente — Observación': 'Control de distancia',
  }, 'solo se serializan los campos expresamente preparados para el cliente');
  const serialized = JSON.stringify(r.client);
  for (const internal of ['Hipótesis entrenador', 'NO MOSTRAR', 'Visible interno', 'Prioridad', 'Intervención', 'Evidencia', 'Interpretación', 'Cambio observado', 'Siguiente prueba', 'Notas', 'adminMovementAnalysis', 'Teléfono', 'Zona']) {
    assert.equal(serialized.includes(internal), false, `el cliente no debe recibir ${internal}`);
  }
});

test('Airtable: al alumno se le dice si entrena en grupo, y nada más de su formato', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  for (const [Formato, enGrupo] of [['Grupo reducido', true], [['1:1', 'Grupo reducido'], true], [{ name: 'Grupo reducido' }, true], ['1:1', false], [undefined, false]]) {
    const { client } = await obtener({ sub: 'auth0|A' }, { fetchTable: async (table) => ({ records: table === 'Contactos' ? [{ id: 'recC', fields: { Nombre: 'Ana', 'Auth0 ID': 'auth0|A', Formato } }] : [] }) });
    assert.equal(client.enGrupo, enGrupo, String(Formato)); assert.equal('formato' in client, false);
  }
});

test('Airtable: primer acceso por email verificado vincula Auth0 ID', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const calls = [];
  const fake = async (table, query) => {
    calls.push({ table, query });
    if (table === 'Contactos') {
      if (String(query).includes('LOWER')) return { records: [{ id:'recM', fields:{Nombre:'María','Email Mi SML':'fergamaria@gmail.com','Auth0 ID':''} }] };
      return { records: [] };
    }
    return { records: [] };
  };
  let updated = null;
  const update = async (table, id, fields) => { updated = {table,id,fields}; return {id,fields}; };
  const r = await obtener({sub:'google-oauth2|123', email:'  Fergamaria@GMAIL.com  ', email_verified:true}, {fetchTable:fake, updateRecord:update});
  const emailLookup = calls.find(({table, query}) => table === 'Contactos' && String(query).includes('LOWER'));
  assert.equal(new URLSearchParams(emailLookup.query).get('filterByFormula'), "LOWER({Email Mi SML})='fergamaria@gmail.com'");
  assert.equal(r.estado, 'connected');
  assert.deepEqual(updated, {table:'Contactos', id:'recM', fields:{'Auth0 ID':'google-oauth2|123'}});
});

test('Airtable: email no verificado no vincula', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const fake = async () => ({records: []});
  let called = false;
  const update = async () => { called = true; };
  assert.deepEqual(await obtener({sub:'auth0|NO', email:'x@gmail.com', email_verified:false}, {fetchTable:fake, updateRecord:update}), {estado:'forbidden'});
  assert.equal(called, false);
});

test('Airtable: email duplicado no vincula ambiguamente', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const fake = async (table, query) => table === 'Contactos' && String(query).includes('LOWER') ? {records:[{id:'a',fields:{}},{id:'b',fields:{}}]} : {records:[]};
  await assert.rejects(() => obtener({sub:'auth0|X', email:'x@gmail.com', email_verified:true}, {fetchTable:fake}), /Email Mi SML duplicado/);
});


test('Airtable: campos internos del análisis solo salen por la ruta de detalle administrativa', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const fake = async (table) => {
    if (table === 'Contactos') return { records: [{ id: 'recAdmin', fields: {
      Nombre: 'Ana', Teléfono: '600000000', Estado: 'Cliente activo', Zona: 'Centro', Formato: '1:1', Frecuencia: '2x', Disponibilidad: 'Sábado 10:00', Notas: 'Web, 27/12/2026. Se apunta al grupo.',
      'Bonos y planes': [{ id: 'recP' }], Pagos: [], Sesiones: [], 'SML — Movement Analysis': [{ id: 'recM' }],
    } }] };
    if (table === 'Bonos y planes') return { records: [{ id: 'recP', fields: { Tipo: 'Progresión', 'Clases contratadas': 8, 'Clases realizadas': 2, 'Estado pago': 'Pagado' } }] };
    if (table === 'SML — Movement Analysis') return { records: [{ id: 'recM', fields: { 'Visible al cliente': true, 'Texto cliente — Observación': 'Control', 'Hipótesis entrenador': 'Solo administración', 'Análisis': 'Detalle interno' } }] };
    return { records: [] };
  };
  const r = await obtenerPorContactoId('recAdmin', { fetchTable: fake });
  assert.equal(r.estado, 'connected');
  assert.equal(r.client._admin.zona, 'Centro');
  assert.deepEqual([r.client._admin.disponibilidad, r.client._admin.notas], ['Sábado 10:00', 'Web, 27/12/2026. Se apunta al grupo.']);
  const alumno = await obtener({ sub: 'auth0|A' }, { fetchTable: fake });
  assert.doesNotMatch(JSON.stringify(alumno.client), /Se apunta al grupo|Sábado 10:00|600000000/, 'las notas del entrenador nunca llegan al alumno');
  assert.equal(r.client.adminMovementAnalysis[0]['Hipótesis entrenador'], 'Solo administración');
  assert.equal(r.client.movementAnalysis[0]['Hipótesis entrenador'], undefined);
});


test('Airtable: crea informe de sesión, lo vincula al alumno y solo expone el resumen al cliente', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const contactId = 'rec12345678901234';
  const calls = []; let created = null; let updated = null;
  const fake = async (table) => {
    calls.push(table);
    if (table === 'Contactos') return { records: [{ id: contactId, fields: { Nombre: 'Ana', Sesiones: [{id:'recOld'}] } }] };
    if (table === 'Sesiones') return { records: [{ id:'recReport', fields: { 'Sesión':'Informe', Fecha:'2026-11-29', Disciplina:'Muay Thai', Formato:'Personalizado', Notas:'SML_SESSION_REPORT_V1:'+JSON.stringify({ version:1, fecha:'2026-11-29', duracionMinutos:60, disciplina:'Muay Thai', contenido:'Jab y cross', tecnicas:'Jab-cross', puntosFuertes:'Buena guardia', correcciones:'Volver a guardia', siguienteObjetivo:'Mejorar distancia' }) } }] };
    return { records: [] };
  };
  const createRecord = async (table, payload) => { created = {table,payload}; return { id:'recReport' }; };
  const updateRecord = async (table, id, fields) => { updated = {table,id,fields}; };
  const result = await crearInformeSesion({ contactId, fecha:'2026-11-29', duracionMinutos:60, disciplina:'Muay Thai', contenido:'Jab y cross', siguienteObjetivo:'Mejorar distancia' }, { fetchTable:fake, createRecord, updateRecord });
  assert.equal(result.estado, 'created');
  assert.equal(created.table, 'Sesiones');
  assert.equal(created.payload.fields['Notas'].startsWith('SML_SESSION_REPORT_V1:'), true);
  assert.deepEqual(updated, { table:'Contactos', id:contactId, fields:{ Sesiones:['recOld','recReport'] } });
  const client = await obtenerPorContactoId(contactId, { fetchTable:fake });
  assert.equal(client.client.sessionReports.length, 1);
  assert.equal(client.client.sessionReports[0].contenido, 'Jab y cross');
  assert.equal(JSON.stringify(client.client).includes('SML_SESSION_REPORT_V1:'), false);
});

test('Airtable: rechaza informes incompletos sin escribir', async () => {
  let wrote = false;
  const result = await crearInformeSesion({ contactId:'rec12345678901234', fecha:'bad', duracionMinutos:5, disciplina:'', contenido:'' }, { fetchTable:async()=>({records:[]}), createRecord:async()=>{wrote=true;} });
  assert.equal(result.estado, 'invalid-input');
  assert.equal(wrote, false);
});


test('Movement Analysis: crea borrador privado y vincula el registro al alumno', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const contactId = 'rec12345678901234'; let created = null; let linked = null;
  const fetchTable = async (table) => table === 'Contactos' ? { records: [{ id: contactId, fields: { Nombre: 'Ana', 'SML — Movement Analysis': [{ id: 'recOld00000000001' }] } }] } : { records: [] };
  const createRecord = async (table, payload) => { created = { table, payload }; return { id: 'recNew00000000001' }; };
  const updateRecord = async (table, id, fields) => { linked = { table, id, fields }; };
  const result = await crearAnalisisMovimiento({ contactId, fecha: '2026-11-29', disciplina: 'Muay Thai', observacion: 'Cae la mano al salir del jab', siguienteObjetivo: 'Mantener guardia al recuperar' }, { fetchTable, createRecord, updateRecord });
  assert.equal(result.estado, 'created'); assert.equal(created.table, 'SML — Movement Analysis');
  assert.equal(created.payload.fields['Visible al cliente'], false);
  assert.deepEqual(linked.fields['SML — Movement Analysis'], ['recOld00000000001', 'recNew00000000001']);
});

test('Movement Analysis: solo publica un análisis vinculado al contacto', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const updates = [];
  const fetchTable = async () => ({ records: [{ id: 'rec12345678901234', fields: { 'SML — Movement Analysis': [{ id: 'recAnalysis000001' }] } }] });
  const updateRecord = async (...args) => updates.push(args);
  const result = await publicarAnalisisMovimiento({ contactId: 'rec12345678901234', analysisId: 'recAnalysis000001', siguienteObjetivo: 'Mejorar guardia' }, { fetchTable, updateRecord });
  assert.equal(result.estado, 'published'); assert.equal(updates[0][0], 'SML — Movement Analysis'); assert.equal(updates[0][2]['Visible al cliente'], true);
  const denied = await publicarAnalisisMovimiento({ contactId: 'rec12345678901234', analysisId: 'recOther000000001', siguienteObjetivo: 'Objetivo' }, { fetchTable, updateRecord });
  assert.equal(denied.estado, 'not-found'); assert.equal(updates.length, 1);
});



test('Rutinas: publica solo si la rutina está vinculada al contacto', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const contactId = 'rec12345678901234';
  const routineId = 'recABCDEFGHIJKLMN';
  const updates = [];
  const fetchTable = async (table) => {
    if (table === 'Contactos') return { records: [{ id: contactId, fields: { 'Rutinas Mi SML': [{ id: routineId }] } }] };
    if (table === 'Rutinas Mi SML') return { records: [{ id: routineId, fields: { Cliente: [{ id: contactId }] } }] };
    return { records: [] };
  };
  const updateRecord = async (...args) => updates.push(args);
  const result = await publicarRutina({ contactId, routineId }, { fetchTable, updateRecord });
  assert.equal(result.estado, 'published');
  assert.equal(updates.length, 1);
  assert.equal(updates[0][0], 'Rutinas Mi SML');
  assert.equal(updates[0][1], routineId);
  assert.equal(updates[0][2].Estado, 'Publicada');
  assert.equal(updates[0][2]['Visible al cliente'], true);
  const denied = await publicarRutina({ contactId, routineId: 'recOTHERABCDEFGHI' }, { fetchTable, updateRecord });
  assert.equal(denied.estado, 'not-found');
  assert.equal(updates.length, 1);
});

test('Airtable: el panel del entrenador trae todas las fichas, también a partir de la 100', async () => {
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  const pedidas = [];
  const fake = async (table, query) => {
    const q = new URLSearchParams(query); pedidas.push(q.get('offset'));
    const desde = Number(q.get('offset') || 0);
    return { records: Array.from({ length: desde < 200 ? 100 : 7 }, (_, i) => ({ id: `rec${desde + i}`, fields: { Nombre: `N${desde + i}`, Estado: 'Nuevo' } })), ...(desde < 200 ? { offset: String(desde + 100) } : {}) };
  };
  const { clients } = await listarClientes({ fetchTable: fake });
  assert.deepEqual([clients.length, new Set(clients.map((c) => c.id)).size, pedidas], [207, 207, [null, '100', '200']]);
});

// ---------------------------------------------------------------------------------------------------------------------
// Un Airtable de mentira que contesta como el de verdad: solo conoce estos campos y opciones, comprobados en la base el 28/12/2026,
// y rechaza la petición entera si se le pide un campo o se le escribe una opción que no están.
const TABLAS = {
  Contactos: 'Nombre|Teléfono|Estado|Zona|Formato|Frecuencia|Disponibilidad|Notas|Auth0 ID|Email Mi SML|Bonos y planes|Pagos|Sesiones|SML — Movement Analysis|Rutinas Mi SML',
  'Bonos y planes': 'Registro|Cliente|Tipo|Clases contratadas|Clases realizadas|Sesiones restantes (auto)|Asistencias individuales vinculadas (no saldo)|Precio|Estado pago|Frecuencia|Notas',
  Sesiones: 'Sesión|Cliente|Fecha|Disciplina|Formato|Precio cobrado|Notas|Plan asociado',
  Pagos: 'Pago|Cliente|Fecha|Importe|Estado|Método|Concepto|Notas',
  'SML — Movement Analysis': 'Análisis|Cliente|Fecha evaluación|Disciplina|Objetivo del cliente|Observación|Evidencia|Interpretación|Hipótesis entrenador|Prioridad|Intervención|Qué buscamos cambiar|Respuesta|Transferencia|Antes|Ahora|Cambio observado|Siguiente prueba|Visible al cliente|Texto cliente — Observación|Texto cliente — Por qué importa|Texto cliente — Qué trabajamos|Texto cliente — Evolución|Texto cliente — Siguiente objetivo|Estado|Fecha revisión',
  'Rutinas Mi SML': 'Rutina|Cliente|Semana inicio|Semana fin|Estado|Objetivo|Nivel|Sesiones por semana|Contenido rutina|Visible al cliente|Fecha publicación|Origen',
};
const OPCIONES = {
  'SML — Movement Analysis · Prioridad': ['🔴 Prioridad', '🟡 En desarrollo', '🟢 Fortaleza'],
  'Rutinas Mi SML · Estado': ['Borrador', 'Pendiente revisión', 'Publicada', 'Archivada'],
  'Rutinas Mi SML · Nivel': ['Inicial', 'Intermedio', 'Avanzado'],
};
const [ALUMNA, BONO, BONO_VIEJO, PAGO, SESION, ANALISIS, RUTINA] = 'CABGSMR'.split('').map((l) => `rec${l.repeat(14)}`);
const BASE = {
  Contactos: [{ id: ALUMNA, fields: { Nombre: 'Ana', Estado: 'Cliente activo', 'Auth0 ID': 'auth0|A', 'Bonos y planes': [BONO_VIEJO, BONO], Pagos: [PAGO], Sesiones: [SESION], 'SML — Movement Analysis': [ANALISIS], 'Rutinas Mi SML': [RUTINA] } }],
  'Bonos y planes': [
    { id: BONO_VIEJO, createdTime: '2026-09-16T23:11:03.000Z', fields: { Cliente: [ALUMNA], Tipo: 'Bono', 'Clases contratadas': 4, 'Clases realizadas': 4, 'Sesiones restantes (auto)': 0, 'Estado pago': 'Pagado', Precio: 80 } },
    { id: BONO, createdTime: '2026-11-03T09:03:10.000Z', fields: { Cliente: [ALUMNA], Tipo: 'Bono 4 clases', 'Clases contratadas': 4, 'Clases realizadas': 1, 'Sesiones restantes (auto)': 3, 'Asistencias individuales vinculadas (no saldo)': 9, 'Estado pago': 'Pendiente', Precio: 110 } },
  ],
  Pagos: [{ id: PAGO, fields: { Cliente: [ALUMNA], Estado: 'Pendiente', Importe: 110 } }],
  Sesiones: [{ id: SESION, fields: { Fecha: '2026-12-13', Notas: `SML_SESSION_REPORT_V1:${JSON.stringify({ fecha: '2026-12-13', contenido: 'Jab y cross' })}` } }],
  'SML — Movement Analysis': [{ id: ANALISIS, fields: { 'Visible al cliente': true, 'Texto cliente — Observación': 'Control de distancia' } }],
  'Rutinas Mi SML': [{ id: RUTINA, fields: { Cliente: [ALUMNA], Rutina: 'Semana 1', Estado: 'Publicada', 'Visible al cliente': true } }],
};
async function conAirtable(hacer, { sin = [], antes = [] } = {}) {
  const de = { fetch: globalThis.fetch, setTimeout: globalThis.setTimeout, error: console.error, base: process.env.AIRTABLE_BASE_ID, token: process.env.AIRTABLE_TOKEN };
  const a = { avisos: [], esperas: [], escrito: [], leidas: 0 };
  const responde = (status, body) => new Response(JSON.stringify(body), { status });
  process.env.AIRTABLE_BASE_ID = 'appTest'; process.env.AIRTABLE_TOKEN = 'pat_test';
  console.error = (...x) => a.avisos.push(x.map((y) => (typeof y === 'string' ? y : JSON.stringify(y))).join(' '));
  globalThis.setTimeout = (f, ms) => { a.esperas.push(ms); queueMicrotask(f); };
  globalThis.fetch = async (url, { method = 'GET', body } = {}) => {
    const u = new URL(url); const [, , , tabla, id] = u.pathname.split('/').map(decodeURIComponent);
    const campos = TABLAS[tabla].split('|').filter((c) => !sin.includes(c));
    const desconocido = (lista) => { const c = lista.find((x) => !campos.includes(x)); return c && responde(422, { error: { type: 'UNKNOWN_FIELD_NAME', message: `Unknown field name: "${c}"` } }); };
    if (antes.length) return responde(antes.shift(), { error: { type: 'x', message: 'x' } });
    if (method !== 'GET') {
      const { fields } = JSON.parse(body); const mal = desconocido(Object.keys(fields)); if (mal) return mal;
      for (const [c, v] of Object.entries(fields)) if (OPCIONES[`${tabla} · ${c}`]?.includes(v) === false) return responde(422, { error: { type: 'INVALID_MULTIPLE_CHOICE_OPTIONS', message: `Insufficient permissions to create new select option "${v}"` } });
      a.escrito.push({ tabla, fields }); return responde(200, { id: id || 'recNNNNNNNNNNNNNN', fields });
    }
    a.leidas += 1;
    const pide = u.searchParams.getAll('fields[]'); const mal = desconocido(pide); if (mal) return mal;
    const f = u.searchParams.get('filterByFormula') || ''; const ids = [...f.matchAll(/RECORD_ID\(\)='(\w+)'/g)].map((m) => m[1]); const sub = /^\{Auth0 ID\}='(.+)'$/.exec(f)?.[1];
    const records = BASE[tabla].filter((r) => (ids.length ? ids.includes(r.id) : !sub || r.fields['Auth0 ID'] === sub));
    return responde(200, { records: records.map((r) => ({ ...r, fields: Object.fromEntries(Object.entries(r.fields).filter(([c]) => campos.includes(c) && (!pide.length || pide.includes(c)))) })) });
  };
  try { a.sale = await hacer(); } finally {
    Object.assign(globalThis, { fetch: de.fetch, setTimeout: de.setTimeout }); console.error = de.error;
    for (const [k, v] of [['AIRTABLE_BASE_ID', de.base], ['AIRTABLE_TOKEN', de.token]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
  return a;
}

test('Airtable: todo lo que Mi SML lee y escribe existe en la base', async () => {
  const semana = { semanaInicio: '2026-12-28', semanaFin: '2027-01-03', objetivo: 'Guardia', sesionesPorSemana: 2, contenido: 'Sombra' };
  const evaluacion = { contactId: ALUMNA, fecha: '2026-12-28', disciplina: 'K1', observacion: 'Baja la mano', siguienteObjetivo: 'Mano arriba' };
  const a = await conAirtable(async () => [
    await obtener({ sub: 'auth0|A' }), await obtenerPorContactoId(ALUMNA), await listarClientes(),
    await publicarRutina({ contactId: ALUMNA, routineId: RUTINA }), await publicarAnalisisMovimiento({ contactId: ALUMNA, analysisId: ANALISIS, siguienteObjetivo: 'Mano arriba' }),
    await crearInformeSesion({ contactId: ALUMNA, fecha: '2026-12-28', duracionMinutos: 60, disciplina: 'K1', contenido: 'Jab', siguienteObjetivo: 'Distancia' }),
    ...await Promise.all(['Inicial', 'Intermedio', 'Avanzado'].map((nivel) => crearBorradorRutina({ contactId: ALUMNA, nivel, ...semana }))),
    ...await Promise.all(PRIORIDADES.map((prioridad) => crearAnalisisMovimiento({ ...evaluacion, prioridad }))),
    await crearAnalisisMovimiento({ ...evaluacion, prioridad: 'Media' }), // una opción que no existe no impide guardar lo demás
  ]);
  assert.deepEqual(a.avisos, [], 'Airtable no ha rechazado nada');
  assert.deepEqual(a.sale.map((r) => r.estado ?? r.clients.length), ['connected', 'connected', 1, 'published', 'published', 'created', 'created', 'created', 'created', 'created', 'created', 'created', 'created']);
  assert.deepEqual(a.escrito.filter((e) => 'Análisis' in e.fields).map((e) => e.fields.Prioridad), [...PRIORIDADES, undefined]);
  const { client } = a.sale[0];
  assert.deepEqual([client.plan.tipo, client.clases, client.pago], ['Bono 4 clases', { contratadas: 4, realizadas: 1, restantes: 3 }, { estado: 'Pendiente', importePendiente: 110 }]);
  assert.deepEqual([client.sessionReports.length, client.movementAnalysis.length, client.rutinas.length], [1, 1, 1]);
});

test('Airtable: si a un campo se le cambia el nombre, el alumno sigue entrando y lo que falta queda avisado', async () => {
  for (const campo of ['Clases realizadas', 'Sesiones restantes (auto)', 'Cliente', 'Precio', 'Visible al cliente', 'Importe']) {
    const a = await conAirtable(() => obtener({ sub: 'auth0|A' }), { sin: [campo] });
    assert.equal(a.sale.estado, 'connected', campo);
    assert.deepEqual(a.sale.client.clases, { contratadas: 4, realizadas: 1, restantes: 3 }, `sin «${campo}» las cuentas del bono siguen bien`);
    assert.ok(a.avisos.length && a.avisos.every((x) => x.includes(`«${campo}»`)), `se avisa de «${campo}»`);
    if (campo === 'Visible al cliente') assert.deepEqual([a.sale.client.movementAnalysis, a.sale.client.rutinas], [[], []], 'sin saber si es visible, no se enseña');
  }
  await assert.rejects(conAirtable(() => obtener({ sub: 'auth0|A' }), { antes: [422] }), { code: 'AIRTABLE_HTTP_422' }, 'cualquier otro rechazo sigue siendo un error');
});

test('Airtable: si pide esperar o falla un momento, se repite; si no se arregla, es un error', async () => {
  const a = await conAirtable(() => obtener({ sub: 'auth0|A' }), { antes: [429, 503] });
  assert.deepEqual([a.sale.estado, a.esperas, a.avisos], ['connected', [1000, 2000], []]);
  await assert.rejects(conAirtable(() => obtener({ sub: 'auth0|A' }), { antes: [500, 500, 500] }), { code: 'AIRTABLE_HTTP_500' });
});

test('Bono vigente: el suyo antes que el del grupo, el que tiene clases antes que el terminado, y el último', () => {
  const bono = (id, dia, contratadas, realizadas, personas = 1) => ({ id, createdTime: `2026-${dia}T10:00:00.000Z`, fields: { Cliente: Array.from({ length: personas }, (_, i) => `rec${i}`), 'Clases contratadas': contratadas, 'Clases realizadas': realizadas } });
  const elige = (...planes) => [bonoVigente(planes)?.id, bonoVigente([...planes].reverse())?.id]; // Airtable no asegura el orden
  assert.deepEqual(elige(bono('terminado', '12-01', 4, 4), bono('actual', '11-03', 4, 2)), ['actual', 'actual']);
  assert.deepEqual(elige(bono('primero', '10-10', 4, 1), bono('ultimo', '12-01', 4, 1)), ['ultimo', 'ultimo']);
  assert.deepEqual(elige(bono('grupo', '12-25', 13, 1, 3), bono('suyo', '10-29', 1, 1)), ['suyo', 'suyo']);
  assert.deepEqual(elige(bono('grupo', '09-21', 15, 3, 5)), ['grupo', 'grupo']);
  assert.deepEqual(elige(), [undefined, undefined]);
});

test('Acceso: los manuales, con bono o con Mi SML pagado; a distancia, solo quien ha comprado y no tiene clases', async () => {
  const p = (Tipo, pago, mas) => ({ fields: { Tipo, 'Estado pago': pago, ...mas } }), digital = (pago) => p('Mi SML digital', pago), bono = (pago) => p('Bono 4 clases', pago);
  for (const [planes, manuales, aDistancia] of [
    [[], false, false], [[digital('Pagado')], true, true], [[digital('Pendiente')], false, false], [[digital(undefined)], false, false], [[p('mi sml', 'Pagado')], true, true],
    [[bono('Pendiente')], true, false], [[bono('Cancelado')], false, false], [[digital('Pagado'), bono('Pagado')], true, false], [[digital('Pagado'), bono('Cancelado')], true, true],
  ]) assert.deepEqual(acceso(planes), { manuales, aDistancia }, JSON.stringify(planes));
  // La compra no se confunde con su bono: sus clases siguen saliendo.
  const { client } = await obtener({ sub: 'auth0|A' }, { fetchTable: async (t) => ({ records: t === 'Contactos' ? [{ id: 'recC', fields: { 'Bonos y planes': ['recA', 'recB'] } }] : t === 'Bonos y planes' ? [
    { id: 'recA', createdTime: '2026-10-01', fields: { Tipo: 'Bono', 'Clases contratadas': 4, 'Clases realizadas': 4 } }, { id: 'recB', createdTime: '2026-12-31', fields: { Tipo: 'Mi SML digital', 'Estado pago': 'Pagado' } }] : [] }) });
  assert.deepEqual([client.plan.tipo, client.clases.contratadas, client.manuales, client.aDistancia], ['Bono', 4, true, false]);
});
