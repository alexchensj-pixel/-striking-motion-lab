// MI SML Academy · niveles. Función pura que decide si un alumno cumple los criterios objetivos para superar un nivel.
import { LEVELS, LEVEL_NAMES } from './trainingTaxonomy.mjs';
import { getCurriculumLevel } from './academyCurriculum.mjs';
import { buildExam } from './academyAssessments.mjs';

// Entrada: { sport, level, completedLessons: string[], theory: { score } | null, practical: { checked: string[], confirmed: string[] },
//            sessionsLogged: number }
// `practical.checked`: rúbricas que el alumno marca como logradas. `practical.confirmed`: confirmadas por un entrenador.
export function evaluateLevel(input = {}) {
  const { sport, level } = input;
  const cur = getCurriculumLevel(sport, level);
  const exam = buildExam(sport, level);
  if (!cur || !exam) return null;
  const done = new Set(Array.isArray(input.completedLessons) ? input.completedLessons : []);
  const checked = new Set(input.practical?.checked || []); const confirmed = new Set(input.practical?.confirmed || []);
  const missingLessons = cur.lessons.filter((t) => !done.has(t));
  const theoryScore = typeof input.theory?.score === 'number' ? input.theory.score : null;
  const theoryPassed = theoryScore !== null && theoryScore >= cur.requirements.theoryMin;
  const solo = exam.practical.filter((i) => i.mode === 'solo');
  const partner = exam.practical.filter((i) => i.mode === 'companero');
  const supervised = exam.practical.filter((i) => i.mode === 'supervision');
  const missingSolo = solo.filter((i) => !checked.has(i.id)).map((i) => i.id);
  const missingPartner = partner.filter((i) => !checked.has(i.id)).map((i) => i.id);
  const pendingSupervision = supervised.filter((i) => !confirmed.has(i.id)).map((i) => i.id);
  const sessions = Math.max(0, Number(input.sessionsLogged) || 0);
  const sessionsOk = sessions >= cur.requirements.minSessions;
  const core = !missingLessons.length && theoryPassed && !missingSolo.length && !missingPartner.length && sessionsOk;
  const status = !core ? 'en-curso' : pendingSupervision.length ? 'superado-provisional' : 'superado';
  const next = [];
  if (missingLessons.length) next.push(`Completa las lecciones: ${missingLessons.join(', ')}.`);
  if (!theoryPassed) next.push(theoryScore === null ? 'Haz el examen teórico del nivel.' : `Repite el examen teórico (mínimo ${Math.round(cur.requirements.theoryMin * 100)} %).`);
  if (missingSolo.length) next.push('Completa y marca las rúbricas prácticas que puedes hacer en solitario.');
  if (missingPartner.length) next.push('Practica con un compañero y marca las rúbricas que requieren otra persona.');
  if (!sessionsOk) next.push(`Registra al menos ${cur.requirements.minSessions} sesiones (llevas ${sessions}).`);
  if (core && pendingSupervision.length) next.push('Falta la confirmación de un entrenador en las competencias con contacto o supervisión.');
  return {
    sport, level, levelName: LEVEL_NAMES[level], status,
    lessons: { done: cur.lessons.length - missingLessons.length, total: cur.lessons.length, missing: missingLessons },
    theory: { score: theoryScore, required: cur.requirements.theoryMin, passed: theoryPassed },
    practical: { solo: { done: solo.length - missingSolo.length, total: solo.length }, companero: { done: partner.length - missingPartner.length, total: partner.length }, pendingSupervision },
    sessions: { logged: sessions, required: cur.requirements.minSessions, ok: sessionsOk },
    planned: cur.planned, partnerCompetencies: cur.partnerCompetencies, nextSteps: next,
  };
}

// Primer nivel del itinerario que todavía no está superado (o el último si todos lo están).
export function currentLevel(perLevelInputs = {}) {
  for (const level of LEVELS) {
    const result = evaluateLevel(perLevelInputs[level] || {});
    if (!result || result.status === 'en-curso' || result.status === 'superado-provisional') return level;
  }
  return LEVELS[LEVELS.length - 1];
}
