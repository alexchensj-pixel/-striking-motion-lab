import React from 'react';
import { CASOS } from '../Data/Casos.js';
import './portada.css';

// LA PRIMERA PANTALLA, con aire de videojuego: titular, peleador, punto de partida y botón de reservar.
// Los dibujos (public/images/portada/) los dio el entrenador; los textos y los botones son de verdad.
const DIBUJOS = '/images/portada';
const ir = (id) => `/?caso=${CASOS[id].enlace}`;

export default function Portada({ caso, elegido, onElegir, titular, subtitulo, disciplinas, accion, whatsapp }) {
  const empresas = caso === 'empresas';
  const elegir = (id) => (event) => { event.preventDefault(); onElegir(id); };
  return <div className="portada">
    <div className="portada__alto">
      <img className="portada__peleador" src={`${DIBUJOS}/peleador.webp`} width="873" height="1536" alt="" fetchpriority="high" decoding="async" />
      <div className="portada__texto">
        <p className="portada__disciplinas">{disciplinas.split(' · ').map((nombre, i) => <React.Fragment key={nombre}>{i > 0 && <>{' '}<i aria-hidden="true">·</i>{' '}</>}<span>{nombre}</span></React.Fragment>)}</p>
        {caso === 'cero' // el logotipo dice lo de las 8 semanas; los otros recorridos llevan su propio titular, escrito
          ? <h1 className="portada__logo"><img src={`${DIBUJOS}/titular.webp`} width="686" height="313" alt={titular.join(' ')} fetchpriority="high" decoding="async" /></h1>
          : <h1 className="portada__titulo">{titular.map((linea, i) => <React.Fragment key={linea}>{i > 0 && ' '}<span>{linea}</span></React.Fragment>)}</h1>}
        <p className="portada__sub">{subtitulo}</p>
        <nav className="portada__partida" aria-labelledby="partida-titulo">
          <p id="partida-titulo">¿Cuál es tu punto de partida?</p>
          <ul>{['cero', 'nivel'].map((id) => <li key={id} data-marcado={caso === id ? '' : undefined}>
            <a href={ir(id)} aria-current={elegido && caso === id ? 'true' : undefined} onClick={elegir(id)}>
              <img src={`${DIBUJOS}/${id}.webp`} width="230" height="320" alt="" decoding="async" />
              <strong>{CASOS[id].nombre}</strong>
              <small>{CASOS[id].nota}</small>
            </a>
          </li>)}</ul>
        </nav>
      </div>
    </div>
    <div className="portada__pie">
      <a className="portada__accion" href={accion.href} onClick={accion.onClick} {...(accion.fuera ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><b aria-hidden="true">A</b><span>{accion.texto}</span></a>
      {!empresas && <>
        <p className="portada__donde">Voy yo a tu casa o a tu parque</p>
        <ul className="portada__datos"><li>60 minutos</li><li>Material incluido</li><li>Sin compromiso</li></ul>
      </>}
      <p className="portada__enlaces">
        <span>¿Dudas? <a href={whatsapp} target="_blank" rel="noopener noreferrer">Escríbeme por WhatsApp</a></span>
        <a href={ir('empresas')} onClick={elegir('empresas')}>¿Eres empresa, hotel o evento?</a>
      </p>
    </div>
    <img className="portada__madrid" src={`${DIBUJOS}/madrid.webp`} width="1600" height="350" alt="" decoding="async" />
  </div>;
}
