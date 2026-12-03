import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizarProgreso,
  resolverContactoAcademy,
  leerProgresoAcademy,
  guardarProgresoAcademy,
  progressScope,
} from './academyProgress.js';

const activeRecord = (overrides = {}) => ({
  id: 'rec12345678901234',
  fields: {
    'Auth0 ID': 'auth0|student-1',
    'Email Mi SML': 'student@example.com',
    Estado: 'Cliente activo',
    'Progreso Academy': '',
    ...overrides,
  },
});

test('normalizarProgreso conserva progreso válido de las tres disciplinas', () => {
  const result = normalizarProgreso({
    boxeo: { completed: ['Jab'], practiced: { Jab: { count: 3, lastAt: '2026-12-01T10:00:00Z' } }, checks: { Jab: [0, 2, 2] } },
    'muay-thai': { completed: ['Teep'] },
    k1: { completed: ['Low kick'] },
    academy: { completed: ['La guardia'], visited: ['Jab'], practiced: { Jab: { count: 2, minutes: 10 } }, profile: { experience: 'principiante', discipline: 'muay-thai', goals: ['Aprender desde cero'], availability: ['Lunes', 'Miércoles'] } },
    admin: { secret: true },
  });
  assert.deepEqual(result.boxeo.completed, ['Jab']);
  assert.equal(result.boxeo.practiced.Jab.count, 3);
  assert.deepEqual(result.boxeo.checks.Jab, [0, 2]);
  assert.deepEqual(result['muay-thai'].completed, ['Teep']);
  assert.deepEqual(result.k1.completed, ['Low kick']);
  assert.deepEqual(result.academy.completed, ['La guardia']);
  assert.deepEqual(result.academy.visited, ['Jab']);
  assert.equal(result.academy.practiced.Jab.minutes, 10);
  assert.equal(result.academy.profile.experience, 'principiante');
  assert.deepEqual(result.academy.profile.availability, ['Lunes', 'Miércoles']);
  assert.equal(result.admin, undefined);
});

test('progressScope is stable and isolates different Auth0 accounts', () => {
  assert.equal(progressScope('auth0|student-1'), progressScope('auth0|student-1'));
  assert.notEqual(progressScope('auth0|student-1'), progressScope('auth0|student-2'));
  assert.match(progressScope('auth0|student-1'), /^[a-f0-9]{20}$/);
});

test('normalizarProgreso rechaza payloads inválidos o excesivos', () => {
  assert.throws(() => normalizarProgreso(null), { code: 'INVALID_PROGRESS' });
  assert.throws(() => normalizarProgreso({ boxeo: { completed: ['x'.repeat(41000)] } }), { code: 'INVALID_PROGRESS' });
});

test('resolverContactoAcademy solo permite clientes activos enlazados a su sub', async () => {
  const record = activeRecord();
  const get = async (_table, params) => {
    const formula = new URLSearchParams(params).get('filterByFormula');
    assert.ok(formula.includes('auth0|student-1'));
    return { records: [record] };
  };
  assert.equal((await resolverContactoAcademy({ sub: 'auth0|student-1' }, { fetchTable: get })).id, record.id);
});

test('resolverContactoAcademy bloquea contactos inactivos', async () => {
  const record = activeRecord({ Estado: 'Inactivo' });
  await assert.rejects(
    resolverContactoAcademy({ sub: 'auth0|student-1' }, { fetchTable: async () => ({ records: [record] }) }),
    { code: 'ACADEMY_ACCESS_DENIED' }
  );
});

test('resolverContactoAcademy vincula email solo si está verificado y el cliente está activo', async () => {
  const record = activeRecord({ 'Auth0 ID': '' });
  let writes = 0;
  const get = async (_table, params) => {
    const formula = new URLSearchParams(params).get('filterByFormula');
    return formula.startsWith('{Auth0 ID}') ? { records: [] } : { records: [record] };
  };
  const update = async (_table, id, fields) => {
    writes += 1;
    assert.equal(id, record.id);
    assert.equal(fields['Auth0 ID'], 'auth0|student-2');
  };
  await resolverContactoAcademy(
    { sub: 'auth0|student-2', email: 'student@example.com', email_verified: true },
    { fetchTable: get, updateRecord: update }
  );
  assert.equal(writes, 1);
});

test('leerProgresoAcademy recupera el JSON guardado', async () => {
  const record = activeRecord({
    'Progreso Academy': JSON.stringify({ schemaVersion: 1, progress: { boxeo: { completed: ['Jab'] } } }),
  });
  const result = await leerProgresoAcademy(
    { sub: 'auth0|student-1' },
    { fetchTable: async () => ({ records: [record] }) }
  );
  assert.deepEqual(result.progress.boxeo.completed, ['Jab']);
  assert.match(result.scope, /^[a-f0-9]{20}$/);
});

test('guardarProgresoAcademy escribe el progreso en el contacto autenticado', async () => {
  const record = activeRecord({ 'Progreso Academy': JSON.stringify({ progress: { academy: { profile: { experience: 'intermedio', discipline: 'boxeo', goals: ['Mejorar mi técnica'], availability: ['Martes'] } } } }) });
  let written = null;
  await guardarProgresoAcademy(
    { sub: 'auth0|student-1' },
    { boxeo: { completed: ['Jab'] } },
    {
      fetchTable: async () => ({ records: [record] }),
      updateRecord: async (_table, id, fields) => { written = { id, fields }; },
    }
  );
  assert.equal(written.id, record.id);
  const saved = JSON.parse(written.fields['Progreso Academy']);
  assert.equal(saved.schemaVersion, 1);
  assert.deepEqual(saved.progress.boxeo.completed, ['Jab']);
  assert.equal(saved.progress.academy.profile.experience, 'intermedio');
  assert.ok(saved.updatedAt);
});
