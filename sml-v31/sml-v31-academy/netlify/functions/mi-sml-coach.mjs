import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';

const STORE = 'mi-sml-ai-coach';
const store = () => getStore({ name: STORE, region: 'eu-central-1' });
const env = (key) => globalThis.Netlify?.env?.get?.(key) || process.env[key] || '';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const tokenFrom = (header) => /^Bearer\\s+([A-Za-z0-9._~+/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
let verify;
async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401) };
  try { verify ||= crearVerificador(); const user = await verify(token); return user?.sub ? { user } : { error: json({ error: 'unauthenticated' }, 401) }; }
  catch { return { error: json({ error: 'unauthenticated' }, 401) }; }
}
const clean = (value, max = 1200) => typeof value === 'string' ? value.replace(/[\\u0000-\\u001f]/g, ' ').slice(0, max) : '';
function contextFrom(body) {
  const c = body?.context && typeof body.context === 'object' ? body.context : {};
  const pick = (v, max = 1200) => clean(v, max);
  return {
    student: pick(c.student, 100), discipline: pick(c.discipline, 80), level: pick(c.level, 80),
    goals: Array.isArray(c.goals) ? c.goals.slice(0, 8).map(x => pick(x, 120)) : [],
    plan: pick(c.plan, 180), frequency: pick(c.frequency, 80),
    sessions: c.sessions && typeof c.sessions === 'object' ? { contracted: Number(c.sessions.contracted) || 0, completed: Number(c.sessions.completed) || 0, remaining: Number(c.sessions.remaining) || 0 } : {},
    reports: Array.isArray(c.reports) ? c.reports.slice(0, 8).map(r => ({ date:pick(r.date,40), discipline:pick(r.discipline,60), work:pick(r.work,700), strengths:pick(r.strengths,500), corrections:pick(r.corrections,500), next:pick(r.next,300) })) : [],
    routines: Array.isArray(c.routines) ? c.routines.slice(0, 5).map(r => ({ title:pick(r.title,120), objective:pick(r.objective,300), content:pick(r.content,900) })) : [],
    analysis: Array.isArray(c.analysis) ? c.analysis.slice(0, 8).map(a => ({ date:pick(a.date,40), discipline:pick(a.discipline,60), observation:pick(a.observation,600), evolution:pick(a.evolution,500), next:pick(a.next,300) })) : [],
  };
}
function promptFor(c) {
  return [
    'Eres el entrenador IA personal de MI SML, un sistema de apoyo para Muay Thai, boxeo y K1.',
    'Diseña trabajo individual, no un curso genérico ni una secuencia fija de fundamentos.',
    'Usa únicamente el contexto real proporcionado. No inventes sesiones, marcas, lesiones, resultados ni observaciones.',
    'Prioriza lo que aparece en informes y análisis recientes. Si faltan datos, indícalo y crea una propuesta inicial prudente basada solo en los datos conocidos.',
    'Adapta la propuesta a disciplina, experiencia, objetivo, frecuencia y continuidad del bono cuando estén disponibles.',
    'Incluye trabajo técnico, táctico y físico solo cuando sea pertinente; cada ejercicio debe tener propósito, dosis y criterio de calidad.',
    'No diagnostiques lesiones ni hagas recomendaciones médicas. Evita cargas altas si el contexto es insuficiente.',
    'Devuelve exclusivamente JSON válido en español con esta estructura:',
    '{"coachMessage":"mensaje breve y natural al alumno","currentFocus":"prioridad actual","whyThisFocus":"razón basada en datos","weeklyPlan":[{"day":"Día/sesión","objective":"...","work":[{"block":"Técnica|Táctica|Físico|Aplicación","exercise":"...","dose":"...","quality":"..."}]}],"nextSession":{"objective":"...","sequence":["..."],"coachCue":"..."},"progressSignals":["..."],"dataGaps":["..."],"safetyNotes":["..."]}',
    'No generes una semana de lecciones básicas (guardia, desplazamientos, jab, cross, crochet) salvo que el historial justifique expresamente trabajar una de ellas.',
    'Contexto del alumno: ' + JSON.stringify(c),
  ].join('\n');
}
async function generate(c) {
  const key = env('GEMINI_API_KEY'); if (!key) throw new Error('gemini-not-configured');
  const model = env('JAB_AI_COACH_MODEL') || env('JAB_AI_MODEL') || 'gemini-2.5-flash';
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ contents:[{parts:[{text:promptFor(c)}]}], generationConfig:{responseMimeType:'application/json',temperature:0.35} }) });
  const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(`gemini-request-failed-${response.status}`);
  const raw = payload.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim(); if (!raw) throw new Error('empty-agent-response');
  const result = JSON.parse(raw.replace(/^```(?:json)?\\s*/i,'').replace(/\\s*```$/,''));
  return { ...result, modelVersion:model, generatedAt:new Date().toISOString(), basedOn:{ reports:c.reports.length, routines:c.routines.length, analyses:c.analysis.length } };
}
export default async function handler(req) {
  if (!['GET','POST'].includes(req.method)) return json({error:'method-not-allowed'},405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const db = store(); const key = `students/${encodeURIComponent(auth.user.sub)}/coach.json`;
  if (req.method === 'GET') { const raw = await db.get(key,{type:'text'}); if (!raw) return json({status:'not-generated',plan:null}); try { return json(JSON.parse(raw)); } catch { return json({status:'not-generated',plan:null}); } }
  let body; try { body = await req.json(); } catch { return json({error:'invalid-json'},400); }
  const context = contextFrom(body);
  try { const plan = await generate(context); const record = {status:'ready',plan,updatedAt:plan.generatedAt}; await db.set(key,JSON.stringify(record)); return json(record,201); }
  catch (error) { const message=String(error?.message||'agent-generation-failed').slice(0,120); return json({error:message},message==='gemini-not-configured'?503:502); }
}
export const config = { path:'/api/mi-sml/coach' };
