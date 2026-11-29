import React, { useState } from 'react';
import './initial-shell.css';

const links = [
  ['#entrada', 'Inicio'],
  ['#asesoria-lab', 'Método'],
  ['#slot', 'Precios'],
  ['#proof-chen', 'Sobre Alex'],
  ['#reserva', 'Reservar'],
  ['#empresas', 'Empresas'],
];

export default function InitialShell() {
  const [open, setOpen] = useState(false);
  return (
    <header className="initial-shell">
      <a className="initial-shell__brand" href="#entrada" aria-label="SML, inicio">
        <span className="initial-shell__mark">S<span>/</span>ML</span>
        <span className="initial-shell__caption">STRIKING MOTION LAB<br />MADRID</span>
      </a>
      <nav className={open ? 'initial-shell__nav is-open' : 'initial-shell__nav'} aria-label="Navegación principal">
        {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="/academia">Academia ↗</a>
        <a href="/mi-sml">Mi SML ↗</a>
      </nav>
      <a className="initial-shell__book" href="#reserva">RESERVAR <span aria-hidden="true">↗</span></a>
      <button className="initial-shell__toggle" type="button" aria-label={open ? 'Cerrar navegación' : 'Abrir navegación'} aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <span /><span />
      </button>
    </header>
  );
}
