// RESERVA · dónde se entrena, cuántos vienen y con qué plan. Lo elige el cliente en el mismo formulario, para que no haya nada que acordar después.
// Lo usan el formulario (Experience/Reserva/Calendly.jsx) y el servidor (server/reserva.mjs).
import { existingPlans } from './Programs.js';

export const SITIOS = [
  { id: 'casa', nombre: 'Mi casa', nota: 'en casa', pregunta: 'Dirección', ejemplo: 'Calle, número y piso', autocompletar: 'street-address' },
  { id: 'parque', nombre: 'Un parque', nota: 'en un parque', pregunta: '¿Qué parque?', ejemplo: 'Nombre del parque', autocompletar: 'off', ayuda: '¿No sabes cuál? Pon tu barrio y te digo yo uno cerca.' },
  { id: 'otro', nombre: 'Otro sitio', nota: 'en otro sitio', pregunta: '¿Qué sitio?', ejemplo: 'Nombre o dirección', autocompletar: 'off' },
];
// Las partes del día del calendario: de qué hora a qué hora va cada una.
export const PARTES = [
  { id: 'manana', nombre: 'Mañana', nota: 'por la mañana', de: 0, a: 14 },
  { id: 'tarde', nombre: 'Tarde', nota: 'por la tarde', de: 14, a: 20 },
  { id: 'noche', nombre: 'Noche', nota: 'por la noche', de: 20, a: 24 },
];
// Solo para el alumno que ya entrena y reserva desde Mi SML: su entrenador ya sabe cuál es.
export const SIEMPRE = { id: 'siempre', nombre: 'Donde siempre', nota: 'donde siempre' };
export const sitioDe = (id) => [...SITIOS, SIEMPRE].find((s) => s.id === id);
// El plan mensual con el que llega a reservar su primera sesión.
export const planDe = (id) => existingPlans.find((p) => p.tipo === 'mensual' && p.id === id);
export const porSemana = (plan) => `${plan.sesionesSemana} ${plan.sesionesSemana === 1 ? 'sesión' : 'sesiones'} por semana`;
// Lo que lee el cliente al terminar: «En casa: Calle Mayor 1».
export const lugarElegido = (donde, sitio) => { const t = [donde !== 'otro' && sitioDe(donde)?.nota, sitio].filter(Boolean).join(': '); return t.charAt(0).toUpperCase() + t.slice(1); };

// Lo que el entrenador lee dentro de la reserva (y en el evento de su calendario).
export const notaReserva = ({ alumno, plan, personas, donde, sitio, telefono }) => [
  alumno && 'Reserva desde Mi SML',
  planDe(plan) && `Plan: ${planDe(plan).nombre} (${porSemana(planDe(plan))}, ${planDe(plan).precio} €/mes)`,
  personas === 2 && 'Dos personas (en pareja)',
  (sitioDe(donde) || sitio) && `Sitio: ${[sitioDe(donde)?.nota, sitio].filter(Boolean).join(', ')}`,
  telefono && `Teléfono: ${telefono}`,
].filter(Boolean).join(' · ');

// La primera sesión ya es una de las del plan: si sigue, se paga solo la diferencia y quedan las demás. No es un descuento: el mes cuesta lo mismo.
const sesionSuelta = existingPlans.find((p) => p.id === '1-1').precio;
export const siSigue = (plan) => { const total = plan.sesionesSemana * 4; return { total, quedan: total - 1, resto: plan.precio - sesionSuelta }; };
// Lo que se está contratando, con las mismas palabras en el resumen, en el formulario y en la confirmación.
export const queReserva = ({ plan, personas }) => (planDe(plan) ? `Primera sesión del plan ${planDe(plan).nombre}` : personas === 2 ? 'Sesión para dos' : 'Sesión individual');

// LO QUE TODO EL MUNDO QUIERE SABER ANTES DE SU PRIMERA VEZ: qué llevar, dónde, si hace falta experiencia, qué pasa si no puede y qué viene después.
// Se responde dos veces, en el mismo orden y con las mismas palabras: junto al botón de confirmar y en la confirmación.
export const LLEVAR = 'Ropa cómoda y agua. El material lo llevo yo.';
export const EXPERIENCIA = 'No necesitas. Empezamos desde tu nivel y a tu ritmo.';
export const EXPERIENCIA_YA = 'La que tengas. En una hora vemos qué corregir y por dónde seguir.';
export const DONDE = 'Voy yo al sitio que elijas, en todo Madrid.';
// Con la reserva hecha, el sitio ya es uno: se dice quién va a dónde.
export const dondeQueda = (donde, sitio) => ({
  casa: `Voy yo a tu casa: ${sitio}.`,
  parque: `Nos vemos en ${sitio}. Si solo has puesto tu barrio, te digo yo el parque.`,
  siempre: 'Donde siempre.',
})[donde] || (sitio ? `Voy yo a ${sitio}.` : DONDE);
