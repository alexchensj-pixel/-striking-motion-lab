// MI SML Academy · evaluaciones. Teoría: banco de preguntas corregido SIEMPRE en servidor. Práctica: rúbricas (autoevaluación hoy;
// la cámara y el entrenador podrán confirmarlas después). Lo que exige compañero o supervisión se marca en `mode`.
import { createHash } from 'node:crypto';
import { LEVELS, SPORTS } from './trainingTaxonomy.mjs';
import { LEVEL_REQUIREMENTS } from './academyCurriculum.mjs';

const ALL = SPORTS;
const KICK = ['muay-thai', 'k1'];
// La opción CORRECTA va siempre en primer lugar en el código fuente; al servir el examen se mezclan y se identifican con ids opacos.
const q = (id, sports, level, prompt, options, explanation, knowledge) => Object.freeze({ id, sports, level, prompt, options, explanation, knowledge });
const h = (...parts) => createHash('sha256').update(parts.join('|')).digest('hex');
const optId = (qid, text) => h('opt', qid, text).slice(0, 8);

export const THEORY_QUESTIONS = Object.freeze([
  q('T01', ALL, 'inicial', 'Después de lanzar un jab, ¿qué debes hacer?', ['Volver la mano a la guardia', 'Dejar la mano extendida para medir la distancia', 'Bajar las dos manos para descansar', 'Girar la espalda al oponente'], 'Cada técnica termina con la guardia recuperada; dejar la mano fuera abre una vía de ataque.', 'tec-recuperar-guardia'),
  q('T02', ALL, 'inicial', '¿De dónde viene principalmente la fuerza de un golpe eficaz?', ['De la secuencia suelo, piernas, cadera, tronco y puño', 'Solo del brazo y el hombro', 'Únicamente de apretar el puño', 'De inclinar el cuerpo hacia delante'], 'La fuerza se genera apoyando en el suelo y se transmite por la cadena cinética hasta el puño.', 'bio-cadena-cinetica'),
  q('T03', ALL, 'inicial', '¿Cómo debe ser la base en guardia?', ['Algo más ancha que los hombros y con las rodillas flexionadas', 'Pies juntos y rodillas rectas', 'Muy ancha, con las piernas casi rectas', 'Con los pies cruzados para ganar velocidad'], 'Una base ligeramente ancha con rodillas flexionadas da estabilidad sin perder movilidad.', 'bio-base-equilibrio'),
  q('T04', ALL, 'inicial', '¿Qué mide el RPE?', ['El esfuerzo percibido en una escala de 1 a 10', 'La velocidad de un golpe', 'El peso levantado', 'La distancia recorrida'], 'El RPE es la escala de esfuerzo percibido: sirve para regular la intensidad sin material.', 'fis-rpe'),
  q('T05', ALL, 'inicial', 'Sientes mareo durante un ejercicio. ¿Qué haces?', ['Paras, te sientas y buscas valoración si no cede', 'Sigues hasta terminar el round', 'Aceleras para que se pase', 'Vuelves a máxima intensidad tras beber'], 'El mareo es una señal para parar; si no cede, requiere valoración sanitaria.', 'seg-parar'),
  q('T06', ALL, 'inicial', '¿Para qué sirve el calentamiento?', ['Elevar la temperatura y preparar articulaciones y coordinación', 'Estirar al máximo antes de empezar', 'Sustituir al entrenamiento técnico', 'Cansar al alumno antes de empezar'], 'El calentamiento va de lo suave a lo específico para preparar al cuerpo.', 'fis-calentamiento'),
  q('T07', ['boxeo'], 'inicial', '¿Qué se permite en boxeo?', ['Solo puños con guantes por encima de la cintura', 'Puños, patadas y rodillas', 'Puños y codos', 'Puños y agarres prolongados'], 'El boxeo se limita a golpes de puño por encima de la cintura.', 'teo-boxeo'),
  q('T08', ['muay-thai'], 'inicial', '¿Qué permite el Muay Thai?', ['Puños, patadas, rodillas, codos y clinch', 'Solo puños y patadas', 'Solo puños y rodillas', 'Únicamente patadas'], 'Por eso se le llama el arte de las ocho extremidades.', 'teo-muay-thai'),
  q('T09', ['k1'], 'inicial', '¿Cuál es una diferencia clave entre el K-1 y el Muay Thai?', ['El K-1 no permite codos y limita el clinch', 'El K-1 permite codos y el Muay Thai no', 'No existe ninguna diferencia', 'El K-1 no permite puños'], 'El K-1 usa puños, patadas y rodillas, sin codos y con clinch limitado.', 'teo-k1'),
  q('T10', KICK, 'inicial', 'Al lanzar una patada, ¿qué hace la pierna de apoyo?', ['Pivota y mantiene el equilibrio', 'Se queda rígida sin moverse', 'Se separa del suelo', 'Se cruza por detrás'], 'El pivote del pie de apoyo facilita la rotación de cadera y la estabilidad.', 'bio-equilibrio-patadas'),
  q('T11', ALL, 'inicial', 'Un error frecuente al lanzar el cross es...', ['Golpear solo con el brazo', 'Rotar la cadera', 'Volver a la guardia', 'Mantener la base'], 'Sin rotación de cadera y apoyo trasero se pierde potencia y se sobrecarga el hombro.', 'bio-cadena-cinetica'),
  q('T12', ALL, 'inicial', '¿Por qué conviene practicar lento al aprender una técnica?', ['Para que la ejecución sea correcta antes de acelerarla', 'Porque la velocidad no importa nunca', 'Para gastar menos energía siempre', 'Porque así no hace falta repetirla'], 'Primero se asegura la ejecución correcta y después se sube la velocidad.', 'cie-aprendizaje-motor'),

  q('T13', ALL, 'intermedio', '¿Qué diferencia hay entre bloquear y desviar un golpe?', ['Bloquear absorbe con la guardia; desviar redirige el golpe con la mano', 'Son exactamente lo mismo', 'Desviar consiste en retroceder siempre', 'Bloquear significa golpear primero'], 'El bloqueo da seguridad; la parada libera la guardia y permite responder.', 'tac-bloqueo-parada'),
  q('T14', ALL, 'intermedio', '¿Cuándo es más seguro contraatacar?', ['Después de defender y recuperar la base', 'Antes de defender', 'Sin mirar al rival', 'Con los ojos cerrados'], 'Un contraataque eficaz primero defiende y recupera la base.', 'tac-contraataque'),
  q('T15', ALL, 'intermedio', 'A distancia larga, ¿qué armas son más útiles?', ['Las de mayor alcance, como el jab y, donde se permiten, las patadas', 'Solo ganchos al cuerpo', 'Codos y rodillas', 'Ninguna: siempre hay que acercarse'], 'La distancia decide qué armas funcionan; a larga distancia, las de más alcance.', 'tac-distancia'),
  q('T16', ALL, 'intermedio', 'Para entrenar potencia, ¿qué descanso es adecuado?', ['El suficiente para repetir con calidad, con pocas repeticiones rápidas', 'Muy corto para no enfriarse', 'Ninguno', 'El mismo que en un trabajo de resistencia'], 'La potencia se entrena con pocas repeticiones de calidad y descanso suficiente.', 'fis-cualidades'),
  q('T17', ALL, 'intermedio', 'Para progresar sin lesionarte, ¿qué se recomienda?', ['Subir una sola variable cada vez y de forma gradual', 'Subir volumen e intensidad a la vez cada semana', 'No cambiar nunca la carga', 'Doblar la carga si un día te sientes bien'], 'Los saltos bruscos de carga se asocian a lesiones por sobrecarga.', 'fis-progresion'),
  q('T18', ALL, 'intermedio', 'Dominar una técnica en solitario significa que...', ['No equivale a saber aplicarla contra una persona; eso requiere compañero y supervisión', 'Ya sabes aplicarla contra cualquier rival', 'No hace falta practicar nunca con compañero', 'Puedes hacer sparring libre sin supervisión'], 'La Academy distingue lo que se aprende en solitario de lo que exige compañero o supervisión.', 'seg-contacto-progresivo'),
  q('T19', ALL, 'intermedio', 'Tras un golpe en la cabeza con síntomas, ¿qué se debe hacer?', ['Parar y buscar valoración médica; no volver al contacto hasta que un profesional lo permita', 'Seguir entrenando', 'Tomar un analgésico y continuar', 'Descansar diez minutos y volver a sparring'], 'Los síntomas tras un golpe en la cabeza requieren parar y valoración médica.', 'seg-golpes-cabeza'),
  q('T20', ALL, 'intermedio', '¿Por qué conviene salir de la línea tras atacar?', ['Reduce el riesgo de contragolpe y abre ángulos', 'Para quedarse quieto', 'Para golpear más fuerte', 'No tiene ninguna utilidad'], 'Moverse lateralmente tras atacar evita quedarse en línea recta frente al contragolpe.', 'tac-angulos'),
  q('T21', ALL, 'intermedio', 'Pierdes la guardia sistemáticamente al cansarte. ¿Qué haces?', ['Bajas el ritmo o terminas el round: la técnica es prioritaria', 'Aceleras para compensar', 'Cierras los ojos', 'Lo ignoras'], 'Con fatiga la técnica se degrada y practicarla así fija malos hábitos.', 'cie-fatiga-tecnica'),
  q('T22', KICK, 'intermedio', 'Al lanzar una patada, ¿dónde deben estar las manos?', ['Arriba, protegiendo la cara', 'Abajo, junto a las caderas', 'Detrás de la espalda', 'Extendidas hacia delante'], 'Las manos se mantienen arriba para proteger la cara durante la patada.', 'bio-equilibrio-patadas'),

  q('T23', ALL, 'avanzado', 'Al leer al rival, ¿qué se observa?', ['Guardia, reparto del peso, ritmo y patrones repetidos', 'Solo su ropa', 'El público', 'Solo su altura'], 'Leer al rival es detectar patrones antes de elegir una decisión.', 'tac-lectura-rival'),
  q('T24', ALL, 'avanzado', 'El sparring técnico condicionado requiere...', ['Entrenador presente, contacto ligero y una tarea acordada', 'Máxima intensidad', 'Ningún acuerdo previo', 'Que nadie use protecciones'], 'Es trabajo con contacto limitado y supervisado, no sparring libre.', 'seg-contacto-progresivo'),
  q('T25', ALL, 'avanzado', '¿Para qué sirve cambiar de ritmo?', ['Para romper patrones y crear aperturas', 'Para aburrir al rival', 'No tiene efecto', 'Para cansarte más rápido'], 'Alternar ritmos evita ser predecible.', 'tac-timing-ritmo'),
  q('T26', ALL, 'avanzado', '¿Cuándo se producen las adaptaciones al entrenamiento?', ['Durante la recuperación tras el esfuerzo: descanso, sueño y alimentación', 'Solo durante el entrenamiento', 'Solo al día siguiente', 'Nunca'], 'Las mejoras ocurren durante la recuperación.', 'cie-recuperacion'),
  q('T27', ALL, 'avanzado', 'Un esfuerzo de RPE 9-10 es...', ['Casi máximo: se reserva para casos concretos y no se hace cada día', 'El habitual en cada sesión', 'Imposible de percibir', 'Siempre peligroso, incluso en el calentamiento'], 'Los esfuerzos casi máximos se usan con moderación.', 'fis-rpe'),
  q('T28', ALL, 'avanzado', 'Bajo presión, ¿qué ayuda?', ['Respiración lenta y una consigna simple por round', 'Pensar solo en el resultado', 'Acelerarlo todo', 'Evitar cualquier rutina'], 'Centrar la atención en una acción concreta reduce la tensión.', 'psi-presion'),
  q('T29', ALL, 'avanzado', '¿Cómo se mejora la resistencia?', ['Manteniendo la técnica mientras se aumenta gradualmente el trabajo', 'Sacrificando la técnica', 'Sin descansar nunca', 'Con un solo esfuerzo máximo'], 'La resistencia se construye sin sacrificar la técnica.', 'cie-fatiga-tecnica'),
]);

// Rúbricas prácticas. `mode`: solo = se puede demostrar sin nadie más; companero = necesita otra persona; supervision = necesita un entrenador presente.
const p = (id, sports, level, text, mode, exercises = []) => Object.freeze({ id, sports, level, text, mode, exercises });
export const PRACTICAL_ITEMS = Object.freeze([
  p('P01', ALL, 'inicial', 'Mantengo la guardia y la base durante tres rounds de sombra.', 'solo', ['SOM-01']),
  p('P02', ALL, 'inicial', 'Ejecuto jab y cross con rotación de cadera y regreso a la guardia.', 'solo', ['SOM-02']),
  p('P03', KICK, 'inicial', 'Lanzo teep y patada baja con equilibrio y las manos arriba.', 'solo', ['SOM-03']),
  p('P04', ALL, 'inicial', 'Completo un calentamiento y una vuelta a la calma sin ayuda.', 'solo', ['FIS-01', 'FIS-09']),
  p('P05', ALL, 'inicial', 'Mantengo la distancia con un compañero sin contacto.', 'companero', ['COM-01']),
  p('P06', ALL, 'intermedio', 'Defiendo con bloqueo, esquiva y parada y recupero la base en la sombra defensiva.', 'solo', ['SOM-04']),
  p('P07', ALL, 'intermedio', 'Encadeno combinaciones de 3 a 4 golpes manteniendo la guardia cerrada.', 'solo', ['SOM-05', 'SAC-03']),
  p('P08', ALL, 'intermedio', 'Completo tres rounds de saco manteniendo la técnica en el último.', 'solo', ['SAC-05']),
  p('P09', ALL, 'intermedio', 'Defiendo y respondo ante ataques lentos de un compañero a contacto ligero.', 'companero', ['COM-02', 'MAN-03']),
  p('P10', ALL, 'avanzado', 'Aplico un plan táctico distinto en cada bloque de sombra.', 'solo', ['SOM-06']),
  p('P11', ALL, 'avanzado', 'Mantengo la técnica en cuatro rounds de acondicionamiento.', 'solo', ['FIS-08']),
  p('P12', ALL, 'avanzado', 'Respeto la tarea y la intensidad acordadas en trabajo condicionado con compañero.', 'supervision', ['COM-04']),
]);

export const PASS_MARK = (level) => LEVEL_REQUIREMENTS[level]?.theoryMin ?? 0.75;

const forSport = (list, sport, level) => list.filter((x) => x.level === level && x.sports.includes(sport));

// Examen que se sirve al cliente: sin respuestas correctas y con opciones mezcladas por ids opacos.
export function buildExam(sport, level, { seed = '' } = {}) {
  if (!SPORTS.includes(sport) || !LEVELS.includes(level)) return null;
  const questions = forSport(THEORY_QUESTIONS, sport, level).map((x) => ({
    id: x.id, prompt: x.prompt, topic: x.knowledge,
    options: x.options.map((text) => ({ id: optId(x.id, text), text })).sort((a, b) => h(seed, x.id, a.id).localeCompare(h(seed, x.id, b.id))),
  }));
  const practical = forSport(PRACTICAL_ITEMS, sport, level).map(({ id, text, mode, exercises }) => ({ id, text, mode, exercises }));
  return { id: `${sport}-${level}`, sport, level, passMark: PASS_MARK(level), questions, practical };
}

// Corrección en servidor. `answers`: { [questionId]: optionId }.
export function gradeTheory(sport, level, answers = {}) {
  const list = forSport(THEORY_QUESTIONS, sport, level);
  if (!list.length) return null;
  const results = list.map((x) => {
    const given = answers && typeof answers === 'object' ? String(answers[x.id] ?? '') : '';
    const correct = given !== '' && given === optId(x.id, x.options[0]);
    return { id: x.id, correct, answered: given !== '', explanation: x.explanation, knowledge: x.knowledge };
  });
  const correct = results.filter((r) => r.correct).length;
  const score = correct / list.length;
  return { total: list.length, correct, score, passed: score >= PASS_MARK(level), results };
}

export function validateAssessments({ knowledgeIds = null, exerciseIds = null } = {}) {
  const problems = []; const ids = new Set();
  for (const x of THEORY_QUESTIONS) {
    if (ids.has(x.id)) problems.push(`${x.id}: id duplicado`); ids.add(x.id);
    if (!LEVELS.includes(x.level)) problems.push(`${x.id}: nivel inválido`);
    if (x.options.length < 3 || new Set(x.options).size !== x.options.length) problems.push(`${x.id}: opciones inválidas`);
    if (!x.explanation) problems.push(`${x.id}: falta explicación`);
    if (knowledgeIds && !knowledgeIds.has(x.knowledge)) problems.push(`${x.id}: conocimiento inexistente ${x.knowledge}`);
  }
  for (const x of PRACTICAL_ITEMS) {
    if (ids.has(x.id)) problems.push(`${x.id}: id duplicado`); ids.add(x.id);
    if (!['solo', 'companero', 'supervision'].includes(x.mode)) problems.push(`${x.id}: modo inválido`);
    if (exerciseIds) for (const e of x.exercises) if (!exerciseIds.has(e)) problems.push(`${x.id}: ejercicio inexistente ${e}`);
  }
  for (const sport of SPORTS) for (const level of LEVELS) {
    if (forSport(THEORY_QUESTIONS, sport, level).length < 6) problems.push(`${sport}-${level}: menos de 6 preguntas teóricas`);
    if (!forSport(PRACTICAL_ITEMS, sport, level).some((i) => i.mode === 'solo')) problems.push(`${sport}-${level}: sin rúbrica práctica en solitario`);
  }
  return problems;
}
