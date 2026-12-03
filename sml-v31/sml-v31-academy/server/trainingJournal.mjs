// MI SML Academy · diario de entrenamiento, evaluaciones guardadas y límites diarios.
// Funciones puras sobre un `store` inyectable (Netlify Blobs en producción, un doble en los tests).
import { EXERCISES } from './trainingLibrary.mjs';
import { adaptFromLogs } from './sessionGenerator.mjs';

const IDS = new Set(EXERCISES.map((e) => e.id));
export const MAX_LOGS = 200;
const enc = (sub) => encodeURIComponent(String(sub));
export const journalKey = (sub) => `students/${enc(sub)}/journal.json`;
export const assessmentsKey = (sub) => `students/${enc(sub)}/assessments.json`;
export const quotaKey = (sub, scope, day = new Date().toISOString().slice(0, 10)) => `limits/${enc(sub)}/${scope}/${day}.json`;

export async function readDoc(store, key, fallback) {
  try { const raw = await store.get(key, { type: 'text' }); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
export const writeDoc = (store, key, value) => store.set(key, JSON.stringify(value));

// ───────── Diario ─────────
export function sanitizeLog(raw = {}, now = new Date()) {
  if (!raw || typeof raw !== 'object' || !Number.isFinite(Number(raw.rpe))) return { error: 'rpe-required' };
  const clamp = (v, min, max) => Math.min(max, Math.max(min, Number.isFinite(Number(v)) ? Number(v) : min));
  const exerciseIds = [...new Set((Array.isArray(raw.exerciseIds) ? raw.exerciseIds : []).map(String).filter((id) => IDS.has(id)))].slice(0, 12);
  return {
    log: {
      at: now.toISOString(), exerciseIds, rpe: Math.round(clamp(raw.rpe, 1, 10)),
      completed: Math.round(clamp(raw.completed ?? 1, 0, 1) * 100) / 100, pain: Boolean(raw.pain),
      minutes: Math.round(clamp(raw.minutes, 0, 240)), note: typeof raw.note === 'string' ? raw.note.replace(/[\x00-\x1f]/g, ' ').trim().slice(0, 300) : '',
    },
  };
}

export function summarizeLogs(logs = []) {
  const list = Array.isArray(logs) ? logs : [];
  return {
    count: list.length, lastAt: list.length ? list[list.length - 1].at : null,
    adaptation: adaptFromLogs(list), recentExerciseIds: [...new Set(list.slice(-2).flatMap((l) => l.exerciseIds || []))],
  };
}

export async function readJournal(store, sub) {
  const doc = await readDoc(store, journalKey(sub), { logs: [] });
  return Array.isArray(doc.logs) ? doc.logs : [];
}

export async function appendLog(store, sub, raw, now = new Date()) {
  const { log, error } = sanitizeLog(raw, now);
  if (error) return { error };
  const logs = [...(await readJournal(store, sub)), log].slice(-MAX_LOGS);
  await writeDoc(store, journalKey(sub), { logs, updatedAt: log.at });
  return { logs, summary: summarizeLogs(logs) };
}

// ───────── Límites diarios ─────────
export async function takeQuota(store, sub, scope, limit) {
  const key = quotaKey(sub, scope); const doc = await readDoc(store, key, { count: 0 });
  const used = Number(doc.count) || 0;
  if (used >= limit) return { ok: false, used, limit };
  await writeDoc(store, key, { count: used + 1 });
  return { ok: true, used: used + 1, limit };
}
export const refundQuota = async (store, sub, scope, usedAfter) => { try { await writeDoc(store, quotaKey(sub, scope), { count: Math.max(0, usedAfter - 1) }); } catch { /* el intento queda contado */ } };

// ───────── Evaluaciones guardadas ─────────
export const readAssessments = (store, sub) => readDoc(store, assessmentsKey(sub), {});

export async function recordTheory(store, sub, sport, level, grade, now = new Date()) {
  const all = await readAssessments(store, sub); const id = `${sport}-${level}`; const prev = all[id]?.theory || {};
  const theory = { best: Math.max(Number(prev.best) || 0, grade.score), last: grade.score, attempts: (Number(prev.attempts) || 0) + 1, passed: Boolean(prev.passed) || grade.passed, at: now.toISOString() };
  all[id] = { ...(all[id] || {}), theory };
  await writeDoc(store, assessmentsKey(sub), all);
  return all[id];
}

export async function recordPractical(store, sub, sport, level, checked, now = new Date()) {
  const all = await readAssessments(store, sub); const id = `${sport}-${level}`;
  all[id] = { ...(all[id] || {}), practical: { checked: [...new Set(checked)], at: now.toISOString() } };
  await writeDoc(store, assessmentsKey(sub), all);
  return all[id];
}

// Entrada para evaluateLevel() a partir de lo guardado. Las confirmaciones de entrenador no existen todavía: siempre vacías.
export function levelInput(all, sport, level, { completedLessons = [], sessionsLogged = 0 } = {}) {
  const entry = all?.[`${sport}-${level}`] || {};
  return { sport, level, completedLessons, theory: entry.theory ? { score: entry.theory.best } : null, practical: { checked: entry.practical?.checked || [], confirmed: [] }, sessionsLogged };
}
