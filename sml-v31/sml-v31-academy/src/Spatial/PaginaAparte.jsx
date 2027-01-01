import './method-page.css';
import './paginas.css';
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

// El peleador de la portada, en otra escena, y detrás el mismo pasillo (scripts/pelicula/paradas.py).
export const Fondo = ({ escena }) => <div className="pagina-fondo" aria-hidden="true">
  <picture><source media="(min-width: 761px)" srcSet={`/images/escenas/${escena}-ancha.webp`} width="1600" height="900" /><img src={`/images/escenas/${escena}-alta.webp`} width="900" height="1600" alt="" fetchpriority="high" decoding="async" /></picture>
</div>;

export const Pie = ({ mensaje }) => <footer className="site-footer method-page-footer">
  <a href="/">← Volver al inicio</a>
  <a href={waLink(mensaje)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
  <a href={RUTAS.privacidad}>Privacidad</a>
  <a href={RUTAS.aviso}>Aviso legal</a>
</footer>;
