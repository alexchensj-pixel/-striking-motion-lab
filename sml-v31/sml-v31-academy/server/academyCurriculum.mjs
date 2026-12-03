// MI SML Academy · currículo por deporte y nivel (inicial, intermedio, avanzado).
// Cada nivel declara qué debe saber, comprender, ejecutar y demostrar el alumno, y enlaza lecciones, ejercicios y conocimiento.
// `planned` lista contenidos que todavía NO existen: el coach y el generador no deben tratarlos como disponibles.
import { LEVELS, SPORTS, SPORT_NAMES, LEVEL_NAMES } from './trainingTaxonomy.mjs';
import { EXERCISES } from './trainingLibrary.mjs';
import { KNOWLEDGE } from './academyKnowledge.mjs';

const LESSONS = {
  boxeo: {
    inicial: ['La guardia', 'Los desplazamientos', 'Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)', 'Bloqueo con la guardia', 'Sincronización de apoyos y rotación', 'Rutina técnica en solitario'],
    intermedio: ['Esquivas: slip y cabeceo', 'Paradas y control de distancia', 'Defender y contraatacar'],
    avanzado: ['Transferencia de fuerza y escalera avanzada'],
  },
  'muay-thai': {
    inicial: ['La guardia', 'Los desplazamientos', 'Jab (puño adelantado)', 'Cross (directo trasero)', 'Bloqueo con la guardia', 'Low kick (patada baja)', 'Frontales / Teep', 'Movilidad de cadera para patear', 'Rutina técnica en solitario'],
    intermedio: ['Crochet (hook)', 'Middle kick (patada media)', 'Rodillas', 'Sincronización de apoyos y rotación', 'Esquivas: slip y cabeceo', 'Paradas y control de distancia', 'Defensa de patadas', 'Defender y contraatacar'],
    avanzado: ['Transferencia de fuerza y escalera avanzada'],
  },
  k1: {
    inicial: ['La guardia', 'Los desplazamientos', 'Jab (puño adelantado)', 'Cross (directo trasero)', 'Crochet (hook)', 'Bloqueo con la guardia', 'Low kick (patada baja)', 'Frontales / Teep', 'Movilidad de cadera para patear', 'Rutina técnica en solitario'],
    intermedio: ['Middle kick (patada media)', 'Rodillas', 'Sincronización de apoyos y rotación', 'Esquivas: slip y cabeceo', 'Paradas y control de distancia', 'Defensa de patadas', 'Defender y contraatacar'],
    avanzado: ['Transferencia de fuerza y escalera avanzada'],
  },
};

// Contenidos que el currículo necesita pero aún no están escritos como lección.
const PLANNED = {
  boxeo: { inicial: [], intermedio: ['Uppercut (gancho al cuerpo y a la cabeza)', 'Combinaciones de 4 a 6 golpes'], avanzado: ['Táctica de boxeo: distancia, ángulos y lectura del rival', 'Preparación competitiva'] },
  'muay-thai': { inicial: [], intermedio: ['Combinaciones de puños y piernas', 'Codos (introducción)'], avanzado: ['Clinch', 'Codos aplicados', 'Táctica de Muay Thai', 'Preparación competitiva'] },
  k1: { inicial: [], intermedio: ['Combinaciones de puños y piernas', 'Uppercut (gancho al cuerpo y a la cabeza)'], avanzado: ['Clinch limitado y salidas', 'Táctica de K-1', 'Preparación competitiva'] },
};

const COMPETENCIES = {
  inicial: {
    saber: ['Qué armas permite tu deporte y cuáles no.', 'Para qué sirve el calentamiento y cuándo parar un entrenamiento.'],
    comprender: ['Por qué la fuerza del golpe viene del suelo y la cadera y no solo del brazo.', 'Por qué cada técnica termina volviendo a la guardia.'],
    ejecutar: ['Mantener guardia y base durante tres rounds de sombra.', 'Ejecutar jab y cross con rotación y regreso a la guardia.', 'Completar un calentamiento y una vuelta a la calma sin ayuda.'],
    demostrar: ['Superar el examen teórico inicial.', 'Registrar sesiones de entrenamiento durante varias semanas.'],
  },
  intermedio: {
    saber: ['La diferencia entre bloquear y desviar, y cuándo usar cada una.', 'Qué es el RPE y cómo progresar sin lesionarse.'],
    comprender: ['Cómo las distancias determinan qué armas usar.', 'Por qué el contraataque empieza por defender y recuperar la base.'],
    ejecutar: ['Defender con bloqueo, esquiva y parada y recuperar la base.', 'Encadenar combinaciones de 3 a 4 golpes con la guardia cerrada.', 'Completar rounds de saco y trabajo físico manteniendo la técnica.'],
    demostrar: ['Superar el examen teórico intermedio.', 'Aplicar defensa y respuesta con un compañero a contacto ligero (requiere compañero).'],
  },
  avanzado: {
    saber: ['Cómo se organiza una sesión de rounds y cómo regular el esfuerzo.', 'Qué se necesita para el trabajo con contacto y por qué requiere supervisión.'],
    comprender: ['Cómo leer patrones del rival y elegir una decisión táctica.', 'Cómo la fatiga degrada la técnica y cómo gestionarla.'],
    ejecutar: ['Aplicar un plan táctico distinto en cada bloque de sombra.', 'Mantener la técnica en varios rounds de acondicionamiento.', 'Cambiar de ritmo sin perder equilibrio ni guardia.'],
    demostrar: ['Superar el examen teórico avanzado.', 'Respetar la tarea y la intensidad en trabajo condicionado con compañero (requiere compañero y supervisión).'],
  },
};

// Competencias que no se pueden demostrar en solitario.
const PARTNER_COMPETENCIES = {
  inicial: ['Mantener la distancia con un compañero sin contacto.'],
  intermedio: ['Defender y responder ante ataques lentos de un compañero a contacto ligero.'],
  avanzado: ['Respetar la tarea y la intensidad acordadas en trabajo condicionado con compañero, con un entrenador presente.'],
};

export const LEVEL_REQUIREMENTS = Object.freeze({
  inicial: Object.freeze({ minSessions: 6, theoryMin: 0.75 }),
  intermedio: Object.freeze({ minSessions: 10, theoryMin: 0.75 }),
  avanzado: Object.freeze({ minSessions: 12, theoryMin: 0.75 }),
});

const build = (sport, level) => Object.freeze({
  id: `${sport}-${level}`, sport, level,
  title: `${SPORT_NAMES[sport]} · ${LEVEL_NAMES[level]}`,
  competencies: COMPETENCIES[level],
  partnerCompetencies: PARTNER_COMPETENCIES[level],
  lessons: LESSONS[sport][level],
  planned: PLANNED[sport][level],
  exercises: EXERCISES.filter((e) => e.sports.includes(sport) && e.level === level).map((e) => e.id),
  knowledge: KNOWLEDGE.filter((e) => e.sports.includes(sport) && e.level === level).map((e) => e.id),
  assessment: `${sport}-${level}`,
  requirements: LEVEL_REQUIREMENTS[level],
});

export const CURRICULUM = Object.freeze(SPORTS.flatMap((sport) => LEVELS.map((level) => build(sport, level))));
export const getCurriculumLevel = (sport, level) => CURRICULUM.find((c) => c.sport === sport && c.level === level) || null;
export const getRoadmap = (sport) => CURRICULUM.filter((c) => c.sport === sport);

export function validateCurriculum({ lessonTitles = null } = {}) {
  const problems = []; const exerciseIds = new Set(EXERCISES.map((e) => e.id)); const knowledgeIds = new Set(KNOWLEDGE.map((e) => e.id));
  for (const c of CURRICULUM) {
    if (lessonTitles) for (const t of c.lessons) if (!lessonTitles.has(t)) problems.push(`${c.id}: lección inexistente «${t}»`);
    for (const id of c.exercises) if (!exerciseIds.has(id)) problems.push(`${c.id}: ejercicio inexistente ${id}`);
    for (const id of c.knowledge) if (!knowledgeIds.has(id)) problems.push(`${c.id}: conocimiento inexistente ${id}`);
    if (lessonTitles) for (const t of c.planned) if (lessonTitles.has(t)) problems.push(`${c.id}: «${t}» figura como pendiente pero ya existe`);
    if (!c.lessons.length && !c.planned.length) problems.push(`${c.id}: sin lecciones ni contenido previsto`);
  }
  // Una lección no debe aparecer dos veces en el itinerario de un mismo deporte.
  for (const sport of SPORTS) {
    const seen = new Map();
    for (const c of getRoadmap(sport)) for (const t of c.lessons) { if (seen.has(t)) problems.push(`${sport}: «${t}» repetida en ${seen.get(t)} y ${c.level}`); seen.set(t, c.level); }
  }
  // Los requisitos de lecciones de cada ejercicio no pueden pertenecer a un nivel posterior del itinerario.
  for (const c of CURRICULUM) for (const id of c.exercises) {
    const e = EXERCISES.find((x) => x.id === id);
    for (const t of e.prerequisites.lessons) {
      const owner = getRoadmap(c.sport).find((r) => r.lessons.includes(t));
      if (owner && LEVELS.indexOf(owner.level) > LEVELS.indexOf(c.level)) problems.push(`${c.id}: ${id} exige «${t}», que pertenece al nivel ${owner.level}`);
    }
  }
  return problems;
}
