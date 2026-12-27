import { MODULES } from './academyContent.mjs';
import { mencionadas } from './academyBusca.mjs';

const TRAINER_CUES = [
  {
    id: 'ventana-imaginaria-golpes-rectos',
    title: 'La ventana imaginaria',
    discipline: 'Boxeo',
    level: 'Principiante',
    topic: 'trayectoria de golpes rectos y control de la apertura de los codos',
    cue: 'Imagínate una ventana recuadrada a la altura de tu mentón; saca los golpes dentro de ese agujero.',
    explanation: 'El alumno solo necesita imaginar esa ventana. Si abre demasiado los codos, sus brazos chocarían con los laterales del marco imaginario. La referencia espacial orienta la trayectoria sin pedirle que piense por separado en cada articulación.',
    provenance: 'Consigna explicada directamente por el entrenador de MI SML.',
  },
];

const normalize = (value) => String(value || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9ñ ]/g, ' ')
  .split(/\s+/).filter((word) => word.length > 2);

function lessonText(lesson) {
  return [lesson.title, lesson.short, lesson.objective, lesson.foundation,
    lesson.steps?.map((step) => `${step.title}: ${step.text}`),
    lesson.commonErrors?.map((item) => `${item.error} ${item.correction}`),
    lesson.rule, lesson.check, lesson.test, lesson.key]
    .flat(Infinity).filter(Boolean).join(' ');
}

const LESSONS = MODULES.flatMap((module) => (module.lessons || []).map((lesson) => ({
  id: lesson.id,
  module: module.title,
  title: lesson.title,
  short: lesson.short,
  objective: lesson.objective,
  foundation: lesson.foundation || [],
  steps: lesson.steps || [],
  commonErrors: lesson.commonErrors || [],
  rule: lesson.rule || '',
  check: lesson.check || [],
  test: lesson.test || '',
  key: lesson.key || '',
  tokens: new Set(normalize(lessonText(lesson))),
})));

function scoreLesson(queryTokens, lesson) {
  let score = 0;
  for (const token of queryTokens) if (lesson.tokens.has(token)) score += 1;
  const titleTokens = normalize(lesson.title);
  for (const token of queryTokens) if (titleTokens.includes(token)) score += 2;
  return score;
}

function formatLesson(lesson) {
  const lines = [`LECCIÓN: ${lesson.title}`, `Objetivo: ${lesson.objective || 'No especificado.'}`];
  if (lesson.foundation.length) lines.push(`Fundamentos: ${lesson.foundation.join(' ')}`);
  if (lesson.steps.length) lines.push(`Pasos: ${lesson.steps.map((step) => `${step.title}: ${step.text}`).join(' | ')}`);
  if (lesson.commonErrors.length) lines.push(`Errores y correcciones: ${lesson.commonErrors.map((item) => `${item.error} → ${item.correction}`).join(' | ')}`);
  if (lesson.rule) lines.push(`Regla: ${lesson.rule}`);
  if (lesson.check.length) lines.push(`Comprobaciones: ${lesson.check.join(' | ')}`);
  if (lesson.test) lines.push(`Prueba: ${lesson.test}`);
  if (lesson.key) lines.push(`Idea clave: ${lesson.key}`);
  return lines.join('\n');
}

export function retrieveAcademyKnowledge(query, limit = 3) {
  const queryTokens = [...new Set(normalize(query))];
  const nombradas = mencionadas(query); // «patada baja» es el low kick: su lección va la primera
  const extra = (id) => { const sitio = nombradas.indexOf(id); return sitio < 0 ? 0 : Math.max(10, 30 - 5 * sitio); };
  const matches = LESSONS.map((lesson) => ({ lesson, score: scoreLesson(queryTokens, lesson) + extra(lesson.id) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(4, limit)));
  const sections = matches.map(({ lesson }) => formatLesson(lesson));
  const cueTokens = new Set(normalize(query));
  if (['jab', 'cross', 'directo', 'golpe', 'golpes', 'codo', 'codos', 'recto', 'rectos', 'guardia'].some((word) => cueTokens.has(word))) {
    for (const cue of TRAINER_CUES) sections.push(`CONSIGNA PROPIA DEL ENTRENADOR: ${cue.title}\nConsigna literal: «${cue.cue}»\nExplicación: ${cue.explanation}\nProcedencia: ${cue.provenance}`);
  }
  return sections.join('\n\n').slice(0, 10500);
}
