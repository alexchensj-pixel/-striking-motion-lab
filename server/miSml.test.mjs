// Pruebas de la API privada de MI SML (sin red, sin jose, sin Airtable). Ejecutar: npm run test:mi-sml   (node --test, sin dependencias)
// El verificador es un doble de prueba: comprueba la LÓGICA de autorización e identidad. La verificación criptográfica real del token la hace `jose`
// en server/miSmlAuth.js y solo se puede comprobar con un tenant de Auth0 real (ver README).
import test from 'node:test';
import assert from 'node:assert/strict';
import { atender, tokenDe, sinFuenteDeDatos, RUTA_ME, RUTA_ADMIN_GENERAR_RUTINA } from './miSml.js';

const silencio = () => {};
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
  await atender(pet({ query: '?cliente=B&id=auth0|B', search: '?cliente=B', cliente: 'auth0|B', id: 'auth0|B', body: { sub: 'auth0|B' } }), deps({ fuente }));
  await atender(pet({ authorization: 'Bearer tokenB' }), deps({ fuente }));
  assert.deepEqual(vistas, [
    { sub: 'auth0|A', email: '', email_verified: false },
    { sub: 'auth0|B', email: '', email_verified: false },
  ]);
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
  for (const r of [r1, r2]) assert.deepEqual([r.status, r.body], [500, { error: 'internal' }]);
  assert.equal(logs.some((l) => l.includes('secreto-interno') || l.includes('abc')), false);
});

test('404 para otra ruta de /api/mi-sml/ · 405 para métodos distintos de GET', async () => {
  assert.equal((await atender(pet({ pathname: '/api/mi-sml/clientes' }), deps())).status, 404);
  assert.equal((await atender(pet({ pathname: '/api/mi-sml/me/otro' }), deps())).status, 404);
  const m = await atender(pet({ method: 'POST' }), deps());
  assert.deepEqual([m.status, m.headers.allow], [405, 'GET']);
});

test('generar rutina: solo admin puede invocar el generador y queda en borrador', async () => {
  let called = 0;
  const fuente = { async generarRutina(body) { called++; assert.equal(body.contactId, 'recAAAAAAAAAAAAAA'); return { estado: 'created', rutina: { id: 'recBBBBBBBBBBBBBB', estado: 'Pendiente revisión', visible: false } }; } };
  const req = { method: 'POST', pathname: RUTA_ADMIN_GENERAR_RUTINA, authorization: 'Bearer tokenA', body: { contactId: 'recAAAAAAAAAAAAAA' } };
  const forbidden = await atender(req, deps({ fuente, adminSub: 'auth0|ADMIN' }));
  assert.equal(forbidden.status, 403); assert.equal(called, 0);
  const admin = await atender({ ...req, authorization: 'Bearer admin-token' }, deps({ verify: async () => ({ sub: 'auth0|ADMIN' }), fuente, adminSub: 'auth0|ADMIN' }));
  assert.equal(admin.status, 201); assert.equal(admin.body.data, 'routine-draft-created');
  assert.equal(admin.body.routine.visible, false); assert.equal(called, 1);
});

test('generar rutina: rechaza cuerpo inválido y métodos no autorizados', async () => {
  const r = await atender({ method: 'POST', pathname: RUTA_ADMIN_GENERAR_RUTINA, authorization: 'Bearer admin-token', body: [] }, deps({ verify: async () => ({ sub: 'auth0|ADMIN' }), adminSub: 'auth0|ADMIN' }));
  assert.equal(r.status, 400);
  const method = await atender({ method: 'DELETE', pathname: RUTA_ADMIN_GENERAR_RUTINA, authorization: 'Bearer admin-token' }, deps({ verify: async () => ({ sub: 'auth0|ADMIN' }), adminSub: 'auth0|ADMIN' }));
  assert.equal(method.status, 405);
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
  const fuente = { async listarClientes() { calls.push('list'); return { clients: [{ id: 'rec1', nombre: 'Ana' }] }; } };
  const verifyAdmin = async () => ({ sub: 'auth0|ADMIN' });
  const r = await atender({ method: 'GET', pathname: '/api/mi-sml/admin/clients', authorization: 'Bearer abc' }, { verify: verifyAdmin, fuente, adminSub: 'auth0|ADMIN' });
  assert.equal(r.status, 200); assert.equal(r.body.data, 'admin'); assert.equal(r.body.clients[0].nombre, 'Ana');
  assert.deepEqual(calls, ['list']);
});

test('ADMIN: un cliente no puede listar clientes ni pedir una ficha ajena', async () => {
  const fuente = { async listarClientes() { throw new Error('no debe llamarse'); }, async obtener() { return { estado: 'connected', client: { nombre: 'Cliente' } }; }, async obtenerPorContactoId() { throw new Error('no debe llamarse'); } };
  const verifyClient = async () => ({ sub: 'auth0|CLIENT' });
  const a = await atender({ method: 'GET', pathname: '/api/mi-sml/admin/clients', authorization: 'Bearer abc' }, { verify: verifyClient, fuente, adminSub: 'auth0|ADMIN' });
  const b = await atender({ method: 'GET', pathname: '/api/mi-sml/admin/clients/recOTHER', authorization: 'Bearer abc' }, { verify: verifyClient, fuente, adminSub: 'auth0|ADMIN' });
  assert.equal(a.status, 403); assert.equal(b.status, 403);
});

test('MI SML: conserva email y verificación del JWT validado para el enlace inicial con Airtable', async () => {
  const vistas = [];
  const fuente = { async obtener(identidad) { vistas.push(identidad); return { estado: 'not-connected' }; } };
  const verifyConEmail = async () => ({ sub: 'auth0|NUEVO', email: 'alumno@example.com', email_verified: true });
  await atender(pet(), deps({ verify: verifyConEmail, fuente }));
  assert.deepEqual(vistas, [{ sub: 'auth0|NUEVO', email: 'alumno@example.com', email_verified: true }]);
});
