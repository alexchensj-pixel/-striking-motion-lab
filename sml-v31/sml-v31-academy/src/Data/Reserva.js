// RESERVA · dónde se entrena y cuántos vienen. Lo elige el cliente en el mismo formulario, para que no haya nada que acordar después.
// Lo usan el formulario (Experience/Reserva/Calendly.jsx) y el servidor (server/reserva.mjs).
export const SITIOS = [
  { id: 'casa', nombre: 'Mi casa', nota: 'en casa', pregunta: 'Dirección', ejemplo: 'Calle, número y piso', autocompletar: 'street-address' },
  { id: 'parque', nombre: 'Un parque', nota: 'en un parque', pregunta: '¿Qué parque?', ejemplo: 'Nombre del parque', autocompletar: 'off', ayuda: '¿No sabes cuál? Pon tu barrio y te digo yo uno cerca.' },
  { id: 'otro', nombre: 'Otro sitio', nota: 'en otro sitio', pregunta: '¿Qué sitio?', ejemplo: 'Nombre o dirección', autocompletar: 'off' },
];
export const sitioDe = (id) => SITIOS.find((s) => s.id === id);
// Lo que lee el cliente al terminar: «En casa: Calle Mayor 1».
export const lugarElegido = (donde, sitio) => { const t = [donde !== 'otro' && sitioDe(donde)?.nota, sitio].filter(Boolean).join(': '); return t.charAt(0).toUpperCase() + t.slice(1); };

// Lo que el entrenador lee dentro de la reserva (y en el evento de su calendario).
export const notaReserva = ({ personas, donde, sitio, telefono }) => [
  personas === 2 && 'Dos personas (en pareja)',
  (sitioDe(donde) || sitio) && `Sitio: ${[sitioDe(donde)?.nota, sitio].filter(Boolean).join(', ')}`,
  telefono && `Teléfono: ${telefono}`,
].filter(Boolean).join(' · ');
