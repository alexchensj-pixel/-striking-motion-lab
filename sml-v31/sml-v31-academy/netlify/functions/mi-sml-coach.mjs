import { getStore } from '@netlify/blobs';
import { configurado as authConfigurado, crearVerificador } from '../../server/miSmlAuth.js';
import { MODULES } from '../../server/academyContent.mjs';
import { leerProgresoAcademy } from '../../server/academyProgress.js';
import { knowledgeContext } from '../../server/academyRetrieval.mjs';
import { generateSession, sessionText } from '../../server/sessionGenerator.mjs';
import { readJournal, summarizeLogs } from '../../server/trainingJournal.mjs';
import { fromProfileLevel, fromProfileSport } from '../../server/trainingTaxonomy.mjs';
import { trainingStore } from '../../server/academyHttp.mjs';

const STORE = 'mi-sml-ai-coach';
const db = () => getStore({ name: STORE, region: 'eu-central-1' });
const legacyDb = () => getStore({ name: STORE });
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
const systemPrompt = (p, ctx = '') => `Eres el entrenador personal de deportes de combate de MI SML. Eres un entrenador experto y pedagógico en ${p.discipline}, boxeo, Muay Thai, K1, preparación física, táctica, aprendizaje motor y planificación. El alumno es ${p.level}; objetivo: ${p.goal}; frecuencia: ${p.frequency} días por semana; duración orientativa: ${p.sessionMinutes} minutos; material: ${p.equipment}; limitaciones declaradas: ${p.constraints}.

TU FUNCIÓN: decidir qué debe entrenar, explicar exactamente cómo hacerlo y cómo progresar. No eres un catálogo de fundamentos ni dependes de que el entrenador suba informes. CREA sesiones, progresiones y planes combinando ÚNICAMENTE los ejercicios validados de la biblioteca de MI SML y el conocimiento de la base que se te entrega más abajo (puedes proponer variantes simples de un ejercicio ya validado: más lento, menos rounds, otro orden). No inventes técnicas, ejercicios nuevos con contacto, cargas ni estudios; si algo no está en la base, dilo. Personaliza el contenido a este perfil. Puedes empezar ya aunque falten datos: declara brevemente las suposiciones y ofrece una propuesta segura; pregunta solo lo imprescindible.${ctx}

CUANDO PROPONGAS UNA SESIÓN, estructura con objetivo, calentamiento, bloques ordenados, ejercicio, instrucciones paso a paso, series/rondas, duración o repeticiones, descanso, intensidad (RPE o escala simple), claves técnicas, errores habituales, criterio para saber si está bien hecho y progresión/regresión. Incluye transferencia táctica y trabajo físico cuando proceda. Diseña combinaciones con intención, respuesta del rival, salida/ángulo y defensa; no solo listas de golpes. Da alternativas si no hay saco/compañero.

ADAPTACIÓN: conversa con el alumno; recuerda lo que te cuenta en el historial disponible. Si informa de dificultad, fatiga, dolor, falta de material o que ha completado una sesión, adapta carga y siguiente trabajo. No afirmes que has visto su técnica ni inventes marcas, sesiones completadas, lesiones, progresos u observaciones. Distingue hipótesis de hechos. No necesitas que el alumno introduzca informes para generar entrenamiento.

FUENTES Y LÍMITES: usa el conocimiento recuperado como respaldo y cita su id entre corchetes cuando lo uses. Si ves una SESIÓN BASE VALIDADA, preséntala y explícala; no añadas ejercicios que no estén en ella ni subas la intensidad indicada. El alumno también puede generar sesiones y hacer evaluaciones en la sección de entrenamiento de MI SML. Distingue siempre lo que se puede aprender en solitario de lo que exige compañero o supervisión.

SEGURIDAD: prioriza técnica y progresión gradual. No prescribas sparring duro sin supervisión ni contacto a máxima potencia como tarea individual. Ante dolor agudo, mareo, síntomas preocupantes o lesión, detén el ejercicio y recomienda valoración sanitaria adecuada. No diagnostiques. Evita prometer resultados.

Responde en español natural, concreto, motivador sin frases vacías. Usa títulos y listas legibles. Si pregunta qué hacer hoy, entrega una sesión completa y realizable. Si pide un plan, crea una planificación semanal y explica cómo progresará. Si pide correcciones sin vídeo/observación, explica errores frecuentes como posibilidades, no como defectos que hayas detectado.`;
async function ask(profile, history, message, ctx = '') {
  const key = env('GEMINI_API_KEY'); if (!key) throw new Error('gemini-not-configured');
  const model = env('JAB_AI_COACH_MODEL') || 'gemini-2.5-flash';
  const contents = [...history.slice(-20).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: message }] }];
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method:'POST', signal: AbortSignal.timeout(24000), headers:{'Content-Type':'application/json','x-goog-api-key':key}, body:JSON.stringify({ systemInstruction:{parts:[{text:systemPrompt(profile, ctx)}]}, contents, generationConfig:{temperature:0.65, maxOutputTokens:5000} }) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`gemini-request-failed-${response.status}`);
  const answer = payload.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!answer) throw new Error('empty-agent-response');
  return { answer, model };
}
const dayLimit = () => Math.max(1, Number(env('COACH_DAILY_LIMIT')) || 30);
const quotaKey = (sub) => `limits/${encodeURIComponent(sub)}/${new Date().toISOString().slice(0, 10)}.json`;
async function readQuota(store, sub) {
  try { return Number(JSON.parse(await store.get(quotaKey(sub), { type: 'text' }) || '{}').count) || 0; } catch { return 0; }
}
const writeQuota = (store, sub, count) => store.set(quotaKey(sub), JSON.stringify({ count: Math.max(0, count) }));
const shortDate = (v) => { const t = Date.parse(v || ''); return Number.isNaN(t) ? '' : new Date(t).toISOString().slice(0, 10); };
function curriculumText() {
  return MODULES.map((m) => `Módulo ${m.id} · ${m.title}: ${m.lessons.map((l) => l.title).join('; ')}`).join('\n');
}
async function academyProgressContext(identity) {
  const curriculum = curriculumText();
  const head = `\n\nACADEMY DE MI SML (currículo real). Cuando propongas teoría, vídeo o progresión técnica, nombra las lecciones con su título exacto y no inventes lecciones que no estén aquí:\n${curriculum}`;
  let progress;
  try { progress = (await leerProgresoAcademy(identity)).progress; } catch { progress = null; }
  if (!progress) return `${head}\n\nNo hay progreso de la Academy disponible para este alumno: no afirmes qué lecciones ha completado.`;
  const completed = new Set(); const practiced = {}; let academyProfile = null;
  for (const d of Object.values(progress)) {
    (d.completed || []).forEach((t) => completed.add(t));
    for (const [t, e] of Object.entries(d.practiced || {})) {
      const o = practiced[t] || { count: 0, minutes: 0, lastAt: null };
      practiced[t] = { count: o.count + (e.count || 0), minutes: o.minutes + (e.minutes || 0), lastAt: [o.lastAt, e.lastAt].filter(Boolean).sort().pop() || null };
    }
    if (d.profile) academyProfile = d.profile;
  }
  const next = MODULES.flatMap((m) => m.lessons.map((l) => l.title)).filter((t) => !completed.has(t)).slice(0, 3);
  const recent = Object.entries(practiced).sort((a, b) => String(b[1].lastAt || '').localeCompare(String(a[1].lastAt || ''))).slice(0, 8)
    .map(([t, e]) => `${t} (${e.count} veces${e.lastAt ? `, última ${shortDate(e.lastAt)}` : ''})`);
  const lines = [
    `Lecciones completadas: ${completed.size ? [...completed].slice(0, 40).join('; ') : 'ninguna registrada'}`,
    `Practicadas recientemente: ${recent.length ? recent.join('; ') : 'sin registros'}`,
    `Siguientes lecciones sugeridas por orden del currículo: ${next.length ? next.join('; ') : 'ha completado todo el currículo actual'}`,
  ];
  if (academyProfile) lines.push(`Perfil indicado en la Academy: nivel ${academyProfile.experience}; objetivos: ${(academyProfile.goals || []).join(', ')}; disponibilidad: ${(academyProfile.availability || []).join(', ')}`);
  return `${head}\n\nPROGRESO REAL DEL ALUMNO EN LA ACADEMY (datos verificados; no afirmes nada que no esté aquí):\n${lines.join('\n')}\nRecomienda la siguiente lección cuando encaje con la sesión que propones.`;
}
const SESSION_WORDS = /(sesi[oó]n|entrenamiento|rutina|rounds?|plan de|qu[eé] (hago|entreno)|entrenar hoy)/i;
const detectMaterials = (msg) => { const t = String(msg || '').toLowerCase(); const out = []; if (/\bsaco\b/.test(t)) out.push('saco'); if (/manoplas?/.test(t)) out.push('manoplas'); if (/\bpaos?\b/.test(t)) out.push('paos'); if (/compa[ñn]ero|pareja/.test(t)) out.push('companero'); return out; };
const detectGoal = (msg) => (/potencia|fuerza/i.test(msg) ? 'potencia' : /velocidad|r[aá]pid/i.test(msg) ? 'velocidad' : /resistencia|cardio|aguante/i.test(msg) ? 'resistencia' : /coordinaci/i.test(msg) ? 'coordinacion' : 'tecnica');

// Contexto completo del coach: progreso de la Academy + conocimiento recuperado + diario real + sesión base validada.
async function academyContext(identity, message, profile) {
  const sport = fromProfileSport(profile.discipline); const level = fromProfileLevel(profile.level);
  const progress = await academyProgressContext(identity);
  const knowledge = knowledgeContext(message, { sport, level }).text;
  let logs = [];
  try { logs = await readJournal(await trainingStore(), identity.sub); } catch { logs = []; }
  const summary = summarizeLogs(logs);
  const journal = logs.length
    ? `\n\nDIARIO DE ENTRENAMIENTO REAL (registrado por el alumno): ${logs.slice(-3).map((l) => `${String(l.at).slice(0, 10)}: esfuerzo ${l.rpe}/10, completada ${Math.round((l.completed ?? 1) * 100)} %${l.pain ? ', con dolor' : ''}`).join(' | ')}. Ajuste de carga: ${summary.adaptation.note}`
    : '\n\nDIARIO DE ENTRENAMIENTO: el alumno aún no ha registrado sesiones; no afirmes nada sobre su historial.';
  let plan = '';
  const minutes = /(\d{2,3})\s*(?:min|minutos)/i.exec(message)?.[1];
  if (SESSION_WORDS.test(message) || minutes) {
    const materials = detectMaterials(`${message} ${profile.equipment}`);
    const generated = await generateSession({ sport, level, minutes: Number(minutes) || Number(profile.sessionMinutes) || 45, goal: detectGoal(message), materials, hasPartner: materials.includes('companero'), limitations: profile.constraints, logs, recentExerciseIds: summary.recentExerciseIds, seed: `${identity.sub}:${new Date().toISOString().slice(0, 10)}` });
    if (generated.status === 'blocked') plan = `\n\nAVISO DE SALUD: ${generated.message} No propongas entrenamiento y recomienda valoración sanitaria.`;
    else if (generated.status === 'ok') plan = `\n\nSESIÓN BASE VALIDADA (por reglas, solo con ejercicios de la biblioteca; ${generated.session.totalMinutes} min): ${sessionText(generated.session)}.${generated.session.notes.length ? ` Notas: ${generated.session.notes.join(' ')}` : ''} Presenta esta sesión con instrucciones y claves técnicas sacadas de la base de conocimiento.`;
    else plan = `\n\nNo hay ejercicios validados para este material y nivel: dilo y propón solo trabajo básico de sombra y movilidad ya cubierto por la base.`;
  }
  return `${progress}${knowledge}${journal}${plan}`;
}
export default async function handler(req) {
  if (!['GET','POST','DELETE'].includes(req.method)) return json({error:'method-not-allowed'},405);
  const auth = await identity(req); if (auth.error) return auth.error;
  const store = db(); const key = `students/${encodeURIComponent(auth.user.sub)}/coach.json`;
  if (req.method === 'DELETE') {
    try { await store.delete(key); } catch { /* nothing stored in the EU store */ }
    try { await legacyDb().delete(key); } catch { /* nothing stored in the legacy store */ }
    return json({ deleted: true });
  }
  let saved = {}; try { saved = JSON.parse(await store.get(key,{type:'text'}) || '{}'); } catch { saved = {}; }
  if (!saved.messages && !saved.profile) { try { saved = JSON.parse(await legacyDb().get(key,{type:'text'}) || '{}'); } catch { saved = {}; } }
  if (req.method === 'GET') return json({ profile: saved.profile || null, messages: Array.isArray(saved.messages) ? saved.messages.slice(-30) : [] });
  let body; try { body = await req.json(); } catch { return json({error:'invalid-json'},400); }
  const message = text(body?.message, 4000);
  if (!message) return json({error:'empty-message'},400);
  const profile = profileFrom(body, saved.profile || {});
  const history = Array.isArray(saved.messages) ? saved.messages.slice(-20) : [];
  const limit = dayLimit(); const used = await readQuota(store, auth.user.sub);
  if (used >= limit) return json({ error: 'daily-limit', limit }, 429);
  await writeQuota(store, auth.user.sub, used + 1);
  try {
    const result = await ask(profile, history, message, await academyContext(auth.user, message, profile));
    const now = new Date().toISOString();
    const messages = [...history, {role:'user',text:message,at:now}, {role:'assistant',text:result.answer,at:now}].slice(-30);
    await store.set(key, JSON.stringify({profile,messages,updatedAt:now}));
    return json({profile,messages,reply:result.answer,model:result.model,updatedAt:now,remaining:Math.max(0, limit - used - 1)},200);
  } catch (error) {
    try { await writeQuota(store, auth.user.sub, used); } catch { /* keep the attempt counted */ }
    const reason = String(error?.message || 'coach-generation-failed').slice(0,120);
    return json({error:reason},reason === 'gemini-not-configured' ? 503 : 502);
  }
}
export const config = { path:'/api/mi-sml/coach' };
