import React from 'react';
import { existingPlans } from '../Data/Programs.js';
import { porSemana } from '../Data/Reserva.js';
import { fotosSesion } from '../Data/Media.js';

// ENTRENAR TÚ Y YO: la sesión suelta y los tres planes, en una sola lista. Cada botón lleva al calendario con eso ya elegido.
// `orden`: qué plan va primero, según el recorrido.
// Los importes salen de Programs.js; lo que suma cada plan, de lo que ya incluye.
const euros = (n) => `${n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}\u00a0€`;
const suelta = existingPlans.find((p) => p.id === '1-1');
const planes = existingPlans.filter((p) => p.tipo === 'mensual');
const suma = {
  arsenal: 'Evaluación, vídeo de tu técnica y comba',
  striker: 'Lo de Arsenal, más tu plan y tus ejercicios',
  'fight-iq': 'Lo de Striker, más táctica y sparring supervisado',
};
const foto = fotosSesion.individual[0];

export default function Tarifas({ orden, onSesion, onPlan }) {
  return <div className="tarifas">
    <figure><img src={foto.src} width={foto.width} height={foto.height} alt="Sesión individual al aire libre: el alumno golpea las manoplas que sujeta el entrenador" loading="lazy" decoding="async" /></figure>
    <div className="tarifas__lista">
      <article id="session-suelta" className="tarifa tarifa--primera">
        <div><h3>Una sesión</h3><p>60 minutos para conocer tu nivel y saber qué mejorar</p></div>
        <p className="tarifa__precio"><b>{euros(suelta.precio)}</b></p>
        <a href="#calendario" onClick={onSesion} aria-label={`Reservar una sesión, ${euros(suelta.precio)}`}>Reservar</a>
      </article>
      <h3 id="planes-mensuales" className="tarifas__titulo">O cada semana, con un plan mensual</h3>
      {orden.map((id) => planes.find((p) => p.id === id)).map((p) => <article className="tarifa" key={p.id}>
        <div><h4>{p.nombre} <span>{porSemana(p)}</span></h4><p>{suma[p.id]}</p></div>
        <p className="tarifa__precio"><b>{euros(p.precio)}</b><small>/ mes · {euros(p.precio / (p.sesionesSemana * 4))} la clase</small></p>
        <a href="#calendario" onClick={(event) => onPlan(event, p.id)} aria-label={`Empezar con ${p.nombre}, ${euros(p.precio)} al mes`}>Empezar</a>
      </article>)}
      <p className="tarifas__nota">Empiezas con una sesión de {euros(suelta.precio)}. Si sigues, ya cuenta como la primera del plan y pagas solo la diferencia. Sin permanencia · cambios con 24{'\u00a0'}h.</p>
    </div>
  </div>;
}
