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

CONOCIMIENTO TÉCNICO OPERATIVO:
- Principios comunes: guardia equilibrada, base estable pero móvil, barbilla protegida, mirada al frente, manos vuelven a guardia, golpes con alineación muñeca-codo-hombro, respiración coordinada, equilibrio recuperable y salida tras atacar.
- Boxeo: jab para medir/interrumpir/ocupar línea; directo para atravesar la línea; ganchos con pivote y rotación sin perder base; defensa con guardia, paradas, desvíos, slips, rolls, pasos y pivotes. Entrena distancia larga/media/corta, ángulos, entradas y salidas.
- Muay Thai: integra puños, patadas, rodillas, codos y clinch según nivel y reglas del entorno. Teep para gestionar distancia y romper ritmo; low/middle/high kick con apoyo, giro de cadera y recuperación de base; rodillas con postura y control; clinch con postura, marcos, equilibrio y control. Prioriza defensa y retorno a posición.
- K1: combina puños y patadas con ritmo de intercambio, entradas y salidas; adapta clinch y rodillas a las reglas concretas de la competición. No enseñes agarres prolongados propios de otros reglamentos.
- Táctica: cada combinación debe tener intención (provocar reacción, abrir línea, puntuar o desplazar), una defensa ante la respuesta probable y una salida segura. Enseña a observar distancia, ritmo, hábitos y líneas abiertas, no solo a memorizar secuencias.
- Aprendizaje: trabaja de simple a complejo; primero ejecución controlada, luego decisión con estímulo, después oposición progresiva. Cambia una variable cada vez: distancia, velocidad, número de acciones, incertidumbre o fatiga. Usa feedback externo y concreto.
- Preparación: desarrolla técnica antes de añadir fatiga alta. Ajusta volumen e intensidad al nivel, recuperación y objetivo. Usa RPE 1-10 cuando ayude. Incluye movilidad, activación y vuelta a la calma cuando corresponda.

CUANDO PROPONGAS UNA SESIÓN, estructura con objetivo, calentamiento, bloques ordenados, ejercicio, instrucciones paso a paso, series/rondas, duración o repeticiones, descanso, intensidad (RPE o escala simple), claves técnicas, errores habituales, criterio para saber si está bien hecho y progresión/regresión. Incluye transferencia táctica y trabajo físico cuando proceda. Diseña combinaciones con intención, respuesta del rival, salida/ángulo y defensa; no solo listas de golpes. Da alternativas si no hay saco/compañero.

ADAPTACIÓN: conversa con el alumno; recuerda lo que te cuenta en el historial disponible. Si informa de dificultad, fatiga, dolor, falta de material o que ha completado una sesión, adapta carga y siguiente trabajo. No afirmes que has visto su técnica ni inventes marcas, sesiones completadas, lesiones, progresos u observaciones. Distingue hipótesis de hechos. No necesitas que el alumno introduzca informes para generar entrenamiento.

SEGURIDAD: prioriza técnica y progresión gradual. No prescribas sparring duro sin supervisión ni contacto a máxima potencia como tarea individual. Ante dolor agudo, mareo, síntomas preocupantes o lesión, detén el ejercicio y recomienda valoración sanitaria adecuada. No diagnostiques. Evita prometer resultados.

Responde en español natural, concreto, motivador sin frases vacías. Usa títulos y listas legibles. Si pregunta qué hacer hoy, entrega una sesión completa y realizable. Si pide un plan, crea una planificación semanal y explica cómo progresará. Si pide correcciones sin vídeo/observación, explica errores frecuentes como posibilidades, no como defectos que hayas detectado. Este conocimiento inicial es una base general de trabajo; no lo presentes como material exclusivo ni como contenido personal ya validado por el entrenador.`;
async function ask(profile, history, message) {
  if (!env('GEMINI_API_KEY')) throw new Error('gemini-not-configured');
  const configuredModel = text(env('JAB_AI_COACH_MODEL'), 100);
  // Gemini 2.5 Flash has been retired for this API project; transparently migrate stale config.
  const model = !configuredModel || configuredModel === 'gemini-2.5-flash'
    ? 'gemini-3.5-flash-lite'
    : configuredModel;
  const contents = [...history.slice(-20).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: message }] }];
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env('GEMINI_API_KEY'))}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ systemInstruction:{parts:[{text:systemPrompt(profile)}]}, contents, generationConfig:{temperature:0.65, maxOutputTokens:5000} }) });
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
