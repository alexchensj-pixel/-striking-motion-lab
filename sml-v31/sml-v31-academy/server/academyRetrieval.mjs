// MI SML Academy · recuperación de conocimiento para el coach (búsqueda léxica, sin dependencias externas).
// Reúne tres fuentes: la base de conocimiento, las lecciones de la Academy y la biblioteca de entrenamiento.
import { KNOWLEDGE } from './academyKnowledge.mjs';
import { EXERCISES } from './trainingLibrary.mjs';
import { MODULES } from './academyContent.mjs';
import { levelIndex } from './trainingTaxonomy.mjs';

const STOPWORDS = new Set(['para', 'como', 'cual', 'cuales', 'que', 'por', 'porque', 'con', 'sin', 'una', 'uno', 'unos', 'unas', 'los', 'las', 'del', 'mas', 'muy', 'mis', 'tengo', 'tiene', 'puedo', 'debo', 'debería', 'deberia', 'hacer', 'hago', 'esta', 'este', 'esto', 'son', 'ser', 'hay', 'pero', 'cuando', 'donde', 'sobre', 'entre', 'desde', 'hasta']);
// Sinónimos habituales del alumno → términos de la base.
const SYNONYMS = { directo: ['cross'], gancho: ['crochet', 'hook'], hook: ['crochet'], frontal: ['teep'], desviar: ['parada'], desvio: ['parada'], bloquear: ['bloqueo'], esquivar: ['esquiva', 'slip'], cansancio: ['fatiga'], cansado: ['fatiga'], aguante: ['resistencia'], fuerza: ['potencia'], pegar: ['golpear'], golpe: ['golpear'], equilibrio: ['equilibrio', 'base'], lesion: ['sobrecarga'], dolor: ['parar'], mareo: ['parar'], sparring: ['contacto'], pareja: ['compañero'] };

const normalize = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stem = (t) => (t.length > 5 ? t.slice(0, 5) : t);
export function tokens(text) {
  const out = [];
  for (const raw of normalize(text).split(/[^a-z0-9ñ]+/)) {
    if (raw.length < 3 || STOPWORDS.has(raw)) continue;
    out.push(stem(raw));
    for (const syn of SYNONYMS[raw] || []) out.push(stem(normalize(syn)));
  }
  return out;
}

const lessonDocs = MODULES.flatMap((m) => m.lessons.map((l) => ({
  kind: 'lesson', id: `leccion:${l.title}`, title: l.title, sports: null, level: null,
  head: `${l.title} ${l.short || ''}`,
  body: [l.objective, ...(l.foundation || []), ...(l.steps || []).map((s) => `${s.title}: ${s.text}`), ...(l.commonErrors || []).map((e) => `Error: ${e.error} Corrección: ${e.correction}`), l.key].filter(Boolean).join(' '),
  summary: l.objective || l.short || '',
})));
const knowledgeDocs = KNOWLEDGE.map((k) => ({
  kind: 'knowledge', id: k.id, title: k.title, sports: k.sports, level: k.level, confidence: k.confidence,
  head: `${k.title} ${k.topic}`, body: [k.summary, ...k.keyPoints, ...k.cautions].join(' '), summary: k.summary, keyPoints: k.keyPoints, cautions: k.cautions,
}));
const exerciseDocs = EXERCISES.map((e) => ({
  kind: 'exercise', id: e.id, title: e.title, sports: e.sports, level: e.level,
  head: `${e.title} ${e.category} ${e.goals.join(' ')} ${e.materials.join(' ')}`, body: [e.objective, e.technique, ...e.errors, e.feel].join(' '), summary: e.objective, exercise: e,
}));
const INDEX = [...knowledgeDocs, ...lessonDocs, ...exerciseDocs].map((d) => ({ ...d, headTokens: new Set(tokens(d.head)), bodyTokens: new Set(tokens(d.body)) }));

// Devuelve los documentos más relevantes para la consulta, filtrados por deporte y nivel del alumno.
export function retrieve(query, { sport = null, level = null, limit = 5 } = {}) {
  const q = [...new Set(tokens(query))];
  if (!q.length) return [];
  const maxLevel = level ? levelIndex(level) : null;
  const scored = [];
  for (const d of INDEX) {
    if (sport && d.sports && !d.sports.includes(sport)) continue;
    if (d.kind === 'exercise' && maxLevel !== null && levelIndex(d.level) > maxLevel) continue;
    let s = 0;
    for (const t of q) { if (d.headTokens.has(t)) s += 4; else if (d.bodyTokens.has(t)) s += 1; }
    if (s > 0) scored.push({ d, s: s + (d.kind === 'knowledge' ? 1.5 : d.kind === 'lesson' ? 0.5 : 0) });
  }
  return scored.sort((a, b) => b.s - a.s || a.d.id.localeCompare(b.d.id)).slice(0, limit).map(({ d, s }) => ({ ...d, score: s }));
}

const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

// Bloque de texto para el prompt del coach: solo contenido validado, con el nivel de respaldo de cada entrada.
export function knowledgeContext(query, { sport = null, level = null, limit = 5, maxChars = 3600 } = {}) {
  const hits = retrieve(query, { sport, level, limit });
  if (!hits.length) return { hits, text: '\n\nBASE DE CONOCIMIENTO: no hay entradas relevantes para esta pregunta. Responde solo con principios generales y prudentes, di claramente que la base no lo cubre y no inventes técnicas, cifras ni estudios.' };
  const lines = hits.map((h) => {
    if (h.kind === 'knowledge') return `- [${h.id}] ${h.title} (respaldo: ${h.confidence}). ${clip(h.summary, 420)} Puntos clave: ${h.keyPoints.slice(0, 4).join(' | ')}${h.cautions.length ? ` Cautelas: ${h.cautions.join(' | ')}` : ''}`;
    if (h.kind === 'lesson') return `- [${h.id}] Lección de la Academy «${h.title}». ${clip(h.summary, 300)}`;
    return `- [${h.id}] Ejercicio «${h.title}»: ${clip(h.summary, 200)} (${h.exercise.kind}, ${Math.round(h.exercise.durationSec / 60 * 10) / 10} min, nivel ${h.level})`;
  });
  let text = `\n\nBASE DE CONOCIMIENTO RECUPERADA (única fuente técnica que puedes presentar como respaldo; cita el id entre corchetes cuando la uses):\n${lines.join('\n')}\nSi la pregunta no queda cubierta por estas entradas, dilo y distingue claramente entre lo que respalda la base y lo que es una recomendación general o una hipótesis.`;
  if (text.length > maxChars) text = `${text.slice(0, maxChars - 1).trimEnd()}…`;
  return { hits, text };
}
