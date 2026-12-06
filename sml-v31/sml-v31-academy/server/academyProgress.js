import { createHash } from 'node:crypto';
const BASE_ID = () => String(process.env.AIRTABLE_BASE_ID || '').trim();
const TOKEN = () => String(process.env.AIRTABLE_TOKEN || '').trim();
const CONTACTOS = 'Contactos';
const AUTH0_FIELD = 'Auth0 ID';
const EMAIL_FIELD = 'Email Mi SML';
const STATE_FIELD = 'Estado';
const PROGRESS_FIELD = 'Progreso Academy';
const ACTIVE_STATE = 'Cliente activo';
const DISCIPLINES = ['boxeo', 'muay-thai', 'k1', 'academy'];

const fail = (code) => { throw Object.assign(new Error(code), { code }); };
const esc = (value) => String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const emptyProgress = () => Object.fromEntries(DISCIPLINES.map((id) => [id, {
  completed: [], visited: [], practiced: {}, checks: {}, profile: null,
}]));

async function airtableGet(table, params = '') {
  const base = BASE_ID();
  const token = TOKEN();
  if (!base || !token) fail('AIRTABLE_NOT_CONFIGURED');
  const url = 'https://api.airtable.com/v0/' + encodeURIComponent(base) + '/' +
    encodeURIComponent(table) + (params ? '?' + params : '');
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
  });
  if (!response.ok) {
    const body = await response.text();
    console.error('Academy progress Airtable read failed:', response.status, body.slice(0, 500));
    fail('AIRTABLE_HTTP_' + response.status);
  }
  return response.json();
}

async function airtablePatch(table, recordId, fields) {
  const base = BASE_ID();
  const token = TOKEN();
  if (!base || !token) fail('AIRTABLE_NOT_CONFIGURED');
  const url = 'https://api.airtable.com/v0/' + encodeURIComponent(base) + '/' +
    encodeURIComponent(table) + '/' + encodeURIComponent(recordId);
  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error('Academy progress Airtable update failed:', response.status, body.slice(0, 500));
    fail('AIRTABLE_HTTP_' + response.status);
  }
  return response.json();
}

async function buscarContactos(formula, get) {
  const params = new URLSearchParams({ filterByFormula: formula, maxRecords: '2' });
  for (const field of [AUTH0_FIELD, EMAIL_FIELD, STATE_FIELD, PROGRESS_FIELD]) {
    params.append('fields[]', field);
  }
  const result = await get(CONTACTOS, params.toString());
  return result.records || [];
}

function estadoContacto(record) {
  const value = record && record.fields ? record.fields[STATE_FIELD] : null;
  return String(typeof value === 'object' && value ? value.name || '' : value || '').trim();
}

export function normalizarProgreso(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('INVALID_PROGRESS');
  let serialized;
  try { serialized = JSON.stringify(input); } catch { fail('INVALID_PROGRESS'); }
  if (!serialized || serialized.length > 40000) fail('INVALID_PROGRESS');

  const result = emptyProgress();
  for (const discipline of DISCIPLINES) {
    const source = input[discipline];
    if (!source || typeof source !== 'object' || Array.isArray(source)) continue;

    if (Array.isArray(source.completed)) {
      result[discipline].completed = [...new Set(
        source.completed
          .filter((title) => typeof title === 'string')
          .map((title) => title.trim().slice(0, 180))
          .filter(Boolean)
      )].slice(0, 150);
    }

    if (Array.isArray(source.visited)) {
      result[discipline].visited = [...new Set(source.visited.filter((title) => typeof title === 'string').map((title) => title.trim().slice(0, 180)).filter(Boolean))].slice(0, 150);
    }

    if (source.practiced && typeof source.practiced === 'object' && !Array.isArray(source.practiced)) {
      for (const [rawTitle, entry] of Object.entries(source.practiced).slice(0, 150)) {
        const title = rawTitle.trim().slice(0, 180);
        if (!title || !entry || typeof entry !== 'object') continue;
        const count = Number(entry.count);
        if (!Number.isInteger(count) || count < 0 || count > 100000) continue;
        const parsedDate = typeof entry.lastAt === 'string' && !Number.isNaN(Date.parse(entry.lastAt))
          ? new Date(entry.lastAt).toISOString()
          : null;
        const minutes = Number(entry.minutes);
        result[discipline].practiced[title] = { count, minutes: Number.isInteger(minutes) && minutes >= 0 && minutes <= 1000000 ? minutes : 0, lastAt: parsedDate };
      }
    }

    if (source.profile && typeof source.profile === 'object' && !Array.isArray(source.profile)) {
      const profile = source.profile;
      const experience = ['principiante', 'intermedio', 'avanzado'].includes(profile.experience) ? profile.experience : '';
      const discipline = ['boxeo', 'muay-thai', 'k1'].includes(profile.discipline) ? profile.discipline : 'muay-thai';
      const goals = Array.isArray(profile.goals) ? [...new Set(profile.goals.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, 100)).filter(Boolean))].slice(0, 5) : [];
      const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
      const availability = Array.isArray(profile.availability) ? [...new Set(profile.availability.filter((x) => days.includes(x)))] : [];
      const updatedAt = typeof profile.updatedAt === 'string' && !Number.isNaN(Date.parse(profile.updatedAt)) ? new Date(profile.updatedAt).toISOString() : null;
      result.academy.profile = experience && goals.length && availability.length ? { experience, discipline, goals, availability, updatedAt } : null;
    }

    if (source.checks && typeof source.checks === 'object' && !Array.isArray(source.checks)) {
      for (const [rawTitle, values] of Object.entries(source.checks).slice(0, 150)) {
        const title = rawTitle.trim().slice(0, 180);
        if (!title || !Array.isArray(values)) continue;
        result[discipline].checks[title] = [...new Set(
          values.filter((value) => Number.isInteger(value) && value >= 0 && value <= 50)
        )].slice(0, 51).sort((a, b) => a - b);
      }
    }
  }
  if (JSON.stringify(result).length > 32000) fail('INVALID_PROGRESS');
  return result;
}

export async function resolverContactoAcademy(identity, deps = {}) {
  const sub = String(identity && identity.sub || '').trim();
  if (!sub) fail('ACADEMY_ACCESS_DENIED');
  const get = deps.fetchTable || airtableGet;
  const update = deps.updateRecord || airtablePatch;

  let records = await buscarContactos("{" + AUTH0_FIELD + "}='" + esc(sub) + "'", get);
  if (records.length > 1) fail('ACADEMY_ID_NOT_UNIQUE');

  let linkedByEmail = false;
  if (!records.length && identity.email_verified === true && identity.email) {
    const email = String(identity.email).trim().toLowerCase();
    records = await buscarContactos("LOWER({" + EMAIL_FIELD + "})='" + esc(email) + "'", get);
    if (records.length > 1) fail('ACADEMY_EMAIL_NOT_UNIQUE');
    linkedByEmail = records.length === 1;
  }

  if (!records.length) fail('ACADEMY_ACCESS_DENIED');
  const record = records[0];
  const fields = record.fields || {};
  const existingSub = String(fields[AUTH0_FIELD] || '').trim();
  if (existingSub && existingSub !== sub) fail('ACADEMY_ID_CONFLICT');
  if (estadoContacto(record) !== ACTIVE_STATE) fail('ACADEMY_ACCESS_DENIED');

  if (linkedByEmail && !existingSub) {
    await update(CONTACTOS, record.id, { [AUTH0_FIELD]: sub });
    record.fields = { ...fields, [AUTH0_FIELD]: sub };
  }
  return record;
}

export function progressScope(sub) {
  return createHash('sha256').update(String(sub || '')).digest('hex').slice(0, 20);
}

export async function leerProgresoAcademy(identity, deps = {}) {
  const record = await resolverContactoAcademy(identity, deps);
  const raw = record.fields && record.fields[PROGRESS_FIELD];
  if (!raw) return { progress: emptyProgress(), scope: progressScope(identity.sub) };
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return { progress: normalizarProgreso(parsed && parsed.progress || parsed), scope: progressScope(identity.sub) };
  } catch {
    return { progress: emptyProgress(), scope: progressScope(identity.sub) };
  }
}

export async function guardarProgresoAcademy(identity, input, deps = {}) {
  const record = await resolverContactoAcademy(identity, deps);
  const raw = record.fields && record.fields[PROGRESS_FIELD];
  let previous = emptyProgress();
  try { const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw; previous = normalizarProgreso(parsed && parsed.progress || parsed || {}); } catch { /* start with an empty progress record */ }
  const merged = { ...previous };
  for (const discipline of DISCIPLINES) {
    if (input && input[discipline] && typeof input[discipline] === 'object' && !Array.isArray(input[discipline])) {
      merged[discipline] = { ...previous[discipline], ...input[discipline] };
    }
  }
  const progress = normalizarProgreso(merged);
  const savedAt = new Date().toISOString();
  const payload = JSON.stringify({ schemaVersion: 1, updatedAt: savedAt, progress });
  const update = deps.updateRecord || airtablePatch;
  await update(CONTACTOS, record.id, { [PROGRESS_FIELD]: payload });
  return { savedAt, progress };
}

export const _internals = { emptyProgress, estadoContacto, buscarContactos };
