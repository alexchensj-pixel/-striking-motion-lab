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

const MAXIMO = 10500; // letras que se le pasan en cada pregunta

// Palabras de la pregunta que están en todas las lecciones y no dicen cuál es: «¿para qué sirve…?», «¿cuándo se usa…?».
const VACIAS = new Set('que para como cuando con los las del una uno por sin mas muy sirve hace hago uso usa puedo hay esta este'.split(' '));
const normalize = (value) => String(value || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9ñ ]/g, ' ')
  .split(/\s+/).filter((word) => word.length > 2 && !VACIAS.has(word));

// Las palabras por las que se encuentra una lección: lo que explica, no los consejos de práctica.
function lessonText(lesson) {
  return [lesson.title, lesson.short, lesson.objective, lesson.que, lesson.para,
    lesson.steps?.map((step) => `${step.title}: ${step.text}`),
    lesson.commonErrors?.map((item) => `${item.error} ${item.correction}`),
    lesson.check, lesson.test, lesson.key]
    .flat(Infinity).filter(Boolean).join(' ');
}

const LESSONS = MODULES.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, tokens: new Set(normalize(lessonText(lesson))) })));

function scoreLesson(queryTokens, lesson) {
  let score = 0;
  for (const token of queryTokens) if (lesson.tokens.has(token)) score += 1;
  const titleTokens = normalize(lesson.title);
  for (const token of queryTokens) if (titleTokens.includes(token)) score += 2;
  return score;
}

// La primera lección va entera; las demás, solo con lo que hace falta para relacionarlas.
function formatLesson(lesson, entera) {
  const lines = [`LECCIÓN: ${lesson.title}`, `Objetivo: ${lesson.objective}`];
  const pon = (rotulo, valor) => { const texto = [valor].flat().filter(Boolean).join(' '); if (texto) lines.push(`${rotulo}: ${texto}`); };
  pon('Qué es', lesson.que);
  if (entera) { pon('Para qué sirve', lesson.para); pon('Cuándo se usa', lesson.cuando); pon('Cuándo no', lesson.cuandoNo); pon('Antes de practicar', lesson.antes); }
  pon('Pasos', lesson.steps.map((step) => `${step.title}: ${step.text}`).join(' | '));
  pon('Errores y correcciones', (lesson.commonErrors || []).map((item) => `${item.error} ${entera ? `${item.porque} ` : ''}→ ${item.correction}`).join(' | '));
  for (const { error, ejercicio: e } of (entera && lesson.commonErrors) || []) if (e) pon('Ejercicio para corregirlo', `«${error}» ${e.title}. ${e.explica} ${e.steps.map((step) => `${step.title}: ${step.text}`).join(' ')} Después, sin pared: ${e.despues}`);
  if (entera) { pon('Cómo reconocer el momento', lesson.momento); pon('Comprobaciones', lesson.check.join(' | ')); pon('Prueba', lesson.test); }
  pon('Idea clave', lesson.key);
  return lines.join('\n');
}

export function retrieveAcademyKnowledge(query, limit = 3) {
  const queryTokens = [...new Set(normalize(query))];
  const nombradas = mencionadas(query); // «patada baja» es el low kick: su lección va la primera
  if (!nombradas.length && /\bcodos?\b/i.test(query) && /\bab(r|ie)/i.test(query)) nombradas.push('jab', 'cross'); // «abro los codos al pegar»: se corrige en los dos rectos
  const extra = (id) => { const sitio = nombradas.indexOf(id); return sitio < 0 ? 0 : Math.max(10, 30 - 5 * sitio); };
  // Si la pregunta dice el nombre de la lección entero («combo 2», «codo en giro»), es esa, aunque nombre también otros golpes.
  const llano = (t) => ` ${String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim()} `, pregunta = llano(query);
  const porNombre = (l) => (pregunta.includes(llano(l.title)) || (l.grupo && pregunta.includes(llano(l.nombre))) ? 60 : 0);
  const matches = LESSONS.map((lesson) => ({ lesson, score: scoreLesson(queryTokens, lesson) + extra(lesson.id) + porNombre(lesson) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(4, limit)));
  const sections = matches.map(({ lesson }, i) => formatLesson(lesson, i === 0));
  const cues = [];
  const cueTokens = new Set(normalize(query));
  if (['jab', 'cross', 'directo', 'golpe', 'golpes', 'codo', 'codos', 'recto', 'rectos', 'guardia'].some((word) => cueTokens.has(word))) {
    for (const cue of TRAINER_CUES) cues.push(`CONSIGNA PROPIA DEL ENTRENADOR: ${cue.title}\nConsigna literal: «${cue.cue}»\nExplicación: ${cue.explanation}\nProcedencia: ${cue.provenance}`);
  }
  // La consigna del entrenador siempre cabe: si no hay sitio para todo, se queda fuera la lección menos parecida, entera.
  const largo = (partes) => partes.join('\n\n').length;
  while (sections.length > 1 && largo([...sections, ...cues]) > MAXIMO) sections.pop();
  return [...sections, ...cues].join('\n\n').slice(0, MAXIMO);
}
