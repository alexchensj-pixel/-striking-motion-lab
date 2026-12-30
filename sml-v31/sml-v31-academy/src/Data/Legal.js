// PÁGINAS LEGALES — Política de Privacidad y Aviso Legal.
// REGLA: aquí NO se inventa ningún dato legal. Todo lo que SML aún no ha facilitado se queda como PENDIENTE y se
// muestra resaltado en pantalla. Buscar «COMPLETAR POR SML» en este archivo para ver todo lo que falta.
// Los tratamientos descritos salen del código real de la web (reserva, formulario de grupos, botones de WhatsApp, Mi SML y SML Academy).
import { site } from './Content.js';

export const PENDIENTE = '[COMPLETAR POR SML]';

export const RUTAS = { privacidad: '/privacidad', aviso: '/aviso-legal' };

// El correo de contacto es el que SML ya publica en /privacy.html. El resto de datos del responsable sigue pendiente.
const CORREO = 'alexchensj@gmail.com';
export const responsable = [
  ['Razón social / titular', PENDIENTE],
  ['NIF / CIF', PENDIENTE],
  ['Domicilio legal', PENDIENTE],
  ['Email de contacto (privacidad / jurídico)', CORREO],
  ['Teléfono de contacto', site.whatsappVisible],
  ['Datos de inscripción registral (si procede)', PENDIENTE],
];

export const legal = {
  privacidad: {
    titulo: 'Política de Privacidad',
    ruta: RUTAS.privacidad,
    secciones: [
      { h: 'Responsable del tratamiento', tabla: responsable },
      {
        h: 'Qué datos recogemos y para qué',
        items: [
          ['Reserva de sesión individual', 'Nombre, email, teléfono, el sitio donde quieres entrenar (por ejemplo, tu dirección), cuántos sois y, si eliges uno, el plan mensual que te interesa. Si reservas desde Mi SML, tu nombre y tu correo salen de tu cuenta y no se te pide el teléfono. Finalidad: confirmar la sesión, ir al sitio y localizarte ese día si hace falta. La gestiona Calendly, un servicio de terceros que te envía la confirmación; esos datos se rigen también por su política de privacidad.'],
          ['Formulario de grupo reducido', 'Nombre, WhatsApp o email y el grupo y el día en que empiezas; o, si no hay grupo en tu zona, barrio, días, franja horaria, frecuencia y, si lo indicas, un sitio que te venga bien. Finalidad: guardar tu plaza, avisarte y valorar si puede formarse un grupo. En tu dispositivo se guarda qué plaza tienes, sin tu nombre ni tu contacto, para que puedas verla, cambiarla o dejarla libre. La demanda se muestra en el mapa solo de forma agregada; tu nombre y tu contacto nunca aparecen en la parte pública.'],
          ['«¿No encuentras un horario que te encaje?»', 'Nombre, WhatsApp o email, los días y el momento del día en que puedes y, si lo escribes, la hora que te vendría bien. Finalidad: buscarte una hora y avisarte.'],
          ['Visitas a la web', 'Cuántas personas llegan a los precios, al calendario y a cada paso de la reserva, el día, desde dónde llegan (por ejemplo, Google o Instagram) y si usan móvil u ordenador. Finalidad: saber qué parte de la web hay que mejorar. No usa cookies, no guarda nada en tu dispositivo ni tu dirección IP y no permite saber quién eres.'],
          ['Botones de WhatsApp', 'Tu número y lo que escribas en el mensaje, también si preguntas para una empresa, un hotel o un evento. Finalidad: responder a tu consulta.'],
          ['Zona de alumnos (Mi SML)', 'Tu cuenta de acceso y lo que tu entrenador registra de tus clases: plan, pagos, informes de cada sesión, análisis de tu técnica y rutinas. Finalidad: que puedas consultar tu seguimiento.'],
          ['Tus vídeos y el entrenador con manoplas (dentro de Mi SML)', 'El vídeo que eliges se analiza en tu propio dispositivo: no se envía ni se guarda en ningún sitio. Solo se guarda lo que ha salido (la fecha, cuánto dura el vídeo, qué se te repite y cuántas veces) y los combos que entrenas. Finalidad: decirte qué corregir, preparar tu siguiente sesión y, si vienes a clase, que tu entrenador lo tenga en cuenta. Puedes borrarlo todo desde la propia página.'],
          ['Entrenador IA (dentro de Mi SML)', 'Lo que le escribes y el perfil que rellenas: disciplina, nivel, objetivo, días, material, cómo estás ese día y, si lo indicas, dolor, lesiones o limitaciones. Finalidad: prepararte la respuesta, que genera una inteligencia artificial. Puedes borrar la conversación y el perfil desde la propia página.'],
          ['SML Academy', 'Las lecciones que ves y las que marcas como hechas. Finalidad: que sigas donde lo dejaste. Se guardan en tu dispositivo y, si has entrado con tu cuenta de Mi SML, también en ella.'],
        ],
      },
      {
        h: 'Cómo se envían los datos',
        texto: [
          'Reserva: al pulsar «Confirmar reserva», tu nombre, tu email, tu teléfono, el sitio, cuántos sois y el plan que hayas elegido se envían a Calendly, y con esa reserva llegan al calendario de tu entrenador. La web no guarda una copia.',
          'Formulario de grupo reducido y búsqueda de hora: los datos se guardan en Netlify Blobs, para contar las plazas y la demanda de cada zona, y en el registro de contactos de SML en Airtable. Con tu nombre y tu contacto solo los ve tu entrenador, en su panel privado.',
          'Visitas a la web: al salir de la página se envían esos pasos sueltos a Netlify Blobs, sin tu nombre, tu contacto ni tu dirección IP.',
          'WhatsApp: los botones abren WhatsApp con un mensaje ya escrito. No se envía nada hasta que tú pulsas enviar, y el tratamiento posterior en esa aplicación depende de sus propias condiciones.',
          'Mi SML: el acceso con tu cuenta lo gestiona Auth0. Los datos de tus clases y tu avance en SML Academy se guardan en Airtable (si aprendes a distancia, sin venir a clase, tu avance se guarda en Netlify Blobs). Lo que ha salido en tus vídeos, los combos que entrenas, la conversación con el entrenador IA y su perfil, en Netlify Blobs.',
          'Entrenador IA: cada vez que le preguntas, tu mensaje, los últimos de la conversación, el perfil, tu avance en SML Academy, lo que ha salido en tus vídeos (el texto, nunca el vídeo) y los combos que entrenas se envían a Google (Gemini) para generar la respuesta.',
          'Rutinas: tu entrenador puede preparar el borrador con OpenAI a partir del objetivo, el nivel, las sesiones, el material, el foco técnico y las limitaciones que escribe, sin tu nombre. Lo revisa antes de publicártelo.',
        ],
      },
      {
        h: 'Base jurídica',
        texto: [`Tu consentimiento, que otorgas marcando la casilla correspondiente antes de enviar cada formulario. Base jurídica adicional (si procede): ${PENDIENTE}`],
      },
      { h: 'Plazo de conservación', texto: [`${PENDIENTE}`] },
      { h: 'Destinatarios y encargados del tratamiento', texto: [`Proveedores tecnológicos que intervienen según lo descrito arriba (alojamiento y almacenamiento: Netlify; reservas: Calendly; mensajería: WhatsApp; acceso de alumnos: Auth0; registro de contactos, datos de las clases y avance en la Academy: Airtable; entrenador IA: Google; borradores de rutinas: OpenAI). Listado definitivo de encargados y, si procede, transferencias internacionales: ${PENDIENTE}`] },
      {
        h: 'Tus derechos',
        texto: [`Puedes solicitar el acceso, la rectificación, la supresión, la oposición, la limitación y la portabilidad de tus datos, y retirar tu consentimiento en cualquier momento, escribiendo a ${CORREO}.`, 'Si crees que no se han respetado, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).'],
      },
    ],
  },

  aviso: {
    titulo: 'Aviso Legal',
    ruta: RUTAS.aviso,
    secciones: [
      { h: 'Titular del sitio web', tabla: responsable },
      { h: 'Objeto', texto: ['Este sitio web presenta los servicios de entrenamiento de Striking Motion Lab y permite contactar y reservar.'] },
      { h: 'Condiciones de uso', texto: [`${PENDIENTE}`] },
      { h: 'Propiedad intelectual e industrial', texto: [`${PENDIENTE}`] },
      { h: 'Responsabilidad', texto: [`${PENDIENTE}`] },
      { h: 'Legislación aplicable y jurisdicción', texto: [`${PENDIENTE}`] },
    ],
  },
};

// Texto de aceptación de los formularios (los enlaces los pinta cada formulario).
export const consentimientoPolitica = {
  pre: 'He leído y acepto la',
  enlace: 'Política de Privacidad',
  error: 'Para continuar, acepta la Política de Privacidad.',
};
