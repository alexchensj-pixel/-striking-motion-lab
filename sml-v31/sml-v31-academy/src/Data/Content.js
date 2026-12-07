// Estructura de la experiencia + contenido real (procedente de la web anterior, STRIKING_MOTION_LAB_PLANES_v8).
// Lo que la web anterior no tenÃ­a no se muestra: nada de texto provisional en pantalla (ver README â Huecos abiertos).
import { video, image, poster } from './Media.js';

// --- Datos de negocio (contacto, enlaces) ---
export const site = {
  nombre: 'Striking Motion Lab',
  claim: '1% Better Everyday',
  ciudad: 'Madrid',
  disciplinas: 'Muay Thai Â· Boxeo Â· Kickboxing Â· K1',
  whatsapp: '34603809155',            // formato internacional, sin +
  whatsappVisible: '603 809 155',
  instagram: { url: 'https://instagram.com/strikingmotionlab', handle: '@strikingmotionlab' },
  maps: 'https://maps.app.goo.gl/ZNfZvn9qgp2F7xiW9?g_st=ic',
  // Calendly (reserva directa de la SesiÃ³n Privada). ParÃ¡metros de color = los de la web anterior.
  calendlyBase: 'https://calendly.com/alexchensj',
  calendly: 'https://calendly.com/alexchensj?hide_gdpr_banner=1&background_color=0a0a0a&text_color=f2efe8&primary_color=9a1f2d',
  logro: '3.Âº â Copa de EspaÃ±a 2025 Â· FEKM / WAKO',
};

// Enlace de WhatsApp con mensaje ya escrito.
export const waLink = (msg) => `https://wa.me/${site.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;

// Frases ya aprobadas que estaban repetidas en Chen y en la FAQ. Se definen una sola vez para poder usarlas
// en el momento en que el cliente necesita entenderlas (Scene 03, Scene 04, FAQ) sin reescribirlas.
export const evaluacionInicialTexto = 'Empiezas con la EvaluaciÃ³n inicial: sesiÃ³n presencial y privada (30â¬). Sirve para analizar tu punto de partida y construir tu plan a medida. Si despuÃ©s contratas un plan mensual, ese importe se descuenta del primer mes.';
export const materialTexto = 'El material necesario para las sesiones lo aporta Striking Motion Lab: no necesitas comprar nada para empezar.';

// --- 01 Entrada ---
export const hero = {
  claim: 'No elijas tu entreno. DescÃºbrelo.',
  // El mismo claim, partido en tres lÃ­neas para el Ãºltimo momento de la Entrada (Entrada.jsx).
  claimLineas: ['No elijas', 'tu entreno.', 'DescÃºbrelo.'],
  // Dos caminos principales, con el mismo peso: quien no sabe quÃ© quiere descubre; quien ya lo sabe reserva sin pasar por Descubrir.
  noSe: { pre: 'No sÃ© quÃ© quiero', accion: 'Descubrir', aux: 'Explora el mundo del combate.' },
  yaSe: { pre: 'Ya sÃ© quÃ© quiero', accion: 'Reservar', aux: 'EvaluaciÃ³n inicial Â· sesiÃ³n privada Â· 30 â¬' },
  // Ruta secundaria (no compite con las dos anteriores).
  ctaB2B: 'Empresas Â· Hoteles Â· Eventos â',
  // V22 â mensaje principal de HOME (visible desde el primer fotograma; no depende de ninguna animaciÃ³n ni del scroll).
  marca: 'Striking Motion Lab',
  titulo: ['Entrenamiento privado', 'de deportes de combate', 'en Madrid.'],
  disciplinasLinea: 'Boxeo Â· K1 Â· Muay Thai',
  ctaReservar: 'Reservar Â· 30 â¬',
  contexto: 'Madrid Â· Sesiones privadas Â· Grupos reducidos',
  kicker: 'Madrid Â· Muay Thai Â· Boxeo Â· Kickboxing Â· K1',
  // Sin uso en pantalla. Reescrito: la web no recomienda disciplina automÃ¡ticamente.
  texto: 'Entrenamiento privado de deportes de contacto en Madrid.',
};

// Secuencia narrativa de la Escena 01 (curiosidad â entrar â descubrir). Nada de info tÃ©cnica/planes/
// evaluaciÃ³n aquÃ­ â eso vive en Escena 03. Se muestra progresivo, nunca junto, scrubeado con el scroll real
// del capÃ­tulo (ver Entrada.jsx#build). El Ãºltimo momento es ahora el claim (hero.claimLineas) + los dos CTA;
// `vive` y `apoyo` ya no se muestran (eran explicaciÃ³n del mÃ©todo: pertenecen a escenas posteriores).
export const entradaNarrativa = {
  pregunta: ['Â¿Alguna vez te has', 'preguntado cÃ³mo se sentirÃ­a', 'vivir el combate?'],
  entra: 'Entra.',
  entraSub: 'Descubre el mundo del combate.',
  vive: 'VÃ­velo en primera persona.',
  apoyo: ['Aprende cÃ³mo se entrena.', 'Adapta el proceso a ti.', 'Construye tu propia evoluciÃ³n.'],
};

// vh = longitud de scroll del capÃ­tulo (incluye la pantalla visible).
// id = nombre tÃ©cnico interno del mÃ³dulo (Experience/<Id>). label = lo que ve el usuario.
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
// Umbrales narrativos entre capÃ­tulos (tramo de scroll con velo + viaje de cÃ¡mara).
export const thresholdLabels = {
  'entrada>asesoria-lab': 'Tu primer paso',
  'asesoria-lab>slot': 'De la primera sesiÃ³n al entrenamiento',
  'slot>proof-chen': 'ResoluciÃ³n Â· evidencia',
  'proof-chen>reserva': 'Acceso',
};

// Secuencia ordenada de tramos de scroll: capÃ­tulo, umbral, capÃ­tulo, umbral...
export const segmentKeys = scrollChapters.flatMap((c, i) =>
  i < scrollChapters.length - 1 ? [c.id, `${c.id}>${scrollChapters[i + 1].id}`] : [c.id]
);

// --- Bridge Â· escena narrativa HOME â EXPLORE (CUERPO â COMBATE â MAPA â STRIKING â DISCIPLINAS) ---
// Vive DENTRO del umbral 'entrada>asesoria-lab' (ver Threshold.jsx + Experience/Entrada/Bridge.jsx): no es un capÃ­tulo nuevo,
// no tiene sala 3D propia (Scene/Environment/Bridge/BridgeHall.jsx envuelve el tramo final del corredor de Entrada) y los tres
// luchadores permanecen ocultos mientras dura (BRIDGE_END / BRIDGE_OUT_END en Scene/Transitions/scrollState.js).
// Copy cerrado: no se reescribe ni se resume aquÃ­. EXPLORE NO lo repite (no hay mapa plegado en Explore): el mapa se cuenta una sola vez, aquÃ­.
export const bridge = {
  // Bloque 1 Â· EL CUERPO: el cuerpo condiciona la forma de combatir; Tyson y McGregor, como ejemplos opuestos.
  cuerpo: {
    titulo: ['CADA PERSONA TIENE UNAS CARACTERÃSTICAS FÃSICAS DIFERENTES.'],
    apoyo: 'Altura, alcance, movilidad, coordinaciÃ³n, velocidad, etc.',
  },
  ejemplos: {
    casos: [
      { nombre: 'PIENSA EN MIKE TYSON:', texto: 'DISTANCIA CORTA, EXPLOSIVIDAD, MOVIMIENTOS COMPACTOS.' },
      { nombre: 'O EN CONOR McGREGOR:', texto: 'ALCANCE, DISTANCIA Y TRABAJO DE PIERNAS.' },
    ],
  },
  // Bloque 2 Â· EL COMBATE: de ambos ejemplos â no existe una Ãºnica manera de combatir.
  combate: {
    texto: 'PERO NO TODAS LAS PERSONAS COMBATEN DE LA MISMA FORMA.',
  },
  // Bloque 3 Â· EL MAPA: se revela capa a capa, de arriba abajo (misma pila con profundidad de siempre).
  mapa: {
    pasos: [
      'COMBATE',
      'ARTES MARCIALES / DEPORTES DE COMBATE',
      'STRIKING + GRAPPLING',
      'STRIKING',
      'BOXEO Â· K1 / KICKBOXING Â· MUAY THAI',
    ],
  },
};

// --- 02 Descubrir ---
// Escena 02 = "Â¿QuÃ© posibilidades existen?". Se lee desde la pregunta del cliente ("si entro aquÃ­, Â¿cÃ³mo puedo
// entrenar?"), no desde la del entrenador. Dos capas SEPARADAS: (1) formas de entrenar, (2) disciplinas.
// Las formas NO son una escalera (ninguna vale mÃ¡s que otra): por eso se presentan una a una, con un Ã­ndice de
// cinco marcas iguales y una nota explÃ­cita. Todo se escribe como si se lo contÃ¡ramos a alguien que nunca ha
// pisado un gimnasio de combate: si aparece un tÃ©rmino tÃ©cnico, se explica en el mismo sitio.
// Los textos van en minÃºscula/normal: las versiones en mayÃºsculas (display) se aplican por CSS.
export const seleccion = {
  // Eje de la escena (tÃ­tulo) y cierre. La pregunta final NO responde nada: abre la siguiente fase.
  pregunta: 'Â¿QuÃ© posibilidades existen?',
  lead: 'Antes de elegir una disciplina, descubre cÃ³mo puedes entrenar.',
  cierre: 'Â¿Y quÃ© tiene sentido para ti?',

  // Capa 1 â formas de vivir el entrenamiento.
  formasNota: 'No son niveles. Son distintas formas de entrenar.',
  formas: [
    {
      id: 'aprender', titulo: 'Aprender',
      concepto: 'Empiezas desde cero.',
      texto: 'Aprendes a colocarte, moverte, golpear y defenderte. Trabajas con saco (una bolsa pesada que se golpea), manoplas (las almohadillas que sujeta tu entrenador) y ejercicios tÃ©cnicos. Repites, corriges y vuelves a intentarlo hasta que el movimiento empieza a salir de forma natural.',
      etiquetas: ['No necesitas experiencia', 'No necesitas hacer sparring (practicar contra otra persona)'],
      cierre: 'Puedes aprender este deporte sin tener que pelear.',
    },
    {
      id: 'entrenar', titulo: 'Entrenar',
      concepto: 'Entrena tu cuerpo a travÃ©s del combate.',
      texto: 'Combinas tÃ©cnica, movimiento y preparaciÃ³n fÃ­sica. Trabajas fuerza, resistencia, coordinaciÃ³n y movilidad mientras aprendes a golpear, moverte y combinar golpes.',
      etiquetas: ['SesiÃ³n fÃ­sica y dinÃ¡mica', 'Exigente', 'No es una pelea'],
      cierre: 'Una forma diferente de ponerte en forma mientras aprendes un deporte.',
    },
    {
      id: 'peleador', titulo: 'Vivir el entrenamiento de un peleador',
      concepto: 'Descubre cÃ³mo se prepara un peleador.',
      texto: 'TÃ©cnica, saco, manoplas, desplazamientos, combinaciones, reacciÃ³n, preparaciÃ³n fÃ­sica y situaciones cada vez mÃ¡s exigentes.',
      etiquetas: ['Aunque nunca vayas a competir'],
      cierre: 'La intensidad y la dificultad se adaptan a tu nivel.',
    },
    {
      id: 'sparring', titulo: 'Sparring',
      concepto: 'Practicar lo aprendido con un compaÃ±ero.',
      texto: 'Cuando tienes una base tÃ©cnica suficiente, puedes empezar a trabajar con un compaÃ±ero. Practicas lo que has aprendido frente a otra persona y empiezas a trabajar la distancia, la reacciÃ³n, la defensa y la adaptaciÃ³n.',
      destacada: ['No es una pelea.', 'Es una forma de aprender.'],
      etiquetas: ['No es obligatorio', 'No es para el primer dÃ­a', 'Se introduce poco a poco', 'Se adapta a tu nivel', 'Finalidad tÃ©cnica'],
    },
    {
      id: 'competir', titulo: 'Competir',
      concepto: 'Si algÃºn dÃ­a quieres llevarlo mÃ¡s lejos.',
      texto: 'El entrenamiento puede orientarse hacia la competiciÃ³n: preparaciÃ³n especÃ­fica, estrategia, tÃ¡ctica, acondicionamiento fÃ­sico y sparring. Es una orientaciÃ³n mÃ¡s, no un nivel superior.',
      destacada: ['Competir es una posibilidad,', 'no un requisito para entrenar.'],
    },
  ],

  // Puente entre capas: forma de entrenar y disciplina son DOS decisiones distintas, y todavÃ­a no hay que combinarlas.
  puente: {
    titulo: 'Forma de entrenar â  disciplina.',
    forma: { etiqueta: 'Â¿CÃ³mo puedes entrenar?', texto: 'Las formas de entrenamiento que acabas de ver.' },
    disciplina: { etiqueta: 'Â¿QuÃ© disciplina quieres explorar?', texto: 'Boxeo, K1 o Muay Thai.' },
  },

  // Capa 2 â exploraciÃ³n de disciplinas (interacciÃ³n con los luchadores 3D). disciplinasIntro precede a
  // la pista de exploraciÃ³n: encuadra que, dentro del Striking, hay varias disciplinas antes de nombrarlas.
  disciplinasIntro: [
    'AHORA SÃ. CONOCE LAS DISCIPLINAS.',
    'Comparten el golpeo, pero cambian las reglas, las herramientas y la forma de combatir.',
  ],
  // Etiqueta del bloque de atributos: son Ã©nfasis/herramientas, nunca puntuaciÃ³n ni ranking.
  atributosEtiqueta: 'Ãnfasis Â· herramientas',
  explorar: 'Toca a cada luchador para conocer su disciplina',
  volver: 'Toca de nuevo al luchador para volver',
  // AclaraciÃ³n breve del servicio, DESPUÃS de la exploraciÃ³n. Sin precios, planes, mÃ©todo, evaluaciÃ³n ni reserva.
  servicio: {
    titulo: 'Â¿CÃ³mo serÃ­a entrenarla contigo?',
    linea1: 'ENTRENAMIENTO PRIVADO DE DEPORTES DE CONTACTO.',
    linea2: 'Adaptado a tu nivel, tu objetivo y tu forma de entrenar.',
    linea3: 'En Madrid, donde tenga sentido para ti.',
  },
  enUnaSesion: 'En una sesiÃ³n',
  enClaro: 'En claro',
};

// --- EXPLORE (V22 Â· paso 3) ---
// Experiencia de decisiÃ³n que sigue al Bridge (Character Select + parte de Disciplines). Dos decisiones, en este orden:
//   1) Â¿CÃ³mo quieres entrenar?  â selectedTrainingMode (las cinco FORMAS de `seleccion.formas`; no son niveles)
//   2) Â¿QuÃ© disciplina?         â selectedDiscipline  (BOXEO Â· K1 / KICKBOXING Â· MUAY THAI, de Data/Disciplines.js)
// Todo lo que explica cada forma (texto, etiquetas, cierre) y cada disciplina (descripciÃ³n, entrenamiento, atributos, glosario)
// se reutiliza de `seleccion` y de Data/Disciplines.js: aquÃ­ solo viven los tÃ­tulos del bloque y las frases de una lÃ­nea.
export const explore = {
  titulo: 'No todo el mundo entrena por lo mismo.',
  intro: 'Descubre quÃ© tipo de experiencia encaja contigo.',
  // Una lÃ­nea por forma (la explicaciÃ³n completa aparece solo al elegirla: seleccion.formas[i]).
  modos: {
    aprender: 'Entender la tÃ©cnica y construir una base sÃ³lida.',
    entrenar: 'Mejorar condiciÃ³n fÃ­sica, coordinaciÃ³n, movilidad y capacidad de combate.',
    peleador: 'Experimentar una preparaciÃ³n mÃ¡s completa y exigente.',
    sparring: 'Aplicar lo aprendido frente a otra persona, con control y criterio.',
    competir: 'Prepararte especÃ­ficamente para competir cuando ese sea tu objetivo.',
  },
  // TÃ­tulos visibles de las cinco opciones (en este orden exacto).
  modosTitulo: {
    aprender: 'Aprender',
    entrenar: 'Entrenar',
    peleador: 'Vivir el entrenamiento de un peleador',
    sparring: 'Sparring',
    competir: 'Competir',
  },
  notaModos: 'No son niveles. Son formas distintas de entrenar.',
  disciplinasTitulo: 'DespuÃ©s elegimos cÃ³mo.',
  // Etiquetas de los bloques de la disciplina elegida.
  bloques: { personaje: 'Personaje y vÃ­deo', que: 'QuÃ© es', como: 'CÃ³mo se entrena', desarrolla: 'QuÃ© desarrolla', glosario: 'Glosario' },
  tuEleccion: 'Tu elecciÃ³n',
  verLas3: 'Ver las tres disciplinas',
  seleccionado: 'Seleccionado',
  profundizar: 'Profundizar',
  cerrar: 'Cerrar',
};

// --- 03 MÃ©todo: cinco pasos del sistema de entrenamiento y desarrollo individual ---
export const advisorySubstages = [
  {
    id: 'apertura', label: 'MÃ©todo',
    titular: ['UN ENTRENAMIENTO QUE', 'EVOLUCIONA CONTIGO.'],
  },
  {
    id: 'disciplinas', label: 'Aprende de diferentes disciplinas', num: '01', n: 'APRENDE DE DIFERENTES DISCIPLINAS',
    texto: 'DetrÃ¡s de cada entrenamiento hay conocimientos de boxeo, Kickboxing, K1 y Muay Thai, junto con recursos tÃ©cnicos de otras disciplinas. AprenderÃ¡s a utilizar diferentes herramientas de movimiento y combate, entendiendo cÃ³mo y cuÃ¡ndo aplicarlas.',
  },
  {
    id: 'movimiento', label: 'Entiende cÃ³mo te mueves', num: '02', n: 'ENTIENDE CÃMO TE MUEVES',
    texto: 'No se trata solo de repetir golpes. AprenderÃ¡s a mejorar tu mecÃ¡nica corporal, coordinaciÃ³n, equilibrio, transferencia de fuerza y desplazamientos. ComprenderÃ¡s cÃ³mo ejecutar cada movimiento y quÃ© puedes mejorar para hacerlo con mayor eficacia.',
  },
  {
    id: 'estilo', label: 'Desarrolla tu propia forma de combatir', num: '03', n: 'DESARROLLA TU PROPIA FORMA DE COMBATIR',
    texto: 'No tienes que imitar el estilo de otra persona. Trabajaremos sobre tus caracterÃ­sticas, aprovecharemos tus fortalezas y desarrollaremos los aspectos que necesitas mejorar. AprenderÃ¡s a utilizar los recursos tÃ©cnicos que mejor se adapten a tus capacidades.',
  },
  {
    id: 'continuidad', label: 'Sigue aprendiendo fuera de cada sesiÃ³n', num: '04', n: 'SIGUE APRENDIENDO FUERA DE CADA SESIÃN',
    texto: 'Tu aprendizaje no termina al acabar el entrenamiento. PodrÃ¡s reforzar lo trabajado mediante vÃ­deos de tus sesiones, contenidos formativos y ejercicios. Los recursos digitales complementan el trabajo presencial y te ayudan a revisar tu ejecuciÃ³n y seguir evolucionando.',
  },
  {
    id: 'valor', label: 'Mucho mÃ¡s que entrenar', num: '05', n: 'MUCHO MÃS QUE ENTRENAR',
    texto: 'No se trata simplemente de aprender varios deportes de combate o recibir un entrenamiento personalizado. Se trata de desarrollar tus capacidades mediante conocimientos tÃ©cnicos, anÃ¡lisis del movimiento, correcciones y un entrenamiento adaptado a ti.',
    elementos: ['Experiencia multidisciplinar', 'Conocimiento tÃ©cnico y biomecÃ¡nico', 'EnseÃ±anza, anÃ¡lisis y correcciÃ³n', 'AdaptaciÃ³n a cada persona', 'Desarrollo tÃ©cnico, fÃ­sico, ofensivo y defensivo', 'Continuidad presencial y digital'],
    destacada: 'Aprende, comprende tu movimiento y construye tu propia evoluciÃ³n.',
  },
];

// Cierre integrado en el quinto paso de la metodologÃ­a.
export const metodoCierre = ['Mucho mÃ¡s que entrenar.', 'Aprende, comprende tu movimiento y construye tu propia evoluciÃ³n.'];

// EVALUACIÃN INICIAL â producto concreto dentro del paso 02 Â· TE OBSERVO (aplicaciÃ³n prÃ¡ctica de Â«te observoÂ»).
// CTA principal â BOOK existente (goToSection('book')). CTA secundario â informaciÃ³n contextual en el propio paso (sin pÃ¡gina nueva).
export const evaluacionInicial = {
  kicker: 'Primera sesiÃ³n',
  kickerMetodo: 'Tu primer paso', // rÃ³tulo en MÃ©todo (V27 MAPA Â· paso 5); Chen sigue usando `kicker`
  // Misma denominaciÃ³n en MÃ©todo, Sobre Chen y Reserva (oct 2026): es la sesiÃ³n privada de 30 â¬ que se reserva en el calendario.
  titulo: 'EvaluaciÃ³n inicial Â· sesiÃ³n privada',
  precio: '30 â¬',
  texto: 'Una primera sesiÃ³n privada para conocerte, observar cÃ³mo te mueves y entender quÃ© necesitas.',
  nota: 'Si continÃºas con un plan mensual, los 30 â¬ se descuentan del primer pago mensual.',
  cta: 'Reservar evaluaciÃ³n',
  ctaMas: 'Quiero saber mÃ¡s',
  // Contexto que se despliega con Â«Quiero saber mÃ¡sÂ»: los mismos pasos del mÃ©todo aplicados a la primera sesiÃ³n.
  mas: [
    ['Te conozco', 'Objetivo, experiencia, disponibilidad y contexto.'],
    ['Te observo', 'CÃ³mo te mueves, antes de decidir quÃ© necesitas.'],
    ['DespuÃ©s', 'Lo que vemos determina lo que trabajamos: de ahÃ­ sale tu plan a medida.'],
  ],
};


// --- 05 Chen ---
// Cada apartado puede llevar: texto[], datos[[clave, valor]], pasos[], imagen{src,alt}, enlace{href,label}, resenas[].
// Escena 05 muestra: CHEN â trayectoria â reseÃ±as (prueba B2C: alumnos de sesiones privadas individuales).
// MÃ©todo, formatos, planes, material y evaluaciÃ³n viven en las escenas 03/04 y NO se repiten aquÃ­.
// Las fotos histÃ³ricas solo apoyan la trayectoria; nada de galerÃ­a ni de vÃ­deos repetidos de Descubrir.
export const resenasGoogle = [
  { autor: 'Juan Vara', texto: 'El mejor entrenador que he tenido. Se adapta a todos los niveles. Te anima y corrige con mucha paciencia. Siempre tiene ejercicios preparados por secciones. Te graba las clases y luego te las manda recordando lo que se puede mejorar y cÃ³mo entrenarlo sÃ³lo en casa. Llevo unos meses con Ã©l y he mejorado muchÃ­simo fÃ­sica, tÃ©cnica y mentalmente. Espero seguir teniÃ©ndolo como entrenador muchos aÃ±os mÃ¡s.' },
  { autor: 'Cris', texto: 'Encontrar a Chen fue todo un acierto! El gimnasio nunca fue para mÃ­ y por eso decidÃ­ empezar a entrenar Muay Thai. Tener a Chen como entrenador hace que todo sea mucho mÃ¡s fÃ¡cil.\n\nGracias a Ã©l no solo estoy mejorando mi condiciÃ³n fÃ­sica, sino que tambiÃ©n estoy disfrutando muchÃ­simo de todo el proceso de aprendizaje. Es muuuy paciente, explica las tÃ©cnicas de forma clara y siempre se adapta a mis necesidades y a mi ritmo. Lo sÃºper recomiendo!' },
  { autor: 'MarÃ­a FernÃ¡ndez GarcÃ­a', texto: 'Nunca habÃ­a entrenado artes marciales, y he dado con Ã©l dos clases y es una pasada todo lo que he aprendido en solo dos dÃ­as, me encanta esa hora de entrenamiento con Ã©l, es genial, sÃºper recomendado, si tienes dudas, no lo pienses y apÃºntate, te encantarÃ¡ â¤ï¸â¤ï¸â¤ï¸' },
  { autor: 'Guillermo', texto: 'Alex es enormemente comprometido y formal. En clase se adapta a tus necesidades y pone todas las facilidades para que puedas aprender, ademÃ¡s es muy didÃ¡ctico. Es un gran profesional y una estupenda persona, de esas que no es fÃ¡cil encontrar.' },
  { autor: 'Ãlvaro O.C.', texto: 'Clases de altÃ­simo nivel. Gran capacidad para adaptar el ritmo a cada alumno, sea cual sea su base. El enfoque en los ejercicios complementarios es un plus que no encuentras en cualquier sitio. Â¡De 10!' },
  { autor: 'Matias Mc', texto: 'Â¡El mejor sitio para aprender Muay Thai! No importa si nunca te has puesto unos guantes o si ya compites; el entrenamiento es totalmente personalizado. Â¡Totalmente recomendado!' },
  { autor: 'Nancy Coralin', texto: 'Para mÃ­ una de las experiencias mÃ¡s gratificante, excelente profesional y su amabilidad sin igual.....' },
  { autor: 'Laura Bastida', texto: 'Gran profesional y gran persona. Se nota la pasiÃ³n que pone en cada clase, cuidando cada detalle y adaptando los entrenamientos al nivel y las necesidades de cadaâ¦' },
  { autor: 'JosÃ© MarÃ­a GÃ¡rate Marquerie', texto: 'Muy buenas clases, atenciÃ³n 100% personalizada! Muy recomendable' },
];

export const dossierItems = [
  {
    id: 'chen', label: 'Chen', titulo: 'Peleador. Entrenador.',
    texto: ['Compito en Muay Thai y K1, y entreno dentro de un entorno con deportistas vinculados a la selecciÃ³n espaÃ±ola y campeones nacionales FEKM. Cada sesiÃ³n privada parte de esa misma exigencia.'],
  },
  {
    id: 'trayectoria', label: 'Trayectoria',
    datos: [['Disciplinas', 'Muay Thai y K1'], ['Resultado', site.logro]],
    texto: ['Entreno dentro de un entorno con deportistas vinculados a la selecciÃ³n espaÃ±ola y campeones nacionales FEKM.'],
    imagen: { src: image.chenRing, alt: 'Chen, con pantalÃ³n corto rojo, de pie en el ring durante una competiciÃ³n federada FEKM de K1/Muay Thai' },
  },
  {
    // Solo lo lee Data/B2B.js (tÃ­tulos de los 4 pasos). La escena 05 NO lo muestra (ProofChen.jsx lo filtra).
    id: 'metodo', label: 'MÃ©todo',
    pasos: [
      { titulo: 'Te conozco', texto: 'Objetivo, experiencia, preferencias, necesidades y quÃ© quieres desarrollar.' },
      { titulo: 'Te observo', texto: 'Lo que vemos se convierte en decisiones.' },
      { titulo: 'Entrenamos', texto: 'Cada sesiÃ³n tiene un propÃ³sito.' },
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
  titulo: 'EvaluaciÃ³n inicial Â· sesiÃ³n privada Â· 30 â¬',
  subtitulo: 'Reserva directa',
  texto: 'Elige dÃ­a y hora. Tu nivel y tu objetivo los evaluamos en la propia sesiÃ³n.',
  // Dos caminos: reservar ya (calendario directo) o descubrir antes de decidir.
  caminos: {
    directo: { titulo: 'YA SÃ LO QUE QUIERO', accion: 'EvaluaciÃ³n inicial Â· sesiÃ³n privada Â· 30 â¬ â elige dÃ­a y hora.' },
    dudas: { titulo: 'TODAVÃA NO LO TENGO CLARO', accion: 'Descubre las disciplinas antes de decidir.' },
  },
  // Ãnica aclaraciÃ³n que reduce fricciÃ³n (FAQ Â«Â¿CÃ³mo funciona la reserva?Â»): el resto del proceso ya se explica en 03/04.
  despuesTitulo: 'QuÃ© pasa despuÃ©s de reservar',
  despues: [
    'La sesiÃ³n es presencial y privada (30â¬). El pago se gestiona aparte, no online.',
  ],
};

// --- Extras (fuera de los 6 capÃ­tulos): FAQ, empresas (materia prima del recorrido B2B), cierre ---
export const faq = [
  { q: 'Â¿Puedo empezar completamente desde cero?', a: 'SÃ­. No se presupone ninguna experiencia previa â se empieza desde tu nivel real, priorizando tÃ©cnica y progresiÃ³n segura.' },
  { q: 'Â¿Tengo que estar en forma para empezar?', a: 'No. La condiciÃ³n fÃ­sica se construye entrenando, no es un requisito de entrada. La intensidad se adapta a ti desde el primer dÃ­a.' },
  { q: 'Â¿Tengo que hacer sparring?', a: 'No es obligatorio. No es para el primer dÃ­a: se introduce poco a poco y se adapta a tu nivel. No es una pelea, es una forma de aprender.' },
  { q: 'Â¿Tengo que comprar material?', a: `${materialTexto} El Kit de Inicio (55 â¬: guantes + vendas + bucal) es opcional.` },
  { q: 'Â¿QuÃ© ocurre en mi primera sesiÃ³n?', a: 'Evaluamos tu nivel y tu objetivo, y empezamos a trabajar fundamentos. Solo necesitas ropa deportiva cÃ³moda y agua â el material tÃ©cnico lo llevo yo.' },
  { q: 'No sÃ© quÃ© disciplina elegir', a: 'No necesitas saberlo. Para eso existe Descubrir: explora Boxeo, K1/Kickboxing y Muay Thai antes de decidir, o pide asesoramiento directo si sigues sin tenerlo claro.' },
  { q: 'Â¿CÃ³mo sÃ© quÃ© plan elegir?', a: 'No hace falta decidirlo antes de empezar. DespuÃ©s de tu primera sesiÃ³n te oriento sobre el plan que mejor encaja contigo, y siempre puedes cambiar de plan mÃ¡s adelante.' },
  { q: 'Â¿Puedo empezar antes de contratar un plan?', a: `SÃ­. ${evaluacionInicialTexto}` },
  { q: 'Â¿CÃ³mo funciona la reserva?', a: 'Directamente desde la web: eliges dÃ­a y hora disponible en el calendario y confirmas. Si no encuentras un horario que te encaje, puedes escribirme por WhatsApp para buscar una alternativa. El pago de la sesiÃ³n se gestiona aparte, no online.' },
  { q: 'Â¿Tengo que competir?', a: 'No. El entrenamiento puede orientarse a tÃ©cnica y bienestar sin ninguna intenciÃ³n de competir.' },
  { q: 'Â¿EntrenÃ¡is a domicilio en toda Madrid?', a: 'SÃ­, con todo el material incluido. La disponibilidad concreta se confirma por WhatsApp.' },
];

export const empresas = {
  texto: 'El mismo mÃ©todo y la misma exigencia tÃ©cnica, adaptados a equipos, huÃ©spedes, comunidades y eventos.',
  items: [
    { nombre: 'Empresas', texto: 'Team building y bienestar fÃ­sico para equipos â sesiones puntuales o programas recurrentes en tu oficina.' },
    { nombre: 'Hoteles', texto: 'Experiencias de combate para huÃ©spedes, como actividad diferencial dentro de tu oferta de bienestar o actividad fÃ­sica.' },
    { nombre: 'Urbanizaciones / residenciales', texto: 'Entrenamientos privados o en grupo reducido para vecinos, dentro de la propia comunidad.' },
    { nombre: 'Eventos', texto: 'Activaciones y experiencias de deportes de combate para eventos puntuales.' },
  ],
  ayuda: 'CuÃ©ntame el tipo de organizaciÃ³n, nÃºmero aproximado de participantes, ubicaciÃ³n y fecha, y te preparo una propuesta.',
  mensaje: 'Hola, estoy interesado/a en una propuesta de entrenamiento para empresa/hotel/evento.',
};

export const cierre = {
  titulo: 'No necesitas saber quÃ© entrenar.',
  texto: 'Descubre tu disciplina â o reserva directamente si ya lo tienes claro.',
  yaSe: 'Ya sÃ© lo que quiero â Reservar â',
  noSe: 'No sÃ© quÃ© elegir â Solicitar asesoramiento â',
  mensajeAsesoria: 'Hola, sigo sin tener claro quÃ© disciplina encaja conmigo. Â¿PodÃ©is orientarme?',
};
