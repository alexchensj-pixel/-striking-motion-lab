import React from 'react';
import { existingPlans } from '../Data/Programs.js';

// LA SESIÓN SUELTA, encima de las tarjetas de los planes. El botón lleva al calendario con eso ya elegido. El importe sale de Programs.js.
const suelta = `${existingPlans.find((p) => p.id === '1-1').precio}\u00a0€`;

export default function Tarifas({ onSesion }) {
  return <div className="tarifas">
    <article id="session-suelta" className="tarifa">
      <div><h3>Una sesión</h3><p>60 minutos para conocer tu nivel y saber qué mejorar</p></div>
      <p className="tarifa__precio"><b>{suelta}</b></p>
      <a href="#calendario" onClick={onSesion} aria-label={`Reservar una sesión, ${suelta}`}>Reservar</a>
    </article>
    <p className="tarifas__nota">Se empieza con una sesión de {suelta}. Si sigues, ya cuenta como la primera del plan y pagas solo la diferencia. Sin permanencia · cambios con 24{'\u00a0'}h.</p>
  </div>;
}
