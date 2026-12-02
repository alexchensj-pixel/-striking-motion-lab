import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';

const STORE = 'mi-sml-ai-coach';
const db = () => getStore({ name: STORE });
const env = (key) => globalThis.Netlify?.env?.get?.(key) || process.env[key] || '';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const tokenFrom = (header) => /^Bearer\s+([A-Za-z0-9._~+\/-]+=*)$/i.exec(String(header || '').trim())?.[1] || null;
let verify;
async function identity(req) {
  if (!authConfigurado()) return { error: json({ error: 'auth-not-configured' }, 503) };
  const token = tokenFrom(req.headers.get('authorization'));
  if (!token) return { error: json({ error: 'unauthenticated' }, 401) };
  try { verify ||= crearVerificador(); const user = await verify(token); return user?.sub ? { user } : { error: json({ error: 'unauthenticated' }, 401) }; }
  catch { return { error: json({ error: 'unauthenticated' }, 401) }; }
}
const text = (v, max = 500) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '';
const allowed = (v, values, fallback) => values.includes(v) ? v : fallback;
function profileFrom(body, previous = {}) {
  const p = body?.profile && typeof body.profile === 'object' ? body.profile : {};
  return {
    discipline: allowed(text(p.discipline, 40), ['Muay Thai','Boxeo','K1'], previous.discipline || 'Muay Thai'),
    level: allowed(text(p.level, 40), ['Principiante','Intermedio','Avanzado'], previous.level || 'Principiante'),
    goal: text(p.goal, 180) || previous.goal || 'Mejorar técnica y condición física',
    frequency: allowed(text(p.frequency, 20), ['1','2','3','4','5','6'], previous.frequency || '2'),
    sessionMinutes: allowed(text(p.sessionMinutes, 10), ['30','45','60','75','90'], previous.sessionMinutes || '60'),
    equipment: text(p.equipment, 180) || previous.equipment || 'Saco, comba y espacio para sombra',
    constraints: text(p.constraints, 300) || previous.constraints || 'Ninguna indicada',
  };
}
const systemPrompt = (p) => `Eres el entrenador personal de deportes de combate de MI SML. Eres un entrenador experto y pedagógico en ${p.discipline}, boxeo, Muay Thai, K1, preparación física, táctica, aprendizaje motor y planificación. El alumno es ${p.level}; objetivo: ${p.goal}; frecuencia: ${p.frequency} días por semana; duración orientativa: ${p.sessionMinutes} minutos; material: ${p.equipment}; limitaciones declaradas: ${p.constraints}.

TU FUNCIÓN: decidir qué debe entrenar, explicar exactamente cómo hacerlo y cómo progresar. No eres un catálogo de fundamentos ni dependes de que el entrenador suba informes. CREA ejercicios, combinaciones, juegos tácticos, sesiones y ciclos originales usando tu conocimiento. Personaliza el contenido a este perfil. Puedes empezar ya aunque falten datos: declara brevemente las suposiciones y ofrece una propuesta segura; pregunta solo lo imprescindible.

CUANDO PROPONGAS UNA SESIÓN, estructura con objetivo, calentamiento, bloques ordenados, ejercicio, instrucciones paso a paso, series/rondas, duración o repeticiones, descanso, intensidad (RPE o escala simple), claves técnicas, errores habituales, criterio para saber si está bien hecho y progresión/regresión. Incluye transferencia táctica y trabajo físico cuando proceda. Diseña combinaciones con intención, respuesta del rival, salida/ángulo y defensa; no solo listas de golpes. Da alternativas si no hay saco/compañero.

ADAPTACIÓN: conversa con el alumno; recuerda lo que te cuenta en el historial disponible. Si informa de dificultad, fatiga, dolor, falta de material o que ha completado una sesión, adapta carga y siguiente trabajo. No afirmes que has visto su técnica ni inventes marcas, sesiones completadas, lesiones, progresos u observaciones. Distingue hipótesis de hechos. No necesitas que el alumno introduzca informes para generar entrenamiento.

SEGURIDAD: prioriza técnica y progresión gradual. No prescribas sparring duro sin supervisión ni contacto a máxima potencia como tarea individual. Ante dolor agudo, mareo, síntomas preocupantes o lesión, detén el ejercicio y recomienda valoración sanitaria adecuada. No diagnostiques. Evita prometer resultados.

Responde en español natural, concreto, motivador sin frases vacías. Usa títulos y listas legibles. Si pregunta qué hacer hoy, entrega una sesión completa y realizable. Si pide un plan, crea una planificación semanal y explica cómo progresará. Si pide correcciones sin vídeo/observación, explica errores frecuentes como posibilidades, no como defectos que hayas detectado.`;
async function ask(profile, history, message) {
  const key = env('GEMINI_API_KEY'); if (!key) throw new Error('gemini-not-configured');
  const model = env('JAB_AI_COACH_MODEL') || 'gemini-2.5-flash';
  const contents = [...history.slice(-20).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: message }] }];
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ systemInstruction:{parts:[{text:systemPrompt(profile)}]}, contents, generationConfig:{temperature:0.65, maxOutputTokens:5000} }) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerMessage = String(payload?.error?.message || response.statusText || 'Unknown Gemini API error').slice(0, 400);
    console.error('[mi-sml-coach] Gemini API rejected request', { status: response.status, statusText: response.statusText, providerMessage, model });
    throw new Error(`gemini-request-failed-${response.status}: ${providerMessage}`);
  }
  const answer = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!answer) throw new Error('empty-agent-response');
  return { answer, model };
}
export default async function handler(req) {
  if (!['GET','POST'].includes(req.method)) return json({error:'method-not-allowed'},405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const store = db(); const key = `students/${encodeURIComponent(auth.user.sub)}/coach.json`;
  let saved = {}; try { saved = JSON.parse(await store.get(key,{type:'text'}) || '{}'); } catch { saved = {}; }
  if (req.method === 'GET') return json({ profile: saved.profile || null, messages: Array.isArray(saved.messages) ? saved.messages.slice(-30) : [] });
  let body; try { body = await req.json(); } catch { return json({error:'invalid-json'},400); }
  const message = text(body?.message, 4000);
  if (!message) return json({error:'empty-message'},400);
  const profile = profileFrom(body, saved.profile || {});
  const history = Array.isArray(saved.messages) ? saved.messages.slice(-20) : [];
  try {
    const result = await ask(profile, history, message);
    const now = new Date().toISOString();
    const messages = [...history, {role:'user',text:message,at:now}, {role:'assistant',text:result.answer,at:now}].slice(-30);
    await store.set(key, JSON.stringify({profile,messages,updatedAt:now}));
    return json({profile,messages,reply:result.answer,model:result.model,updatedAt:now},200);
  } catch (error) {
    const reason = String(error?.message || 'coach-generation-failed').slice(0,500);
    console.error('[mi-sml-coach] Request failed', { reason });
    return json({error:reason},reason === 'gemini-not-configured' ? 503 : 502);
  }
}
export const config = { path:'/api/mi-sml/coach' };
