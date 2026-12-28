// Reserva de la sesión privada en Calendly. Lo que comparten las dos funciones de Netlify, sin claves ni red, para poder probarlo.
import { notaReserva, planDe, sitioDe } from '../src/Data/Reserva.js';

export const API = 'https://api.calendly.com';
export const EVENTO = `${API}/event_types/f186c458-fd6d-46cc-bcc3-9992e7d7e3c5`;
// Pregunta opcional del evento «Entrenamiento 1:1» en Calendly. Ahí llegan el sitio, el teléfono, el plan y si vienen dos.
export const PREGUNTA = 'Cuéntenos algo que nos ayude a prepararnos para la reunión.';
const DIA = 24 * 60 * 60 * 1000;
export const MAX_DIAS = 31; // límite de Calendly por consulta

// Tramo que se consulta: siempre en el futuro. { vacio } si ya ha pasado entero; { error } si las fechas no valen.
export function tramo(inicio, fin, ahora = Date.now()) {
  const desde = new Date(inicio || '').getTime();
  const hasta = new Date(fin || '').getTime();
  if (!Number.isFinite(desde) || !Number.isFinite(hasta) || hasta <= desde) return { error: 'Rango de fechas no válido.' };
  const start = Math.max(desde, ahora + 60_000);
  if (hasta <= start) return { vacio: true };
  if (hasta - start > MAX_DIAS * DIA) return { error: 'Rango de fechas no válido.' };
  return { start: new Date(start), end: new Date(hasta) };
}

// Una sesión privada dura 60 minutos. No se ofrece si coincide con una clase de grupo (server/agenda.js): el entrenador no puede estar en dos sitios.
const SESION = 60 * 60_000;
export const sinGrupo = (inicio, clases) => { const t = new Date(inicio).getTime(); return !clases.some((c) => t < c.acaba && t + SESION > c.inicio); };

const limpio = (v, max) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);
// Lo que manda el formulario, limpio. { error } con una frase para el cliente si falta algo.
// El sitio y el teléfono los exige el formulario; aquí, si no vienen, no se pierde la reserva.
export function validar(body, ahora = Date.now()) {
  if (body?.privacyAccepted !== true) return { error: 'Marca la casilla de la política de privacidad para continuar.' };
  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const telefono = limpio(body?.telefono, 24);
  const sitio = limpio(body?.sitio, 160);
  const donde = sitioDe(body?.donde)?.id || '';
  const plan = planDe(body?.plan)?.id || '';
  const personas = !plan && Number(body?.personas) === 2 ? 2 : 1; // los planes son individuales
  const start = new Date(body?.start_time || '');
  if (name.length < 2 || name.length > 120) return { error: 'Escribe tu nombre.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: 'Revisa tu correo: ahí te llega la confirmación.' };
  if (telefono && (/[^\d\s+().-]/.test(telefono) || telefono.replace(/\D/g, '').length < 9)) return { error: 'Revisa tu teléfono: falta algún número.' };
  if (!Number.isFinite(start.getTime()) || start.getTime() <= ahora) return { error: 'Esa hora ya ha pasado. Elige otra.' };
  return { name, email, telefono, donde, sitio, plan, personas, alumno: body?.alumno === true, start };
}

export const cuerpo = ({ name, email, start, ...datos }, nota = notaReserva(datos)) => ({
  event_type: EVENTO,
  start_time: start.toISOString(),
  invitee: { name, email, timezone: 'Europe/Madrid' },
  ...(nota ? { questions_and_answers: [{ question: PREGUNTA, answer: nota, position: 0 }] } : {}),
});

const partes = (payload) => (Array.isArray(payload?.details) ? payload.details.slice(0, 5) : [])
  .map((d) => ({ code: String(d?.code || '').slice(0, 80), parameter: String(d?.parameter || '').slice(0, 100) }));

// Calendly no reconoce la pregunta (por ejemplo, si se cambia su texto): se reserva igual, sin esa nota.
export const sobraLaNota = (status, payload) => status === 400 && partes(payload).some((d) => /question/i.test(d.parameter));

export const OCUPADA = { codigo: 'ocupada', error: 'Esa hora acaba de ocuparse. Elige otra.' };
// Rechazo de Calendly → frase para el cliente, sin texto técnico. `codigo` le dice a la web qué ofrecer después.
export function rechazo(status, payload) {
  const detalle = partes(payload);
  if (detalle.some((d) => /start_time/.test(d.parameter) || d.code === 'already_filled') || status === 404 || status === 409) {
    return OCUPADA;
  }
  if (detalle.some((d) => /email/.test(d.parameter))) return { codigo: 'datos', error: 'Revisa tu correo: ahí te llega la confirmación.' };
  return { codigo: 'calendly', error: 'No se ha podido confirmar la reserva desde aquí.' };
}
// Enlaces de Calendly para cambiar la hora o cancelar, tal como vienen en la reserva recién hecha.
export function enlaces(payload) {
  const suyo = (u) => (typeof u === 'string' && u.startsWith('https://calendly.com/') ? u : undefined);
  return { cambiar: suyo(payload?.resource?.reschedule_url), cancelar: suyo(payload?.resource?.cancel_url) };
}
// Para el registro interno: solo códigos y nombres de campo, nunca datos del cliente.
export const diagnostico = (status, payload) => ({ status, detail_codes: partes(payload).map((d) => d.code).filter(Boolean), detail_parameters: partes(payload).map((d) => d.parameter).filter(Boolean) });
