// MI SML Academy · base de conocimiento. Es la ÚNICA fuente que el coach puede usar como respaldo técnico.
// Cada entrada declara su nivel de respaldo (`confidence`): 'consenso' (práctica y literatura ampliamente aceptadas),
// 'evidencia-moderada' (apoyado por investigación, con matices) o 'practica' (criterio de entrenamiento habitual sin conclusión científica firme).
import { SPORTS, KNOWLEDGE_TOPICS, LEVELS } from './trainingTaxonomy.mjs';

const ALL = SPORTS;
const k = (o) => Object.freeze({ sports: ALL, level: 'inicial', cautions: [], lessons: [], exercises: [], confidence: 'practica', ...o });

export const KNOWLEDGE = Object.freeze([
  // ───────── Teoría ─────────
  k({ id: 'teo-boxeo', topic: 'teoria', sports: ['boxeo'], title: 'Boxeo: qué es y qué se permite', confidence: 'consenso',
    summary: 'El boxeo es un deporte de combate de puños con guantes, donde se golpea por encima de la cintura y no se usan patadas, rodillas ni codos. Su reglamento moderno procede de las reglas publicadas en 1867 conocidas como reglas del marqués de Queensberry.',
    keyPoints: ['Solo se golpea con los puños, con guantes.', 'Los golpes válidos se dirigen a la cabeza y al tronco por encima de la cintura.', 'Los combates se dividen en asaltos; su número y duración dependen del nivel y del reglamento.', 'La defensa se basa en guardia, esquivas, bloqueos, paradas y juego de pies.'],
    cautions: ['Los detalles del reglamento (asaltos, protecciones, puntuación) varían entre amateur y profesional y entre organizaciones.'] }),
  k({ id: 'teo-muay-thai', topic: 'teoria', sports: ['muay-thai'], title: 'Muay Thai: el arte de las ocho extremidades', confidence: 'consenso',
    summary: 'El Muay Thai es el deporte de combate tradicional de Tailandia. Permite golpear con puños, codos, rodillas y piernas, y trabajar en el clinch, por lo que se le llama arte de las ocho extremidades. Procede de formas de combate más antiguas del antiguo Siam.',
    keyPoints: ['Usa puños, patadas, rodillas y codos, además del clinch.', 'La patada baja, la patada media, el teep y las rodillas son herramientas centrales.', 'Equilibrio y manejo de la distancia son tan importantes como la potencia.', 'En el currículo de MI SML, los codos y el clinch están señalados como contenidos por desarrollar.'],
    cautions: ['Las reglas concretas (protecciones, qué técnicas puntúan) cambian según la organización y la categoría.'] }),
  k({ id: 'teo-k1', topic: 'teoria', sports: ['k1'], title: 'Kickboxing / K-1: formato y diferencias', confidence: 'consenso',
    summary: 'El K-1 es un formato de kickboxing nacido en Japón en 1993. Combina puños, patadas y rodillas, y se diferencia del Muay Thai en que no permite codos y limita el clinch.',
    keyPoints: ['Se usan puños, patadas y, según el reglamento, rodillas.', 'No se permiten codos.', 'El clinch es limitado y breve, y su regulación varía.', 'Suele premiar ritmo, combinaciones y volumen de golpeo.'],
    cautions: ['Los reglamentos de kickboxing varían entre organizaciones: confirma las reglas de la competición que te interese.'] }),
  k({ id: 'teo-comparativa', topic: 'teoria', title: 'Boxeo, Muay Thai y K-1: qué cambia', confidence: 'consenso',
    summary: 'Los tres deportes comparten guardia, desplazamientos y puños. Lo que cambia es qué armas se permiten y, por tanto, la distancia y la estrategia.',
    keyPoints: ['Boxeo: solo puños.', 'K-1: puños, patadas y rodillas, sin codos.', 'Muay Thai: puños, patadas, rodillas, codos y clinch.', 'Cuantas más armas, más importante es el equilibrio al golpear y la gestión de la distancia.'] }),

  // ───────── Técnica ─────────
  k({ id: 'tec-recuperar-guardia', topic: 'tecnica', title: 'Volver siempre a la guardia', confidence: 'practica',
    summary: 'Cada técnica termina con la guardia recuperada. Atacar sin recuperar deja una abertura, y entrenar el regreso crea un hábito que protege.',
    keyPoints: ['Cada golpe acaba con la mano o la pierna de vuelta a su posición.', 'Primero se practica lento para que el regreso sea automático.', 'Si pierdes la guardia al cansarte, reduce el ritmo antes de seguir.'],
    lessons: ['La guardia', 'Defender y contraatacar'], exercises: ['SOM-01', 'SOM-02'] }),
  k({ id: 'tec-errores-comunes', topic: 'tecnica', title: 'Cómo detectar y corregir errores técnicos', confidence: 'practica',
    summary: 'Los errores más frecuentes se repiten: golpear solo con el brazo, cruzar los pies y perder el equilibrio. Se corrigen reduciendo la velocidad y exagerando la parte que falla.',
    keyPoints: ['Identifica un solo error cada vez y trabaja ese.', 'Practica la corrección lenta y sin material antes de aplicarla en el saco.', 'Usa un espejo o grábate para verificar la posición.'],
    lessons: ['Rutina técnica en solitario'], exercises: ['SOM-02'] }),

  // ───────── Biomecánica ─────────
  k({ id: 'bio-cadena-cinetica', topic: 'biomecanica', title: 'Cadena cinética: la fuerza no sale solo del brazo', confidence: 'consenso',
    summary: 'En un golpe eficaz la fuerza se genera apoyando en el suelo y se transmite por piernas, cadera, tronco y hombro hasta el puño. Cuando los segmentos se activan en secuencia, el brazo aporta velocidad más que fuerza bruta.',
    keyPoints: ['Orden aproximado: suelo, piernas, cadera, tronco, hombro, puño.', 'Si el brazo golpea solo, se pierde potencia y aumenta el riesgo de lesión de hombro.', 'La secuencia debe ser fluida: tensión y relajación alternadas.', 'Un cross sin potencia suele indicar que falta rotación de cadera o apoyo trasero.'],
    lessons: ['Cross (directo trasero)', 'Sincronización de apoyos y rotación', 'Transferencia de fuerza y escalera avanzada'], exercises: ['SOM-02', 'SAC-02', 'FIS-04'] }),
  k({ id: 'bio-rotacion-cadera', topic: 'biomecanica', title: 'Rotación de cadera y apoyo trasero', confidence: 'consenso',
    summary: 'La rotación de cadera añade recorrido y velocidad al cross, al crochet y a las patadas. Nace del pie trasero y se combina con la rotación del hombro.',
    keyPoints: ['El talón trasero se eleva y el pie pivota al rotar.', 'La cadera y el hombro giran de forma coordinada.', 'Sin una base estable, la rotación hace perder el equilibrio.'],
    lessons: ['Cross (directo trasero)', 'Crochet (hook)', 'Low kick (patada baja)'], exercises: ['SOM-02', 'SAC-02'] }),
  k({ id: 'bio-base-equilibrio', topic: 'biomecanica', title: 'Base y transferencia de peso', confidence: 'consenso',
    summary: 'Una base ligeramente más ancha que los hombros, con las rodillas flexionadas y el peso repartido, permite golpear y moverse sin perder el equilibrio. Transferir peso hacia delante o atrás cambia la potencia y la distancia.',
    keyPoints: ['Pies sin cruzar en los desplazamientos.', 'El peso se mueve de forma controlada, no se deja caer.', 'Una base demasiado estrecha reduce la estabilidad; una demasiado ancha reduce la movilidad.'],
    lessons: ['La guardia', 'Los desplazamientos'], exercises: ['SOM-01', 'COM-01'] }),
  k({ id: 'bio-equilibrio-patadas', topic: 'biomecanica', sports: ['muay-thai', 'k1'], title: 'Equilibrio al patear', confidence: 'consenso',
    summary: 'Al patear se apoya todo el peso en una pierna. La estabilidad depende de la pierna de apoyo, del pivote del pie y de mantener el tronco sobre ella; sin eso, la patada pierde potencia y se pierde la guardia.',
    keyPoints: ['La pierna de apoyo pivota para facilitar la rotación de la cadera.', 'Las manos permanecen arriba mientras se lanza la pierna.', 'La recuperación de la pierna es tan importante como el golpe.', 'Perder el equilibrio suele indicar movilidad de cadera limitada o patada demasiado alta para tu nivel.'],
    lessons: ['Low kick (patada baja)', 'Middle kick (patada media)', 'Frontales / Teep', 'Movilidad de cadera para patear'], exercises: ['SOM-03', 'FIS-02'] }),
  k({ id: 'bio-alineacion-muneca', topic: 'biomecanica', title: 'Alineación de muñeca, codo y hombro al impactar', confidence: 'consenso',
    summary: 'Al impactar, los nudillos, la muñeca y el antebrazo deben formar una línea estable para repartir el impacto y proteger la articulación. Las vendas y los guantes ayudan, pero no sustituyen una buena técnica.',
    keyPoints: ['La muñeca no se dobla al contacto.', 'El puño se cierra en el último momento, no antes.', 'Aumenta la fuerza de impacto de forma progresiva.'],
    cautions: ['Dolor persistente en muñeca o mano: reduce la intensidad y consulta a un profesional.'], exercises: ['SAC-01', 'SAC-02'] }),
  k({ id: 'bio-respiracion', topic: 'biomecanica', title: 'Respiración al golpear', confidence: 'practica',
    summary: 'Exhalar al golpear ayuda a mantener el tronco estable y a evitar la tensión excesiva. Contener la respiración aumenta la fatiga y reduce la velocidad.',
    keyPoints: ['Exhala suave durante el golpe, inhala al recuperar.', 'Respirar rítmicamente mejora la resistencia.', 'En rounds largos, la respiración tranquila es una señal de que el ritmo es sostenible.'],
    exercises: ['SAC-05', 'FIS-05'] }),

  // ───────── Táctica ─────────
  k({ id: 'tac-distancia', topic: 'tactica', level: 'intermedio', title: 'Distancia: larga, media y corta', confidence: 'practica',
    summary: 'La distancia decide qué armas funcionan. En distancia larga se usan jab, teep y patadas; en media, cross, crochet y patadas; en corta, ganchos, rodillas y clinch según el deporte.',
    keyPoints: ['Mide la distancia con los pies, no con el brazo.', 'Entrar y salir rápido evita quedarse en la zona de riesgo.', 'Si estás fuera de distancia, no golpees: muévete.'],
    lessons: ['Paradas y control de distancia', 'Los desplazamientos'], exercises: ['COM-01', 'SOM-06'] }),
  k({ id: 'tac-timing-ritmo', topic: 'tactica', level: 'intermedio', title: 'Timing y cambios de ritmo', confidence: 'practica',
    summary: 'El timing es golpear cuando el rival no puede defender bien: al terminar su ataque o cuando se mueve. Cambiar de ritmo rompe sus patrones y crea aperturas.',
    keyPoints: ['Atacar justo después de defender o al final de un ataque rival.', 'Alternar ritmo lento y rápido evita ser predecible.', 'El ritmo se entrena con rounds de sombra y manoplas.'],
    exercises: ['MAN-04', 'COM-03', 'PAO-03'] }),
  k({ id: 'tac-angulos', topic: 'tactica', level: 'intermedio', title: 'Ángulos y salidas de línea', confidence: 'practica',
    summary: 'Salir de la línea de ataque con un paso lateral reduce el riesgo y abre ángulos para responder. Quedarse en línea recta tras atacar es un error frecuente.',
    keyPoints: ['Tras atacar, muévete lateralmente.', 'Combina el paso con una defensa para responder desde fuera de línea.', 'Practica primero sin oponente y luego con compañero a baja intensidad.'],
    exercises: ['SOM-06', 'MAN-03'] }),
  k({ id: 'tac-lectura-rival', topic: 'tactica', level: 'avanzado', title: 'Lectura del rival', confidence: 'practica',
    summary: 'Leer al rival es detectar patrones: altura de la guardia, reparto del peso, ritmo y reacciones habituales. Esa información permite elegir qué ataque o defensa usar.',
    keyPoints: ['Observa guardia, apoyos y ritmo.', 'Busca patrones repetidos antes de sacar conclusiones.', 'Un plan táctico simple con una decisión clara supera a muchas ideas mal ejecutadas.'],
    exercises: ['SOM-06', 'COM-03'] }),
  k({ id: 'tac-bloqueo-parada', topic: 'tactica', level: 'intermedio', title: 'Bloquear o desviar: cuál es la diferencia', confidence: 'practica',
    summary: 'Bloquear es colocar la guardia, los antebrazos o el codo para absorber el golpe en una zona protegida. Desviar (parar) es redirigir el golpe con la mano un par de centímetros. El bloqueo da seguridad; la parada libera la guardia y permite responder.',
    keyPoints: ['Bloqueo: cubres y absorbes con base estable.', 'Parada: la mano desvía el golpe y vuelve a la cara.', 'El bloqueo sirve con golpes potentes o al aprender; la parada, con golpes rectos y rápidos.', 'En ambos casos, después se recupera la base y se responde.'],
    lessons: ['Bloqueo con la guardia', 'Paradas y control de distancia'], exercises: ['SOM-04', 'COM-02'] }),
  k({ id: 'tac-cross-riesgos', topic: 'tactica', level: 'intermedio', title: 'Cuándo lanzar el cross y qué riesgos tiene', confidence: 'practica',
    summary: 'El cross es un golpe potente y de recorrido largo. Funciona mejor tras un jab o cuando el rival se detiene; lanzarlo solo puede dejar al descubierto el lado del cuerpo.',
    keyPoints: ['Prepáralo con un jab o un cambio de nivel.', 'Rota la cadera y vuelve a guardia al terminar.', 'Si el rival avanza mientras lo lanzas, puede contraatacar; mide la distancia.', 'Evita estirar el cuerpo hacia delante.'],
    lessons: ['Cross (directo trasero)', 'Defender y contraatacar'], exercises: ['SOM-02', 'SAC-02', 'MAN-03'] }),
  k({ id: 'tac-contraataque', topic: 'tactica', level: 'intermedio', title: 'Contraatacar: defender y responder', confidence: 'practica',
    summary: 'Un contraataque eficaz primero defiende y recupera la base, y después responde con una acción corta. Responder sin defender expone al contragolpe.',
    keyPoints: ['Secuencia: defender, recuperar base, responder.', 'Empieza con respuestas de 1 o 2 golpes.', 'Practica con ataques lentos antes de subir la velocidad.'],
    lessons: ['Defender y contraatacar'], exercises: ['MAN-03', 'COM-02'] }),

  // ───────── Preparación física ─────────
  k({ id: 'fis-progresion', topic: 'fisica', title: 'Progresión: sube una sola variable cada vez', confidence: 'consenso',
    summary: 'Mejorar sin lesionarse exige aumentar la carga de forma gradual. Cambia solo una variable (volumen, intensidad o complejidad) por vez y permite semanas de adaptación.',
    keyPoints: ['Aumentos pequeños y regulares.', 'Si aumentas la intensidad, mantén o reduce el volumen.', 'Si una sesión sale mal, mantén la carga la siguiente vez.'],
    cautions: ['Saltos bruscos de carga se asocian a más lesiones por sobrecarga.'] }),
  k({ id: 'fis-rpe', topic: 'fisica', title: 'Esfuerzo percibido (RPE) y prueba del habla', confidence: 'consenso',
    summary: 'El RPE es una escala de 1 a 10 con la que valoras lo duro que sientes un esfuerzo. Una guía sencilla: si puedes hablar con frases completas, estás en esfuerzo moderado; si solo puedes decir palabras sueltas, es esfuerzo alto.',
    keyPoints: ['1-3 muy suave; 4-6 moderado; 7-8 duro; 9-10 casi máximo.', 'Las sesiones habituales se sitúan entre 4 y 7.', 'Los esfuerzos de 9-10 se reservan para casos concretos y no se hacen cada día.'],
    exercises: ['FIS-05'] }),
  k({ id: 'fis-calentamiento', topic: 'fisica', title: 'Calentamiento: para qué sirve y cómo estructurarlo', confidence: 'consenso',
    summary: 'El calentamiento eleva la temperatura corporal, activa las articulaciones y prepara el sistema nervioso. Debe ir de lo suave a lo específico.',
    keyPoints: ['Empieza con movimiento general y suave.', 'Incluye cadera, hombros y tronco.', 'Termina con técnica específica a baja intensidad.', 'Entre 5 y 10 minutos suelen bastar para una sesión normal.'],
    exercises: ['FIS-01', 'FIS-02'] }),
  k({ id: 'fis-cualidades', topic: 'fisica', title: 'Fuerza, potencia y resistencia: cada una pide un trabajo distinto', confidence: 'consenso',
    summary: 'La fuerza es la capacidad de generar tensión; la potencia, de generarla rápido; la resistencia, de repetir esfuerzos. La potencia y la velocidad se entrenan con descansos largos y pocas repeticiones de calidad; la resistencia, con series más largas y descansos más cortos.',
    keyPoints: ['Potencia: pocas repeticiones, rápidas, con descanso suficiente.', 'Resistencia: esfuerzos repetidos con descansos controlados.', 'Con fatiga, la técnica y la velocidad bajan: ajusta el volumen.'],
    exercises: ['FIS-03', 'FIS-06', 'FIS-07'] }),
  k({ id: 'fis-movilidad', topic: 'fisica', title: 'Movilidad y prevención', confidence: 'evidencia-moderada',
    summary: 'La movilidad de cadera, hombros y tobillos facilita rotar y patear con comodidad. Trabajarla con regularidad y sin forzar ayuda a moverse mejor, aunque su efecto directo en la prevención de lesiones es moderado.',
    keyPoints: ['Constancia mejor que sesiones largas ocasionales.', 'Muévete hasta tensión suave, no dolor.', 'Combina movilidad con fuerza en los rangos nuevos.'],
    lessons: ['Movilidad de cadera para patear'], exercises: ['FIS-02', 'FIS-09'] }),

  // ───────── Ciencia ─────────
  k({ id: 'cie-aprendizaje-motor', topic: 'ciencia', title: 'Cómo se aprende una habilidad técnica', confidence: 'evidencia-moderada',
    summary: 'La investigación en aprendizaje motor indica que se aprende mejor con práctica espaciada y variada que con una sola sesión larga, y que conviene empezar lento para que la ejecución sea correcta antes de acelerarla.',
    keyPoints: ['Varias sesiones cortas funcionan mejor que una larga.', 'Empieza lento, aumenta velocidad cuando la técnica es estable.', 'Varía ligeramente las condiciones (distancia, ritmo) para que la habilidad sea flexible.', 'Atender al efecto del movimiento (por ejemplo, dónde llega el golpe) suele ayudar más que pensar en cada parte del cuerpo.'],
    cautions: ['Son tendencias generales: cada persona responde de forma distinta.'] }),
  k({ id: 'cie-fatiga-tecnica', topic: 'ciencia', title: 'Fatiga y calidad técnica', confidence: 'consenso',
    summary: 'Con fatiga, la coordinación y la precisión se deterioran. Practicar mucho tiempo con mala técnica fija malos hábitos; por eso, cuando la forma se degrada, conviene bajar el ritmo o parar.',
    keyPoints: ['Termina el round cuando pierdes la guardia sistemáticamente.', 'Reduce volumen en días de poco sueño o mucha carga.', 'La resistencia se construye manteniendo la técnica, no sacrificándola.'] }),
  k({ id: 'cie-recuperacion', topic: 'ciencia', title: 'Recuperación, sueño y adaptación', confidence: 'consenso',
    summary: 'Las mejoras ocurren durante la recuperación, no solo durante el entrenamiento. Dormir lo suficiente (los adultos suelen necesitar entre 7 y 9 horas), comer adecuadamente y alternar días duros con días suaves permite adaptarse.',
    keyPoints: ['Planifica al menos un día de descanso o muy suave por semana.', 'Si el cansancio se acumula, reduce la carga.', 'La recuperación activa suave ayuda a sentirse mejor.'],
    cautions: ['Si hay fatiga persistente, dolor o alteraciones del sueño, consulta a un profesional.'] }),
  k({ id: 'cie-carga-lesiones', topic: 'ciencia', title: 'Carga de entrenamiento y lesiones por sobrecarga', confidence: 'consenso',
    summary: 'La mayoría de las lesiones por sobrecarga aparecen al aumentar demasiado y demasiado rápido la carga. Un incremento progresivo y la escucha de señales tempranas (molestias que persisten, rigidez) reducen el riesgo.',
    keyPoints: ['No subas volumen e intensidad a la vez.', 'Molestia que persiste más de unos días: reduce y consulta.', 'Distingue cansancio muscular de dolor articular o agudo.'] }),

  // ───────── Seguridad ─────────
  k({ id: 'seg-parar', topic: 'seguridad', title: 'Cuándo parar el entrenamiento', confidence: 'consenso',
    summary: 'Detén el ejercicio ante dolor agudo, mareo, náuseas, dolor en el pecho o falta de aire anormal. No se trata de aguantar: son señales que requieren parar y, si persisten, valoración sanitaria.',
    keyPoints: ['Dolor agudo o que aumenta: para.', 'Mareo, visión borrosa, náuseas o dolor en el pecho: para y busca atención médica si no cede.', 'Molestias articulares persistentes: baja la intensidad y consulta.'],
    cautions: ['MI SML no diagnostica ni trata lesiones: ante cualquier duda de salud, consulta a un profesional sanitario.'] }),
  k({ id: 'seg-golpes-cabeza', topic: 'seguridad', title: 'Golpes en la cabeza y conmoción', confidence: 'consenso',
    summary: 'Un golpe en la cabeza con síntomas (dolor de cabeza, mareo, confusión, náuseas, visión alterada) requiere parar y recibir valoración médica. No se debe retomar el contacto hasta que un profesional lo autorice.',
    keyPoints: ['Si hay síntomas tras un golpe en la cabeza, para de inmediato.', 'No vuelvas a entrenar con contacto el mismo día.', 'El trabajo de contacto se hace a intensidad controlada y con supervisión.'],
    cautions: ['Ante cualquier duda, busca valoración médica.'] }),
  k({ id: 'seg-material', topic: 'seguridad', title: 'Material de protección básico', confidence: 'consenso',
    summary: 'Guantes y vendas protegen las manos y las muñecas en el saco y las manoplas. Protector bucal, espinilleras y casco, según la actividad, se usan en el trabajo con compañero y en el contacto.',
    keyPoints: ['Vendas bien colocadas y guantes del tamaño adecuado.', 'Protector bucal siempre en trabajo con compañero con contacto.', 'Revisa el material y cámbialo cuando se degrada.'] }),
  k({ id: 'seg-contacto-progresivo', topic: 'seguridad', level: 'intermedio', title: 'Contacto progresivo y trabajo con compañero', confidence: 'practica',
    summary: 'Aprender una técnica en solitario no es lo mismo que aplicarla contra una persona. El contacto debe introducirse de forma progresiva: sin contacto, contacto ligero y, más adelante y con supervisión, tareas condicionadas.',
    keyPoints: ['Acordad la intensidad antes de empezar y respetadla.', 'Una competencia que exige compañero o contacto requiere supervisión de un entrenador.', 'El sparring libre y el contacto fuerte no forman parte del trabajo autónomo.'],
    exercises: ['COM-01', 'COM-02', 'COM-04'] }),

  // ───────── Psicología ─────────
  k({ id: 'psi-habito', topic: 'psicologia', title: 'Constancia: sesiones pequeñas y regulares', confidence: 'evidencia-moderada',
    summary: 'La constancia pesa más que la intensidad de una sesión aislada. Fijar días y horas concretos y empezar con sesiones cortas facilita mantener el hábito.',
    keyPoints: ['Decide cuándo y dónde entrenas.', 'Una sesión corta es mejor que ninguna.', 'Registra cada sesión: ver el progreso motiva.'] }),
  k({ id: 'psi-presion', topic: 'psicologia', level: 'intermedio', title: 'Gestión de la presión y concentración', confidence: 'evidencia-moderada',
    summary: 'Bajo presión ayuda centrar la atención en una acción concreta, usar una respiración lenta y repetir rutinas que ya dominas. Pensar en el resultado suele aumentar la tensión.',
    keyPoints: ['Respiración lenta antes de empezar un round.', 'Una consigna simple por round.', 'Reinicia tras un error: siguiente acción, no el pasado.'] }),
  k({ id: 'psi-confianza', topic: 'psicologia', title: 'Confianza basada en evidencia', confidence: 'evidencia-moderada',
    summary: 'La confianza se construye con pruebas: sesiones completadas, mejoras medibles y logros pequeños. Revisar tu diario de entrenamiento ayuda a ver el progreso real.',
    keyPoints: ['Marca objetivos pequeños y medibles.', 'Compara contigo mismo, no con otros.', 'Celebra lo conseguido antes de fijar la siguiente meta.'] }),
]);

const BY_ID = new Map(KNOWLEDGE.map((e) => [e.id, e]));
export const getKnowledge = (id) => BY_ID.get(String(id || '')) || null;
export const knowledgeByTopic = (topic) => KNOWLEDGE.filter((e) => e.topic === topic);

export function validateKnowledge({ lessonTitles = null, exerciseIds = null } = {}) {
  const problems = []; const seen = new Set();
  for (const e of KNOWLEDGE) {
    if (seen.has(e.id)) problems.push(`${e.id}: id duplicado`); seen.add(e.id);
    if (!KNOWLEDGE_TOPICS.includes(e.topic)) problems.push(`${e.id}: tema inválido`);
    if (!LEVELS.includes(e.level)) problems.push(`${e.id}: nivel inválido`);
    if (!e.sports.every((s) => SPORTS.includes(s))) problems.push(`${e.id}: deporte inválido`);
    if (!['consenso', 'evidencia-moderada', 'practica'].includes(e.confidence)) problems.push(`${e.id}: respaldo inválido`);
    if (!e.title || e.summary.length < 60 || e.keyPoints.length < 2) problems.push(`${e.id}: contenido insuficiente`);
    if (lessonTitles) for (const t of e.lessons) if (!lessonTitles.has(t)) problems.push(`${e.id}: lección inexistente «${t}»`);
    if (exerciseIds) for (const id of e.exercises) if (!exerciseIds.has(id)) problems.push(`${e.id}: ejercicio inexistente ${id}`);
  }
  return problems;
}
