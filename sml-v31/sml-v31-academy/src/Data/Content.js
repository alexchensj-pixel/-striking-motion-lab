// Estructura de la experiencia + contenido real (procedente de la web anterior, STRIKING_MOTION_LAB_PLANES_v8).
// Lo que la web anterior no tenía no se muestra: nada de texto provisional en pantalla (ver README → Huecos abiertos).
import { video, image, poster } from './Media.js';
import { kitInicio, packs } from './Programs.js';

// --- Datos de negocio (contacto, enlaces) ---
export const site = {
  nombre: 'Striking Motion Lab',
  claim: '1% Better Everyday',
  ciudad: 'Madrid',
  disciplinas: 'Muay Thai · Boxeo · Kickboxing · K1',
  whatsapp: '34603809155',            // formato internacional, sin +
  whatsappVisible: '603 809 155',
  instagram: { url: 'https://instagram.com/strikingmotionlab', handle: '@strikingmotionlab' },
  maps: 'https://maps.app.goo.gl/ZNfZvn9qgp2F7xiW9?g_st=ic',
  // Calendly (reserva directa de la Sesión Privada). Parámetros de color = los de la web anterior.
  calendlyBase: 'https://calendly.com/alexchensj',
  calendly: 'https://calendly.com/alexchensj?hide_gdpr_banner=1&background_color=0a0a0a&text_color=f2efe8&primary_color=9a1f2d',
  logro: '3.º — Copa de España 2025 · FEKM / WAKO',
};

// Enlace de WhatsApp con mensaje ya escrito.
export const waLink = (msg) => `https://wa.me/${site.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;

// Frases ya aprobadas que estaban repetidas en Chen y en la FAQ. Se definen una sola vez para poder usarlas
// en el momento en que el cliente necesita entenderlas (Scene 03, Scene 04, FAQ) sin reescribirlas.
export const evaluacionInicialTexto = 'Empiezas con la Evaluación inicial: sesión presencial y privada (35 €). Sirve para analizar tu punto de partida y construir tu plan a medida. Si después contratas un plan mensual, cuenta como su primera sesión y pagas solo la diferencia.';
export const materialTexto = 'El material necesario para las sesiones lo aporta Striking Motion Lab: no necesitas comprar nada para empezar.';

// --- 01 Entrada ---
export const hero = {
  claim: 'No elijas tu entreno. Descúbrelo.',
  // El mismo claim, partido en tres líneas para el último momento de la Entrada (Entrada.jsx).
  claimLineas: ['No elijas', 'tu entreno.', 'Descúbrelo.'],
  // Dos caminos principales, con el mismo peso: quien no sabe qué quiere descubre; quien ya lo sabe reserva sin pasar por Descubrir.
  noSe: { pre: 'No sé qué quiero', accion: 'Descubrir', aux: 'Explora el mundo del combate.' },
  yaSe: { pre: 'Ya sé qué quiero', accion: 'Reservar', aux: 'Sesión individual · 35 €' },
  // Ruta secundaria (no compite con las dos anteriores).
  ctaB2B: 'Empresas · Hoteles · Eventos →',
  // V22 — mensaje principal de HOME (visible desde el primer fotograma; no depende de ninguna animación ni del scroll).
  marca: 'Striking Motion Lab',
  titulo: ['Entrenamiento privado', 'de deportes de combate', 'en Madrid.'],
  disciplinasLinea: 'Boxeo · K1 · Muay Thai',
  ctaReservar: 'Reservar sesión · 35 €',
  contexto: 'Madrid · Sesiones privadas · Grupos reducidos',
  kicker: 'Madrid · Muay Thai · Boxeo · Kickboxing · K1',
  subtitulo: 'Empieza desde cero, sin presión y sin tener que demostrar nada a nadie.',
  entrada: 'Sesiones individuales en tu zona de Madrid y grupos reducidos de Muay Thai, boxeo y kickboxing. El material lo llevo yo.',
  sinExperiencia: '¿Nunca has entrenado? No necesitas experiencia ni estar en forma: empezamos desde tu nivel.',
  notaReserva: '60 minutos solo contigo. Si sigues con un plan mensual, ya cuenta como tu primera sesión y pagas solo la diferencia.',
  confianza: '3.º en la Copa de España 2025 de K1 (−57 kg) · Licencia federativa FEKM',
  // Sin uso en pantalla. Reescrito: la web no recomienda disciplina automáticamente.
  texto: 'Entrenamiento privado de deportes de contacto en Madrid.',
};

// Secuencia narrativa de la Escena 01 (curiosidad → entrar → descubrir). Nada de info técnica/planes/
// evaluación aquí — eso vive en Escena 03. Se muestra progresivo, nunca junto, scrubeado con el scroll real
// del capítulo (ver Entrada.jsx#build). El último momento es ahora el claim (hero.claimLineas) + los dos CTA;
// `vive` y `apoyo` ya no se muestran (eran explicación del método: pertenecen a escenas posteriores).
export const entradaNarrativa = {
  pregunta: ['¿Alguna vez te has', 'preguntado cómo se sentiría', 'vivir el combate?'],
  entra: 'Entra.',
  entraSub: 'Descubre el mundo del combate.',
  vive: 'Vívelo en primera persona.',
  apoyo: ['Aprende cómo se entrena.', 'Adapta el proceso a ti.', 'Construye tu propia evolución.'],
};

// vh = longitud de scroll del capítulo (incluye la pantalla visible).
// id = nombre técnico interno del módulo (Experience/<Id>). label = lo que ve el usuario.
export const chapters = [
  { id: 'entrada',      n: '01', label: 'Inicio',         vh: 210 },
  { id: 'asesoria-lab', n: '02', label: 'Primera sesión', vh: 110 },
  { id: 'slot',         n: '03', label: 'Entrenamiento',  vh: 280 },
  { id: 'proof-chen',   n: '04', label: 'Sobre Chen',     vh: 260 },
  { id: 'reserva',      n: '05', label: 'Reserva',        vh: 160 },
];

export const chapterById = Object.fromEntries(chapters.map((c) => [c.id, c]));

// Ruta principal sin la parada intermedia Character Select.
export const scrollChapters = chapters;
// Umbrales narrativos entre capítulos (tramo de scroll con velo + viaje de cámara).
export const thresholdLabels = {
  'entrada>asesoria-lab': 'Tu primer paso',
  'asesoria-lab>slot': 'De la primera sesión al entrenamiento',
  'slot>proof-chen': 'Resolución · evidencia',
  'proof-chen>reserva': 'Acceso',
};

// Secuencia ordenada de tramos de scroll: capítulo, umbral, capítulo, umbral...
export const segmentKeys = scrollChapters.flatMap((c, i) =>
  i < scrollChapters.length - 1 ? [c.id, `${c.id}>${scrollChapters[i + 1].id}`] : [c.id]
);

// --- Bridge · escena narrativa HOME → EXPLORE (CUERPO → COMBATE → MAPA → STRIKING → DISCIPLINAS) ---
// Vive DENTRO del umbral 'entrada>asesoria-lab' (ver Threshold.jsx + Experience/Entrada/Bridge.jsx): no es un capítulo nuevo,
// no tiene sala 3D propia (Scene/Environment/Bridge/BridgeHall.jsx envuelve el tramo final del corredor de Entrada) y los tres
// luchadores permanecen ocultos mientras dura (BRIDGE_END / BRIDGE_OUT_END en Scene/Transitions/scrollState.js).
// Copy cerrado: no se reescribe ni se resume aquí. EXPLORE NO lo repite (no hay mapa plegado en Explore): el mapa se cuenta una sola vez, aquí.
export const bridge = {
  // Bloque 1 · EL CUERPO: el cuerpo condiciona la forma de combatir; Tyson y McGregor, como ejemplos opuestos.
  cuerpo: {
    titulo: ['CADA PERSONA TIENE UNAS CARACTERÍSTICAS FÍSICAS DIFERENTES.'],
    apoyo: 'Altura, alcance, movilidad, coordinación, velocidad, etc.',
  },
  ejemplos: {
    casos: [
      { nombre: 'PIENSA EN MIKE TYSON:', texto: 'DISTANCIA CORTA, EXPLOSIVIDAD, MOVIMIENTOS COMPACTOS.' },
      { nombre: 'O EN CONOR McGREGOR:', texto: 'ALCANCE, DISTANCIA Y TRABAJO DE PIERNAS.' },
    ],
  },
  // Bloque 2 · EL COMBATE: de ambos ejemplos → no existe una única manera de combatir.
  combate: {
    texto: 'PERO NO TODAS LAS PERSONAS COMBATEN DE LA MISMA FORMA.',
  },
  // Bloque 3 · EL MAPA: se revela capa a capa, de arriba abajo (misma pila con profundidad de siempre).
  mapa: {
    pasos: [
      'COMBATE',
      'ARTES MARCIALES / DEPORTES DE COMBATE',
      'STRIKING + GRAPPLING',
      'STRIKING',
      'BOXEO · K1 / KICKBOXING · MUAY THAI',
    ],
  },
};

// --- 02 Descubrir ---
// Escena 02 = "¿Qué posibilidades existen?". Se lee desde la pregunta del cliente ("si entro aquí, ¿cómo puedo
// entrenar?"), no desde la del entrenador. Dos capas SEPARADAS: (1) formas de entrenar, (2) disciplinas.
// Las formas NO son una escalera (ninguna vale más que otra): por eso se presentan una a una, con un índice de
// cinco marcas iguales y una nota explícita. Todo se escribe como si se lo contáramos a alguien que nunca ha
// pisado un gimnasio de combate: si aparece un término técnico, se explica en el mismo sitio.
// Los textos van en minúscula/normal: las versiones en mayúsculas (display) se aplican por CSS.
export const seleccion = {
  // Eje de la escena (título) y cierre. La pregunta final NO responde nada: abre la siguiente fase.
  pregunta: '¿Qué posibilidades existen?',
  lead: 'Antes de elegir una disciplina, descubre cómo puedes entrenar.',
  cierre: '¿Y qué tiene sentido para ti?',

  // Capa 1 — formas de vivir el entrenamiento.
  formasNota: 'No son niveles. Son distintas formas de entrenar.',
  formas: [
    {
      id: 'aprender', titulo: 'Aprender',
      concepto: 'Empiezas desde cero.',
      texto: 'Aprendes a colocarte, moverte, golpear y defenderte. Trabajas con saco (una bolsa pesada que se golpea), manoplas (las almohadillas que sujeta tu entrenador) y ejercicios técnicos. Repites, corriges y vuelves a intentarlo hasta que el movimiento empieza a salir de forma natural.',
      etiquetas: ['No necesitas experiencia', 'No necesitas hacer sparring (practicar contra otra persona)'],
      cierre: 'Puedes aprender este deporte sin tener que pelear.',
    },
    {
      id: 'entrenar', titulo: 'Entrenar',
      concepto: 'Entrena tu cuerpo a través del combate.',
      texto: 'Combinas técnica, movimiento y preparación física. Trabajas fuerza, resistencia, coordinación y movilidad mientras aprendes a golpear, moverte y combinar golpes.',
      etiquetas: ['Sesión física y dinámica', 'Exigente', 'No es una pelea'],
      cierre: 'Una forma diferente de ponerte en forma mientras aprendes un deporte.',
    },
    {
      id: 'peleador', titulo: 'Vivir el entrenamiento de un peleador',
      concepto: 'Descubre cómo se prepara un peleador.',
      texto: 'Técnica, saco, manoplas, desplazamientos, combinaciones, reacción, preparación física y situaciones cada vez más exigentes.',
      etiquetas: ['Aunque nunca vayas a competir'],
      cierre: 'La intensidad y la dificultad se adaptan a tu nivel.',
    },
    {
      id: 'sparring', titulo: 'Sparring',
      concepto: 'Practicar lo aprendido con un compañero.',
      texto: 'Cuando tienes una base técnica suficiente, puedes empezar a trabajar con un compañero. Practicas lo que has aprendido frente a otra persona y empiezas a trabajar la distancia, la reacción, la defensa y la adaptación.',
      destacada: ['No es una pelea.', 'Es una forma de aprender.'],
      etiquetas: ['No es obligatorio', 'No es para el primer día', 'Se introduce poco a poco', 'Se adapta a tu nivel', 'Finalidad técnica'],
    },
    {
      id: 'competir', titulo: 'Competir',
      concepto: 'Si algún día quieres llevarlo más lejos.',
      texto: 'El entrenamiento puede orientarse hacia la competición: preparación específica, estrategia, táctica, acondicionamiento físico y sparring. Es una orientación más, no un nivel superior.',
      destacada: ['Competir es una posibilidad,', 'no un requisito para entrenar.'],
    },
  ],

  // Puente entre capas: forma de entrenar y disciplina son DOS decisiones distintas, y todavía no hay que combinarlas.
  puente: {
    titulo: 'Forma de entrenar ≠ disciplina.',
    forma: { etiqueta: '¿Cómo puedes entrenar?', texto: 'Las formas de entrenamiento que acabas de ver.' },
    disciplina: { etiqueta: '¿Qué disciplina quieres explorar?', texto: 'Boxeo, K1 o Muay Thai.' },
  },

  // Capa 2 — exploración de disciplinas (interacción con los luchadores 3D). disciplinasIntro precede a
  // la pista de exploración: encuadra que, dentro del Striking, hay varias disciplinas antes de nombrarlas.
  disciplinasIntro: [
    'AHORA SÍ. CONOCE LAS DISCIPLINAS.',
    'Comparten el golpeo, pero cambian las reglas, las herramientas y la forma de combatir.',
  ],
  // Etiqueta del bloque de atributos: son énfasis/herramientas, nunca puntuación ni ranking.
  atributosEtiqueta: 'Énfasis · herramientas',
  explorar: 'Toca a cada luchador para conocer su disciplina',
  volver: 'Toca de nuevo al luchador para volver',
  // Aclaración breve del servicio, DESPUÉS de la exploración. Sin precios, planes, método, evaluación ni reserva.
  servicio: {
    titulo: '¿Cómo sería entrenarla contigo?',
    linea1: 'ENTRENAMIENTO PRIVADO DE DEPORTES DE CONTACTO.',
    linea2: 'Adaptado a tu nivel, tu objetivo y tu forma de entrenar.',
    linea3: 'En Madrid, donde tenga sentido para ti.',
  },
  enUnaSesion: 'En una sesión',
  enClaro: 'En claro',
};

// --- EXPLORE (V22 · paso 3) ---
// Experiencia de decisión que sigue al Bridge (Character Select + parte de Disciplines). Dos decisiones, en este orden:
//   1) ¿Cómo quieres entrenar?  → selectedTrainingMode (las cinco FORMAS de `seleccion.formas`; no son niveles)
//   2) ¿Qué disciplina?         → selectedDiscipline  (BOXEO · K1 / KICKBOXING · MUAY THAI, de Data/Disciplines.js)
// Todo lo que explica cada forma (texto, etiquetas, cierre) y cada disciplina (descripción, entrenamiento, atributos, glosario)
// se reutiliza de `seleccion` y de Data/Disciplines.js: aquí solo viven los títulos del bloque y las frases de una línea.
export const explore = {
  titulo: 'No todo el mundo entrena por lo mismo.',
  intro: 'Descubre qué tipo de experiencia encaja contigo.',
  // Una línea por forma (la explicación completa aparece solo al elegirla: seleccion.formas[i]).
  modos: {
    aprender: 'Entender la técnica y construir una base sólida.',
    entrenar: 'Mejorar condición física, coordinación, movilidad y capacidad de combate.',
    peleador: 'Experimentar una preparación más completa y exigente.',
    sparring: 'Aplicar lo aprendido frente a otra persona, con control y criterio.',
    competir: 'Prepararte específicamente para competir cuando ese sea tu objetivo.',
  },
  // Títulos visibles de las cinco opciones (en este orden exacto).
  modosTitulo: {
    aprender: 'Aprender',
    entrenar: 'Entrenar',
    peleador: 'Vivir el entrenamiento de un peleador',
    sparring: 'Sparring',
    competir: 'Competir',
  },
  notaModos: 'No son niveles. Son formas distintas de entrenar.',
  disciplinasTitulo: 'Después elegimos cómo.',
  // Etiquetas de los bloques de la disciplina elegida.
  bloques: { personaje: 'Personaje y vídeo', que: 'Qué es', como: 'Cómo se entrena', desarrolla: 'Qué desarrolla', glosario: 'Glosario' },
  tuEleccion: 'Tu elección',
  verLas3: 'Ver las tres disciplinas',
  seleccionado: 'Seleccionado',
  profundizar: 'Profundizar',
  cerrar: 'Cerrar',
};

// --- 03 Método: cinco pasos del sistema de entrenamiento y desarrollo individual ---
export const advisorySubstages = [
  {
    id: 'apertura', label: 'Método',
    titular: ['UN ENTRENAMIENTO QUE', 'EVOLUCIONA CONTIGO.'],
  },
  {
    id: 'disciplinas', label: 'Aprende de\u00a0diferentes disciplinas', num: '01', n: 'APRENDE DE DIFERENTES DISCIPLINAS',
    texto: 'Boxeo para las manos, Muay Thai para las piernas y el cuerpo a cuerpo, kickboxing y K1 para enlazarlo todo. No tienes que elegir antes de empezar: aprendes a usar cada recurso y a saber cuándo te conviene.',
  },
  {
    id: 'movimiento', label: 'Entiende cómo te mueves', num: '02', n: 'ENTIENDE CÓMO TE MUEVES',
    texto: 'No se trata solo de repetir golpes. Te grabo, vemos el vídeo y te digo qué cambiar: la postura, el equilibrio, de dónde sale la fuerza. Así entiendes por qué un golpe te sale bien y cómo volver a hacerlo.',
  },
  {
    id: 'estilo', label: 'Desarrolla tu propia forma de combatir', num: '03', n: 'DESARROLLA TU PROPIA FORMA DE COMBATIR',
    texto: 'No tienes que imitar a nadie. Partimos de cómo eres tú: aprovechamos lo que ya se te da bien y trabajamos lo que te falta, a tu ritmo y sin compararte con otros.',
  },
  {
    id: 'continuidad', label: 'Sigue aprendiendo fuera de cada sesión', num: '04', n: 'SIGUE APRENDIENDO FUERA DE CADA SESIÓN',
    texto: 'Lo que aprendes no se queda en la sesión. Podrás repasar tus vídeos y practicar en casa con ejercicios pensados para lo que estás mejorando. Cuando vuelves, seguimos donde lo dejamos.',
  },
  {
    id: 'valor', label: 'Mucho más que entrenar', num: '05', n: 'MUCHO MÁS QUE ENTRENAR',
    texto: 'No se trata simplemente de aprender varios deportes de combate o recibir un entrenamiento personalizado. Se trata de desarrollar tus capacidades mediante conocimientos técnicos, análisis del movimiento, correcciones y un entrenamiento adaptado a ti.',
    elementos: ['Experiencia multidisciplinar', 'Conocimiento técnico y biomecánico', 'Enseñanza, análisis y corrección', 'Adaptación a cada persona', 'Desarrollo técnico, físico, ofensivo y defensivo', 'Continuidad presencial y digital'],
    destacada: 'Aprende, comprende tu movimiento y construye tu propia evolución.',
  },
];

// Cierre integrado en el quinto paso de la metodología.
export const metodoCierre = ['Mucho más que entrenar.', 'Aprende, comprende tu movimiento y construye tu propia evolución.'];

// EVALUACIÓN INICIAL — producto concreto dentro del paso 02 · TE OBSERVO (aplicación práctica de «te observo»).
// CTA principal → BOOK existente (goToSection('book')). CTA secundario → información contextual en el propio paso (sin página nueva).
export const evaluacionInicial = {
  kicker: 'Primera sesión',
  kickerMetodo: 'Tu primer paso', // rótulo en Método (V27 MAPA · paso 5); Chen sigue usando `kicker`
  // La primera sesión (evaluación inicial) y la sesión privada cuestan lo mismo: 35 €.
  titulo: 'Evaluación inicial · sesión privada',
  precio: '35 €',
  texto: 'Una primera sesión privada para conocerte, observar cómo te mueves y entender qué necesitas.',
  nota: 'Si continúas con un plan mensual, cuenta como su primera sesión y pagas solo la diferencia.',
  cta: 'Reservar evaluación',
  ctaMas: 'Quiero saber más',
  // Contexto que se despliega con «Quiero saber más»: los mismos pasos del método aplicados a la primera sesión.
  mas: [
    ['Te conozco', 'Objetivo, experiencia, disponibilidad y contexto.'],
    ['Te observo', 'Cómo te mueves, antes de decidir qué necesitas.'],
    ['Después', 'Lo que vemos determina lo que trabajamos: de ahí sale tu plan a medida.'],
  ],
};


// --- 05 Chen ---
// Cada apartado puede llevar: texto[], datos[[clave, valor]], pasos[], imagen{src,alt}, enlace{href,label}, resenas[].
// Escena 05 muestra: CHEN → trayectoria → reseñas (prueba B2C: alumnos de sesiones privadas individuales).
// Método, formatos, planes, material y evaluación viven en las escenas 03/04 y NO se repiten aquí.
// Las fotos históricas solo apoyan la trayectoria; nada de galería ni de vídeos repetidos de Descubrir.
export const resenasGoogle = [
  { autor: 'Juan Vara', texto: 'El mejor entrenador que he tenido. Se adapta a todos los niveles. Te anima y corrige con mucha paciencia. Siempre tiene ejercicios preparados por secciones. Te graba las clases y luego te las manda recordando lo que se puede mejorar y cómo entrenarlo sólo en casa. Llevo unos meses con él y he mejorado muchísimo física, técnica y mentalmente. Espero seguir teniéndolo como entrenador muchos años más.' },
  { autor: 'Cris', texto: 'Encontrar a Chen fue todo un acierto! El gimnasio nunca fue para mí y por eso decidí empezar a entrenar Muay Thai. Tener a Chen como entrenador hace que todo sea mucho más fácil.\n\nGracias a él no solo estoy mejorando mi condición física, sino que también estoy disfrutando muchísimo de todo el proceso de aprendizaje. Es muuuy paciente, explica las técnicas de forma clara y siempre se adapta a mis necesidades y a mi ritmo. Lo súper recomiendo!' },
  { autor: 'María Fernández García', texto: 'Nunca había entrenado artes marciales, y he dado con él dos clases y es una pasada todo lo que he aprendido en solo dos días, me encanta esa hora de entrenamiento con él, es genial, súper recomendado, si tienes dudas, no lo pienses y apúntate, te encantará ❤️❤️❤️' },
  { autor: 'Guillermo', texto: 'Alex es enormemente comprometido y formal. En clase se adapta a tus necesidades y pone todas las facilidades para que puedas aprender, además es muy didáctico. Es un gran profesional y una estupenda persona, de esas que no es fácil encontrar.' },
  { autor: 'Álvaro O.C.', texto: 'Clases de altísimo nivel. Gran capacidad para adaptar el ritmo a cada alumno, sea cual sea su base. El enfoque en los ejercicios complementarios es un plus que no encuentras en cualquier sitio. ¡De 10!' },
  { autor: 'Matias Mc', texto: '¡El mejor sitio para aprender Muay Thai! No importa si nunca te has puesto unos guantes o si ya compites; el entrenamiento es totalmente personalizado. ¡Totalmente recomendado!' },
  { autor: 'Nancy Coralin', texto: 'Para mí una de las experiencias más gratificante, excelente profesional y su amabilidad sin igual.....' },
  { autor: 'Laura Bastida', texto: 'Gran profesional y gran persona. Se nota la pasión que pone en cada clase, cuidando cada detalle y adaptando los entrenamientos al nivel y las necesidades de cada…' },
  { autor: 'José María Gárate Marquerie', texto: 'Muy buenas clases, atención 100% personalizada! Muy recomendable' },
];

export const dossierItems = [
  {
    id: 'chen', label: 'Alex Chen', titulo: 'Peleador. Entrenador.',
    texto: ['Compito en Muay Thai y K1, y entreno dentro de un entorno con deportistas vinculados a la selección española y campeones nacionales FEKM. Ese cuidado por la técnica lo llevo a cada sesión, siempre a tu ritmo.'],
  },
  {
    id: 'trayectoria', label: 'Trayectoria',
    datos: [['Disciplinas', 'Muay Thai y K1'], ['Resultado', site.logro], ['Eventos', 'Experiencia de Muay Thai en El Corte Inglés · Madrid, 2026']],
    imagen: { src: '/IMG_3495.webp', alt: 'Chen, con pantalón corto rojo, de pie en el ring durante una competición federada FEKM de K1/Muay Thai' },
  },
  {
    // Solo lo lee Data/B2B.js (títulos de los 4 pasos). La escena 05 NO lo muestra (ProofChen.jsx lo filtra).
    id: 'metodo', label: 'Método',
    pasos: [
      { titulo: 'Te conozco', texto: 'Objetivo, experiencia, preferencias, necesidades y qué quieres desarrollar.' },
      { titulo: 'Te observo', texto: 'Lo que vemos se convierte en decisiones.' },
      { titulo: 'Entrenamos', texto: 'Cada sesión tiene un propósito.' },
      { titulo: 'Seguimos',   texto: 'El proceso cambia contigo.' },
    ],
  },
  {
    id: 'resenas', label: 'Lo que dicen los alumnos',
    resenas: resenasGoogle,
    enlace: { href: site.maps, label: 'Ver en Google Maps' },
  },
];

// --- 06 Reserva ---
export const reserva = {
  titulo: 'Sesión individual · 35 €',
  subtitulo: 'Reserva directa',
  texto: 'En una hora conozco tu nivel, trabajamos la técnica y te digo qué mejorar. No necesitas experiencia ni traer material: voy a tu zona de Madrid y lo llevo yo.',
  // Dos caminos: reservar ya (calendario directo) o descubrir antes de decidir.
  caminos: {
    directo: { titulo: 'YA SÉ LO QUE QUIERO', accion: 'Sesión individual · 35 € → elige día y hora.' },
    dudas: { titulo: 'TODAVÍA NO LO TENGO CLARO', accion: 'Descubre las disciplinas antes de decidir.' },
  },
  // Única aclaración que reduce fricción (FAQ «¿Cómo funciona la reserva?»): el resto del proceso ya se explica en 03/04.
  despuesTitulo: 'Qué pasa después de reservar',
  despues: [
    ['Antes', 'Eliges día, hora y sitio: tu casa, un parque o donde te venga bien en Madrid. Te llega la confirmación al correo y no hay nada más que hacer. Solo trae ropa cómoda y agua.'],
    ['Durante', '60 minutos a tu ritmo. Veo cómo te mueves, trabajamos los fundamentos y te corrijo en el momento.'],
    ['Después', 'Te digo qué mejorar y cómo seguir. Si contratas un plan mensual, esta sesión ya cuenta como la primera y pagas solo la diferencia. Con el de 4 sesiones, te quedan 3. Si no, no hay ningún compromiso.'],
  ],
};

// --- Extras (fuera de los 6 capítulos): FAQ, empresas (materia prima del recorrido B2B), cierre ---
export const faq = [
  { q: '¿Puedo empezar completamente desde cero?', a: 'Sí. No se presupone ninguna experiencia previa — se empieza desde tu nivel real, priorizando técnica y progresión segura.' },
  { q: '¿Tengo que estar en forma para empezar?', a: 'No. La condición física se construye entrenando, no es un requisito de entrada. La intensidad se adapta a ti desde el primer día.' },
  { q: '¿Dónde entrenamos?', a: 'Las sesiones individuales y en pareja, donde te venga bien en Madrid: en tu casa, en un parque o en otro espacio de tu zona. Voy yo, con todo el material incluido. El sitio lo eliges tú al reservar. Los grupos entrenan en puntos fijos, que ves en «Grupos reducidos».' },
  { q: '¿Cuánto cuesta?', a: 'La sesión individual, 35 €. En pareja, 20 € por persona y sesión. En grupo reducido, 15 € la clase suelta, sin plan mensual, o desde 55 € al mes. Los planes individuales empiezan en 110 € al mes.' },
  { q: '¿Qué ocurre en mi primera sesión?', a: 'Evaluamos tu nivel y tu objetivo, y empezamos a trabajar fundamentos. Solo necesitas ropa deportiva cómoda y agua — el material técnico lo llevo yo.' },
  { q: '¿Tengo que comprar material?', a: `${materialTexto} El Kit de Inicio (${kitInicio.precio} €: guantes + vendas + bucal) es opcional. Y si quieres empezar o regalar con todo, hay packs con el kit, una comba y la primera sesión: ${packs.map((p) => `${p.precio} € ${p.formato === 'grupo' ? 'en grupo' : 'individual'}`).join(' o ')}.` },
  { q: '¿Tengo que hacer sparring o competir?', a: 'No. El sparring no es obligatorio ni es para el primer día: se introduce poco a poco, se adapta a tu nivel y es una forma de aprender, no una pelea. Y puedes entrenar solo por técnica y bienestar, sin ninguna intención de competir.' },
  { q: '¿Y si no sé qué disciplina elegir?', a: 'No necesitas saberlo. En la primera sesión vemos tu nivel y lo que buscas, y te oriento entre boxeo, kickboxing, K1 y Muay Thai.' },
  { q: '¿Cómo funciona la reserva?', a: 'Todo en la web. Para una sesión individual o en pareja eliges día, hora y sitio, y confirmas. Para un plan mensual, eliges el plan y reservas igual tu primera sesión. Para un grupo, eliges el día y te apuntas. No hace falta que me escribas. Si ninguna hora te encaja, debajo del calendario me dices qué días puedes: ves las que tengo libres o te busco una. El pago de la sesión se gestiona aparte, no online.' },
  { q: '¿Y si no puedo ir?', a: 'Lo cambias tú en la web, con 24 horas de antelación. En una sesión individual o en pareja, con el enlace para cambiar la hora que te sale al reservar. En un grupo, entra en tu plaza y elige otro día o déjala libre.' },
  { q: '¿Cómo sé qué plan elegir?', a: 'No hace falta decidirlo antes de empezar. Después de tu primera sesión te oriento sobre el plan que mejor encaja contigo, y siempre puedes cambiar de plan más adelante. Esa sesión ya cuenta como la primera del plan: pagas solo la diferencia. Por ejemplo, en Arsenal (110 € por 4 sesiones) te quedarían 3 sesiones y 75 € por pagar. En grupo es igual: si pruebas una clase por 15 € y coges el mes de 55 €, te quedan 3 clases y 40 € por pagar.' },
];

export const empresas = {
  texto: 'El mismo método y la misma exigencia técnica, adaptados a equipos, huéspedes, comunidades y eventos.',
  items: [
    { nombre: 'Empresas', texto: 'Team building y bienestar físico para equipos — sesiones puntuales o programas recurrentes en tu oficina.' },
    { nombre: 'Hoteles', texto: 'Experiencias de combate para huéspedes, como actividad diferencial dentro de tu oferta de bienestar o actividad física.' },
    { nombre: 'Urbanizaciones / residenciales', texto: 'Entrenamientos privados o en grupo reducido para vecinos, dentro de la propia comunidad.' },
    { nombre: 'Eventos', texto: 'Activaciones y experiencias de deportes de combate para eventos puntuales.' },
  ],
  ayuda: 'Cuéntame el tipo de organización, número aproximado de participantes, ubicación y fecha, y te preparo una propuesta.',
  mensaje: 'Hola, estoy interesado/a en una propuesta de entrenamiento para empresa/hotel/evento.',
};

export const cierre = {
  titulo: 'No necesitas saber qué entrenar.',
  texto: 'Descubre tu disciplina — o reserva directamente si ya lo tienes claro.',
  yaSe: 'Ya sé lo que quiero — Reservar →',
  noSe: 'No sé qué elegir — Solicitar asesoramiento →',
  mensajeAsesoria: 'Hola, sigo sin tener claro qué disciplina encaja conmigo. ¿Podéis orientarme?',
};
