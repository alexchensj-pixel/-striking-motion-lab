import React from 'react';
import { formas } from './Comparacion.jsx';
import { existingPlans } from '../Data/Programs.js';

// LO QUE SE PUEDE CONTRATAR, en la portada: las mismas tres formas, con los mismos nombres y precios que la comparación de más abajo.
const duo = existingPlans.find((p) => p.id === 'duo');

export default function Oferta({ onProbar, onGrupos, onPlanes, onParejas }) {
  const destinos = { probar: ['#calendario', onProbar], grupo: ['#grupos', onGrupos], meses: ['#planes-mensuales', onPlanes] };
  return <div className="oferta">
    <ul>{formas.map((f) => <li key={f.id}><a href={destinos[f.id][0]} onClick={destinos[f.id][1]}>
      <span><strong>{f.nombre}</strong><small>{f.que}</small></span>
      <span className="oferta__precio"><small>{f.desde}</small><b>{f.precio}</b><small>{f.unidad}</small>{f.ademas && <small className="oferta__ademas">{f.ademas}</small>}</span>
      <i aria-hidden="true">→</i>
    </a></li>)}</ul>
    <p>¿Venís dos? <a href="#calendario" onClick={onParejas}>{duo.precio}{'\u00a0'}€ cada persona</a>. Todo sin permanencia.</p>
  </div>;
}
