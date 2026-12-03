import { generateSession } from '../../server/sessionGenerator.mjs';
import { appendLog, readJournal, refundQuota, summarizeLogs, takeQuota, journalKey } from '../../server/trainingJournal.mjs';
import { GOALS, LEVELS, MATERIALS, SPORTS } from '../../server/trainingTaxonomy.mjs';
import { env, identity, json, readBody, text, trainingStore } from '../../server/academyHttp.mjs';

const aiLimit = () => Math.max(0, Number(env('SESSION_AI_DAILY_LIMIT') || 10));

// La IA solo PROPONE ids y rounds sobre un catálogo cerrado; el servidor valida y calcula los tiempos.
async function propose({ system, catalog }) {
  const key = env('GEMINI_API_KEY'); if (!key) throw new Error('gemini-not-configured');
  const model = env('JAB_AI_COACH_MODEL') || 'gemini-2.5-flash';
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: `CATÁLOGO DE EJERCICIOS VALIDADOS:\n${JSON.stringify(catalog)}` }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 1500, responseMimeType: 'application/json' } }),
  });
  if (!response.ok) throw new Error(`gemini-request-failed-${response.status}`);
  const payload = await response.json().catch(() => ({}));
  return payload.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
}

// GET /api/mi-sml/session            → diario y resumen
// POST { action: 'generate', … }     → sesión (IA validada o reglas)
// POST { action: 'log', … }          → registrar resultado de una sesión
// DELETE                              → borrar el diario del alumno
export default async function handler(req) {
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return json({ error: 'method-not-allowed' }, 405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const sub = auth.user.sub; const store = await trainingStore();

  if (req.method === 'DELETE') { try { await store.delete(journalKey(sub)); } catch { /* sin diario */ } return json({ deleted: true }); }
  if (req.method === 'GET') { const logs = await readJournal(store, sub); return json({ logs: logs.slice(-50), summary: summarizeLogs(logs) }); }

  const body = await readBody(req); if (!body || typeof body !== 'object') return json({ error: 'invalid-json' }, 400);

  if (body.action === 'log') {
    const result = await appendLog(store, sub, body);
    return result.error ? json({ error: result.error }, 400) : json({ logs: result.logs.slice(-50), summary: result.summary });
  }

  if (body.action === 'generate') {
    const logs = await readJournal(store, sub); const summary = summarizeLogs(logs);
    const input = {
      sport: SPORTS.includes(body.sport) ? body.sport : undefined, level: LEVELS.includes(body.level) ? body.level : undefined,
      minutes: Number(body.minutes), goal: GOALS.includes(body.goal) ? body.goal : undefined,
      materials: (Array.isArray(body.materials) ? body.materials : []).filter((m) => MATERIALS.includes(m)),
      hasPartner: body.hasPartner === true, supervised: body.supervised === true, limitations: text(body.limitations, 300),
      logs, recentExerciseIds: summary.recentExerciseIds, seed: `${sub}:${new Date().toISOString().slice(0, 10)}`,
    };
    let quota = null; const deps = {};
    if (body.useAi !== false && env('GEMINI_API_KEY') && aiLimit() > 0) {
      quota = await takeQuota(store, sub, 'session-ai', aiLimit());
      if (quota.ok) deps.propose = propose;
    }
    const result = await generateSession(input, deps);
    if (quota?.ok && result.session?.source !== 'ai') await refundQuota(store, sub, 'session-ai', quota.used);
    return json({ ...result, summary, aiQuota: quota ? { used: quota.used, limit: quota.limit } : null });
  }
  return json({ error: 'unknown-action' }, 400);
}

export const config = { path:'/api/mi-sml/session' };
