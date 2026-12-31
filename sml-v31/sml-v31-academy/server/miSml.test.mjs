// Pruebas de la API privada de MI SML (sin red, sin jose, sin Airtable). Ejecutar: npm run test:mi-sml   (node --test, sin dependencias)
// El verificador es un doble de prueba: comprueba la LÓGICA de autorización e identidad. La verificación criptográfica real del token la hace `jose`
// en server/miSmlAuth.js y solo se puede comprobar con un tenant de Auth0 real (ver README).
import test from 'node:test';
import assert from 'node:assert/strict';
import { atender, tokenDe, sinFuenteDeDatos, RUTA_MANUALES, RUTA_ME } from './miSml.js';

const silencio = () => {};
// Tokens de prueba: «A» y «B» son dos personas distintas; «caducado» y «roto» simulan sesiones no válidas; «caido» simula un fallo del proveedor.
const verify = async (t) => {
  if (t === 'tokenA') return { sub: 'auth0|A' };
  if (t === 'tokenB') return { sub: 'auth0|B' };
  if (t === 'caducado') throw { kind: 'expired' };
  if (t === 'roto') throw { kind: 'invalid' };
  throw { kind: 'unavailable', code: 'ERR_JWKS_TIMEOUT' };
};
const pet = (extra = {}) => ({ method: 'GET', pathname: RUTA_ME, authorization: 'Bearer tokenA', ...extra });
const deps = (extra = {}) => ({ verify, log: silencio, ...extra });

test('CASO A · sin cabecera Authorization → 401 y ninguna consulta a la fuente de datos', async () => {
  let consultas = 0;
  const fuente = { async obtener() { consultas++; return { estado: 'connected', client: { secreto: true } }; } };
  for (const authorization of [undefined, '', 'Bearer', 'Basic abc', 'Bearer ', 'tokenA']) {
    const r = await atender(pet({ authorization }), deps({ fuente }));
    assert.equal(r.status, 401); assert.deepEqual(r.body, { error: 'unauthenticated' });
  }
  assert.equal(consultas, 0);
});

test('sesión caducada o no válida → 401 distinguible, sin detalles internos', async () => {
  const exp = await atender(pet({ authorization: 'Bearer caducado' }), deps());
  const inv = await atender(pet({ authorization: 'Bearer roto' }), deps());
  assert.deepEqual([exp.status, exp.body], [401, { error: 'session-expired' }]);
  assert.deepEqual([inv.status, inv.body], [401, { error: 'invalid-session' }]);
  assert.equal(exp.headers['www-authenticate'], 'Bearer');
});

test('CASO B · sesión válida → 200 técnico y mínimo: sin identidad ni datos de cliente', async () => {
  const r = await atender(pet(), deps());
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { session: 'valid', data: 'not-connected' });
  assert.equal(JSON.stringify(r.body).includes('auth0|'), false);
});

test('CASO C · la identidad sale SOLO del token: la URL no la cambia (ni siquiera existe como entrada)', async () => {
  const vistas = [];
  const fuente = { async obtener(identidad) { vistas.push(identidad); return { estado: 'not-connected' }; } };
  // Una petición con ?cliente=B&id=B en la URL: `atender` no recibe la query; solo el método, la ruta y la cabecera Authorization.
  await atender(pet({ query: '?cliente=B&id=auth0|B', search: '?cliente=B', cliente: 'auth0|B', id: 'auth0|B', body: { sub: 'auth0|B' } }), deps({ fuente }));
  await atender(pet({ authorization: 'Bearer tokenB' }), deps({ fuente }));
  assert.deepEqual(vistas, [{ sub: 'auth0|A', email: '', email_verified: false }, { sub: 'auth0|B', email: '', email_verified: false }]);
});

test('el token válido sin «sub» no identifica a nadie → 401', async () => {
  const r = await atender(pet(), deps({ verify: async () => ({}) }));
  assert.equal(r.status, 401);
});

test('403 cuando la fuente (PASO 4) dice que esa persona no tiene acceso', async () => {
  const r = await atender(pet(), deps({ fuente: { async obtener() { return { estado: 'forbidden' }; } } }));
  assert.deepEqual([r.status, r.body], [403, { error: 'forbidden' }]);
});

test('500 controlado: ni el fallo del proveedor ni el de la fuente filtran detalles', async () => {
  const logs = [];
  const log = (...a) => logs.push(a.join(' '));
  const r1 = await atender(pet({ authorization: 'Bearer caido' }), { verify, log });
  const r2 = await atender(pet(), { verify, log, fuente: { async obtener() { throw new Error('secreto-interno token=abc'); } } });
  for (const r of [r1, r2]) { assert.deepEqual([r.status, r.body], [500, { error: 'internal' }]); }
  assert.equal(logs.some((l) => l.includes('secreto-interno') || l.includes('abc')), false); // el log tampoco recibe mensajes ni tokens
});

test('404 para otra ruta de /api/mi-sml/ · 405 para métodos distintos de GET', async () => {
  assert.equal((await atender(pet({ pathname: '/api/mi-sml/clientes' }), deps())).status, 404);
  assert.equal((await atender(pet({ pathname: '/api/mi-sml/me/otro' }), deps())).status, 404);
  const m = await atender(pet({ method: 'POST' }), deps());
  assert.deepEqual([m.status, m.headers.allow], [405, 'GET']);
});

test('tokenDe: solo «Bearer <token>» bien formado', () => {
  assert.equal(tokenDe('Bearer a.b.c'), 'a.b.c');
  assert.equal(tokenDe('bearer a.b.c'), null);
  assert.equal(tokenDe('Bearer a b'), null);
  assert.equal(tokenDe(null), null);
});

test('sin fuente de datos (hoy) → «not-connected», nunca datos inventados', async () => {
  assert.deepEqual(await sinFuenteDeDatos.obtener({ sub: 'x' }), { estado: 'not-connected' });
});


test('ADMIN: solo el sub configurado puede listar clientes', async () => {
  const calls = [];
  const fuente = {
    async listarClientes() { calls.push('list'); return { clients: [{ id: 'rec1', nombre: 'Ana' }] }; },
    async obtener() { throw new Error('no debe llamarse'); },
    async obtenerPorContactoId() { return { estado: 'not-found' }; },
  };
  const verify = async () => ({ sub: 'auth0|ADMIN' });
  const r = await atender({method:'GET', pathname:'/api/mi-sml/admin/clients', authorization:'Bearer abc'}, {verify, fuente, adminSub:'auth0|ADMIN'});
  assert.equal(r.status, 200);
  assert.equal(r.body.data, 'admin');
  assert.equal(r.body.clients[0].nombre, 'Ana');
  assert.deepEqual(calls, ['list']);
});

test('ADMIN: un cliente no puede listar clientes ni pedir una ficha ajena', async () => {
  const fuente = {
    async listarClientes() { throw new Error('no debe llamarse'); },
    async obtener() { return { estado:'connected', client:{nombre:'Cliente'} }; },
    async obtenerPorContactoId() { throw new Error('no debe llamarse'); },
  };
  const verify = async () => ({ sub: 'auth0|CLIENT' });
  const a = await atender({method:'GET', pathname:'/api/mi-sml/admin/clients', authorization:'Bearer abc'}, {verify, fuente, adminSub:'auth0|ADMIN'});
  const b = await atender({method:'GET', pathname:'/api/mi-sml/admin/clients/recOTHER', authorization:'Bearer abc'}, {verify, fuente, adminSub:'auth0|ADMIN'});
  assert.equal(a.status, 403);
  assert.equal(b.status, 403);
});


test('POST informe de sesión: solo admin puede crear y responde con el informe', async () => {
  const { atender, RUTA_ADMIN_INFORME_SESION } = await import('./miSml.js');
  let called = false;
  const deps = { verify: async () => ({ sub:'auth0|admin' }), adminSub:'auth0|admin', fuente:{ crearInformeSesion:async body => { called=true; return { estado:'created', informe:{ id:'recReport', contenido:body.contenido } }; } } };
  const ok = await atender({ method:'POST', pathname:RUTA_ADMIN_INFORME_SESION, authorization:'Bearer token', body:{ contenido:'Jab-cross' } }, deps);
  assert.equal(ok.status, 201); assert.equal(ok.body.data, 'session-report-created'); assert.equal(called, true);
  const denied = await atender({ method:'POST', pathname:RUTA_ADMIN_INFORME_SESION, authorization:'Bearer token', body:{} }, { ...deps, verify:async()=>({sub:'auth0|student'}) });
  assert.equal(denied.status, 403);
});


test('Movement Analysis POST: solo admin puede crear y publicar análisis', async () => {
  const { RUTA_ADMIN_ANALISIS, RUTA_ADMIN_PUBLICAR_ANALISIS } = await import('./miSml.js');
  let calls = 0;
  const fuente = { crearAnalisisMovimiento: async () => { calls++; return { estado: 'created', analisis: { id: 'recAnalysis000001' } }; }, publicarAnalisisMovimiento: async () => { calls++; return { estado: 'published', analisis: { id: 'recAnalysis000001' } }; } };
  const admin = { verify: async () => ({ sub: 'auth0|admin' }), adminSub: 'auth0|admin', fuente };
  const create = await atender({ method: 'POST', pathname: RUTA_ADMIN_ANALISIS, authorization: 'Bearer token', body: {} }, admin);
  assert.equal(create.status, 201);
  const publish = await atender({ method: 'POST', pathname: RUTA_ADMIN_PUBLICAR_ANALISIS, authorization: 'Bearer token', body: {} }, admin);
  assert.equal(publish.status, 200); assert.equal(calls, 2);
  const denied = await atender({ method: 'POST', pathname: RUTA_ADMIN_ANALISIS, authorization: 'Bearer token', body: {} }, { ...admin, verify: async () => ({ sub: 'auth0|student' }) });
  assert.equal(denied.status, 403); assert.equal(calls, 2);
});



test('PUBLICAR RUTINA: solo admin y únicamente una rutina vinculada al alumno', async () => {
  const { atender, RUTA_ADMIN_PUBLICAR_RUTINA } = await import('./miSml.js');
  let calls = 0;
  const admin = { verify: async () => ({ sub: 'auth0|admin' }), adminSub: 'auth0|admin', fuente: {
    publicarRutina: async (body) => { calls++; return { estado: 'published', rutina: { id: body.routineId } }; }
  } };
  const ok = await atender({ method: 'POST', pathname: RUTA_ADMIN_PUBLICAR_RUTINA, authorization: 'Bearer token', body: { contactId: 'rec12345678901234', routineId: 'recABCDEFGHIJKLMN' } }, admin);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data, 'routine-published');
  const denied = await atender({ method: 'POST', pathname: RUTA_ADMIN_PUBLICAR_RUTINA, authorization: 'Bearer token', body: { contactId: 'rec12345678901234', routineId: 'recABCDEFGHIJKLMN' } }, { ...admin, verify: async () => ({ sub: 'auth0|student' }) });
  assert.equal(denied.status, 403);
  assert.equal(calls, 1);
});

test('ADMIN: los grupos (apuntados y gente fija) solo los ve y los cambia el entrenador', async () => {
  const { atender, RUTA_ADMIN_GRUPOS } = await import('./miSml.js');
  const llamadas = [];
  const fuente = { verGrupos: async () => { llamadas.push('ver'); return { clases: [{ id: 'c1' }] }; }, cambiarGrupos: async (cambio) => { llamadas.push(cambio); return cambio.quitar === 'e1' ? { clases: [] } : null; } };
  const como = (sub) => ({ verify: async () => ({ sub }), adminSub: 'auth0|admin', fuente });
  const pide = (method, body, sub = 'auth0|admin') => atender({ method, pathname: RUTA_ADMIN_GRUPOS, authorization: 'Bearer token', body }, como(sub));
  const ver = await pide('GET'); assert.deepEqual([ver.status, ver.body.data, ver.body.groups.clases.length], [200, 'groups', 1]);
  const sale = await pide('POST', { quitar: 'e1' }); assert.deepEqual([sale.status, sale.body.groups.clases], [200, []]);
  assert.equal((await pide('POST', { quitar: 'otro' })).status, 404);
  for (const mal of [undefined, null, [], 'x']) assert.equal((await pide('POST', mal)).status, 400);
  llamadas.length = 0;
  assert.equal((await pide('GET', undefined, 'auth0|alumno')).status, 403);
  assert.equal((await pide('POST', { quitar: 'e1' }, 'auth0|alumno')).status, 403);
  assert.equal((await atender({ method: 'GET', pathname: RUTA_ADMIN_GRUPOS }, como('auth0|admin'))).status, 401);
  assert.deepEqual(llamadas, []); // a quien no es el entrenador ni se le buscan los datos
});

test('manuales · la clave solo la recibe quien tiene bono o la ha comprado, y el entrenador', async () => {
  const pide = (authorization, estado, mas = {}) => atender(pet({ pathname: RUTA_MANUALES, authorization }), deps({ adminSub: 'auth0|B', fuente: { claveManuales: 'CLAVE', obtener: async () => ({ estado, client: { manuales: estado === 'connected' } }), ...mas } }));
  assert.equal((await pide(undefined, 'connected')).status, 401);
  assert.equal((await pide('Bearer caducado', 'connected')).status, 401);
  for (const estado of ['forbidden', 'not-connected', undefined]) { const r = await pide('Bearer tokenA', estado); assert.equal(r.status, 403); assert.equal(JSON.stringify(r.body).includes('CLAVE'), false); }
  assert.equal((await pide('Bearer tokenA', 'connected', { obtener: async () => ({ estado: 'connected', client: { manuales: false } }) })).status, 403, 'una ficha sin bono ni compra');
  assert.equal((await pide('Bearer tokenA', 'connected')).body.key, 'CLAVE');
  assert.equal((await pide('Bearer tokenB', 'forbidden')).body.key, 'CLAVE');
  assert.equal((await pide('Bearer tokenA', 'connected', { claveManuales: '' })).status, 503);
});
