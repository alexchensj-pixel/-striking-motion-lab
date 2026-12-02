// Contenido completo de SML Academy. Este módulo solo lo importa la función de servidor; no forma parte del bundle público.
export const MODULES = [
  {
    id: '01', title: 'Fundamentos de boxeo y Muay Thai', description: 'Empieza por la guardia, aprende a desplazarte y estudia los golpes y las patadas fundamentales.', duration: '9 lecciones',
    lessons: [
      { title: 'La guardia', short: 'Base, equilibrio y protección',
        objective: "Adoptar una base estable desde la que puedas protegerte, moverte y recuperar la posición.", practice: "Practica 3 rondas de 20 segundos: adopta la guardia, descarga ligeramente el pie delantero y vuelve a apoyarlo sin inclinarte. Descansa 20 segundos.", advanceWhen: "Avanza cuando puedas mantener las manos arriba, respirar con normalidad y levantar/retirar el pie delantero sin perder claramente el equilibrio.", integrate: "Desde la guardia, haz un paso corto adelante y otro atrás; detente y recupera la misma protección.", commonErrors: [{"error": "Te tensas o te sientas demasiado sobre una pierna.", "correction": "Relaja hombros y rodillas; ajusta la base hasta poder moverte en ambas direcciones."}], foundation: ['La guardia es una posición de partida: debe permitirte protegerte, moverte y golpear sin quedarte rígido ni perder el equilibrio. La postura exacta cambia según la disciplina, la distancia y la acción que prepares.', 'Como referencia inicial, mantén el peso repartido de forma que puedas mover la pierna adelantada sin balancearte. No existe un porcentaje único válido para todas las guardias: ajusta la distribución según la técnica que vayas a realizar y la indicación del vídeo.', 'El objetivo no es quedarte rígido ni sentarte sobre la pierna trasera: busca una base estable desde la que puedas avanzar, retroceder, defender y recuperar la guardia.'], steps: [{title:'Colocación de los pies',text:'Coloca los pies en una separación cómoda y adopta la guardia que muestra el vídeo. Mantén las rodillas desbloqueadas y el tronco equilibrado; no fuerces una alineación rígida entre hombros y rodillas.'},{title:'Pierna trasera',text:'Orienta el pie trasero ligeramente hacia fuera si así puedes girar y desplazarte con comodidad. El pie delantero suele apuntar más al frente, pero la posición exacta depende de tu guardia y de la técnica.'},{title:'Centro de gravedad y brazos',text:'Flexiona ligeramente las rodillas sin agacharte en exceso. Mantén las manos cerca de las mejillas y los codos próximos al tronco, sin apretarlos contra las costillas ni perder movilidad.'},{title:'Distribución del peso',text:'Comprueba que puedes levantar o retirar el pie delantero sin inclinar el tronco. Ajusta el reparto del peso a la técnica y a la guardia que enseña el vídeo, sin perseguir un porcentaje fijo.'}], check: ['Mantienes el tronco equilibrado y las rodillas desbloqueadas, sin forzar una alineación rígida','El pie trasero queda en un ángulo cómodo que permite moverte y girar sin forzar la rodilla','Las manos protegen la cabeza y los codos permanecen cerca del tronco sin tensión excesiva','Puedes levantar la pierna adelantada sin inclinarte ni perder el equilibrio'], test:'Desde tu guardia, descarga y levanta apenas el pie delantero, sin saltar ni inclinarte de forma marcada. Repite ambos lados si practicas dos guardias. Si pierdes el equilibrio, reduce el recorrido y reajusta la base; no fuerces la prueba.', key:'Una buena guardia te permite iniciar un movimiento y volver a protegerte sin recolocar todo el cuerpo. La prueba del pie delantero es una comprobación sencilla, no la única medida de una guardia eficaz.' },
      { title: 'Los desplazamientos', short: 'Moverse sin perder la base',
        objective: "Moverte en varias direcciones sin cruzar los pies ni perder la guardia.", practice: "Haz 3 rondas: tres pasos cortos adelante, atrás, izquierda y derecha, con una pausa de comprobación tras cada dirección. Descansa 30 segundos.", advanceWhen: "Avanza cuando completes cada dirección sin cruzar los pies, bajar las manos ni necesitar un paso extra para recuperar el equilibrio.", integrate: "Alterna un paso adelante con uno atrás y después un paso lateral; vuelve a la guardia tras cada movimiento.", commonErrors: [{"error": "Mueves primero el pie equivocado o cruzas las piernas.", "correction": "Inicia el movimiento con el pie más cercano a la dirección y acompaña con el otro sin estrechar demasiado la base."}], foundation: ['El desplazamiento mantiene la distancia y el equilibrio para que puedas golpear y defenderte desde una base estable.', 'Los pies te permiten entrar, salir, crear ángulos y mantener la distancia. Si los cruzas o los juntas demasiado, será más difícil cambiar de dirección y conservar el equilibrio.'], steps: [{title:'Paso adelante',text:'Avanza con la pierna delantera y después acerca la trasera.'},{title:'Paso atrás',text:'Retrocede con la pierna trasera y después acerca la delantera.'},{title:'Desplazamiento lateral',text:'Mueve primero la pierna del lado hacia el que quieres desplazarte y después acerca la otra.'}], rule:'No cruces los pies ni los juntes tanto que pierdas la base. Da pasos cortos, mantén las rodillas desbloqueadas y recupera una distancia cómoda entre ambos pies antes del siguiente movimiento.', check: ['Primero se mueve el pie más cercano a la dirección hacia la que vas','Después acompaña el otro pie para recuperar la postura','Las manos no bajan y los pies no se cruzan'], test:'Haz tres pasos cortos adelante, atrás y a cada lado; pausa después de cada uno y comprueba que sigues equilibrado, con los pies sin cruzar y las manos en guardia. Practica despacio antes de enlazar direcciones.' },
      { title: 'Jab (puño adelantado)', short: 'Velocidad, distancia y retorno',
        objective: "Lanzar el directo adelantado con control de distancia y retorno rápido a la guardia.", practice: "Haz 2 rondas de 8 jabs lentos y 2 rondas de 8 con paso corto si el vídeo lo contempla. Reinicia la guardia entre repeticiones.", advanceWhen: "Avanza cuando el golpe salga sin perder la base y la mano vuelva a protegerte antes de la siguiente repetición.", integrate: "Haz jab, vuelve a guardia, desplázate un paso y repite; no aceleres hasta mantener el control.", commonErrors: [{"error": "Dejas la mano fuera o inclinas el tronco para alcanzar.", "correction": "Reduce la distancia del golpe, mantén la otra mano protegiendo y practica una extensión cómoda con retorno consciente."}], foundation: ['El jab es un golpe directo de la mano adelantada. Practícalo relajado y vuelve a la guardia; la velocidad llega al coordinar la salida y el retorno sin tensión innecesaria.', 'Puede servir para medir la distancia, mantener ocupado al rival o preparar otra acción. Su función cambia según el contexto; primero aprende una trayectoria directa y un retorno equilibrado.'], steps: [{title:'Salida con paso corto',text:'Si el vídeo muestra jab con paso, avanza con un paso corto coordinado con la mano adelantada. Si practicas el jab en el sitio, conserva la misma mecánica sin añadir el paso. No te inclines para alcanzar más distancia.'},{title:'Impulso',text:'El desplazamiento puede incluir una presión suave contra el suelo, pero el jab no necesita un gran empuje ni una transferencia exagerada del peso. Prioriza la rapidez, el equilibrio y el retorno.'},{title:'Pies',text:'Mantén la rodilla alineada con la dirección del pie, sin dejar que colapse hacia dentro. En el paso, evita sobrepasar tu base o bloquear la rodilla; no es necesario imponer una regla rígida de rodilla detrás del pie.'},{title:'Mano de guardia',text:'Mientras golpea la mano adelantada, mantén la mano trasera cerca de la mejilla y el codo próximo al cuerpo. No hace falta fijar los nudillos a una línea exacta del hombro.'},{title:'Impacto',text:'Alinea la muñeca con el antebrazo y cierra el puño sin doblar la muñeca. La orientación final puede variar según la escuela y el objetivo; no fuerces la rotación. En saco o paos, usa vendas y guantes adecuados.'},{title:'Regreso',text:'Vuelve inmediatamente a la guardia.'}], check: ['El paso es corto y no te hace inclinarte ni bloquear la rodilla','La mano trasera cubre la barbilla','La muñeca permanece alineada y el puño no se fuerza a una rotación dolorosa','Vuelves a la guardia sin quedarte extendido'], test: 'Haz 6 jabs lentos en el sitio y, si el vídeo enseña esa variante, 6 con paso corto. Tras cada repetición comprueba que la mano vuelve a protegerte, la muñeca sigue cómoda y no te inclinas para alcanzar. Reduce la distancia si pierdes la base.', key:'Primero busca trayectoria directa, muñeca alineada, mano trasera protegiendo y retorno rápido. Añade velocidad solo cuando puedas mantener el control.' },
      { title: 'Cross (directo trasero)', short: 'Impulso y rotación coordinada',
        objective: "Coordinar apoyo, giro corporal y extensión del brazo sin bloquear la articulación.", practice: "Haz 2 rondas de 6 directos traseros a velocidad lenta, descansando 30 segundos. Practica primero sin impacto y sigue la variante exacta del vídeo.", advanceWhen: "Avanza cuando el giro sea controlado, la rodilla no se fuerce y puedas regresar a la guardia sin dar pasos para recuperar el equilibrio.", integrate: "Enlaza jab-cross suave y termina cada combinación estable, con ambas manos de nuevo en guardia.", commonErrors: [{"error": "Mueves solo el brazo o bloqueas el codo al extender.", "correction": "Baja la velocidad, coordina el cuerpo sin forzar una secuencia rígida y deja la articulación sin bloqueo brusco."}], foundation: ['El cross es el golpe de potencia. El cross coordina el apoyo, la rotación del cuerpo y la extensión del brazo. No es una secuencia rígida en la que cada parte tenga que terminar antes de que empiece la siguiente: practica el movimiento como una acción fluida y equilibrada.'], steps: [{title:'1. Empuje del pie trasero',text:'Presiona el suelo con el pie trasero de forma cómoda y deja que esa acción acompañe la rotación; evita despegar el pie sin control o forzar la rodilla.'},{title:'2. Giro de cadera',text:'Deja que la cadera y el tronco roten de manera coordinada, sin retorcer la zona lumbar ni perder la orientación de la guardia.'},{title:'3. Rotación del torso',text:'El torso rota detrás de la cadera.'},{title:'4. Sale el hombro',text:'Deja que el hombro acompañe el giro sin encogerlo hacia la oreja ni perder la protección de la barbilla.'},{title:'5. Extensión del brazo',text:'Extiende el brazo de forma cómoda, sin bloquear bruscamente el codo al final del recorrido.'},{title:'6. Impacto',text:'Impacta y recoge el puño para volver a la guardia.'}], check: ['El apoyo, el giro y el puño se coordinan sin forzar la rodilla ni perder el equilibrio','La cadera y el torso acompañan el golpe de forma fluida, sin torsión forzada','No empujas el golpe solo con el brazo','Recoges el puño y vuelves a la guardia'], test: 'Haz 6 directos traseros lentos sin impacto. Termina cada uno con la guardia recuperada y los pies estables. Si necesitas un paso extra para equilibrarte, reduce el giro y repite despacio.', key:'Coordina el apoyo, la rotación del tronco y la extensión del brazo. Piensa en una acción integrada, no en una cadena rígida; termina con equilibrio y vuelve a la guardia.' },
      { title: 'Crochet (hook)', short: 'Trayectoria curva y pivote',
        objective: "Ejecutar un golpe curvo compacto, conservar el equilibrio y recuperar la protección.", practice: "Haz 2 rondas de 6 crochets por lado a velocidad lenta, sin impacto. Mantén el recorrido dentro de una distancia que puedas controlar.", advanceWhen: "Avanza cuando el golpe no te haga girar en exceso, el brazo conserve una posición cómoda y puedas volver a guardia inmediatamente.", integrate: "Practica un crochet aislado y después enlázalo con un paso de salida que ya controles.", commonErrors: [{"error": "Abres demasiado el brazo o exageras el giro.", "correction": "Acorta el recorrido y comprueba la variante y altura que enseña el vídeo; evita forzar hombro o muñeca."}], foundation: ['El crochet describe una trayectoria curva y compacta. Mantén el brazo organizado y la muñeca alineada; abrirlo en exceso puede reducir el control y cargar innecesariamente el hombro. La técnica concreta depende de la variante que muestra el vídeo.', 'El brazo acompaña el giro del cuerpo, pero no debe estar rígido. Busca una estructura firme y relajada, sin bloquear el codo ni forzar el hombro.'], steps: [{title:'Empuje y giro',text:'Gira desde el apoyo y la cadera de la forma que muestra el vídeo. El pivote y el reparto de peso varían según se trate de gancho delantero o trasero; no los intercambies sin confirmar la variante.'},{title:'Transferencia del peso',text:'Deja que el peso se ajuste con la rotación sin balancearte deliberadamente de un pie al otro. Conserva la base para poder volver a la guardia.'},{title:'Altura del brazo',text:'Mantén el codo flexionado y el brazo compacto, con la altura y la trayectoria que correspondan a la variante del vídeo. No fuerces el hombro para alcanzar una altura exacta.'},{title:'Regreso',text:'Recoge el golpe y vuelve inmediatamente a la guardia.'}], check: ['El giro nace del pie delantero y la cadera','Giras sin balancearte ni perder la base','El brazo queda aproximadamente a la altura de la barbilla'], test: 'Haz 5 crochets lentos por lado solo si has aprendido ambas variantes; si no, trabaja el lado y la variante del vídeo. Comprueba que el brazo no se abre en exceso, el pivote es cómodo y vuelves a guardia sin perder el equilibrio.', key:'Mantén el brazo compacto y deja que el cuerpo acompañe el golpe. No bloquees el codo ni fuerces la articulación del hombro.' },
      { title: 'Low kick (patada baja)', short: 'Tibia, cadera y trayectoria',
        objective: "Practicar la trayectoria de la patada baja, el apoyo y la recuperación con control.", practice: "Haz 2 rondas de 5 repeticiones por lado a baja velocidad, sin golpear superficies duras. Sigue la trayectoria mostrada en el vídeo.", advanceWhen: "Avanza cuando el pie de apoyo y la cadera giren sin dolor y puedas volver a una guardia estable sin saltos de recuperación.", integrate: "Después de cada patada, recupera la guardia y realiza un desplazamiento corto antes de repetir.", commonErrors: [{"error": "Pierdes el equilibrio o intentas generar potencia antes de controlar el giro.", "correction": "Reduce altura y velocidad; prioriza apoyo, espacio libre y retorno estable, no una cifra fija de reparto de peso."}], foundation: ['En la low kick, la tibia suele ser la superficie de contacto en la variante que enseña esta lección. La rotación y el apoyo ayudan a dirigir la pierna; aprende primero despacio y con protección adecuada.', 'La trayectoria de la low kick cambia según el objetivo, la distancia y la variante técnica. No hay una única trayectoria universal; evita probar patadas contra codos u otras superficies duras y practica primero con entrenador, paos o saco adecuados.', 'En la variante mostrada, la pierna describe una trayectoria diagonal acompañada por la cadera. No exageres el gesto de hacha ni sacrifiques equilibrio: sigue la demostración y adapta la distancia.'], steps: [{title:'Salida en diagonal',text:'Si la variante del vídeo incluye un paso de preparación, da un paso corto en diagonal que te deje estable. No cargues deliberadamente un porcentaje fijo del peso ni cruces la base; confirma la colocación exacta con la demostración.'},{title:'Giro',text:'Gira la cadera y deja que la pierna siga el movimiento.'},{title:'Golpe',text:'Entra en diagonal descendente con la tibia.'},{title:'Regreso',text:'Recoge la pierna y vuelve a la guardia.'}], check: ['El pie adelantado sale en diagonal hacia fuera','El paso de preparación te deja estable y con espacio para girar, sin cargar el peso de forma exagerada','Recoges la pierna y vuelves a la guardia sin perder el equilibrio'], test: 'Sin impacto, practica 5 repeticiones controladas por lado de la variante que muestra el vídeo. Comprueba apoyo estable, trayectoria controlada y retorno seguro. No golpees objetos duros ni fuerces la rodilla o la cadera.', key:'Respeta la trayectoria de la variante del vídeo, coordina la cadera y termina equilibrado. No pruebes la técnica contra superficies duras ni aumentes la potencia antes de controlar el retorno.' },
      { title: 'Middle kick (patada media)', short: 'Rotación y contrapeso',
        objective: "Coordinar apoyo, giro y trayectoria de la patada media manteniendo el control del tronco.", practice: "Haz 2 rondas de 5 repeticiones por lado a velocidad lenta, sin impacto. Detente si aparece dolor o presión en la rodilla o cadera.", advanceWhen: "Avanza cuando puedas completar la variante del vídeo y regresar a guardia con equilibrio, sin forzar la rotación del pie o la cadera.", integrate: "Alterna una patada controlada con un paso de ajuste y una recuperación completa de la guardia.", commonErrors: [{"error": "Fuerzas la rotación o inclinas el tronco sin control.", "correction": "Reduce el recorrido y adapta la posición al vídeo y a tu movilidad; no fuerces articulaciones para copiar un ángulo exacto."}], foundation: ['En la middle kick, el brazo puede ayudar al equilibrio y acompañar la rotación, pero no es la única fuente de potencia. Prioriza la coordinación entre apoyo, cadera, tronco y pierna según la variante del vídeo.', 'No fuerces un balanceo grande del brazo para elevar la pierna. Deja que el brazo acompañe el movimiento de manera natural y mantén el tronco bajo control; la patada debe poder practicarse despacio sin perder el equilibrio.'], steps: [{title:'1. Avanza',text:'Avanza con el pie adelantado.'},{title:'2. Elévate de puntillas',text:'Eleva el talón si corresponde a la variante mostrada y permite que el pie de apoyo pivote lo necesario para acompañar la cadera. No fuerces los dedos completamente hacia fuera ni retuerzas la rodilla.'},{title:'3. Cintura',text:'Coordina la rotación de la cadera y el tronco con la pierna, manteniendo el apoyo y sin arquear o retorcer la zona lumbar.'},{title:'4. Suelta la pierna',text:'Suelta la pierna y recógela para volver a la guardia.'}], check: ['El pie de apoyo pivota de forma cómoda y la rodilla sigue la dirección de los dedos, sin torsión forzada','La cintura rota hacia la dirección de la patada','Sueltas la pierna sin inclinarte'], test: 'Practica 5 middle kicks lentos por lado sin impacto y con pausa entre repeticiones. Comprueba que el pie de apoyo gira solo hasta donde resulta cómodo, que puedes recuperar la base y que no necesitas inclinarte para mantener el equilibrio.', key:'Coordina apoyo, cadera y pierna sin forzar la rodilla o la espalda. La altura y el objetivo se trabajan de forma progresiva, no a costa del equilibrio.' },
      { title: 'Rodillas', short: 'Proyección de cadera y entrada',
        objective: "Practicar la entrada, acción de rodilla y regreso sin perder la postura ni el equilibrio.", practice: "Haz 2 rondas de 6 rodillas por lado a velocidad lenta. Usa apoyo cercano si lo necesitas para aprender el equilibrio, sin tirar de él.", advanceWhen: "Avanza cuando puedas elevar la rodilla y volver al suelo de forma controlada, manteniendo la protección y sin dolor.", integrate: "Enlaza una rodilla con la guardia y un paso corto de salida, reiniciando la postura en cada repetición.", commonErrors: [{"error": "Te inclinas demasiado o caes sobre la pierna de apoyo.", "correction": "Reduce la altura, mantén el tronco controlado y practica el retorno antes de añadir velocidad."}], foundation: ['La rodilla no se lanza solo con la pierna. La potencia viene de proyectar la cadera hacia delante y llevar todo el cuerpo detrás del golpe.'], steps: [{title:'Entrada',text:'Si la variante del vídeo incluye una entrada, da un paso corto y conserva una base estable. No impongas un porcentaje fijo del peso; ajusta el apoyo para poder impulsar la cadera y recuperar la guardia.'},{title:'Impacto',text:'Eleva la rodilla y acompaña con la cadera, manteniendo el tronco controlado. «Afilar» no queda definido con claridad: sigue la forma concreta del vídeo y no fuerces el talón hacia el glúteo si limita la movilidad o causa dolor.'},{title:'Regreso',text:'Recoge la rodilla y vuelve rápidamente a la guardia.'}], check: ['La entrada es estable y el peso no te obliga a inclinarte o dar un salto','La cintura entra hacia delante al impactar','La rodilla sube de forma controlada sin forzar la flexión ni arquear la espalda'], test: 'Haz 5 rodillas lentas por lado con apoyo estable y manos en la posición que muestra el vídeo. Vuelve a la guardia después de cada repetición. Reduce la altura si pierdes el equilibrio o arqueas la espalda.', key:'Practica primero la elevación de rodilla con equilibrio y retorno controlado. Añade la entrada y la velocidad gradualmente, sin forzar cadera, rodilla o espalda.' },
      { title: 'Frontales / Teep', short: 'Control de distancia y empuje',
        objective: "Controlar distancia con una patada frontal y recuperar la posición sin caer hacia atrás.", practice: "Haz 2 rondas de 6 repeticiones por lado: carga, extensión controlada y regreso. Practica sin impacto y deja espacio delante.", advanceWhen: "Avanza cuando puedas elegir una distancia cómoda, mantener el apoyo y volver a guardia sin perder el equilibrio.", integrate: "Alterna un teep con un paso atrás o lateral y comprueba que vuelves a una distancia segura.", commonErrors: [{"error": "Extiendes sin controlar la distancia o dejas la pierna fuera.", "correction": "Reduce la extensión, identifica la superficie de contacto que muestra el vídeo y ensaya la recuperación por separado."}], foundation: ['El Teep sirve para cortar el ataque del rival antes de que te toque, desequilibrarlo o empujarlo hacia atrás. No golpeas con los dedos del pie, golpeas con la almohadilla (metatarso) como si fuera un pistón.'], steps: [{title:'1. Carga y rodilla',text:'Para practicar el teep delantero, apóyate en la pierna trasera sin bloquearla y eleva la rodilla solo hasta una altura que puedas controlar. Una ligera inclinación del tronco puede aparecer en algunas variantes, pero no la fuerces ni uses un porcentaje fijo de peso.'},{title:'2. Extensión',text:'Extiende la pierna de forma controlada hacia el objetivo imaginario. La superficie de contacto depende de la variante: sigue el vídeo y retrae los dedos para no dejarlos expuestos si se usa el metatarso. No practiques impacto fuerte sin material y supervisión adecuados.'},{title:'3. Regreso',text:'Recoge la pierna rápidamente.'}], check: ['La rodilla sube solo hasta una altura que puedes controlar sin perder la postura','La superficie de contacto coincide con la variante mostrada y los dedos no quedan expuestos','Mantienes el equilibrio sobre la pierna de atrás'], test: 'Haz 5 frontales lentos por lado, con pausa entre repeticiones. Identifica la superficie de contacto mostrada en el vídeo, controla la distancia y devuelve la pierna a una base estable sin dejarla caer.', key:'El teep combina elevación de rodilla, extensión controlada y retorno rápido. Empieza sin impacto y conserva el equilibrio durante toda la acción.' },
    ]
  },
  {
    id: '02', title: 'Movilidad para patear', description: 'Abre la cadera y gana rango de movimiento para patear con más control, practicando en casa.', duration: '1 lección',
    lessons: [
      { title: 'Movilidad de cadera para patear', short: 'Mejora tus patadas aunque tengas poca flexibilidad',
        objective: "Mejorar gradualmente la movilidad y el control activo sin forzar el rango articular.", practice: "Realiza 6–8 repeticiones controladas por lado en los movimientos dinámicos y mantén los estiramientos cómodos 20–30 segundos. Haz menos si pierdes la postura.", advanceWhen: "Avanza cuando puedas respirar con normalidad y controlar el movimiento sin dolor, rebotes ni compensaciones marcadas.", integrate: "Después de la movilidad, prueba una elevación de pierna baja y controlada; no intentes alcanzar altura máxima.", commonErrors: [{"error": "Confundes estirar más con progresar o aparece dolor.", "correction": "Reduce el rango; busca tensión suave, no dolor. Si no tienes barra, sustituye ese ejercicio por una elevación apoyada y segura."}], foundation: ['La movilidad puede ayudarte a explorar posiciones con más comodidad, pero no garantiza por sí sola una patada más potente. Combina el rango disponible con fuerza, equilibrio y control técnico.', 'Trabajar la movilidad de cadera y la parte posterior de las piernas es más útil cuando se acompaña de control activo. Busca un rango cómodo, respira con normalidad y no rebotes ni fuerces las articulaciones.'], steps: [{title:'Mariposa x20',text:'Siéntate erguido con las plantas de los pies juntas y deja que las rodillas desciendan por su propio peso. No las empujes con las manos; mantén una tensión suave y cómoda.'},{title:'Pierna en barra x20',text:'De pie junto a un apoyo estable, coloca la pierna sobre él solo si puedes hacerlo sin dolor ni inclinarte en exceso. Practica pequeñas rotaciones controladas de cadera y tronco. Si no tienes barra o apoyo adecuado, haz el movimiento sin elevar la pierna.'},{title:'Apertura lateral + rotación',text:'Adopta una apertura lateral cómoda y rota suavemente el tronco a ambos lados sin rebotes. Reduce el rango si tiras demasiado de la ingle.'},{title:'Zancadas laterales x20',text:'Separa los pies hasta una amplitud cómoda y flexiona una rodilla mientras desplazas la cadera hacia ese lado. Mantén el otro pie apoyado y la rodilla alineada con los dedos; alterna lados.'},{title:'Estiramiento en el suelo',text:'Mantén una posición de estiramiento cómoda durante unos 20–30 segundos, respirando con normalidad. No busques dolor ni hormigueo.'}], check:['Respiras con normalidad y no rebotas','La rodilla sigue una dirección cómoda y no fuerzas la ingle','Puedes salir de cada posición sin dolor ni pérdida de equilibrio'], test:'Elige dos ejercicios y haz 8 repeticiones lentas por lado, o menos si lo necesitas. Debes poder mantener el control y respirar con normalidad. Si aparece dolor agudo, pinzamiento, hormigueo o inestabilidad, detente.', key:'Haz cada ejercicio con un rango cómodo y controlado. La movilidad útil se trabaja sin forzar; no necesitas alcanzar una postura extrema.' }
    ]
  },
  {
    id: '03', title: 'Práctica e integración técnica', description: 'Une los fundamentos aprendidos, organiza tus sesiones en casa y desarrolla equilibrio, coordinación y control.', duration: '3 lecciones',
    lessons: [
      { title: 'Sincronización de apoyos y rotación', short: 'Progresión técnica de cinco niveles', objective: "Coordinar apoyos, rotación y golpes en una progresión gradual, sin imponer una sincronía idéntica a todas las técnicas.", practice: "Empieza por el nivel 1 y practica 3 repeticiones lentas. Añade el siguiente nivel solo cuando termines equilibrado, recuperes la guardia y entiendas qué coordinación estás practicando. Descansa 30 segundos entre bloques.", advanceWhen: "Avanza un nivel cuando completes tres repeticiones seguidas sin cruzar los pies, forzar el pivote ni perder la guardia. Confirma con el instructor cualquier secuencia que no coincida claramente con el vídeo.", integrate: "Enlaza únicamente los niveles que ya controlas: paso, jab, 1–2 y salida. Añade la reentrada con gancho solo si la variante coincide con la demostración y puedes frenar con equilibrio.", commonErrors: [{error: "Intentas hacer coincidir exactamente el apoyo y el golpe o aceleras antes de dominar la secuencia.", correction: "Reduce el ritmo y busca una coordinación natural específica para esa técnica; no fuerces la rodilla ni el pivote."}], foundation: ['Enlazar apoyos y golpes consiste en coordinar el movimiento de los pies con el tronco y los brazos, sin buscar una sincronía rígida idéntica para todas las técnicas.', 'Aquí buscamos coordinación, no fuerza bruta. Usa los niveles como una progresión de ritmo y equilibrio: el apoyo, la rotación y el golpe deben sentirse conectados, pero no todos los golpes requieren que pie y puño lleguen exactamente al mismo tiempo. Prioriza la técnica del vídeo y evita forzar el pivote.'], steps: [{title:'Nivel 1 · Entrada en guardia',text:'Da un paso corto hacia la guardia y detente con equilibrio. Comprueba que puedes cambiar de dirección sin recolocar los pies.'},{title:'Nivel 2 · Entrada con el jab',text:'Practica el jab con paso suave. Busca una coordinación natural entre el paso y el golpe, sin perseguir una coincidencia milimétrica ni perder la guardia.'},{title:'Nivel 3 · El 1–2',text:'Enlaza jab y cross despacio. Deja que el pie trasero pivote si la variante lo requiere y mantén rodilla y pie en una dirección compatible, sin torsión forzada.'},{title:'Nivel 4 · Crochet y salida',text:'Practica el gancho que muestra el vídeo y sal con un paso corto, sin cruzar los pies. No uses la inercia para acelerar hasta poder frenar y recuperar la guardia con control.'},{title:'Nivel 5 · Reentrada con gancho de derecha',text:'Detén la salida con equilibrio y realiza la reentrada despacio. Antes de añadir velocidad, confirma que el gancho de derecha y el cambio de dirección coinciden con la variante demostrada.'}], check:['Mantienes los pies separados y no cruzas la base','Puedes enlazar los movimientos despacio y volver a guardia','No aparece torsión dolorosa de rodillas o zona lumbar'], test:'Graba una repetición lenta de cada nivel que ya conozcas. Pasa al siguiente solo si terminas equilibrado y puedes explicar qué coordina ese nivel. Confirma con el instructor cualquier secuencia que no coincida claramente con el vídeo.', key:'Avanza de nivel solo cuando puedas hacer el anterior despacio, sin cruzar los pies, forzar rodillas o perder la guardia. Si el vídeo no muestra con claridad un nivel, consulta al instructor antes de acelerar.' },
      { title: 'Rutina técnica en solitario', short: 'Una rutina sencilla para practicar por tu cuenta',
        objective: "Organizar una sesión técnica autónoma con bloques, descansos y objetivos observables.", practice: "Empieza con 3–5 minutos de calentamiento suave. Trabaja cada bloque 30–45 segundos o el número indicado, descansa 20–30 segundos y registra lo realizado.", advanceWhen: "Da la sesión por completada si mantienes técnica y control; reduce duración o repeticiones si empiezas a compensar o pierdes la guardia.", integrate: "Elige una sola mejora para la próxima sesión y anótala junto con el bloque que necesita más práctica.", commonErrors: [{"error": "Confundes cantidad de repeticiones con aprendizaje o sigues cuando la técnica se deteriora.", "correction": "Baja ritmo, descansa y registra calidad, control y dificultad además del número de repeticiones."}], foundation: ['Esta rutina es una sesión técnica individual, no una prueba de velocidad ni de resistencia. Elige un espacio despejado, calienta 5 minutos con movimientos suaves y repasa primero las técnicas por separado. Si eres principiante, reduce el volumen y descansa cuando lo necesites.', 'Practicar a solas permite repetir con atención, pero no sustituye la corrección de un entrenador. Trabaja sin impacto contra personas u objetos duros; detente si aparece dolor, mareo o pierdes el control.'], steps: [{title:'Patadas',text:'Haz hasta 10 repeticiones lentas por pierna para empezar; descansa y añade repeticiones solo si mantienes equilibrio y retorno. El objetivo es la calidad, no alcanzar un número a cualquier precio.'},{title:'Frontales',text:'Durante 30–60 segundos alterna frontales a ritmo lento, con pausa si la necesitas. No persigas velocidad ni altura.'},{title:'Jab',text:'Haz 2 series cortas de 5–8 jabs por guardia, sin impacto y con retorno a la posición inicial. Cambia de guardia solo si conoces la postura.'},{title:'1-2',text:'Enlaza jab–cross durante 5–8 repeticiones lentas. Reinicia la guardia entre repeticiones y comprueba que el cross no te hace girar o inclinarte en exceso.'},{title:'Pateo y bloqueo',text:'Practica la patada y el gesto de bloqueo por separado, 5 repeticiones por lado. No simules recibir golpes reales ni practiques bloqueos con contacto sin entrenador y protecciones.'},{title:'Crochets',text:'Haz 5–8 crochets controlados por lado, según la variante aprendida. Mantén el brazo compacto y el retorno; descansa antes de que se deteriore la técnica.'},{title:'1-2-3 + middle derecho',text:'Si ya controlas jab, cross, crochet y middle kick por separado, enlaza 3–5 veces la combinación mostrada en el vídeo. Si no, practica cada parte por separado. No asumas que la pierna derecha es la adecuada para todas las guardias.'},{title:'Rodillas',text:'Empieza con 5–10 rodillas controladas por lado, con pausa entre series. Mantén la postura y vuelve a la guardia; aumenta el volumen gradualmente.'}], check:['Calientas antes de empezar y dejas espacio libre','Cada repetición termina con equilibrio y guardia recuperada','Descansas cuando la técnica se deteriora y no entrenas con dolor'], test:'Completa solo dos bloques de la rutina a ritmo lento. Si puedes mantener el control en todas las repeticiones, añade otro bloque en una sesión posterior; no es necesario completar toda la lista el primer día.', key:'Sesión inicial sugerida: calentamiento suave 5 minutos; técnica por bloques con 30–60 segundos de descanso cuando haga falta; vuelta a la calma 2–3 minutos. No necesitas completar todo el volumen el primer día. Detente ante dolor, mareo, pérdida repetida de equilibrio o fatiga que altere la técnica.' },
      { title: 'Transferencia de fuerza y escalera avanzada', short: 'Cadena cinética, estabilidad y desplazamientos integrados',
        objective: "Desarrollar coordinación y estabilidad como complemento técnico, sin asumir que un ejercicio transfiere automáticamente potencia al golpe.", practice: "Calienta primero. Practica cada ejercicio durante 2 series breves, con descanso suficiente; empieza sin salto ni cambio rápido de guardia y aumenta dificultad solo si controlas el aterrizaje.", advanceWhen: "Avanza cuando controles apoyos y aterrizajes sin dolor, deslizamientos ni pérdida de postura. Omite saltos si no tienes experiencia o espacio seguro.", integrate: "Tras el bloque físico, realiza una técnica básica a baja intensidad y observa si puedes mantener la misma precisión; no fuerces potencia.", commonErrors: [{"error": "Aumentas velocidad, carga o salto antes de controlar la postura.", "correction": "Reduce carga y amplitud, usa una alternativa sin impacto y prioriza estabilidad y técnica limpia."}], foundation: ['Esta sesión combina potencia, estabilidad y desplazamientos. Los ejercicios físicos pueden complementar la técnica, pero no garantizan por sí solos que la fuerza se transfiera a un golpe. Aprende primero cada movimiento por separado y usa una variante sin impacto si aún no dominas aterrizajes o cambios de dirección.', 'La escalera puede servir para practicar ritmo y coordinación de pies; no reproduce por sí sola las decisiones ni las distancias de un combate.'], steps: [{title:'Bloque de potencia · Balón medicinal',text:'Solo si tienes un balón medicinal adecuado, espacio despejado y sabes recogerlo sin riesgo: realiza lanzamientos controlados siguiendo la demostración. No gires bruscamente la zona lumbar. Alternativa sin material: practica una sentadilla parcial y extensión de brazos sin lanzar objetos.'},{title:'Tren inferior y estabilidad',text:'Las zancadas con salto son una variante de impacto. Hazlas solo si puedes realizar zancadas normales y aterrizar sin dolor ni pérdida de equilibrio; si no, sustituye por zancadas alternas sin salto y con apoyo estable.'},{title:'Paso lateral + uppercut',text:'Da un paso lateral corto y añade un uppercut lento, sin cruzar los pies ni dejar caer la mano contraria. Practica el paso y el golpe por separado antes de enlazarlos.'},{title:'Cambio de guardia + pivote',text:'Practica el cambio de guardia y el pivote sin salto al principio. Mantén los pies bajo control y evita girar sobre una rodilla fija; añade el salto solo si la versión básica es estable y sin dolor.'},{title:'Paso lateral + jab',text:'Desplázate un paso lateral y lanza un jab suave, volviendo a la guardia. Mantén la vista al frente y el espacio libre alrededor.'}], check:['El espacio y el material son adecuados y están despejados','Puedes frenar y recuperar la guardia después de cada desplazamiento','Usas una variante sin salto si no controlas el aterrizaje'], test:'Practica primero el paso lateral + jab y el cambio de guardia sin salto, 3–5 veces cada uno. Añade ejercicios explosivos solo si tienes experiencia previa, no hay dolor y controlas el aterrizaje; el balón medicinal requiere un espacio seguro.', key:'El objetivo es practicar potencia y coordinación de forma segura, no demostrar potencia máxima. Antes de cada ejercicio comprueba el espacio y el material; si no tienes balón medicinal o no dominas los saltos, usa las alternativas sin impacto. La calidad de la técnica prima sobre la velocidad.' }
    ]
  },
  {
    "id": "04",
    "title": "Defensa",
    "description": "Aprende a cubrirte, esquivar, desviar y defender patadas, y a responder con control desde una guardia estable.",
    "duration": "5 lecciones",
    "lessons": [
      {
        "title": "Bloqueo con la guardia",
        "short": "Cubrir sin cerrar los ojos",
        "objective": "Proteger cabeza y cuerpo con las manos y los antebrazos manteniendo la base y la vista en el rival.",
        "practice": "Haz 3 rondas de 30 segundos de guardia activa: con una pareja o con sombra, sube y baja los antebrazos para cubrir cabeza y costillas sin cerrar los ojos. Descansa 20 segundos entre rondas.",
        "advanceWhen": "Avanza cuando cubras sin encogerte, sin bajar la barbilla de forma exagerada y sin perder el equilibrio.",
        "integrate": "Desde la guardia, cubre alto, cubre bajo y vuelve a la posición inicial con respiración tranquila.",
        "commonErrors": [
          {
            "error": "Cierras los ojos o te encoges al cubrir.",
            "correction": "Mantén la vista al frente y practica despacio hasta que la guardia sea un movimiento, no un reflejo de miedo."
          },
          {
            "error": "Los codos se abren y dejan hueco en las costillas.",
            "correction": "Acerca los codos al cuerpo y comprueba que los antebrazos cubren sin apretar los hombros."
          }
        ],
        "foundation": [
          "Bloquear es colocar las manos y los antebrazos para que el golpe llegue a una zona protegida. Funciona mejor cuando la guardia ya está montada y relajada, no cuando se reacciona tarde.",
          "La base importa tanto como los brazos: si te desequilibras al cubrir, perderás la capacidad de moverte o responder después."
        ],
        "steps": [
          {
            "title": "Cubrir alto",
            "text": "Sube las manos hacia las sienes y la barbilla, con los codos cerca del cuerpo. Mira por encima de los guantes, sin esconder la cabeza."
          },
          {
            "title": "Cubrir bajo",
            "text": "Baja los codos hacia las costillas y mantén las manos cerca de la cara. Evita inclinar el tronco hacia delante."
          },
          {
            "title": "Absorber con la base",
            "text": "Dobla ligeramente las rodillas y mantén el peso repartido; no retrocedas a trompicones ni bloquees las piernas."
          },
          {
            "title": "Regreso",
            "text": "Vuelve a la guardia inicial antes de pensar en la siguiente acción."
          }
        ],
        "check": [
          "Mantienes los ojos abiertos al cubrir",
          "Los codos protegen las costillas sin apretar los hombros",
          "Conservas el equilibrio y la respiración",
          "Vuelves a la guardia sin pausas largas"
        ],
        "test": "Haz 10 repeticiones lentas alternando cubrir alto y cubrir bajo. Después de cada una, comprueba la vista, los codos y el equilibrio. Reduce la velocidad si pierdes alguno.",
        "key": "Primero cubre con calma y la vista abierta; la velocidad llega cuando la guardia es estable."
      },
      {
        "title": "Esquivas: slip y cabeceo",
        "short": "Quitar la cabeza de la línea",
        "objective": "Mover la cabeza fuera de la línea de un golpe directo con un desplazamiento pequeño y controlado.",
        "practice": "Haz 3 rondas de 8 esquivas lentas por lado, con sombra o frente a un espejo. Usa un movimiento corto y vuelve al centro entre repeticiones.",
        "advanceWhen": "Avanza cuando muevas la cabeza sin inclinar el tronco de golpe, sin cruzar los pies y manteniendo las manos arriba.",
        "integrate": "Haz una esquiva, vuelve al centro y lanza un jab suave; busca fluidez, no velocidad.",
        "commonErrors": [
          {
            "error": "Te inclinas mucho y pierdes la base.",
            "correction": "Reduce el recorrido: el movimiento nace de las rodillas y el tronco, no de dejarte caer."
          },
          {
            "error": "Bajas las manos al esquivar.",
            "correction": "Mantén ambas manos cerca de la cara y repite despacio hasta que la guardia no se mueva."
          }
        ],
        "foundation": [
          "Esquivar un golpe directo exige poco movimiento: unos centímetros suelen bastar. Un desplazamiento pequeño permite volver rápido al centro y seguir activo.",
          "Las esquivas funcionan mejor cuando se combinan con una base estable y con la mirada puesta en el rival."
        ],
        "steps": [
          {
            "title": "Slip hacia fuera",
            "text": "Dobla ligeramente las rodillas y gira un poco el tronco para que la cabeza salga de la línea del golpe. Mantén las manos arriba."
          },
          {
            "title": "Slip hacia dentro",
            "text": "Repite hacia el otro lado con el mismo recorrido corto. No te dejes caer ni cruces los pies."
          },
          {
            "title": "Cabeceo",
            "text": "Baja un poco la cabeza flexionando las rodillas, sin inclinar el tronco hacia delante. Vuelve al centro con el mismo control."
          },
          {
            "title": "Regreso",
            "text": "Termina siempre en la guardia inicial, con la vista al frente."
          }
        ],
        "check": [
          "La cabeza sale de la línea con un movimiento corto",
          "Las manos permanecen cerca de la cara",
          "No cruzas los pies ni pierdes el equilibrio",
          "Vuelves al centro con control"
        ],
        "test": "Haz 6 slips a cada lado y 6 cabeceos lentos. Tras cada repetición comprueba manos, pies y regreso al centro. Acorta el movimiento si pierdes la base.",
        "key": "Esquiva poco y vuelve rápido al centro; el recorrido corto mantiene la guardia y la base."
      },
      {
        "title": "Paradas y control de distancia",
        "short": "Desviar y medir",
        "objective": "Desviar un golpe directo con la mano y usar el desplazamiento para ganar o perder distancia con control.",
        "practice": "Haz 3 rondas de 30 segundos: con una pareja o con sombra, practica una parada corta con la mano trasera y un paso atrás. Mantén el movimiento pequeño.",
        "advanceWhen": "Avanza cuando desvíes sin cerrar el puño con tensión, sin bajar el codo y manteniendo la base tras el paso.",
        "integrate": "Combina parada, paso atrás corto y vuelta a la guardia; después añade un jab suave como respuesta.",
        "commonErrors": [
          {
            "error": "Persigues el golpe con el brazo y te abres.",
            "correction": "Haz una parada corta y vuelve; el brazo no debe alejarse de la cara."
          },
          {
            "error": "Retrocedes con pasos largos y pierdes el equilibrio.",
            "correction": "Usa pasos cortos y vuelve a apoyar la base antes de la siguiente acción."
          }
        ],
        "foundation": [
          "Una parada desvía el golpe unos centímetros; no hace falta empujarlo con fuerza. Si la mano vuelve rápido a la guardia, se mantiene la protección.",
          "La distancia es una forma de defensa: un paso corto atrás o lateral puede dejar el golpe sin alcance, siempre que la base siga estable."
        ],
        "steps": [
          {
            "title": "Parada corta",
            "text": "Desvía el golpe con la palma o el dorso de la mano hacia un lado, con un movimiento breve y relajado."
          },
          {
            "title": "Paso atrás corto",
            "text": "Mueve primero el pie más cercano a la dirección y sigue con el otro; mantén la anchura de la base."
          },
          {
            "title": "Regreso",
            "text": "Vuelve a la guardia y comprueba que las manos protegen antes de la siguiente repetición."
          }
        ],
        "check": [
          "La parada es corta y la mano vuelve a la cara",
          "El codo no se aleja del cuerpo",
          "El paso es corto y no cruzas los pies",
          "Recuperas la base antes de la siguiente acción"
        ],
        "test": "Haz 8 paradas lentas con paso atrás corto. Después de cada una, comprueba mano, codo, pies y equilibrio. Reduce el recorrido si pierdes la base.",
        "key": "Desvía con un movimiento pequeño y recupera la base; la distancia también defiende."
      },
      {
        "title": "Defensa de patadas",
        "short": "Check y bloqueo",
        "objective": "Proteger piernas y costillas ante una patada con el check de espinilla y el bloqueo con el antebrazo y el codo.",
        "practice": "Haz 3 rondas de 30 segundos de práctica con sombra o con pareja a baja intensidad: levanta la pierna adelantada en check y cubre el costado con el codo. Descansa 20 segundos entre rondas.",
        "advanceWhen": "Avanza cuando levantes la pierna sin perder el equilibrio, cubras el costado sin encogerte y vuelvas a la guardia con control.",
        "integrate": "Haz un check, apoya la pierna y responde con un jab suave; después prueba con el bloqueo de patada media.",
        "commonErrors": [
          {
            "error": "Levantas la pierna demasiado alta o con tensión.",
            "correction": "Eleva la rodilla solo lo necesario para que la espinilla cubra; mantén el equilibrio y la vista al frente."
          },
          {
            "error": "Bajas el codo y dejas la costilla expuesta.",
            "correction": "Acerca el codo al cuerpo y comprueba que el antebrazo cubre sin apretar el hombro."
          }
        ],
        "foundation": [
          "El check consiste en levantar la rodilla para que la espinilla reciba o desvíe una patada baja. Se practica despacio y con control antes de hacerlo con impacto.",
          "El bloqueo de una patada media se hace cubriendo el costado con el codo y el antebrazo, con las piernas flexionadas para absorber. Practica siempre sin impacto fuerte al principio."
        ],
        "steps": [
          {
            "title": "Check de espinilla",
            "text": "Levanta la rodilla de la pierna adelantada con el pie relajado y la espinilla orientada hacia fuera. Mantén el equilibrio y las manos arriba."
          },
          {
            "title": "Bloqueo de patada media",
            "text": "Acerca el codo y el antebrazo al costado, flexiona las rodillas y mantén la vista al frente. No te encojas."
          },
          {
            "title": "Apoyo y regreso",
            "text": "Apoya la pierna con control y vuelve a la guardia antes de seguir."
          }
        ],
        "check": [
          "Levantas la rodilla con equilibrio",
          "El codo cubre el costado sin tensión",
          "Mantienes la vista al frente",
          "Vuelves a la guardia con control"
        ],
        "test": "Haz 6 checks lentos por pierna y 6 bloqueos de costado sin impacto. Tras cada repetición comprueba equilibrio, codo y regreso. Reduce el ritmo si pierdes la base.",
        "key": "Practica el check y el bloqueo despacio y sin impacto; el equilibrio es lo primero."
      },
      {
        "title": "Defender y contraatacar",
        "short": "De la defensa a la respuesta",
        "objective": "Encadenar una defensa simple con una respuesta controlada y volver a la guardia sin perder la base.",
        "practice": "Haz 3 rondas de 40 segundos de sombra: defiende (bloqueo, esquiva o parada), responde con un jab o un 1-2 suave y vuelve a la guardia. Descansa 20 segundos entre rondas.",
        "advanceWhen": "Avanza cuando la respuesta salga después de recuperar la base y sin descubrir la guardia.",
        "integrate": "Combina defensa, respuesta y paso lateral; busca ritmo constante y respiración tranquila.",
        "commonErrors": [
          {
            "error": "Respondes con prisa y sin base.",
            "correction": "Primero recupera la guardia y luego responde; la calidad pesa más que la velocidad."
          },
          {
            "error": "Te quedas extendido tras responder.",
            "correction": "Practica la vuelta rápida de la mano y comprueba que la guardia queda cerrada."
          }
        ],
        "foundation": [
          "Contraatacar es responder justo después de defender, con la guardia y la base recuperadas. Una respuesta limpia y corta suele ser más útil que varios golpes sin control.",
          "Combinar defensa y respuesta ayuda a que los movimientos sean reflejos y no pasos separados."
        ],
        "steps": [
          {
            "title": "Defiende",
            "text": "Elige una defensa sencilla: bloqueo, esquiva o parada. Hazla corta y con la vista al frente."
          },
          {
            "title": "Responde",
            "text": "Lanza un jab o un 1-2 suave con la base estable. No sacrifiques el equilibrio por alcanzar."
          },
          {
            "title": "Regreso y salida",
            "text": "Vuelve a la guardia y, si quieres, da un paso lateral corto para cambiar el ángulo."
          }
        ],
        "check": [
          "La defensa es corta y controlada",
          "La respuesta sale con la base estable",
          "La guardia vuelve a cerrarse tras responder",
          "Mantienes la respiración tranquila"
        ],
        "test": "Haz 8 secuencias lentas de defensa más respuesta y vuelve siempre a la guardia. Comprueba base, mano de guardia y regreso en cada una. Reduce el ritmo si algo falla.",
        "key": "Defiende, recupera la base y responde con calma; la técnica limpia va antes que la velocidad."
      }
    ]
  }
];
