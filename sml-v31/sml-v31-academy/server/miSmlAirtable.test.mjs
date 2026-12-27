import test from 'node:test';
import assert from 'node:assert/strict';
import { obtener, obtenerPorContactoId, listarClientes, crearAnalisisMovimiento, publicarAnalisisMovimiento, publicarRutina } from './miSmlAirtable.js';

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
  const { crearInformeSesion, obtenerPorContactoId } = await import('./miSmlAirtable.js');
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
  const { crearInformeSesion } = await import('./miSmlAirtable.js');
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
