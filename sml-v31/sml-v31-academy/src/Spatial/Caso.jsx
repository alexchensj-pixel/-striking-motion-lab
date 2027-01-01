import React, { useEffect, useRef } from 'react';
import { CASOS, FORMATOS } from '../Data/Casos.js';
import { entrenamientoMedia } from '../Data/Media.js';

const euros = (n) => `${n}\u00a0€`;
const enlace = (id) => `/?caso=${CASOS[id].enlace}`;

// ¿CUÁL ES TU CASO?, en la portada. Son enlaces de verdad: se pueden abrir aparte o copiar para mandarlos.
export function Filtro({ caso, elegido, onElegir }) {
  const elegir = (id) => (event) => { event.preventDefault(); onElegir(id); };
  return <nav className="filtro" aria-labelledby="filtro-titulo">
    <p id="filtro-titulo">¿Cuál es tu caso?</p>
    <ul>{['cero', 'nivel'].map((id) => <li key={id}><a href={enlace(id)} aria-current={elegido && caso === id ? 'true' : undefined} onClick={elegir(id)}>
      <span><strong>{CASOS[id].nombre}</strong><small>{CASOS[id].nota}</small></span><i aria-hidden="true">→</i>
    </a></li>)}</ul>
    <a className="filtro__empresas" href={enlace('empresas')} onClick={elegir('empresas')}>¿Eres empresa, hotel o evento?</a>
  </nav>;
}

// Dónde está y cómo pasar al otro recorrido con un toque.
export function Estas({ caso, onElegir }) {
  const otro = caso === 'cero' ? 'nivel' : 'cero';
  return <p className="estas" aria-live="polite">
    <span>Estás en: <strong>{CASOS[caso].nombre}</strong></span>
    <a href={enlace(otro)} onClick={(event) => { event.preventDefault(); onElegir(otro); }}>{caso === 'empresas' ? 'Quiero entrenar yo' : `Cambiar a «${CASOS[otro].nombre}»`}</a>
  </p>;
}

// Individual o en grupo: siempre a mano mientras se lee el recorrido, con lo que cuesta cada uno.
export function SelectorFormato({ formato, onElegir }) {
  const caja = useRef(null);
  useEffect(() => { // en ordenador, cuando se queda fijo bajo la cabecera, los titulares se apagan antes de pasarle por debajo
    if (!window.IntersectionObserver) return undefined;
    const mira = new IntersectionObserver(([e]) => caja.current?.toggleAttribute('data-fijo', e.intersectionRatio < 1 && e.boundingClientRect.top < 200), { rootMargin: '-93px 0px 0px 0px', threshold: [0, 1] });
    mira.observe(caja.current);
    return () => mira.disconnect();
  }, []);
  return <div className="selector" role="group" aria-label="Cómo quieres entrenar" ref={caja}>
    {FORMATOS.map((f) => <button key={f.id} type="button" id={`tab-${f.id}`} aria-pressed={formato === f.id} aria-controls="service-pricing-panel" onClick={() => onElegir(f.id)}><strong>{f.nombre}</strong><span>{euros(f.precio)}<small> {f.unidad}</small></span></button>)}
  </div>;
}

// Lo que se abre cada recorrido: a quién le hablo.
export function Entrada({ caso }) {
  return caso === 'nivel'
    ? <><h2>Lo que ya sabes, mejor hecho.</h2><p className="lead">En una hora veo qué se te escapa, lo corrijo en el momento y te digo cómo trabajarlo hasta la próxima.</p></>
    : <><h2>Sin experiencia. Sin presión.</h2><p className="lead">No necesitas estar en forma, ni haber pegado nunca, ni comprar nada. Yo llevo el material y empezamos desde tu nivel. Ponerte en forma viene entrenando.</p></>;
}

const CORRIJO = [
  { titulo: 'Postura y mecánica', texto: 'Guardia, apoyos y rotación: que la fuerza salga de la cadera y no solo del brazo.', foto: '/images/cine/chen-azotea.webp', foco: '52% 50%' },
  { titulo: 'Combinaciones', texto: 'Puños, patadas y pies en la misma acción, sin pararte a pensar cada paso.', foto: '/images/cine/IMG_4697.webp', foco: '50% 66%' },
  { titulo: 'Defensa y respuesta', texto: 'Bloqueos, esquivas y contraataques: no te quedas solo en cubrirte.', foto: '/images/cine/IMG_3476.webp', foco: '50% 19%' },
  { titulo: 'Corta distancia', texto: 'Clinch, equilibrio, rodillas y cómo salir de ahí con criterio.', foto: '/images/cine/IMG_4700.webp', foco: '50% 40%' },
];

// YA ENTRENO: qué corrijo, cómo uso el vídeo y desde dónde lo cuento. Los planes van justo después.
export function RecorridoNivel({ resena, visible }) {
  const sala = entrenamientoMedia.sala;
  return <div className="nivel">
    <section aria-labelledby="nivel-corrijo">
      <p className="eyebrow">Qué te corrijo</p>
      <h2 id="nivel-corrijo">Los detalles que cambian un golpe.</h2>
      <ul className="nivel__corrijo">{CORRIJO.map((c) => <li key={c.titulo}><img src={c.foto} alt="" loading="lazy" decoding="async" style={{ objectPosition: c.foco }} /><h3>{c.titulo}</h3><p>{c.texto}</p></li>)}</ul>
    </section>
    <section className="nivel__par" aria-labelledby="nivel-video">
      {sala && visible && <video autoPlay muted loop playsInline preload="none" poster={sala.poster} aria-label={sala.alt}><source src={sala.src} type="video/mp4" /></video>}
      <div>
        <p className="eyebrow">Cómo uso el vídeo</p>
        <h2 id="nivel-video">Te grabo, y lo ves tú.</h2>
        <p>Lo que notas al golpear y lo que pasa de verdad no siempre coinciden. Después de la clase tienes tus vídeos, con lo que hay que mejorar y cómo practicarlo en casa.</p>
        <blockquote><p>«Te graba las clases y luego te las manda recordando lo que se puede mejorar y cómo entrenarlo sólo en casa.»</p><cite>{resena}</cite></blockquote>
      </div>
    </section>
    <section className="nivel__par nivel__par--ring" aria-labelledby="nivel-ring">
      <img src="/images/cine/IMG_3495.webp" width="738" height="1600" alt="Alex Chen, con pantalón rojo, en el ring durante una competición federada FEKM" loading="lazy" decoding="async" />
      <div>
        <p className="eyebrow">Desde dentro del ring</p>
        <h2 id="nivel-ring">Compito en lo que enseño.</h2>
        <p>Muay Thai y K1, con licencia federativa FEKM y un tercer puesto en la Copa de España 2025 de K1 (−57 kg). Si quieres competir, preparamos el combate. Si no, te llevas la misma técnica sin subirte a ningún ring.</p>
      </div>
    </section>
  </div>;
}

// Dos reseñas de quien partía de lo mismo que quien lee.
export function ResenasCaso({ titulo, resenas }) {
  return <div className="resenas-caso">
    <h2>{titulo}</h2>
    <div className="resenas-caso__dos">{resenas.map((r) => <blockquote key={r.autor}><p>{r.texto}</p><cite>{r.autor} · Google</cite></blockquote>)}</div>
  </div>;
}
