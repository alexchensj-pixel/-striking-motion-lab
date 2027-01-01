import React, { useEffect, useState } from 'react';
import { evaluacionInicial, resenasGoogle } from '../Data/Content.js';
import { comoLlegar } from '../Data/Grupos.js';
import { existingPlans } from '../Data/Programs.js';
import { contarVisita, paso } from '../Data/visita.js';
import GruposAbiertos from '../Experience/Slot/GruposAbiertos.jsx';
import { Cabecera, Fondo, Pie } from './PaginaAparte.jsx';
import SpatialBoundary from './SpatialBoundary.jsx';
import '../Experience/Slot/grupos-abiertos.css';
import './barrio.css';

// SAN BLAS-CANILLEJAS, para quien busca en Google cerca de su casa. Tiene página propia porque tiene contenido propio: un grupo en el Metropolitano y una foto de allí.
// Un barrio sin grupo no la tiene: Google penaliza las páginas casi iguales en las que solo cambia el nombre. Para esos está el buscador de la portada.
const ZONA = 'metropolitano';
const RESERVAR = `/?barrio=${ZONA}#calendario`; // el calendario, con el barrio ya puesto
const precio = existingPlans.find((plan) => plan.id === 'grupo').precio;
const opinion = resenasGoogle.find((r) => r.autor === 'María Fernández García');

export default function SanBlasPage() {
  const [abierto, setAbierto] = useState(null); // el sitio con el formulario desplegado
  useEffect(() => { paso('sanblas'); return contarVisita(); }, []);
  return <>
    <Cabecera saltar="Saltar al contenido" a="barrio" reservar={RESERVAR} />
    <main className="method-page-main">
      <Fondo escena="sanblas" />
      <section className="spatial-chapter spatial-chapter--method" id="barrio">
        <div className="method-stage">
          <header className="method-intro">
            <p className="eyebrow">Madrid <span>· San Blas-Canillejas</span></p>
            <h1>Muay Thai y boxeo en <em>San Blas-Canillejas.</em></h1>
            <p className="method-lead">Entrena cerca de casa: en un grupo de 4 personas como máximo, junto al Estadio Metropolitano, o a solas conmigo donde te venga bien. No necesitas experiencia ni comprar material.</p>
          </header>

          <section className="method-booking barrio-grupo" aria-labelledby="barrio-grupo">
            <div className="method-booking-copy">
              <span>En grupo</span>
              <h3 id="barrio-grupo">Junto al Estadio Metropolitano</h3>
              <p>{precio}{'\u00a0'}€ por sesión, sin permanencia. Puedes empezar desde cero: adapto los ejercicios a tu nivel y corrijo tu técnica durante la clase.</p>
              <GruposAbiertos pedir zona={ZONA} vacio="Ahora mismo no hay ningún grupo abierto aquí. Con 3 personas que puedan el mismo día lo abro." abierto={abierto} onAbrir={setAbierto} Limite={SpatialBoundary} />
              <a className="barrio-enlace" href={`/?grupo=${ZONA}`}>¿No puedes ese día? Dime cuándo te viene bien</a>
              <p className="barrio-llegar">Metro Estadio Metropolitano, línea 7. <a href={comoLlegar('Estadio Metropolitano, Madrid')} target="_blank" rel="noopener noreferrer">Ver en el mapa ↗︎</a></p>
            </div>
            <figure className="method-step-visual"><img src="/images/cine/IMG_4699.webp" width="1290" height="1321" alt="Una persona golpea las manoplas que sujeta el entrenador en el césped, con el Estadio Metropolitano al fondo" /><figcaption className="method-image-index">Entrenando junto al Estadio Metropolitano</figcaption></figure>
          </section>

          <figure className="method-closing-panel barrio-opinion"><p>Opinión en Google</p><blockquote>“{opinion.texto}”</blockquote><figcaption>— {opinion.autor}</figcaption></figure>

          <section className="method-booking" aria-labelledby="barrio-individual">
            <div className="method-booking-copy"><span>A solas conmigo</span><h3 id="barrio-individual">Tu primera sesión, en tu barrio</h3><p>En Canillejas, Simancas, Hellín, Amposta, Arcos, Rosas, Rejas o El Salvador. Voy yo: a tu casa, a un parque o donde te venga bien. El día y la hora los eliges tú.</p></div>
            <div className="method-booking-details"><strong>Primera sesión privada · {evaluacionInicial.precio}</strong><ul><li>Valoración de tu nivel y experiencia</li><li>Observación técnica y objetivos</li><li>{evaluacionInicial.nota}</li></ul><p>No necesitas comprar material. Si no tienes, lo llevo yo.</p></div>
            <div className="method-booking-action"><a className="primary-cta" href={RESERVAR}><span>Reservar primera sesión · {evaluacionInicial.precio}</span></a><small>60 minutos · Sin permanencia</small></div>
          </section>
        </div>
      </section>
    </main>
    <Pie mensaje="Hola, vivo por San Blas-Canillejas y quiero preguntar por los entrenamientos." />
  </>;
}
