import './method-page.css';
import './paginas.css';
import './arcade-paginas.css';
import React from 'react';
import { waLink } from '../Data/Content.js';
import { RUTAS } from '../Data/Legal.js';

// La cabecera y el pie de las páginas sueltas de la web: el método y la de un barrio.
export const Cabecera = ({ saltar, a, reservar = '/#calendario' }) => <>
  <a className="skip-link" href={`#${a}`}>{saltar}</a>
  <header className="topbar method-page-topbar">
    <a className="brand" href="/" aria-label="Volver al inicio">
      <span className="brand-mark">S<span>/</span>ML</span>
      <span className="brand-caption">STRIKING MOTION LAB<br/>MADRID</span>
    </a>
    <nav className="nav" aria-label="Navegación">
      <a href="/">Inicio</a><a href="/#entrenamiento">Precios</a><a className="method-nav-reservar" href={reservar}>Reservar</a>
    </nav>
  </header>
</>;

export const Pie = ({ mensaje }) => <footer className="site-footer method-page-footer">
  <a href="/">← Volver al inicio</a>
  <a href={waLink(mensaje)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
  <a href={RUTAS.privacidad}>Privacidad</a>
  <a href={RUTAS.aviso}>Aviso legal</a>
</footer>;
