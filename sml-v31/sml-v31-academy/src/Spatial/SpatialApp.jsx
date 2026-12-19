import React, { useEffect, useRef, useState } from 'react';
const LegacyWorld = React.lazy(() => import('./LegacyWorld.jsx'));
import Chapter from '../Experience/Chapter.jsx';
import Threshold from '../Scene/Transitions/Threshold.jsx';
import {
  site, hero,
  dossierItems, reserva, faq, empresas, cierre, waLink
} from '../Data/Content.js';
import { image, eci, entrenamientoMedia, fotosSesion } from '../Data/Media.js';
import { existingPlans, kitInicio } from '../Data/Programs.js';
import { RUTAS } from '../Data/Legal.js';
import GrupoFinder from '../Experience/Slot/GrupoFinder.jsx';
import Calendly from '../Experience/Reserva/Calendly.jsx';
import './styles.css';
import './hero-zone-cta.css';
import './hero-review-proof.css';
import './mobile-header-refinement.css';
import './inline-group-map.css';
import './training-step-visuals.css';
import './mobile-refinement.css';
import './eight-week-progress.css';
import './conversion-clarity-blocks.css';
import { trainingStepVisual } from './trainingVisuals.js';
import PlanDeck from './PlanDeck.jsx';
import './plan-deck.css';
import './kit-plan-upsell.css';
import './student-review-carousel.css';
import './founder-proof-points.css';

const trainingSteps = [
  { time: '03–05', minutes: '3–5 MIN APROX.', title: 'Calentamiento y movilidad', short: 'Preparamos el cuerpo.', detail: 'Movilidad y preparación física general para comenzar el entrenamiento.' },
  { time: '08–12', minutes: '8–12 MIN APROX.', title: 'Activación técnica con boxeo', short: 'Primer contacto con los guantes.', detail: 'Primer contacto con los guantes. Normalmente comenzamos con el uno-dos. Los rounds suelen durar entre 2 y 3 minutos, según tu condición física.' },
  { time: '10–15', minutes: '10–15 MIN APROX.', title: 'Desarrollo de golpes y movimientos', short: 'Ampliamos el repertorio técnico.', detail: 'Incorporamos progresivamente golpes de puño, patadas y combinaciones que conectan el tren superior y el inferior.' },
  { time: '10–15', minutes: '10–15 MIN APROX.', title: 'Trabajo técnico y correcciones', short: 'Afinamos cada movimiento.', detail: 'Trabajamos postura, mecánica, rotación corporal, combinaciones, defensas y respuestas según lo que necesites mejorar.' },
  { time: '15–25', minutes: '15–25 MIN APROX.', title: 'Trabajo con paos', short: 'Aplicamos la técnica contigo.', detail: 'Me equipo contigo y trabajamos directamente. Marco las acciones, recibo tus golpes y adapto el ritmo y el contacto a tus capacidades. Habitualmente realizamos entre 3 y 5 rounds.' },
  { time: 'VARIABLE', minutes: 'SEGÚN NIVEL Y OBJETIVOS', title: 'Clinch y combate a corta distancia', short: 'Trabajamos la distancia corta.', detail: 'Una de las señas de identidad del Muay Thai. Aprendemos a controlar la posición, trabajar los agarres, mantener o romper el equilibrio, enlazar rodillas y salir de la distancia corta con criterio técnico.' },
  { time: '03–05', minutes: '3–5 MIN APROX.', title: 'Bloque final de resistencia', short: 'Cerramos con ritmo y potencia.', detail: 'Una secuencia para trabajar ritmo, velocidad y potencia:', exercises: ['10 patadas con cada pierna', '20 golpes rectos (1-2)', '20 crochets', '5 patadas con cada pierna'], closing: 'Primero buscamos velocidad y ritmo, con poca fuerza. En las patadas finales aumentamos la intensidad y buscamos potencia.' },
];

function TrainingStepCard({ step, index, active, onSelect }) {
  const visual = trainingStepVisual(index);
  return (
    <button
      type="button"
      onClick={onSelect}
      className="training-experience-card"
      data-active={active}
    >
      <span className="training-card-image">
        <img src={visual.src} alt={visual.alt} loading="lazy" decoding="async" draggable="false" />
        <span className="training-card-number">{String(index + 1).padStart(2, '0')}</span>
      </span>
      <span className="training-card-copy">
        <span className="training-card-time">{step.time === 'VARIABLE' ? 'VARIABLE' : step.time + ' MIN'}</span>
        <strong>{step.title}</strong>
        <span className="training-card-short">{step.short}</span>
      </span>
    </button>
  );
}

class SpatialBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('SML spatial scene unavailable:', error); }
  render() { return this.state.failed ? <div className="world-fallback" aria-hidden="true" /> : this.props.children; }
}

const navItems = [
  ['inicio', 'Inicio'],
  ['entrenamiento', 'Precios'], ['alex', 'Sobre Alex'], ['reserva', 'Reservar'],
  ['empresas', 'Empresas'],
];
const chapterTarget = { inicio: 'entrada', entrenamiento: 'slot', alex: 'proof-chen', reserva: 'reserva', empresas: 'empresas' };
const activeNavForChapter = { entrada: 'inicio', slot: 'entrenamiento', 'proof-chen': 'alex', reserva: 'reserva' };
const spatialHeroTitle = ['Aprende Muay Thai', 'en 8 semanas.'];
const spatialHeroContext = 'Observación técnica, análisis individual y entrenamiento adaptado a tu nivel y tus objetivos. Aprende a moverte, golpear y defenderte con criterio.';
const spatialEvaluationText = 'No es una clase de prueba: es una sesión privada para analizar tu punto de partida, observar cómo te mueves y definir qué necesitas trabajar.';

const SessionPhoto = ({ photo, alt, caption, framing = 'portrait' }) => <figure className={`service-media service-media--portrait ${framing === 'wide' ? 'service-media--wide' : ''}`}><img src={photo.src} width={photo.width} height={photo.height} alt={alt} loading="eager" decoding="async"/><figcaption>{caption}</figcaption></figure>;

const money = (value) => `${Number(value).toLocaleString('es-ES', { maximumFractionDigits: 2 })} €`;

const monthlyPlanCopy = {
  arsenal: {
    descriptor: 'FUNDAMENTOS',
    identity: 'Una sesión individual cada semana (4 al mes) para construir tu base: diagnóstico técnico inicial, revisión en vídeo y correcciones concretas en cada entrenamiento.',
    intro: 'QUÉ RECIBES',
    highlights: ['Diagnóstico técnico de partida', 'Vídeo para detectar qué corregir', '4 sesiones individuales de 60 min al mes', 'Comba de entrenamiento de boxeo'],
    cta: 'Empezar con Arsenal',
  },
  striker: {
    descriptor: 'DESARROLLO',
    identity: 'Añade planificación personalizada y una biblioteca de ejercicios para dar continuidad al trabajo entre sesiones.',
    intro: 'TODO ARSENAL +',
    highlights: ['Plan de entrenamiento personalizado', 'Biblioteca personalizada de ejercicios', 'Trabajo específico según objetivos'],
    cta: 'Reservar Striker',
  },
  'fight-iq': {
    descriptor: 'DOMINIO',
    identity: 'Para desarrollar estrategia, estilo y preparación específica de combate con seguimiento técnico.',
    intro: 'TODO STRIKER +',
    highlights: ['Preparación específica para combate', 'Estrategia y táctica', 'Desarrollo del estilo de pelea y sparring supervisado, progresivo y adaptado a tu nivel técnico; no es un requisito para empezar'],
    cta: 'Reservar Fight IQ',
  },
};

const planComparisonRows = [
  { label: 'Evaluación y análisis en vídeo', arsenal: 'Evaluación inicial + análisis técnico', striker: 'Incluido', fightIq: 'Incluido' },
  { label: 'Seguimiento técnico', arsenal: 'Revisión de correcciones en las sesiones', striker: 'Incluido + planificación individual', fightIq: 'Incluido + preparación específica' },
  { label: 'Personalización', arsenal: 'Correcciones técnicas', striker: 'Plan + biblioteca + objetivos', fightIq: 'Plan + objetivos de combate' },
  { label: 'Estrategia y combate', arsenal: '—', striker: '—', fightIq: 'Táctica + estilo + sparring supervisado' },
  { label: 'Frecuencia', arsenal: '1 sesión/semana', striker: '2 sesiones/semana', fightIq: '3 sesiones/semana' },
];

function App() {
  const [active, setActive] = useState('inicio');
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(-1);
  const [showPlanComparison, setShowPlanComparison] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showGroupFinder, setShowGroupFinder] = useState(false);
  const [activeService, setActiveService] = useState('individual');
  const [progressFrequency, setProgressFrequency] = useState(2);
  const [openStageWhy, setOpenStageWhy] = useState(-1);
  const [kitGloveColor, setKitGloveColor] = useState('black');
  const [kitAdded, setKitAdded] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewExpanded, setReviewExpanded] = useState(false);
  const [heroReviewIndex, setHeroReviewIndex] = useState(0);
  const studentReviews = dossierItems.find((item) => item.id === 'resenas')?.resenas ?? [];
  const heroReviewAuthors = ['Héctor Prieto', 'María Fernández García', 'Juan Vara'];
  const heroReviews = heroReviewAuthors.map((author) => studentReviews.find((review) => review.autor === author)).filter(Boolean);
  const changeHeroReview = (direction) => setHeroReviewIndex((index) => (index + direction + heroReviews.length) % heroReviews.length);
  const changeReview = (direction) => {
    if (!studentReviews.length) return;
    setReviewIndex((index) => (index + direction + studentReviews.length) % studentReviews.length);
    setReviewExpanded(false);
  };
  const kitGloveImages = { black: '/images/kit/venum-black.webp', blue: '/images/kit/venum-blue.webp' };
  const [bookingVisible, setBookingVisible] = useState(false);
  const [worldReady, setWorldReady] = useState(false);
  const [trainingStepIndex, setTrainingStepIndex] = useState(1);
  const trainingTrackRef = useRef(null);
  const goToTrainingStep = (index) => {
    const track = trainingTrackRef.current;
    const card = track?.children?.[index];
    if (!track || !card) return;
    setTrainingStepIndex(index);
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  };

  // Start the 3D world immediately after the first paint. Waiting for browser
  // idle time made the background appear noticeably late, especially on mobile.
  useEffect(() => {
    let cancelled = false;
    let firstFrame;
    let secondFrame;
    let fallbackTimer;
    const startWorld = () => { if (!cancelled) setWorldReady(true); };
    if ('requestAnimationFrame' in window) {
      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(startWorld);
      });
    } else {
      fallbackTimer = window.setTimeout(startWorld, 50);
    }
    return () => {
      cancelled = true;
      if (firstFrame !== undefined) window.cancelAnimationFrame(firstFrame);
      if (secondFrame !== undefined) window.cancelAnimationFrame(secondFrame);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    const ids = navItems.map(([id]) => id);
    const nodes = ids.map((id) => document.getElementById(chapterTarget[id] || id)).filter(Boolean);
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(activeNavForChapter[visible.target.id] || visible.target.id);
    }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, .15, .35, .6] });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = document.getElementById('reserva');
    if (!target || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setBookingVisible(entry.isIntersecting), { rootMargin: '-15% 0px -15% 0px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const validTabs = new Set(['individual', 'parejas', 'grupos']);
    const syncTabFromHash = () => {
      const requested = window.location.hash.slice(1);
      if (validTabs.has(requested)) setActiveService(requested);
    };
    syncTabFromHash();
    window.addEventListener('hashchange', syncTabFromHash);
    return () => window.removeEventListener('hashchange', syncTabFromHash);
  }, []);



  const go = (id) => {
    setActive(id);
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent('sml:navigate', { detail: { id } }));
    requestAnimationFrame(() => {
      const target = document.getElementById(chapterTarget[id] || id);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  const formatPlans = existingPlans.filter((plan) => plan.tipo === 'formato');
  const monthlyPlans = existingPlans.filter((plan) => plan.tipo === 'mensual');
  const individualFormat = formatPlans.find((plan) => plan.id === '1-1');
  const coupleFormat = formatPlans.find((plan) => plan.id === 'duo');
  const groupFormat = formatPlans.find((plan) => plan.id === 'grupo');
  const chooseService = (id) => {
    setActiveService(id);
    window.history.replaceState(null, '', `#${id}`);
  };
  const selectedFormatLabel = activeService === 'individual' ? '1:1' : activeService === 'parejas' ? 'parejas' : 'grupo reducido';
  const selectedFrequencyLabel = `${progressFrequency} ${progressFrequency === 1 ? 'día' : 'días'} por semana`;
  const selectedMonthlyPlan = monthlyPlans.find((plan) => plan.sesionesSemana === progressFrequency);

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    {worldReady ? <React.Suspense fallback={<div className="world" aria-hidden="true" />}><SpatialBoundary><LegacyWorld /></SpatialBoundary></React.Suspense> : <div className="world" aria-hidden="true" />}
    <div className="grain" aria-hidden="true" />
    <header className="topbar">
      <a className="brand" href="#inicio" onClick={(e) => { e.preventDefault(); go('inicio'); }} aria-label="Striking Motion Lab, inicio">
        <span className="brand-mark">S<span>/</span>ML</span>
        <span className="brand-caption">STRIKING MOTION LAB<br/>MADRID</span>
      </a>
      <button className="topbar-booking" type="button" onClick={() => go('reserva')} aria-label="Ir a reservas">RESERVAR <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M12 5l7 7-7 7" /></svg></button>
      <a className="topbar-method" href="/metodo">MÉTODO <span aria-hidden="true">↗︎</span></a>
      <button className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-controls="site-navigation" aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}><span/><span/></button>
      <nav id="site-navigation" className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Navegación principal">
        {navItems.map(([id, label]) => <button key={id} type="button" aria-current={active === id ? 'location' : undefined} onClick={() => go(id)}>{label}</button>)}
        <a href="/academia">Academia ↗</a><a href="/mi-sml">Mi SML ↗</a>
      </nav>
      <span className="top-index">SPATIAL EXPERIENCE / 001</span>
    </header>

    {!bookingVisible && <button className="quick-booking" type="button" onClick={() => go('reserva')}><span>RESERVAR</span><span aria-hidden="true">↗</span></button>}
    <main id="contenido">
      <>
      <Chapter id="entrada" className="spatial-chapter spatial-chapter--entry">
        <div id="inicio" className="hero journey-section">
        <div className="hero-spatial-layout">
          <div className="hero-spatial-copy">
            <p className="hero-overline">{hero.kicker}</p>
            <h1>{spatialHeroTitle.map((line, i) => <React.Fragment key={line}>{line}{i < spatialHeroTitle.length - 1 && <br/>}</React.Fragment>)}</h1>
            <p className="hero-subtitle">Entrenamiento privado en Madrid: a domicilio o al aire libre, según tu zona.</p>
            <p className="hero-context">También organizo grupos reducidos. Ya he organizado grupos en Metropolitano y Parque de Roma.</p>
            <div className="hero-actions hero-actions--editorial hero-zone-actions">
              <a className="primary-cta" href={site.calendly} target="_blank" rel="noopener noreferrer"><span>Reservar primera sesión</span><svg className="hero-cta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
              <a className="hero-zone-whatsapp" href={waLink('Hola, me gustaría saber si entrenas en mi zona. Estoy en: ')} target="_blank" rel="noopener noreferrer">¿Entrenas en mi zona? Consúltamelo por WhatsApp <span aria-hidden="true">↗</span></a>
            </div>
            <p className="hero-location-note">Grupos reducidos · Metropolitano y Parque de Roma</p>
            {heroReviews.length > 0 && <section className="hero-review-proof" aria-label="Reseñas de Google">
              <div className="hero-review-proof__top"><span className="hero-review-proof__rating">★★★★★ <span>Reseñas en Google</span></span><a href={site.maps} target="_blank" rel="noopener noreferrer">Ver todas ↗</a></div>
              <div className="hero-review-proof__body" aria-live="polite" aria-atomic="true">
                <p>“{heroReviews[heroReviewIndex].texto}”</p>
                <span>{heroReviewAuthors[heroReviewIndex] === 'Héctor Prieto' ? 'Héctor P.' : heroReviewAuthors[heroReviewIndex] === 'María Fernández García' ? 'María F.' : 'Juan V.'} · Google</span>
              </div>
              <div className="hero-review-proof__controls"><button type="button" aria-label="Reseña anterior" onClick={() => changeHeroReview(-1)}>←</button><span>{heroReviewIndex + 1} / {heroReviews.length}</span><button type="button" aria-label="Siguiente reseña" onClick={() => changeHeroReview(1)}>→</button></div>
            </section>}
          </div>
          <aside className="hero-spatial-console" aria-label="Elige cómo quieres entrenar">
            <div className="hero-benefits" aria-label="Qué incluye el entrenamiento">
              <div className="hero-benefit"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 25V17M13 25V10M21 25V5M29 25V13"/></svg><span>Análisis técnico<br/>personalizado</span></div>
              <div className="hero-benefit"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="9"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6M16 12v8M12 16h8"/></svg><span>Entrenamiento<br/>adaptado a tu nivel</span></div>
              <div className="hero-benefit"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="m16 3 12 6-12 6L4 9 16 3ZM4 16l12 6 12-6M4 23l12 6 12-6"/></svg><span>Progreso<br/>medible</span></div>
            </div>
            <div className="hero-proof">{hero.confianza}</div>
            <div className="hero-quicklinks"><button type="button" onClick={() => { setProgressFrequency(1); chooseService('grupos'); go('entrenamiento'); }}>Explorar grupos reducidos</button><button type="button" onClick={() => go('empresas')}>Empresas y eventos</button></div>
            <div className="hero-method-discovery"><a className="hero-method-link" href="/metodo"><span className="hero-method-copy"><strong>DESCUBRE CÓMO ENTRENAMOS</strong><small>El método detrás de cada sesión</small></span><span className="hero-method-arrow" aria-hidden="true">↓</span></a></div>
          </aside>
        </div>
        <div className="scroll-cue">DESLIZA PARA EXPLORAR ↓</div>
        </div>

        
      </Chapter>
      <Chapter id="slot" className="spatial-chapter spatial-chapter--pricing">
      <div id="entrenamiento" className="journey-section content-section pricing-section">
        <div className="pricing-format-chooser">
          <div className="pricing-format-intro"><span className="eyebrow">PASO 1 · FORMATO</span><h3>¿Cómo quieres entrenar?</h3><p>Primero eliges con quién entrenas: 1:1, en pareja o en grupo reducido. Después defines cuántos días por semana.</p></div>
          <nav className="pricing-tabs pricing-format-cards" role="tablist" aria-label="Tipo de entrenamiento">
            <button type="button" id="tab-individual" role="tab" aria-selected={activeService === 'individual'} aria-controls="service-pricing-panel" className={`pricing-tab pricing-format-card ${activeService === 'individual' ? 'is-active' : ''}`} onClick={() => chooseService('individual')}>
              <span className="pricing-format-image"><img src={fotosSesion.individual[0].src} alt="" loading="lazy"/></span><span className="pricing-format-copy"><strong>1:1</strong><small>Corrección y plan individual</small></span>
            </button>
            <button type="button" id="tab-parejas" role="tab" aria-selected={activeService === 'parejas'} aria-controls="service-pricing-panel" className={`pricing-tab pricing-format-card ${activeService === 'parejas' ? 'is-active' : ''}`} onClick={() => chooseService('parejas')}>
              <span className="pricing-format-image"><img src={fotosSesion.parejas[0].src} alt="" loading="lazy"/></span><span className="pricing-format-copy"><strong>Parejas</strong><small>Compartid sesión y ritmo</small></span>
            </button>
            <button type="button" id="tab-grupos" role="tab" aria-selected={activeService === 'grupos'} aria-controls="service-pricing-panel" className={`pricing-tab pricing-format-card ${activeService === 'grupos' ? 'is-active' : ''}`} onClick={() => chooseService('grupos')}>
              <span className="pricing-format-image"><img src="/Grupo_parejas_poster.jpg" alt="" loading="lazy"/></span><span className="pricing-format-copy"><strong>Grupos reducidos</strong><small>Aprende acompañado · máx. 4</small></span>
            </button>
          </nav>
        </div>
<div className="format-frequency-choice">
            <div className="format-frequency-heading"><span className="eyebrow">PASO 2 · FRECUENCIA</span><h3>¿Cuántos días quieres entrenar?</h3><p>Con el formato elegido, ahora defines tu ritmo semanal. El plan y el precio se actualizan con esta selección.</p></div>
            <div className="eight-week-selector format-frequency-selector" role="group" aria-label="Frecuencia de entrenamiento por semana">
              {[1, 2, 3].map((frequency) => <button key={frequency} type="button" className={`${progressFrequency === frequency ? 'is-active' : ''} ${activeService === 'individual' && frequency === 2 ? 'is-recommended' : ''}`} aria-pressed={progressFrequency === frequency} onClick={() => setProgressFrequency(frequency)}>{activeService === 'individual' && frequency === 2 && <em className="eight-week-recommended">MÁS ELEGIDO</em>}<strong>{frequency}</strong><span>{frequency === 1 ? 'día / semana' : 'días / semana'}</span></button>)}
            </div>
          </div>
                {activeService === 'individual' && selectedMonthlyPlan && <div className="pricing-sticky-summary" aria-live="polite">
          <div><span>Propuesta inicial · editable</span><strong>{progressFrequency} {progressFrequency === 1 ? 'día' : 'días'} · {money(selectedMonthlyPlan.precio)}/mes</strong><small>Tu cuota mensual según la frecuencia elegida.</small></div>
          <a href="#planes-mensuales">Ver plan <span aria-hidden="true">↓</span></a>
        </div>}
                  
        <section className="eight-week-progress" aria-labelledby="eight-week-title">
          {activeService === 'individual' && <div className="eight-week-session-media"><img src={fotosSesion.individual[0].src} alt="Entrenamiento individual de Muay Thai con corrección técnica" loading="lazy"/><span>SESIÓN INDIVIDUAL · ATENCIÓN PERSONALIZADA</span></div>}

          <div className="eight-week-heading">
            <p className="eyebrow">8 SEMANAS · MUAY THAI DESDE CERO</p>
            <h2 id="eight-week-title">{progressFrequency === 1 ? 'En 8 semanas, construye tu base y empieza a ganar soltura aprendiendo Muay Thai.' : progressFrequency === 2 ? 'En 8 semanas, gana fuerza, coordinación y confianza aprendiendo Muay Thai.' : 'En 8 semanas, desarrolla tu técnica, condición física y soltura con más continuidad.'}</h2>
            <p><strong>Si nunca has entrenado, estás en el sitio correcto.</strong> Aprendes desde cero, a tu ritmo y con correcciones en cada sesión. Cada entrenamiento te plantea un reto nuevo.</p>
          </div>
          <div className="eight-week-outcomes-timeline">
          <div className="eight-week-benefits">
            <h3>En 8 semanas puedes llegar a…</h3>
            <ul>{({
              1: ['Familiarizarte con los movimientos básicos y ganar equilibrio.', 'Aprender a colocar las manos y lanzar golpes rectos con control.', 'Empezar a enlazar movimientos sencillos sin perder la postura.', 'Acostumbrarte al esfuerzo y terminar con una base para seguir progresando.'],
              2: ['Mejorar tu condición física y sentirte más fuerte.', 'Ganar coordinación, equilibrio y control corporal.', 'Enlazar puños y patadas con más continuidad.', 'Aprender a bloquear, esquivar y responder en ejercicios guiados.', 'Ganar confianza al comprobar lo que eres capaz de aprender.'],
              3: ['Acumular más práctica y mejorar tu condición física.', 'Coordinar golpes, patadas y desplazamientos con mayor soltura.', 'Consolidar combinaciones y respuestas con más continuidad.', 'Adaptarte a ejercicios variados sin perder el control técnico.', 'Ganar confianza al aplicar lo aprendido con mayor fluidez.']
            })[progressFrequency].map((item) => <li key={item}>{item}</li>)}</ul>
            <p>El ritmo de tu progreso depende de tu punto de partida y de cuántas veces entrenes por semana.</p>
          </div>
          

          {(() => {
            const progress = {
              1: { sessions: '8 sesiones · 1 por semana' },
              2: { sessions: '16 sesiones · 2 por semana' },
              3: { sessions: '24 sesiones · 3 por semana' }
            }[progressFrequency];
            const progressions = {
              1: [
                { weeks: 'SEM. 1–2', title: 'Te familiarizas', hook: 'Cada movimiento nuevo es un pequeño reto.', learn: 'Aprendes a colocarte, proteger la cara con las manos y lanzar golpes rectos.', feel: 'Más equilibrio y confianza para empezar.', why: 'Tu cerebro aprende un movimiento nuevo. La corrección en el momento ayuda a no fijar errores.' },
                { weeks: 'SEM. 3–4', title: 'Encuentras el ritmo', hook: 'Empiezas a reconocer los movimientos y a repetirlos con más seguridad.', learn: 'Practicas golpes rectos y añades movimientos sencillos de piernas.', feel: 'Más soltura al moverte y una mejor adaptación al esfuerzo.', why: 'Repetir una habilidad en distintas sesiones permite practicarla sin acumular toda la carga de golpe.' },
                { weeks: 'SEM. 5–6', title: 'Añades respuestas', hook: 'Empiezas a entender que también puedes protegerte y cambiar de posición.', learn: 'Practicas bloqueos y pasos sencillos para salir de la línea de ataque.', feel: 'Más atención y seguridad en ejercicios conocidos.', why: 'Practicar una respuesta concreta ante una señal ayuda a reconocerla y ejecutarla con más claridad.' },
                { weeks: 'SEM. 7–8', title: 'Construyes tu base', hook: 'Ya tienes referencias para seguir aprendiendo.', learn: 'Juntas los movimientos básicos en secuencias cortas y controladas.', feel: 'Más confianza, mejor coordinación y una base para continuar.', why: 'La práctica regular y el descanso entre sesiones ayudan a consolidar lo aprendido.' }
              ],
              2: [
                { weeks: 'SEM. 1–2', title: 'Tus primeros golpes', hook: 'Al principio cuesta coordinarlo todo, y es normal.', learn: 'Aprendes a colocarte, a proteger la cara con las manos y a dar tus primeros golpes.', feel: 'Más equilibrio y salir con la cabeza desconectada del día.', why: 'Tu cerebro aprende un movimiento nuevo. Al corregirlo en el momento, evitas fijar errores desde el principio.' },
                { weeks: 'SEM. 3–4', title: 'Empiezas a fluir', hook: 'Parece fácil hasta que lo pruebas, y cuando sale, engancha.', learn: 'Unes puños y patadas, giras la cadera y coordinas cada movimiento.', feel: 'Sudas, trabajas tu resistencia y la sesión se pasa rápido.', why: 'Al repetir el movimiento con correcciones, tu cuerpo va encontrando una forma cada vez más natural de hacerlo.' },
                { weeks: 'SEM. 5–6', title: 'Reaccionas', hook: 'Ya no solo recuerdas movimientos: empiezas a reaccionar a lo que sucede.', learn: 'Bloqueas, esquivas y respondes en ejercicios guiados.', feel: 'Más reflejos y más seguridad al saber cómo responder en cada ejercicio.', why: 'Tienes que reconocer una señal, elegir una respuesta y ejecutarla. Practicar esa secuencia mejora tu capacidad de decidir bajo presión.' },
                { weeks: 'SEM. 7–8', title: 'Lo haces tú', hook: 'Con más control y calma.', learn: 'Combinas golpes, defensas y movimientos.', feel: 'Más fuerza, más energía y más confianza en lo que tu cuerpo puede hacer. «Esto no lo habría hecho antes».', why: 'La práctica constante y el descanso entre sesiones ayudan a consolidar lo aprendido.' }
              ],
              3: [
                { weeks: 'SEM. 1–2', title: 'Asientas las bases', hook: 'Más repeticiones te permiten familiarizarte antes con los movimientos.', learn: 'Practicas la posición, la protección de la cara y los golpes rectos desde distintos ejercicios.', feel: 'Más coordinación y comodidad al moverte.', why: 'La repetición distribuida en varias sesiones ofrece más oportunidades para corregir y consolidar el movimiento.' },
                { weeks: 'SEM. 3–4', title: 'Conectas movimientos', hook: 'Los golpes empiezan a enlazarse y el cuerpo encuentra continuidad.', learn: 'Combinas puños y patadas, coordinas la cadera y trabajas entradas y salidas.', feel: 'Más ritmo, agilidad y capacidad para sostener el esfuerzo.', why: 'Practicar combinaciones en diferentes secuencias ayuda a coordinar sus partes y ejecutarlas con continuidad.' },
                { weeks: 'SEM. 5–6', title: 'Respondes con soltura', hook: 'Ya no solo ejecutas: empiezas a elegir cómo responder.', learn: 'Alternas bloqueos, esquivas y contraataques en ejercicios guiados variados.', feel: 'Más reflejos, concentración y seguridad en los ejercicios.', why: 'Variar las señales y las respuestas entrena la atención y la selección de movimientos adecuados.' },
                { weeks: 'SEM. 7–8', title: 'Integras lo aprendido', hook: 'Más práctica te da más oportunidades de aplicar cada corrección.', learn: 'Combinas golpes, defensas y desplazamientos en secuencias más completas.', feel: 'Más fuerza, energía, coordinación y confianza al moverte.', why: 'La práctica constante, con descanso suficiente, ayuda a afianzar habilidades y mantener la calidad del movimiento.' }
              ]
            };
            const stages = progressions[progressFrequency];
            return <div className="eight-week-detail" aria-live="polite">
              
              <h3 className="eight-week-timeline-heading">Así vas a progresar, semana a semana</h3><p className="eight-week-session-count">{progress.sessions}</p>
              <div className="eight-week-phase-progress" aria-hidden="true">{stages.map((stage, index) => <span key={stage.weeks} />)}</div>
              <ol className="eight-week-timeline">
                {stages.map((stage, index) => <li className="eight-week-stage" key={stage.weeks}>
                  <article className={`eight-week-stage-details eight-week-stage-details--${index + 1}`}>
                    <div className="eight-week-stage-visual"><span className="eight-week-stage-marker">0{index + 1}</span><svg className="eight-week-stage-art" viewBox="0 0 180 150" role="img" aria-label={['Posición de guardia','Patada y coordinación','Esquiva y respuesta','Postura final de confianza'][index]} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      {index === 0 && <><path d="M65 132c3-22 8-38 20-48l13-10 4-20c2-9 10-16 19-16 7 0 12 5 12 12l-3 15 13 8c8 5 12 14 12 24v35"/><path d="M87 85l-8 20 7 27m23-58-9 14 13 12 13-13 9 8m-21-26 8-8 13 6 8 13-9 8-12-8m-16-21 7-14m-7 14-13 6-7 14 11 8 12-10"/><path d="M42 139h112" opacity=".35"/></>}
                      {index === 1 && <><circle cx="70" cy="35" r="11"/><path d="M66 47l-13 24 11 17-9 34m11-51 23 10 20-5 25-18 17 4-3 10-29 22-29 3-18-12m-27-1-18 19-5 24m29-7 14 12 13-1"/><path d="M91 80c24-35 53-41 76-29" opacity=".75"/><path d="M158 43l10 8-12 5"/><path d="M32 139h122" opacity=".35"/></>}
                      {index === 2 && <><circle cx="83" cy="34" r="11"/><path d="M78 46 62 70l12 18-8 43m8-43 25 6 14 22m-38-46-19-3-13 12 8 10 19-4m21-30 17 3 12 13-8 9-17-7"/><path d="M106 22c23 4 41 16 53 34m-3-15 4 15-15-2"/><path d="M33 139h120" opacity=".35"/></>}
                      {index === 3 && <><circle cx="90" cy="36" r="12"/><path d="M82 49 67 72l-4 38m35-61 16 23 5 38M67 72 43 58l-9-21 8-7 17 17m60 25 23-26 8-20 9 4-4 30-28 29m-65 1 27 16 22-16m-58 43h75"/><path d="M52 22 42 10m86 12 10-12" opacity=".7"/></>}
                    </svg></div>
                    <div className="eight-week-stage-story"><span className="eight-week-stage-weeks">{stage.weeks}</span><h4 className="eight-week-stage-title">{stage.title}</h4><p className="eight-week-stage-hook">{stage.hook}</p></div>
                    <div className="eight-week-stage-copy"><p className="eight-week-layer"><strong>HACES</strong><span>{stage.learn}</span></p><p className="eight-week-layer eight-week-stage-feel"><strong>NOTARÁS</strong><span>{stage.feel}</span></p><button type="button" className="eight-week-why-toggle" aria-expanded={openStageWhy === index} aria-controls={`eight-week-why-${index}`} onClick={() => setOpenStageWhy(openStageWhy === index ? -1 : index)}><span>Por qué funciona</span><span aria-hidden="true">{openStageWhy === index ? '−' : '+'}</span></button>{openStageWhy === index && <p className="eight-week-layer eight-week-stage-why" id={`eight-week-why-${index}`}>{stage.why}</p>}</div>
                  </article>
                </li>)}
              </ol>
            </div>;
          })()}
          </div>
          <section className="eight-week-academy" aria-labelledby="eight-week-academy-title">
            <div><p className="eyebrow">CONTINUIDAD ENTRE SESIONES</p><h3 id="eight-week-academy-title">Tu progreso continúa con MI SML Academy</h3><p>No tienes que esperar a la siguiente clase para seguir mejorando.</p></div>
            <ol><li><strong>OBSERVA</strong><span>Revisa los vídeos de tus entrenamientos.</span></li><li><strong>ESTUDIA</strong><span>Entiende las explicaciones y correcciones.</span></li><li><strong>PRACTICA</strong><span>Repasa con ejercicios sencillos.</span></li><li><strong>COMPRUEBA</strong><span>Vuelve a entrenar y nota qué ha mejorado.</span></li></ol>
          </section>
          <section className="eight-week-science-levels" aria-labelledby="science-levels-title">
            <header className="science-levels-heading">
              <p className="eyebrow">EL MÉTODO DETRÁS DE TU EVOLUCIÓN</p>
              <h3 id="science-levels-title">La ciencia detrás de tu progreso</h3>
              <p className="science-levels-subtitle">De aprender a moverte a aplicar tus habilidades en situaciones cambiantes.</p>
              <p>No se trata de acumular técnicas ni de repetir movimientos sin sentido. Desarrollas habilidades, comprendes cómo funciona tu cuerpo y aprendes a aplicarlas progresivamente.</p>
              <p>Un método estructurado en tres niveles de aprendizaje. Cada etapa representa una nueva capacidad que desarrollar.</p>
            </header>
            <ol className="science-levels-staircase">
              <li className="science-level science-level--one">
                <div className="science-level-marker"><span>NIVEL</span><strong>01</strong><i>FUNDAMENTOS</i></div>
                <div className="science-level-content"><p className="science-level-kicker">APRENDER A EJECUTAR</p><h4>Control motor</h4><p>Primero aprendes a controlar tu cuerpo y ejecutar correctamente los movimientos.</p><ul><li>Posición, guardia y estabilidad.</li><li>Mecánica del movimiento.</li><li>Coordinación neuromuscular.</li><li>Propiocepción y control postural.</li><li>Identificación y corrección de errores.</li></ul><div className="science-level-milestone"><span>TU PRIMER AVANCE</span><strong>Mayor control corporal, precisión y calidad técnica.</strong></div></div>
              </li>
              <li className="science-level science-level--two">
                <div className="science-level-marker"><span>NIVEL</span><strong>02</strong><i>DESARROLLO</i></div>
                <div className="science-level-content"><p className="science-level-kicker">APRENDER A GOLPEAR</p><h4>Biomecánica</h4><p>Aprendes a integrar los movimientos y conectar las distintas partes del cuerpo para generar fuerza de manera eficiente.</p><ul><li>Cadena cinética.</li><li>Transferencia y generación de fuerza.</li><li>Coordinación intermuscular.</li><li>Combinaciones y desplazamientos.</li><li>Equilibrio, fluidez y eficiencia mecánica.</li></ul><div className="science-level-milestone"><span>TU SEGUNDO AVANCE</span><strong>Golpes más coordinados, eficientes y potentes.</strong></div></div>
              </li>
              <li className="science-level science-level--three">
                <div className="science-level-marker"><span>NIVEL</span><strong>03</strong><i>APLICACIÓN</i></div>
                <div className="science-level-content"><p className="science-level-kicker">APRENDER A COMBATIR</p><h4>Aprendizaje táctico</h4><p>Transformas las habilidades técnicas en respuestas inteligentes ante situaciones cambiantes.</p><ul><li>Percepción y control de la distancia.</li><li>Timing y anticipación.</li><li>Lectura del oponente.</li><li>Integración de ataque y defensa.</li><li>Toma de decisiones y adaptación.</li></ul><div className="science-level-milestone"><span>TU TERCER AVANCE</span><strong>Capacidad para aplicar tus habilidades con criterio, eficacia y adaptación.</strong></div></div>
              </li>
            </ol>
            <footer className="science-levels-footer"><p className="eyebrow">TU EVOLUCIÓN, NUESTRO PUNTO DE PARTIDA</p><h4>Cada persona aprende de manera diferente.</h4><p>Por eso, no seguimos una progresión rígida basada únicamente en el tiempo: adaptamos el entrenamiento a tus capacidades, dificultades y evolución.</p><p className="science-levels-process">Observamos. Analizamos. Corregimos. Adaptamos.</p><p>No intentamos corregirlo todo a la vez. Trabajamos sobre las necesidades de cada alumno para consolidar cada habilidad antes de aumentar la complejidad.</p><p className="science-levels-closing">Cada nivel te acerca a una nueva versión de ti.</p><p>Desde tus primeros movimientos hasta la capacidad de comprender, ejecutar y aplicar el combate.</p></footer>
          </section>
          <div className="eight-week-first-session"><h3>Tu primera vez, sin compromiso</h3><p>Sin experiencia previa y a tu ritmo.</p><p>Descubre cómo entrenamos, conoce tu punto de partida y prueba una sesión individual.</p><strong>35 € · Descontables del primer mes si continúas con un plan.</strong><a href="#reserva">Reservar mi primera vez · 35 € <span aria-hidden="true">↗</span></a></div>
        </section>
        <div id="service-pricing-panel" className="pricing-tab-panel" role="tabpanel" aria-labelledby={`tab-${activeService}`}>
          {activeService === 'individual' && <>
            
            <div id="planes-mensuales" className="plan-cards-heading">
              <div><p className="eyebrow">TU PLAN 1:1 · {progressFrequency} {progressFrequency === 1 ? 'DÍA' : 'DÍAS'} POR SEMANA</p><h3 className="subsection-title">Elige cómo continuar.</h3></div>
              <p>Tu plan, precio y seguimiento según la frecuencia que has elegido.</p>
            </div>
            <div className="monthly-plans-deck"><PlanDeck className="training-grid monthly-grid plan-grid" activePlanId={progressFrequency === 1 ? 'arsenal' : progressFrequency === 2 ? 'striker' : 'fight-iq'}>
              {monthlyPlans.filter((plan) => plan.sesionesSemana === progressFrequency).map((plan) => {
                const card = monthlyPlanCopy[plan.id];
                const monthlySessions = plan.sesionesSemana * 4;
                const perSession = (plan.precio / monthlySessions).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                return <article id={`monthly-plan-${plan.id}`} data-plan-id={plan.id} className={`training-card monthly-card plan-card plan-card-${plan.id} ${card.popular ? 'is-popular' : ''} ${progressFrequency === (plan.id === 'arsenal' ? 1 : plan.id === 'striker' ? 2 : 3) ? 'is-progression-selected' : ''}`} key={plan.id}>
                  <div className="plan-card-top"><span>{card.descriptor}</span>{card.popular && <strong className="plan-popular-badge">MÁS POPULAR</strong>}</div>
                  <h3>{plan.nombre}</h3>
                  <p className="plan-card-identity">{card.identity}</p>
                  <p className="plan-card-fit">Ideal si {plan.id === 'arsenal' ? 'empiezas desde cero o buscas entrenar sin presión' : plan.id === 'striker' ? 'quieres mejorar tu forma física' : 'ya tienes experiencia'}.</p>
                  <div className="plan-skill-panel">
                    <div className="plan-skill-visual"><span className="plan-skill-emblem">{plan.id === 'arsenal' ? 'A' : plan.id === 'striker' ? 'S' : 'IQ'}</span><span className="plan-skill-rank">{plan.id === 'arsenal' ? 'RANGO 01' : plan.id === 'striker' ? 'RANGO 02' : 'RANGO 03'}</span><span className="plan-skill-xp">ETAPA DE TU PROGRESIÓN</span></div>
                    <div className="plan-skill-stats">
                      {(plan.id === 'arsenal' ? [['TÉCNICA',2],['ANÁLISIS',1],['PLANIFICACIÓN',0],['TÁCTICA',0]] : plan.id === 'striker' ? [['TÉCNICA',3],['ANÁLISIS',3],['PLANIFICACIÓN',3],['TÁCTICA',1]] : [['TÉCNICA',4],['ANÁLISIS',4],['PLANIFICACIÓN',4],['TÁCTICA',4]]).map(([label,level]) => <div className="plan-stat" key={label}><span>{label}</span><div className="plan-stat-bars" aria-label={`${label}: ${level} de 4 segmentos`}>{[1,2,3,4].map((n) => <i key={n} data-filled={n <= level} />)}</div></div>)}
                    </div>
                  </div>
                  <div className="plan-card-price"><strong>{money(plan.precio)}</strong><span>/ mes</span></div>
                  <p className="plan-card-per-session">{perSession} € / sesión</p>
                  <p className="plan-card-frequency">{plan.sesionesSemana} {plan.sesionesSemana === 1 ? 'sesión' : 'sesiones'} / semana <span>·</span> 60 min</p>
                  <div className="plan-card-content">
                    <p className="plan-card-intro"><span>{card.intro}</span><span className="plan-feature-count">{card.highlights.length} ELEMENTOS</span></p>
                    <div className="plan-feature-grid">{card.highlights.map((item, index) => {
                      const featureNames = plan.id === 'arsenal' ? ['Evaluación técnica','Análisis en vídeo','Seguimiento técnico','Equipo de entrenamiento'] : plan.id === 'striker' ? ['Plan personalizado','Biblioteca de ejercicios','Trabajo por objetivos'] : ['Preparación de combate','Estrategia y táctica','Estilo y sparring'];
                      const featureMarks = plan.id === 'arsenal' ? ['◎','◫','↻','↗'] : plan.id === 'striker' ? ['⌘','▤','◈'] : ['⚑','⌖','✳'];
                      return <div className="plan-feature-tile" key={item}><span className="plan-feature-index">0{index + 1}</span><span className="plan-feature-mark">{featureMarks[index]}</span><div className="plan-feature-copy"><strong>{featureNames[index]}</strong><p>{item}</p></div><span className="plan-feature-unlock">UNLOCKED</span></div>;
                    })}</div>
                  </div>
                  <a className="plan-card-action" href={waLink(`Hola, quiero información sobre el formato 1:1, ${progressFrequency} ${progressFrequency === 1 ? 'día' : 'días'} por semana, plan ${plan.nombre}. Quiero consultar disponibilidad.`)} target="_blank" rel="noopener noreferrer"><span>Reservar plan {plan.nombre}</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
                  <p className="plan-card-footnote">Sin permanencia · cambios con 24 h y recuperación en el mismo mes según disponibilidad.</p>
                  <details className="plan-academy-details"><summary>Incluye MI SML + Academy</summary><p>Revisa los vídeos de tus clases, estudia la ejecución técnica en Academy y practica entre sesiones. Revisamos tu evolución al volver a entrenar.</p></details>
                </article>;
              })}
            </PlanDeck></div>
            <aside className="kit-plan-upsell" aria-label="Kit de inicio opcional"><div className="kit-plan-upsell__image"><img src={kitGloveImages[kitGloveColor]} alt={`Guantes Venum ${kitGloveColor === 'black' ? 'negros' : 'azules'}`} loading="lazy" /></div><div className="kit-plan-upsell__body"><p className="eyebrow">EXTRA OPCIONAL · SOLO CON PLAN MENSUAL</p><h4>Kit de inicio</h4><p className="kit-plan-upsell__includes">Guantes Venum + vendas + protector bucal</p><div className="kit-plan-upsell__price"><strong>{money(kitInicio.precio)}</strong><span>Pago único · solo al contratar un plan mensual</span></div><p className="kit-plan-upsell__value">Llega a tu primera sesión con todo listo. Te lo entrego en persona, sin envíos ni esperas.</p><details className="kit-plan-upsell__details"><summary>Elegir color y ver detalles</summary><div className="kit-plan-upsell__colors"><button type="button" aria-pressed={kitGloveColor === 'black'} className={kitGloveColor === 'black' ? 'is-selected' : ''} onClick={() => setKitGloveColor('black')}>Negro</button><button type="button" aria-pressed={kitGloveColor === 'blue'} className={kitGloveColor === 'blue' ? 'is-selected' : ''} onClick={() => setKitGloveColor('blue')}>Azul</button></div><p>Un par de guantes, vendas naranjas y protector bucal. Se entrega y se abona en persona.</p></details><button type="button" className={`kit-plan-upsell__toggle ${kitAdded ? 'is-added' : ''}`} aria-pressed={kitAdded} onClick={() => setKitAdded((value) => !value)}>{kitAdded ? 'Añadido ✓ · Quitar' : `Añadir kit a mi plan · +${money(kitInicio.precio)}`}</button>{kitAdded && <a className="kit-plan-upsell__confirm" href={waLink(`Hola, quiero añadir el Kit de Inicio a mi plan mensual. Precio del kit: ${kitInicio.precio} €. Guantes de color ${kitGloveColor === 'black' ? 'negro' : 'azul'}. Mi frecuencia prevista es ${selectedFrequencyLabel}.`)} target="_blank" rel="noopener noreferrer">Enviar mi selección por WhatsApp ↗</a>}<small>No necesitas comprar material para empezar. El kit es totalmente opcional.</small></div></aside>

            <section className="student-proof-near-pricing" aria-labelledby="student-proof-title">
              <div className="student-proof-heading"><p className="eyebrow">ALUMNOS REALES · GOOGLE</p><h3 id="student-proof-title">Lo que dicen quienes ya entrenan.</h3><a href={site.maps} target="_blank" rel="noopener noreferrer">Leer todas en Google Maps ↗</a></div>
              {studentReviews.length > 0 && <div className="student-review-carousel" aria-roledescription="carrusel" aria-label="Reseñas de alumnos">
                <div className="student-review-card" aria-live="polite" aria-atomic="true">
                  <div className="student-review-stars" aria-label="5 de 5 estrellas">★★★★★</div>
                  <blockquote className={reviewExpanded ? 'is-expanded' : ''}><p>“{studentReviews[reviewIndex].texto}”</p></blockquote>
                  {studentReviews[reviewIndex].texto.length > 190 && <button type="button" className="student-review-readmore" aria-expanded={reviewExpanded} onClick={() => setReviewExpanded((value) => !value)}>{reviewExpanded ? 'Mostrar menos' : 'Leer reseña completa'}</button>}
                  <cite>{studentReviews[reviewIndex].autor === 'Héctor Prieto' ? 'Héctor P.' : studentReviews[reviewIndex].autor}</cite>
                </div>
                <div className="student-review-controls"><button type="button" aria-label="Reseña anterior" onClick={() => changeReview(-1)}>←</button><span>{reviewIndex + 1} / {studentReviews.length}</span><button type="button" aria-label="Siguiente reseña" onClick={() => changeReview(1)}>→</button></div>
              </div>}
            </section>
            <div className="plan-comparison-placement"><div className="plan-comparison-control">
              <button type="button" className="plan-comparison-toggle" aria-expanded={showPlanComparison} aria-controls="plan-comparison" onClick={() => setShowPlanComparison((value) => !value)}>{showPlanComparison ? 'Ocultar comparación' : 'Comparar qué incluye cada plan'} <span>{showPlanComparison ? '−' : '+'}</span></button>
            </div>
            {showPlanComparison && <div id="plan-comparison" className="plan-comparison-panel">
              <div className="plan-comparison-scroll">
                <table className="plan-comparison-table">
                  <thead><tr><th scope="col">Atributo</th><th scope="col">Arsenal</th><th scope="col">Striker</th><th scope="col">Fight IQ</th></tr></thead>
                  <tbody>{planComparisonRows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.arsenal}</td><td>{row.striker}</td><td>{row.fightIq}</td></tr>)}</tbody>
                </table>
              </div>
            </div>}</div>
            <div id="session-suelta" className="single-session-card">
              <div className="session-card-heading">
                <small>SESIÓN INDIVIDUAL · 60 MIN</small>
                <h3>Sesión suelta 1:1</h3>
                <p>{individualFormat.texto}</p>
              </div>
              <div className="session-benefits" aria-label="Qué trabajaremos en la sesión">
                <div className="session-benefit"><span className="session-benefit-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="1.5"/><path d="M23 9 28 4"/></svg></span><span>Analiza<br/>tu punto de partida</span></div>
                <div className="session-benefit"><span className="session-benefit-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M18 3 7 18h8l-1 11 11-16h-8l1-10Z"/></svg></span><span>Corrige tu<br/>técnica</span></div>
                <div className="session-benefit"><span className="session-benefit-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M5 27V18h5v9M14 27V11h5v16M23 27V4h5v23"/></svg></span><span>Define cómo<br/>avanzar</span></div>
              </div>
              <div className="session-purchase-row">
                <div className="session-price-wrap"><strong>{money(individualFormat.precio)}</strong><span>/ sesión</span></div>
                <a className="session-booking-cta" href="#reserva">Elegir día y hora <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
              </div>

              <p className="format-risk-note">60 min · Sin plan mensual ni permanencia · cambios con 24 h de antelación.</p>
            </div>
            
          </>}
          {activeService === 'parejas' && <>
            <article className="format-detail-card">
              <div className="format-detail-media"><img src={fotosSesion.parejas[0].src} alt="Sesión de entrenamiento en pareja" loading="lazy"/><span>ENTRENAMIENTO COMPARTIDO · 2 PERSONAS</span></div>
              <div className="format-detail-copy"><p className="eyebrow">ENTRENAMIENTO COMPARTIDO</p><h3>Entrenad juntos.</h3><div className="format-service-price">{money(coupleFormat.precio)} <span>/ persona / sesión</span></div><p>{coupleFormat.texto}</p><a className="format-detail-cta" href={waLink(`Hola, quiero entrenar en pareja ${selectedFrequencyLabel}. El precio publicado es ${coupleFormat.precio} € por persona y sesión. Quiero consultar disponibilidad y condiciones para esa frecuencia.`)} target="_blank" rel="noopener noreferrer">Consultar disponibilidad <span>↗</span></a><small>Sin permanencia · cambios con 24 h de antelación. La evaluación inicial no se descuenta en este formato. No hay una tarifa mensual publicada para este formato; consulta disponibilidad y condiciones.</small></div>
            </article>
          </>}
          {activeService === 'grupos' && <>
            <article className="format-detail-card format-detail-card--group">
              <div className="format-detail-media"><video autoPlay muted loop playsInline webkit-playsinline="true" preload="metadata" poster="/Grupo_parejas_poster.jpg" aria-label="Vídeo de entrenamiento al aire libre en grupo reducido"><source src="/Grupo_parejas_12s_safari.mp4" type="video/mp4" /></video><span>ENTRENAMIENTO EN EQUIPO · MÁXIMO 4 PERSONAS</span></div>
              <div className="format-detail-copy"><p className="eyebrow">GRUPO REDUCIDO · {progressFrequency} {progressFrequency === 1 ? 'DÍA' : 'DÍAS'} POR SEMANA</p><h3>Entrena en equipo.</h3><div className="format-service-price">{money(groupFormat.precio)} <span>/ persona / sesión</span></div><p>Muay Thai, boxeo y kickboxing en grupos de hasta 4 personas. Puedes empezar desde cero: adapto los ejercicios a tu nivel y corrijo tu técnica durante la sesión.</p><p className="format-bonuses format-frequency-price">{progressFrequency === 1 ? <>55 €/mes · 1 día por semana</> : progressFrequency === 2 ? <>95 €/mes · 2 días por semana</> : <>3 días por semana · Consulta disponibilidad</>}</p><p className="format-bonuses"><strong>Máximo 4 alumnos por grupo.</strong> Plazas limitadas para poder corregir y adaptar el entrenamiento a cada persona.</p><button type="button" className="format-group-toggle" aria-expanded={showGroupFinder} onClick={() => setShowGroupFinder((value) => !value)}>{showGroupFinder ? 'Cerrar mapa de grupos' : `Consultar grupos · ${selectedFrequencyLabel}`} <span aria-hidden="true">{showGroupFinder ? '−' : '+'}</span></button>{showGroupFinder && <div className="format-inline-map"><GrupoFinder onClose={() => setShowGroupFinder(false)} onPlanes={() => { setShowGroupFinder(false); chooseService('individual'); }} frecuencia={progressFrequency} /></div>}<small>Máximo 4 personas · sin permanencia · plazas sujetas a zona y disponibilidad. Si no existe un grupo compatible, puedes apuntarte para formarlo.</small></div>
            </article>
          </>}
        </div>


        
        <section className="training-experience" aria-labelledby="training-experience-title">
          <div className="training-experience-heading">
            <p className="eyebrow">{activeService === 'individual' ? 'ENTRENAMIENTO INDIVIDUAL · 60 MIN' : activeService === 'parejas' ? 'ENTRENAMIENTO EN PAREJA' : 'GRUPO REDUCIDO · MÁXIMO 4'}</p>
            <h2 id="training-experience-title">La experiencia de entrenamiento</h2>
            <p className="lead">{activeService === 'individual' ? 'Una sesión guiada, adaptada a tu nivel y a tus objetivos. Estos son los momentos que pueden formar parte del entrenamiento.' : activeService === 'parejas' ? 'Compartís el entrenamiento y el ritmo de la sesión. Adapto los ejercicios y las correcciones a las dos personas.' : 'Entrenamiento en equipo, con ejercicios adaptados al nivel de cada participante y correcciones dentro de la dinámica del grupo.'}</p>
          </div>
          <div ref={trainingTrackRef} className="training-experience-track" role="group" aria-label="Momentos de una sesión" onScroll={(event) => { const track = event.currentTarget; let nearest = 0; let distance = Infinity; Array.from(track.children).forEach((card, index) => { const nextDistance = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft); if (nextDistance < distance) { distance = nextDistance; nearest = index; } }); if (nearest !== trainingStepIndex) setTrainingStepIndex(nearest); }}>
            {trainingSteps.map((step, index) => (
              <TrainingStepCard
                key={step.time + step.title}
                step={step}
                index={index}
                active={trainingStepIndex === index}
                onSelect={() => goToTrainingStep(index)}
              />
            ))}
          </div>
          <div className="training-experience-controls" aria-label="Navegación por las fases del entrenamiento">
            <button type="button" className="training-step-arrow" aria-label="Fase anterior" disabled={trainingStepIndex === 0} onClick={() => goToTrainingStep(Math.max(0, trainingStepIndex - 1))}>‹</button>
            <div className="training-step-dots">
              {trainingSteps.map((step, index) => <button key={step.time + step.title} type="button" className="training-step-dot" data-active={trainingStepIndex === index} aria-label={`Ir a fase ${index + 1}: ${step.title}`} aria-current={trainingStepIndex === index ? 'step' : undefined} onClick={() => goToTrainingStep(index)} />)}
            </div>
            <button type="button" className="training-step-arrow" aria-label="Fase siguiente" disabled={trainingStepIndex === trainingSteps.length - 1} onClick={() => goToTrainingStep(Math.min(trainingSteps.length - 1, trainingStepIndex + 1))}>›</button>
          </div>
          <p className="training-experience-note">Los tiempos son estimaciones orientativas, no bloques cerrados. La distribución y el contenido cambian según tu nivel, condición física y objetivos.</p>
          <div className="training-experience-levels">
            <div className="training-experience-level-card"><div className="training-level-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.2"/><path d="M4.5 20v-1.6a5.8 5.8 0 0 1 5.8-5.8h3.4a5.8 5.8 0 0 1 5.8 5.8V20z"/></svg><h3>Si empiezas desde cero</h3></div><p>Construimos la base progresivamente. Aprendes a colocarte, mantener la guardia y ejecutar los primeros movimientos.</p></div>
            <div className="training-experience-level-card"><div className="training-level-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20v-6h4v6M10 20V9h4v11m2 0V4h4v16"/></svg><h3>Si ya tienes experiencia</h3></div><p>Profundizamos en combinaciones, defensas, esquivas, bloqueos, contraataques y situaciones técnicas más complejas.</p></div>
          </div>
          <div className="training-experience-booking">
            <a className="training-experience-reserve" href="#reserva">{activeService === 'individual' ? 'Reservar primera sesión' : 'Consultar disponibilidad'} <svg className="training-reserve-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></a>
            <p className="training-experience-reserve-note">{activeService === 'individual' ? 'Sesión privada · 60 minutos · Adaptada a tu nivel y objetivos.' : `${selectedFormatLabel} · ${selectedFrequencyLabel} · Consulta disponibilidad y condiciones.`}</p>
          </div>
          <div className="training-experience-coach">
            <figure className="training-experience-coach-photo"><img src={image.chenRing} alt="Chen, entrenador de Muay Thai, boxeo y K1" loading="lazy" decoding="async" /></figure>
            <div className="training-experience-coach-copy">
              <span className="eyebrow">TU ENTRENADOR</span>
              <h3>Soy Chen</h3>
              <p>Entreno Muay Thai, boxeo y K1. Compito en España y entreno a personas de todos los niveles, desde cero hasta quienes buscan mejorar su rendimiento.</p>
            </div>
            <ul className="training-experience-coach-points" aria-label="Enfoque del entrenador">
              <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v4a4 4 0 0 1-8 0V4ZM8 6H5v2a4 4 0 0 0 4 4m7-6h3v2a4 4 0 0 1-4 4m-3 0v4m-4 4h8m-7-4h6" /></svg><span>Experiencia real<br/>en competición</span></li>
              <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m10 7h-3M5 12H2m10 10v-3" /></svg><span>Entrenamiento<br/>personalizado</span></li>
              <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M5 17l5-6 4 3 6-8m-4 0h4v4" /></svg><span>Progreso<br/>medible</span></li>
            </ul>
          </div>
        </section>
      </div>
      </Chapter>
      <Threshold from="slot" to="proof-chen" />
      <Chapter id="proof-chen" className="spatial-chapter spatial-chapter--founder">
      <div id="alex" className="journey-section content-section founder-section">
        <div className="section-meta"><span>04 / 05</span><span>SOBRE ALEX</span></div>
        <p className="eyebrow">COACH / COMPETIDOR</p><h2>Mi experiencia en el ring, aplicada a tu entrenamiento.</h2>
        <p className="lead founder-intro">Compito en Muay Thai y K1 y traslado esa experiencia a cada sesión: técnica bien explicada, correcciones individuales y una progresión adaptada a tu nivel. No necesitas experiencia previa ni objetivos de competición.</p>
        <ul className="founder-proof-points" aria-label="Trayectoria y acreditaciones"><li><strong>3.º puesto</strong><span>Copa de España 2025 · K1 -57 kg</span></li><li><strong>FEKM</strong><span>Licencia federativa · Kickboxing y Muay Thai</span></li><li><strong>Muay Thai + K1</strong><span>Competición y experiencia práctica</span></li></ul>
        <div className="founder-credential-photos" aria-label="Documentación acreditativa">
          <figure><img src={image.credencialWako} alt="Certificado oficial WAKO: tercer puesto en K1 -57 kg, Juegos de Combate 2025 · Copa de España" loading="lazy" decoding="async"/><figcaption>Certificado WAKO · Copa de España 2025</figcaption></figure>
          <figure><img src={image.credencialFekm} alt="Licencia federativa FEKM para Kickboxing y Muay Thai" loading="lazy" decoding="async"/><figcaption>Licencia federativa FEKM</figcaption></figure>
        </div>
        </div>
        
      </Chapter>

      <Threshold from="proof-chen" to="reserva" />
      <Chapter id="reserva" className="spatial-chapter spatial-chapter--booking">
      <div id="reserva-content" className="journey-section content-section booking-section">
        <div className="section-meta"><span>05 / 05</span><span>RESERVA</span></div>
        <p className="eyebrow">{reserva.subtitulo}</p><h2>{reserva.titulo}</h2><p className="lead">{reserva.texto} No necesitas experiencia ni traer material.</p>
        <div className="booking-calendar" aria-label="Disponibilidad y reserva según el formato elegido">
          <div className="booking-calendar-heading"><span className="eyebrow">{activeService === 'individual' ? 'TU SESIÓN DE 35 €' : 'TU RESERVA'}</span><h3>{activeService === 'individual' ? 'Entrenamiento 1:1' : activeService === 'parejas' ? 'Entrenamiento en pareja' : 'Grupo reducido'}</h3><p>Formato {selectedFormatLabel} · {selectedFrequencyLabel}. {activeService === 'individual' ? 'Puedes consultar el calendario para reservar tu primera sesión.' : 'La disponibilidad y las condiciones se confirman por WhatsApp para este formato.'}</p>{activeService === 'individual' && <p className="booking-credit-highlight">Si contratas un plan mensual, <strong>descontaremos los 35 € de esta sesión del primer mes.</strong></p>}<p className='booking-location-hint'>¿Prefieres entrenar cerca de ti? Las sesiones privadas son a domicilio o al aire libre, según tu zona. Los grupos se organizan según la demanda. <a href={waLink('Hola, quiero consultar entrenamiento en mi zona. Estoy en: ')} target='_blank' rel='noopener noreferrer'>Dime dónde estás ↗</a></p></div>
          {activeService === 'individual' ? <><Calendly url={site.calendly} fallbackHref={site.calendlyBase} /><a className="booking-selection-message" href={waLink(`Hola, voy a reservar una sesión inicial 1:1 de 35 €. Mi frecuencia prevista es ${selectedFrequencyLabel}. Quiero que tengas en cuenta esta preferencia para orientarme con el plan.`)} target="_blank" rel="noopener noreferrer">Enviar mi frecuencia por WhatsApp ↗</a></> : <a className="session-booking-cta" href={waLink(`Hola, quiero consultar disponibilidad para ${activeService === 'parejas' ? 'entrenar en pareja' : 'entrenar en grupo reducido'}, ${selectedFrequencyLabel}. ¿Qué opciones hay en mi zona?`)} target="_blank" rel="noopener noreferrer">Consultar disponibilidad por WhatsApp <span aria-hidden="true">↗</span></a>}
        </div>
        <div className="booking-grid booking-grid--secondary"><article><h3>¿No encuentras un horario que te encaje?</h3><p>Escríbeme y buscamos una alternativa. También puedo orientarte si todavía no sabes qué modalidad elegir.</p><a className="secondary-cta" href={waLink(`Hola, he consultado disponibilidad para formato ${selectedFormatLabel}, ${selectedFrequencyLabel}, pero no encuentro un horario que me encaje. ¿Podemos buscar una alternativa?`)} target="_blank" rel="noopener noreferrer">Consultar otro horario por WhatsApp ↗</a></article></div>
        <h3 className="subsection-title booking-steps-title">Antes, durante y después</h3><ol className="booking-steps">{reserva.despues.map((item, i) => <li key={i}>{item}</li>)}</ol>
        <div className="faq"><h3>Preguntas frecuentes</h3>{faq.map((item, i) => <article key={item.q}><button type="button" aria-expanded={faqOpen === i} onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}>{item.q}<span>{faqOpen === i ? '−' : '+'}</span></button>{faqOpen === i && <p>{item.a}</p>}</article>)}</div>
      </div>

      <div id="empresas" className="journey-section content-section business-section">
        <style>{`.business-section .b2b-intro{max-width:760px;margin-bottom:34px}.business-section .b2b-offers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:28px 0 46px}.business-section .b2b-offer{border:1px solid rgba(255,255,255,.13);background:linear-gradient(145deg,rgba(255,255,255,.055),rgba(255,255,255,.018));padding:24px;min-height:190px}.business-section .b2b-offer .eyebrow{margin-bottom:14px}.business-section .b2b-offer h3{font-size:clamp(20px,2.5vw,28px);margin:0 0 10px}.business-section .b2b-offer p{color:rgba(241,241,238,.72);line-height:1.65;margin:0}.business-section .b2b-case{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,.8fr);gap:28px;padding:28px 0;border-top:1px solid rgba(255,255,255,.16);border-bottom:1px solid rgba(255,255,255,.16);margin:24px 0 34px}.business-section .b2b-facts{display:flex;gap:24px;flex-wrap:wrap;margin:22px 0}.business-section .b2b-fact strong{display:block;font-size:30px;color:#54d9e8}.business-section .b2b-fact span{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:rgba(241,241,238,.65)}.business-section .b2b-proposals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0 30px}.business-section .b2b-proposal{padding:20px;border:1px solid rgba(255,255,255,.12)}.business-section .b2b-proposal p{color:rgba(241,241,238,.7);line-height:1.6}.business-section .b2b-process{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:24px 0}.business-section .b2b-process article{border-left:2px solid #54d9e8;padding:4px 14px}.business-section .b2b-process strong{display:block;margin-bottom:7px}.business-section .b2b-process span{font-size:14px;line-height:1.55;color:rgba(241,241,238,.68)}.business-section .b2b-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}@media(max-width:680px){.business-section .b2b-offers,.business-section .b2b-proposals,.business-section .b2b-case,.business-section .b2b-process{grid-template-columns:1fr}.business-section .b2b-offer{min-height:0}.business-section .b2b-case{gap:12px}.business-section .b2b-facts{gap:18px}}`}</style>
        <div className="section-meta"><span>EMPRESAS Y EVENTOS</span><span>EXPERIENCIAS PRIVADAS · MADRID</span></div>
        <div className="b2b-intro">
          <p className="eyebrow">DEPORTE DE COMBATE ADAPTADO A TU PÚBLICO</p>
          <h2>Una experiencia que convierte el combate en algo que se vive.</h2>
          <p className="lead">Diseño y ejecuto experiencias de Muay Thai, boxeo y kickboxing para empresas, hoteles, eventos y marcas. Llevo entrenador, material y coordinación; el espacio y la audiencia los aporta el partner.</p>
        </div>
        <div className="b2b-offers">
          <article className="b2b-offer"><p className="eyebrow">01 / EMPRESAS</p><h3>Empresas & equipos</h3><p>Actividades participativas para team building, bienestar y encuentros internos. Adaptadas al tamaño del grupo, al espacio y al objetivo del evento.</p></article>
          <article className="b2b-offer"><p className="eyebrow">02 / HOTELES</p><h3>Hoteles & huéspedes</h3><p>Sesiones privadas individuales, en pareja o para pequeños grupos. Una experiencia premium que el hotel puede ofrecer como actividad para sus huéspedes.</p></article>
          <article className="b2b-offer"><p className="eyebrow">03 / LIVE EVENTS</p><h3>Eventos & activaciones</h3><p>Demostraciones, introducciones guiadas y participación del público con tatami, material y dirección técnica.</p></article>
          <article className="b2b-offer"><p className="eyebrow">04 / BRAND PARTNERSHIPS</p><h3>Marcas & colaboraciones</h3><p>Experiencias deportivas integradas en lanzamientos, campañas y acciones de marca, diseñadas alrededor del público y del contexto.</p></article>
        </div>
        <div className="b2b-case">
          <div>
            <p className="eyebrow">PROYECTO REALIZADO</p><h3 className="subsection-title">El Corte Inglés · Experiencia Muay Thai</h3>
            <p>Activación realizada durante dos jornadas, con ocho intervenciones programadas de 20 minutos. Un entrenador y dos peleadores realizaron demostraciones técnicas y participación guiada. SML se encargó de la dirección deportiva y del material.</p>
            <div className="b2b-facts"><div className="b2b-fact"><strong>2</strong><span>jornadas</span></div><div className="b2b-fact"><strong>8</strong><span>intervenciones programadas</span></div><div className="b2b-fact"><strong>2026</strong><span>Madrid</span></div></div>
            <p>Un formato que combina exhibición y participación: el público no solo observa, también puede probar la actividad con acompañamiento profesional.</p>
          </div>
          <div><p className="eyebrow">DEL CONCEPTO A LA EJECUCIÓN</p><p>Montaje de zona y tatami, material, demostraciones, explicación técnica y participación guiada. Cada activación se dimensiona según el espacio, los horarios y el flujo de asistentes.</p><div className="eci-proof"><img src={eci.participacion} alt="Participación guiada del público en la activación de Muay Thai de El Corte Inglés" loading="lazy"/><img src={eci.demostracionPoster} alt="Demostración técnica de Muay Thai en El Corte Inglés" loading="lazy"/></div></div>
        </div>
        <p className="eyebrow">HOSPITALITY / FORMATOS EN PROPUESTA</p>
        <div className="b2b-proposals">
          <article className="b2b-proposal"><h3>Hotel 101</h3><p>Formato propuesto para sesiones privadas individuales, en pareja o grupos de 3–4 personas. Propuesta comercial, no presentada como colaboración ejecutada.</p></article>
 
         <article className="b2b-proposal"><h3>ILUNION Atrium</h3><p>Formato propuesto de entrenamiento privado para huéspedes, adaptable a la operativa y los espacios del hotel. Propuesta comercial pendiente de confirmación.</p></article>
        </div>
        <p className="eyebrow">A SIMPLE PARTNERSHIP MODEL</p>
        <div className="b2b-process"><article><strong>01 · Diseñamos</strong><span>Definimos objetivo, audiencia, duración, aforo y espacio.</span></article><article><strong>02 · Producimos</strong><span>SML aporta entrenador, material y coordinación de la experiencia.</span></article><article><strong>03 · Activamos</strong><span>El partner aporta espacio y acceso al público; ejecutamos y ajustamos el formato.</span></article></div>
        <p>{empresas.ayuda}</p>
        <div className="b2b-actions"><a className="primary-cta" href={waLink('Hola, quiero diseñar una experiencia B2B con SML. Tipo de proyecto: empresa / hotel / evento / marca.')} target="_blank" rel="noopener noreferrer">Diseñar una experiencia ↗</a><a className="secondary-cta" href={waLink('Hola, quiero recibir información sobre formatos y colaboración B2B.')} target="_blank" rel="noopener noreferrer">Solicitar dossier ↗</a></div>
      </div>
      </Chapter>
      </>
    </main>

    <footer className="footer footer-complete">
      <div><strong>{site.nombre}</strong><p>{site.claim} · {site.ciudad}</p><p>{site.disciplinas}</p></div>
      <div><strong>Contacto</strong><a href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WhatsApp · {site.whatsappVisible}</a><a href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram · {site.instagram.handle}</a><a href={site.maps} target="_blank" rel="noopener noreferrer">Google Maps</a></div>
      <div><strong>Acceso</strong><a href="/metodo">Descubre el método ↗</a><a href="/academia">Academia ↗</a><a href="/mi-sml">Mi SML ↗</a><a href={RUTAS.privacidad}>Política de privacidad</a><a href={RUTAS.aviso}>Aviso legal</a></div>
      <p className="footer-bottom">© {new Date().getFullYear()} Striking Motion Lab · Madrid, España. Los servicios se realizan con reserva previa.</p>
    </footer>
  </>;
}
export default App;

