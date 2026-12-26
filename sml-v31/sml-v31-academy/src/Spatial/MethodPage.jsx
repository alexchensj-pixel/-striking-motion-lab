import './method-page.css';
import './method-editorial.css';
import React, { useEffect, useRef, useState } from 'react';
import { site, advisorySubstages, evaluacionInicial } from '../Data/Content.js';

const spatialEvaluationText = 'No es una clase de prueba: es una sesión privada para analizar tu punto de partida, observar cómo te mueves y definir qué necesitas trabajar.';
const methodStepMedia = [null, { video: '/method-movement.mp4', poster: '/method-movement-poster.webp', src: '/method-movement-poster.webp', width: 512, height: 848 }, null, null];

function DeferredMethodVideo({ media }) {
  const videoRef = useRef(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    let requested = false;
    const loadVideo = () => {
      if (requested) return;
      requested = true;
      video.src = media.video;
      video.load();
      const playback = video.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    };
    if (!('IntersectionObserver' in window)) { loadVideo(); return undefined; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { loadVideo(); observer.disconnect(); }
    }, { rootMargin: '240px 0px' });
    observer.observe(video);
    return () => observer.disconnect();
  }, [media.video]);
  return <video ref={videoRef} poster={media.poster} width={media.width} height={media.height} autoPlay muted loop playsInline preload="none" aria-label="Análisis biomecánico de un movimiento de combate con referencias articulares y mediciones técnicas" style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: media.width + ' / ' + media.height, objectFit: 'contain', background: '#07090c' }} />;
}

export default function MethodPage() {
  const [activeMethodIndex, setActiveMethodIndex] = useState(0);
  const selectMethodTab = (event, index) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = (index + (event.key === 'ArrowRight' ? 1 : 3)) % 4;
      setActiveMethodIndex(next);
      document.getElementById(`method-tab-${next}`)?.focus();
    }
  };
  return <>
    <a className="skip-link" href="#metodo">Saltar al método</a>
    <header className="topbar method-page-topbar">
      <a className="brand" href="/" aria-label="Volver al inicio">
        <span className="brand-mark">S<span>/</span>ML</span>
        <span className="brand-caption">STRIKING MOTION LAB<br/>MADRID</span>
      </a>
      <nav className="nav" aria-label="Navegación">
        <a href="/">Inicio</a><a href="/#entrenamiento">Entrenamiento</a><a href="/#reserva">Reservar</a>
      </nav>
    </header>
    <main className="method-page-main">
      <section className="spatial-chapter spatial-chapter--method">
          <div id="metodo" className="method-section journey-section">
            <div className="method-stage">
              <header className="method-intro">
                <div className="method-intro-copy">
                  <p className="eyebrow">EL MÉTODO <span>— CICLO DE APRENDIZAJE</span></p>
                  <h2>UN ENTRENAMIENTO QUE <em>EVOLUCIONA CONTIGO.</em></h2>
                  <p className="method-lead">Técnica, análisis y progreso real. Un proceso estructurado para que aprendas, mejores tu técnica y desarrolles tus capacidades.</p>
                </div>
                <div className="method-pillars" aria-label="Pilares del método">
                  <div><span className="method-pillar-icon">⌁</span><strong>Multidisciplinar</strong><small>Boxeo · K1 · Muay Thai</small></div>
                  <div><span className="method-pillar-icon">⌖</span><strong>Análisis</strong><small>Del movimiento</small></div>
                  <div><span className="method-pillar-icon">◇</span><strong>Corrección</strong><small>Personalizada</small></div>
                  <div><span className="method-pillar-icon">↗︎</span><strong>Progreso</strong><small>Medible</small></div>
                </div>
              </header>

              <div className="method-journey-heading"><span>01 — 04</span><p>EL CICLO DE APRENDIZAJE</p><span>STRIKING MOTION LAB / MADRID</span></div>
              <div className="method-tabs" role="tablist" aria-label="Etapas del ciclo de aprendizaje">
                {advisorySubstages.slice(1, 5).map((step, i) => <button key={step.id} id={`method-tab-${i}`} className={`method-tab ${activeMethodIndex === i ? 'is-active' : ''}`} type="button" role="tab" aria-selected={activeMethodIndex === i} aria-controls="method-panel" tabIndex={activeMethodIndex === i ? 0 : -1} onClick={() => setActiveMethodIndex(i)} onKeyDown={(event) => selectMethodTab(event, i)}><span>{step.num}</span><strong>{step.n}</strong></button>)}
              </div>
              {(() => {
                const step = advisorySubstages.slice(1, 5)[activeMethodIndex];
                const media = methodStepMedia[activeMethodIndex];
                return <article className={`method-step method-tab-panel ${media ? 'has-media' : 'no-media'}`} id="method-panel" role="tabpanel" aria-labelledby={`method-tab-${activeMethodIndex}`}>
                  <div className="method-step-copy"><span className="method-step-number">{step.num}</span><span className="method-step-text"><strong>{step.n}</strong><span>{step.texto}</span></span></div>
                  {media && <figure className="method-step-visual">{media.video ? <DeferredMethodVideo media={media} /> : <img src={media.src} width={media.width} height={media.height} alt="Análisis biomecánico de un movimiento de combate con referencias articulares y mediciones técnicas" loading="lazy" decoding="async"/>}<span className="method-image-index">SML / MOVEMENT ANALYSIS</span></figure>}
                </article>;
              })()}

              <section id="modalidades" className="method-editorial-section" aria-labelledby="method-modalities-title">
                <div className="method-editorial-heading"><span>02 — FORMATOS</span><p>ADAPTADO A TU PUNTO DE PARTIDA</p></div>
                <h3 id="method-modalities-title">Una misma atención técnica, distintos formatos.</h3>
                <div className="method-editorial-grid method-editorial-grid--three">
                  <article><span>01</span><h4>Sesiones individuales</h4><p>La sesión se adapta a tu nivel, tus objetivos y los aspectos técnicos que necesitas trabajar. La atención se centra en observarte, corregirte y ajustar el entrenamiento a tu evolución.</p></article>
                  <article><span>02</span><h4>Entrenamiento en pareja</h4><p>Compartís la sesión y el proceso de aprendizaje. Los ejercicios se adaptan a las capacidades de cada persona, manteniendo las correcciones y la atención técnica.</p></article>
                  <article><span>03</span><h4>Grupos reducidos</h4><p>Entrenas acompañado, en grupos de hasta cuatro personas. Puedes empezar desde cero: adapto los ejercicios a tu nivel y corrijo tu técnica durante la sesión.</p></article>
                </div>
              </section>

              <section id="evolucion" className="method-editorial-section method-editorial-section--progress" aria-labelledby="method-progress-title">
                <div className="method-editorial-heading"><span>03 — EVOLUCIÓN</span><p>UNA BASE QUE SE CONSTRUYE PASO A PASO</p></div>
                <h3 id="method-progress-title">Tu progreso en 8 semanas.</h3>
                <p className="method-editorial-lead">De aprender a ejecutar a aplicar lo aprendido. El contenido y el ritmo se adaptan a tu punto de partida y a los días que entrenes.</p>
                <div className="method-phase-grid">
                  <article><span>FASE 01 · SEMANAS 1–2</span><b>Control motor</b><h4>Tus primeros golpes</h4><p>Aprendes a colocarte, a proteger la cara con las manos y a dar tus primeros golpes.</p><small>Notarás más equilibrio y empezarás a desconectar del día mientras entrenas.</small></article>
                  <article><span>FASE 02 · SEMANAS 3–4</span><b>Biomecánica</b><h4>Enlaza y mejora tu técnica</h4><p>Unes golpes, patadas y desplazamientos con más fluidez.</p><small>Ganas coordinación, equilibrio y control en cada movimiento.</small></article>
                  <article><span>FASE 03 · SEMANAS 5–6</span><b>Aprendizaje táctico</b><h4>Reaccionas</h4><p>Bloqueas, esquivas y respondes en ejercicios guiados.</p><small>Mejoras la atención y la seguridad al saber cómo responder en cada ejercicio.</small></article>
                  <article><span>FASE 04 · SEMANAS 7–8</span><b>Integración</b><h4>Lo haces tú</h4><p>Combinas golpes, defensas y movimientos.</p><small>Más fuerza, energía y confianza en lo que tu cuerpo puede hacer. La práctica constante ayuda a consolidar lo aprendido.</small></article>
                </div>
                <p className="method-editorial-note">El ritmo de tu progreso depende de tu punto de partida y de cuántas veces entrenes por semana.</p>
              </section>

              <section id="seguimiento" className="method-editorial-section" aria-labelledby="method-followup-title">
                <div className="method-editorial-heading"><span>04 — SEGUIMIENTO</span><p>CONTINUIDAD ENTRE SESIONES</p></div>
                <h3 id="method-followup-title">Tu progreso continúa con MI SML Academy.</h3>
                <p className="method-editorial-lead">No tienes que esperar a la siguiente clase para seguir mejorando.</p>
                <div className="method-academy-grid">
                  <article><span>01</span><h4>OBSERVA</h4><p>Revisa los vídeos de tus entrenamientos.</p></article>
                  <article><span>02</span><h4>ESTUDIA</h4><p>Entiende las explicaciones y correcciones.</p></article>
                  <article><span>03</span><h4>PRACTICA</h4><p>Repasa con ejercicios sencillos.</p></article>
                  <article><span>04</span><h4>COMPRUEBA</h4><p>Vuelve a entrenar y nota qué ha mejorado.</p></article>
                </div>
              </section>

              <div className="method-closing-panel"><p>MUCHO MÁS QUE ENTRENAR</p><h3>No solo entrenas. <span>Entiendes qué estás desarrollando.</span></h3><small>Aprende, comprende tu movimiento y construye tu propia evolución.</small></div>

              <section className="method-booking" aria-label="Reserva de evaluación inicial">
                <div className="method-booking-copy"><span>{evaluacionInicial.kickerMetodo}</span><h3>EVALUACIÓN<br/>INICIAL</h3><p>{spatialEvaluationText}</p></div>
                <div className="method-booking-details"><strong>Primera sesión privada · {evaluacionInicial.precio}</strong><ul><li>Valoración de tu nivel y experiencia</li><li>Observación técnica y objetivos</li><li>{evaluacionInicial.nota}</li></ul><p>No necesitas comprar material. Si no tienes, lo llevo yo.</p></div>
                <div className="method-booking-action"><a className="primary-cta" href={site.calendly} target="_blank" rel="noopener noreferrer"><span>RESERVAR EVALUACIÓN · {evaluacionInicial.precio} ↗</span></a><small>Sin permanencia · Primera sesión privada</small></div>
              </section>
              <span className="method-coordinate">SML / METHOD — {String(activeMethodIndex + 1).padStart(2, '0')} : 04</span>
            </div>
          </div>
</section>

    </main>
    <footer className="site-footer method-page-footer">
      <a href="/">← Volver al inicio</a>
    </footer>
  </>;
}
