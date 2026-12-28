import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { waLink } from '../Data/Content.js';
import { getMyEmail } from './clientApi.js';

const PIDE = { true: 'mi próxima clase', false: 'una clase' };
// El mismo calendario de la web, que se baja al pedirlo. Si no baja (mala cobertura), queda escribir.
const Calendario = lazy(() => import('../Experience/Reserva/Calendly.jsx').catch(() => ({
  default: ({ alumno }) => <p className="msml__empty">No se ha podido abrir el calendario. <a href={waLink(`Hola${alumno.nombre ? `, soy ${alumno.nombre}` : ''}. ¿Qué hueco tienes para ${PIDE[alumno.conClases]}?`)} target="_blank" rel="noopener noreferrer">Pídeme la hora por WhatsApp ↗︎</a></p>,
})));

// Reservar la siguiente clase sin salir de Mi SML. Ya se sabe quién es, así que solo elige día, hora y sitio.
// `veces`: las que ha pulsado el botón; con cada una se vuelve a bajar aquí. `prueba`: el ejemplo o el entrenador mirando, que no reservan nada.
export default function ReservaClase({ nombre, conClases, veces, prueba, alCerrar }) {
  const [correo, setCorreo] = useState('');
  const bloque = useRef(null);
  useEffect(() => { bloque.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [veces]);
  useEffect(() => { if (!prueba) getMyEmail().then(setCorreo).catch(() => {}); }, [prueba]); // sin él, el formulario se lo pide
  return <section ref={bloque} className="msml__section msml__reserva" aria-labelledby="msml-reserva-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">DISPONIBILIDAD EN TIEMPO REAL</span><h2 id="msml-reserva-title">{conClases ? 'Tu próxima clase' : 'Tu primera clase'}</h2></div><button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={alCerrar}>Cerrar</button></div>
    <Suspense fallback={<p className="msml__status">Abriendo el calendario…</p>}><Calendario alumno={{ nombre, email: prueba ? 'tu correo' : correo, conClases }} prueba={prueba} /></Suspense>
  </section>;
}
