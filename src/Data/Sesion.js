// UNA SESIÓN POR DENTRO — explica cómo se desarrolla una sesión. Texto salido de la descripción real del servicio (no se inventa nada).
// Mismos tipos de bloque que Data/Estudio.js: ['h', [líneas]] titular · ['q', [líneas]] declaración · ['p', 'texto'] párrafo · ['l', [líneas]] lista.
// Sin duraciones fijas ni número obligatorio de rounds: se dice «suelen», porque todo se adapta a cada persona.
export const sesion = {
  marca: 'UNA SESIÓN POR DENTRO',
  volver: 'VOLVER AL LAB',
  indice: 'Bloques',
  cierre: { planes: 'VER PLANES', reservar: 'RESERVAR' },
  capitulos: [
    { id: 'sesion', n: '01', k: 'LA SESIÓN', bloques: [
      ['h', ['NO SIGO UNA RUTINA CERRADA.', 'CONSTRUYO LA SESIÓN A PARTIR DE TI.']],
      ['p', 'Parto de tu capacidad técnica y física. Hay una progresión natural en la forma de trabajar, pero el contenido de cada sesión se adapta a la persona.'],
      ['l', ['Aprendes: no necesitas conocimientos previos; te explico y te enseño los movimientos.', 'Entreno contigo: me equipo y trabajamos juntos, adaptando el ritmo y la intensidad.', 'Te llevas un reto: un bloque final de resistencia que pone a prueba lo que has trabajado.']],
    ] },
    { id: 'calentamiento', n: '02', k: 'CALENTAMIENTO', bloques: [
      ['h', ['EMPIEZA LA SESIÓN.']],
      ['p', 'Movilidad, activación y preparación física general. Es la parte que hago con todas las personas, sea cual sea su nivel.'],
    ] },
    { id: 'golpes', n: '03', k: 'BOXEO Y GOLPES', bloques: [
      ['h', ['PRIMER CONTACTO CON LOS GUANTES.']],
      ['p', 'Empiezo de forma progresiva. Normalmente con el uno-dos, para entrar en calor y familiarizarte con el movimiento.'],
      ['p', 'Los rounds suelen durar entre 2 y 3 minutos, según la condición física de cada persona.'],
      ['p', 'Después voy incorporando:'],
      ['l', ['Golpes de puño.', 'Patadas.', 'Coordinación entre tren superior e inferior.', 'Combinaciones que conectan diferentes técnicas.']],
      ['p', 'No se trata de meterlo todo de golpe: construyo cada movimiento y después lo conecto con los demás.'],
    ] },
    { id: 'tecnica', n: '04', k: 'TÉCNICA Y CORRECCIONES', bloques: [
      ['h', ['LO QUE DETERMINA CADA SESIÓN.']],
      ['p', 'Aquí es donde adapto el entrenamiento. Dedico más tiempo a lo que necesitas: corregir la postura, mejorar la mecánica de un golpe, trabajar la rotación del cuerpo o perfeccionar una técnica concreta.'],
      ['p', 'También introduzco ejercicios técnicos para trabajar combinaciones, defensas y respuestas.'],
    ] },
    { id: 'paos', n: '05', k: 'PAOS', bloques: [
      ['q', ['NO SE TRATA DE GOLPEAR PARA SUDAR.']],
      ['p', 'Uso los paos como referencia para aplicar la técnica a situaciones que pueden aparecer en un combate: distancias, respuestas, secuencias de ataque y coordinación. Yo marco y recibo las técnicas que haces.'],
      ['p', 'Lo habitual es trabajar entre 3 y 5 rounds, aunque puede variar según el entrenamiento.'],
    ] },
    { id: 'juntos', n: '06', k: 'ENTRENAMOS JUNTOS', bloques: [
      ['h', ['NO ME LIMITO A MIRAR.']],
      ['p', 'Llevo el material necesario: guantes de boxeo, protecciones tibiales, paos y manoplas. Llevo varios pares de guantes y tibiales para equiparme yo también.'],
      ['p', 'Me emparejo contigo y participo en los ejercicios:'],
      ['l', ['Fuerza: prácticamente nula por mi parte. El contacto es suave y controlado.', 'Ritmo: lo voy aumentando poco a poco para que aprendas a reaccionar, coordinarte y mantenerlo.', 'Acompañamiento: marco las acciones, te doy referencias y adapto la intensidad a tus capacidades.']],
    ] },
    { id: 'resistencia', n: '07', k: 'CIERRE: RESISTENCIA', bloques: [
      ['h', ['TERMINAS CON UN RETO.']],
      ['p', 'Un bloque final de resistencia que se repite en mis sesiones:'],
      ['l', ['Patadas alternas — 10 con cada pierna', 'Puños rectos (1-2) — 20', 'Crochets — 20', 'Patadas finales — 5 con cada pierna']],
      ['p', 'Primero busco ritmo y velocidad con poca fuerza. En las patadas finales, más intensidad y potencia. No va cronometrado: depende del ritmo de cada persona.'],
    ] },
    { id: 'nivel', n: '08', k: 'TU NIVEL', bloques: [
      ['h', ['PRIMERO APRENDES EL MOVIMIENTO.', 'DESPUÉS LO MECANIZAS.', 'FINALMENTE APRENDES A UTILIZARLO.']],
      ['p', 'Si nunca has entrenado, la prioridad es entender cómo funciona el movimiento: la biomecánica de los golpes, la rotación del cuerpo, la extensión de los brazos, la mecánica de las patadas y la colocación. La sesión puede centrarse casi por completo en construir esa base.'],
      ['p', 'Si ya tienes una base, profundizamos en combinaciones, defensas, respuestas, transiciones entre técnicas y situaciones más complejas.'],
      ['p', 'La defensa también llega por capas. Con una primera base empiezo con esquivas y bloqueos, incluso con rounds solo de defensa para mecanizarlos. Cuando ya están interiorizados, combinamos atacar, defender y responder.'],
      ['q', ['NO USAMOS EL TIEMPO PARA LO QUE PUEDES HACER POR TU CUENTA.']],
      ['p', 'Las rutinas individuales pueden complementar las sesiones presenciales, pero no sustituirlas. El tiempo conmigo es para lo que necesita supervisión, corrección y respuesta directa.'],
    ] },
  ],
};
