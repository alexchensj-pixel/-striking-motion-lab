import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';

const STORE_NAME = 'mi-sml-movement-analysis-videos';
const store = () => getStore({ name: STORE_NAME, region: 'eu-central-1' });
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});
const tokenFrom = (header) => /^Bearer\\s+([A-Za-z0-9._~+/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
let verify;
async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401, { 'WWW-Authenticate': 'Bearer' }) };
  try {
    verify ||= crearVerificador();
    const user = await verify(token);
    if (!user?.sub) return { error: json({ error: 'unauthenticated' }, 401) };
    const adminSub = globalThis.Netlify?.env?.get?.('ADMIN_AUTH0_SUB') || process.env.ADMIN_AUTH0_SUB || '';
    if (!adminSub) return { error: json({ error: 'coach-access-not-configured' }, 503) };
    if (user.sub !== adminSub) return { error: json({ error: 'forbidden' }, 403) };
    return { user };
  } catch {
    return { error: json({ error: 'unauthenticated' }, 401) };
  }
}
const env = (key) => globalThis.Netlify?.env?.get?.(key) || process.env[key] || '';
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadRecord(id) {
  const db = store();
  const prefix = `production/`;
  const { blobs } = await db.list({ prefix });
  for (const blob of blobs) {
    if (!blob.key.endsWith(`/${id}.json`)) continue;
    const raw = await db.get(blob.key, { type: 'text' });
    if (!raw) continue;
    try {
      const record = JSON.parse(raw);
      if (record.id === id && record.analysisStatus === 'completed') return { db, key: blob.key, record };
    } catch { /* ignore malformed metadata */ }
  }
  return null;
}

function promptFor(record, coachNotes) {
  return [
    'Eres el agente técnico interno de MI SML, asistente de un entrenador humano de deportes de combate.',
    'Trabaja solo con el análisis visual ya generado por JAB AI. No afirmes haber visto el vídeo original.',
    'No inventes datos, no diagnostiques lesiones, no des consejo médico y no atribuyas intenciones.',
    'Distingue observaciones respaldadas por el análisis de hipótesis que el entrenador debe comprobar.',
    'Adapta la propuesta a la disciplina y al nivel solo si esos datos están disponibles.',
    'Genera una propuesta útil, concreta y prudente para revisión del entrenador. No redactes mensajes al alumno.',
    'Devuelve exclusivamente JSON válido en español con esta estructura:',
    '{"coachSummary":"...","verifiedSignals":[{"signal":"...","evidence":"...","sourceTimestampSec":0}],"priorities":[{"rank":1,"issue":"...","whyItMatters":"...","coachingCue":"...","verification":"..."}],"drills":[{"name":"...","purpose":"...","dose":"...","successCriteria":"..."}],"nextSession":{"objective":"...","sequence":["..."],"progression":"..."},"questionsForCoach":["..."],"limitations":["..."]}',
    'Si el análisis no respalda un apartado, devuelve un array vacío o explica la limitación.',
    `Disciplina: ${record.discipline || 'no indicada'}`,
    `Archivo: ${record.fileName || 'no indicado'}`,
    `Análisis JAB AI: ${JSON.stringify(record.analysis || {})}`,
    `Notas opcionales del entrenador: ${coachNotes || 'ninguna'}`,
  ].join('\\n');
}

async function generateDraft(record, coachNotes) {
  const key = env('GEMINI_API_KEY');
  if (!key) throw new Error('gemini-not-configured');
  const model = env('JAB_AI_COACH_MODEL') || env('JAB_AI_MODEL') || 'gemini-2.5-flash';
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptFor(record, coachNotes) }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`gemini-request-failed-${response.status}`);
  const raw = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  if (!raw) throw new Error('empty-agent-response');
  const draft = JSON.parse(raw.replace(/^\`\`\`(?:json)?\\s*/i, '').replace(/\\s*\`\`\`$/, ''));
  return { ...draft, modelVersion: model, generatedAt: new Date().toISOString() };
}

export default async (req, context) => {
  if (!['GET', 'POST'].includes(req.method)) return json({ error: 'method-not-allowed' }, 405, { Allow: 'GET, POST' });
  const auth = await identity(req);
  if (auth.error) return auth.error;
  const id = String(context.params?.id || '');
  if (!/^[a-f0-9-]{36}$/i.test(id)) return json({ error: 'not-found' }, 404);

  const found = await loadRecord(id);
  if (!found) return json({ error: 'completed-analysis-not-found' }, 404);
  const { db, key, record } = found;

  if (req.method === 'GET') {
    return json({
      id,
      status: record.coachAgent?.status || 'not-generated',
      draft: record.coachAgent?.draft || null,
      approvedAt: record.coachAgent?.approvedAt || null,
    });
  }

  let body;
  try { body = await req.json(); } catch { return json({ error: 'invalid-json' }, 400); }
  const coachNotes = typeof body?.coachNotes === 'string' ? body.coachNotes.trim().slice(0, 2000) : '';
  try {
    const draft = await generateDraft(record, coachNotes);
    const updated = {
      ...record,
      coachAgent: {
        status: 'pending-coach-approval',
        draft,
        coachNotes,
        generatedBy: auth.user.sub,
        generatedAt: draft.generatedAt,
        approvedAt: null,
      },
    };
    await db.set(key, JSON.stringify(updated));
    return json({ id, status: 'pending-coach-approval', draft }, 201);
  } catch (error) {
    const message = String(error?.message || 'agent-generation-failed').slice(0, 160);
    return json({ error: message }, message === 'gemini-not-configured' ? 503 : 502);
  }
};

export const config = {
  path: '/api/mi-sml/movement-analysis/:id/coach',
};
