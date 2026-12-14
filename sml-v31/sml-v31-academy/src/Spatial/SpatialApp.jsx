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
import CredentialGallery from './CredentialGallery.jsx';
import Calendly from '../Experience/Reserva/Calendly.jsx';
import './styles.css';
import './hero-zone-cta.css';
import './mobile-header-refinement.css';
import './inline-group-map.css';
import './training-step-visuals.css';
import './mobile-refinement.css';
import './eight-week-progress.css';
import './conversion-clarity-blocks.css';
import { trainingStepVisual } from './trainingVisuals.js';
import PlanDeck from './PlanDeck.jsx';
import './plan-deck.css';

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
const credentialItems = [
  { id: 'wako', src: image.credencialWako, width: 900, height: 826, alt: 'Certificado oficial WAKO a nombre de CHEN HAN: 3.º puesto en K1, categoría -57 kg, en los I Juegos de Combate 2025 · Copa de España, club GK1 Team Trust Fitness Center', caption: '3.º puesto · K1 -57 kg · Juegos de Combate 2025 · Copa de España', eyebrow: 'RESULTADO DE COMPETICIÓN', stat: '3.º', detail: 'K1 · −57 KG', note: 'Juegos de Combate 2025 · Copa de España' },
  { id: 'fekm', src: image.credencialFekm, width: 900, height: 683, alt: 'Licencia federativa FEKM a nombre de CHEN HAN para Kickboxing y Muay Thai, con el Consejo Superior de Deportes y el club GK-1 Team Carabanchel', caption: 'Licencia FEKM · Kickboxing y Muay Thai', eyebrow: 'ACREDITACIÓN FEDERATIVA', stat: 'FEKM', detail: 'KICKBOXING + MUAY THAI', note: 'Licencia federativa · Consejo Superior de Deportes' },
];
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
    popular: true,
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
  const [kitGloveColor, setKitGloveColor] = useState('black');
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
            <p className="hero-subtitle">Entrenamiento privado a domicilio o al aire libre, según tu zona. También organizo grupos reducidos en Madrid.</p>
            <p className="hero-context">Entrenas conmigo, con atención y correcciones en cada sesión. Empiezas desde cero si hace falta.</p>
            <div className="hero-actions hero-actions--editorial hero-zone-actions">
              <a className="primary-cta" href={site.calendly} target="_blank" rel="noopener noreferrer"><span>Reservar primera sesión · 35 €</span><svg className="hero-cta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
              <a className="hero-zone-whatsapp" href={waLink('Hola, me gustaría saber si entrenas en mi zona. Estoy en: ')} target="_blank" rel="noopener noreferrer">Consultar mi zona por WhatsApp <span aria-hidden="true">↗</span></a>
            </div>
            <p className="hero-location-note">Grupos desde 15 € por persona · Ya organizados en Metropolitano y Parque de Roma</p>
          </div>
          <aside className="hero-spatial-console" aria-label="Elige cómo quieres entrenar">
            <div className="hero-benefits" aria-label="Qué incluye el entrenamiento">
              <div className="hero-benefit"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 25V17M13 25V10M21 25V5M29 25V13"/></svg><span>Análisis técnico<br/>personalizado</span></div>
              <div className="hero-benefit"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="9"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6M16 12v8M12 16h8"/></svg><span>Entrenamiento<br/>adaptado a tu nivel</span></div>
              <div className="hero-benefit"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="m16 3 12 6-12 6L4 9 16 3ZM4 16l12 6 12-6M4 23l12 6 12-6"/></svg><span>Progreso<br/>medible</span></div>
            </div>
            <p className="hero-console-label">PRECIOS POR MODALIDAD</p>
            <div className="hero-format-cards" aria-label="Precios de las modalidades de entrenamiento">
              <div className="hero-format-card"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="9" r="5"/><path d="M6 28v-3a10 10 0 0 1 20 0v3H6Z"/></svg><strong>35 €</strong><span>1:1 · sesión</span></div>
              <div className="hero-format-card"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="11" cy="10" r="4"/><circle cx="23" cy="12" r="3.5"/><path d="M2.5 27v-2a8.5 8.5 0 0 1 17 0v2h-17ZM19 20a7 7 0 0 1 10.5 6v1H23"/></svg><strong>20 €</strong><span>Parejas · persona</span></div>
              <div className="hero-format-card"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="8" r="3.5"/><circle cx="5.5" cy="12" r="3"/><circle cx="26.5" cy="12" r="3"/><path d="M9 27v-2a7 7 0 0 1 14 0v2H9ZM1 27v-2a6 6 0 0 1 5-5.9M31 27v-2a6 6 0 0 0-5-5.9"/></svg><strong>15 €</strong><span>Grupo · persona</span></div>
            </div>
            <div className="hero-proof">{hero.confianza}</div>
            <div className="hero-quicklinks"><button type="button" onClick={() => { setProgressFrequency(1); chooseService('grupos'); go('entrenamiento'); }}>Grupos desde 55 €/mes</button><button type="button" onClick={() => go('empresas')}>Empresas y eventos</button></div>
            <div className="hero-method-discovery"><a className="hero-method-link" href="/metodo"><span className="hero-method-copy"><strong>DESCUBRE CÓMO ENTRENAMOS</strong><small>El método detrás de cada sesión</small></span><span className="hero-method-arrow" aria-hidden="true">↓</span></a></div>
          </aside>
        </div>
        <div className="scroll-cue">DESLIZA PARA EXPLORAR ↓</div>
        </div>
        <section className='location-clarity' aria-labelledby='location-clarity-title'>
          <div className='location-clarity-copy'>
            <p className='eyebrow'>MADRID · ENTRENAMIENTO EN TU ZONA</p>
            <h2 id='location-clarity-title'>Madrid · Entrenas donde te venga bien</h2>
            <div className='location-clarity-options'>
              <div className='location-clarity-option'>
                <svg viewBox='0 0 40 40' aria-hidden='true'><path d='M8 23.5 12 12a4 4 0 0 1 7.5 2.5L17 24M22 24l-2.5-9a4 4 0 0 1 7.7-2.1L32 25M7 25l2 7h22l2-7M14 32v3m12-3v3'/></svg>
                <p><strong>Clases privadas</strong><span>A domicilio o al aire libre, según tu zona.</span></p>
              </div>
              <div className='location-clarity-option'>
                <svg viewBox='0 0 40 40' aria-hidden='true'><circle cx='20' cy='11' r='5'/><circle cx='8' cy='16' r='3.5'/><circle cx='32' cy='16' r='3.5'/><path d='M10 33v-3a10 10 0 0 1 20 0v3M2 32v-2a7 7 0 0 1 6-7m30 9v-2a7 7 0 0 0-6-7'/></svg>
                <p><strong>Grupos</strong><span>Se forman según la demanda. Si hay interesados cerca y es viable, organizo el grupo en tu zona. Ya he organizado grupos en el Metropolitano y en el Parque de Roma.</span></p>
              </div>
            </div>
          </div>
          <a className='location-clarity-cta' href={waLink('Hola, quiero saber si puedes entrenar por mi zona. Estoy en: ')} target='_blank' rel='noopener noreferrer'><span className='location-clarity-whatsapp' aria-hidden='true'>◉</span>Dime tu zona por WhatsApp <span className='location-clarity-arrow' aria-hidden='true'>→</span></a>
        </section>

        
      </Chapter>
      <Chapter id="slot" className="spatial-chapter spatial-chapter--pricing">
      <div id="entrenamiento" className="journey-section content-section pricing-section">
        <div className="pricing-format-chooser">
          <div className="pricing-format-intro"><span className="eyebrow">ELIGE TU FORMATO</span><h3>¿Cómo quieres entrenar?</h3><p>Selecciona una opción para ver qué incluye y cuánto cuesta. Arsenal, Striker y Fight IQ son planes 1:1; parejas y grupos mantienen su propio formato.</p></div>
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
          <div className="format-frequency-heading"><span className="eyebrow">SEGUNDA ELECCIÓN · FRECUENCIA</span><h3>¿Cuántos días quieres entrenar?</h3><p>Elige tu ritmo. La información comercial y la evolución se adaptan a esta frecuencia.</p></div>
          <div className="eight-week-selector format-frequency-selector" role="group" aria-label="Frecuencia de entrenamiento por semana">
            {[1, 2, 3].map((frequency) => <button key={frequency} type="button" className={`${progressFrequency === frequency ? 'is-active' : ''} ${activeService === 'individual' && frequency === 2 ? 'is-recommended' : ''}`} aria-pressed={progressFrequency === frequency} onClick={() => setProgressFrequency(frequency)}>{activeService === 'individual' && frequency === 2 && <em className="eight-week-recommended">MÁS ELEGIDO</em>}<strong>{frequency}</strong><span>{frequency === 1 ? 'día / semana' : 'días / semana'}</span></button>)}
          </div>
        </div>
        <div id="service-pricing-panel" className="pricing-tab-panel" role="tabpanel" aria-labelledby={`tab-${activeService}`}>
          {activeService === 'individual' && <>
            <div className="format-detail-media"><img src={fotosSesion.individual[0].src} alt="Sesión individual de entrenamiento en Striking Motion Lab" loading="lazy"/><span>SESIÓN INDIVIDUAL · ATENCIÓN PERSONALIZADA</span></div>
            <div className="start-choice-block">
              <div className="start-choice-heading"><p className="eyebrow">ENCUENTRA TU PUNTO DE PARTIDA</p><h3>¿Cómo quieres empezar?</h3></div>
              <div className="start-choice-grid">
                <a className="start-choice-card" href="#session-suelta">
                  <span className="start-choice-kicker">SIN COMPROMISO</span>
                  <strong>Sesión individual</strong>
                  <span>Analizo tu guardia, desplazamientos, coordinación y técnica. Te llevas prioridades claras para saber qué corregir y cómo avanzar.</span>
                  <b>35 € <small>/ sesión</small></b>
                  <em>Ver sesión <span aria-hidden="true">↘</span></em>
                </a>
                <a className="start-choice-card start-choice-card-featured" href="#planes-mensuales">
                  <span className="start-choice-kicker">PARA PROGRESAR</span>
                  <strong>Planes mensuales</strong>
                  <span>Entrena de forma regular, construye una base técnica y evoluciona con seguimiento.</span>
                  <b>Desde 110 € <small>/ mes</small></b>
                  <em>Ver planes <span aria-hidden="true">↘</span></em>
                </a>
              </div>
            </div>
            <div id="planes-mensuales" className="plan-cards-heading">
              <div><p className="eyebrow">PLANES MENSUALES · 1:1</p><h3 className="subsection-title">Elige tu plan de entrenamiento.</h3></div>
              <p>Plan correspondiente a la frecuencia seleccionada. El contenido y el seguimiento aparecen en esta ficha.</p>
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
                </article>;
              })}
            </PlanDeck></div>
            <section className="student-proof-near-pricing" aria-labelledby="student-proof-title">
              <div className="student-proof-heading"><p className="eyebrow">ALUMNOS REALES</p><h3 id="student-proof-title">Lo que cambia cuando entrenas con atención.</h3><a href={site.maps} target="_blank" rel="noopener noreferrer">Leer reseñas en Google Maps ↗</a></div>
              <div className="student-proof-grid">{dossierItems.find((item) => item.id === 'resenas')?.resenas?.slice(0, 3).map((review) => <blockquote key={review.autor}><p>“{review.texto}”</p><cite>{review.autor}</cite></blockquote>)}</div>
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
                <a className="session-booking-cta" href={waLink(`Hola, quiero reservar una primera sesión individual 1:1 de 60 minutos por 35 €. Mi idea es entrenar ${progressFrequency} ${progressFrequency === 1 ? 'día' : 'días'} por semana. ¿Qué disponibilidad tienes?`)} target="_blank" rel="noopener noreferrer">Reservar primera sesión <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
              </div>
              <div className="session-credit-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a.6.6 0 0 1 0 .8Z"/><circle cx="8" cy="9" r="1.2"/></svg><p>Si después contratas un plan mensual, <strong>descontaré estos 35 €</strong> del primer mes.</p></div>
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
<section className="eight-week-progress" aria-labelledby="eight-week-title">
          <div className="eight-week-heading">
            <p className="eyebrow">TU EVOLUCIÓN · 8 SEMANAS</p>
            <h2 id="eight-week-title">Cómo cambian tu cuerpo y tu cabeza en 8 semanas.</h2>
            <p>Descubre cómo cambia la práctica según entrenes una, dos o tres veces por semana.</p>
          </div>
          {(() => {
            const progress = {
              1: {
                plan: 'FRECUENCIA · 1 SESIÓN POR SEMANA',
                sessions: '8 sesiones orientativas',
                stages: [
                  { weeks: 'SEM. 1–2', title: 'Construir la base', learn: 'Postura, guardia, desplazamientos, jab, directo y primeras nociones de equilibrio y rotación.', feel: 'Te familiarizas con la postura y el ritmo del entrenamiento. Poco a poco reconoces mejor cómo colocar el cuerpo y coordinar los primeros golpes.' },
                  { weeks: 'SEM. 3–4', title: 'Incorporar las piernas', learn: 'Primeras patadas circulares y teep: apoyo, giro de cadera, distancia y regreso a la guardia.', feel: 'Empiezas a coordinar brazos y piernas y a recuperar la postura después de golpear.' },
                  { weeks: 'SEM. 5–6', title: 'Conectar manos y piernas', learn: 'Combinaciones sencillas de puños y patadas en paos, manteniendo el equilibrio y la guardia al terminar.', feel: 'Te acostumbras mejor a alternar esfuerzos y pausas. Puedes notar más continuidad al combinar manos y piernas y recuperar antes entre ejercicios.' },
                  { weeks: 'SEM. 7–8', title: 'Dar continuidad a lo aprendido', learn: 'Repaso de puños, patadas y teep en secuencias sencillas, con atención a la distancia, la guardia y la vuelta a la posición.', feel: 'Puedes notar más soltura al enlazar técnicas y gestionar mejor los rounds y las pausas, según tu punto de partida.' }
                ],
                outcome: 'Puedes llegar a reconocer y ejecutar los fundamentos de puño y pierna con más coordinación, equilibrio y control.',
                next: 'Y DESPUÉS · Sigue reforzando los fundamentos con práctica, correcciones y continuidad. Si tu objetivo cambia, puedes ajustar la frecuencia de entrenamiento.',
                note: 'Con una sesión semanal, cada entrenamiento permite retomar y consolidar lo trabajado. El ritmo se adapta a tu punto de partida.'
              },
              2: {
                plan: 'FRECUENCIA · 2 SESIONES POR SEMANA',
                sessions: '16 sesiones orientativas',
                stages: [
                  { weeks: 'SEM. 1–2', title: 'Consolidar la base', learn: 'Postura, guardia, desplazamientos, jab, directo y coordinación de la rotación, con más oportunidades para repetir y corregir.', feel: 'La práctica frecuente te permite volver antes sobre los fundamentos y detectar qué debes ajustar en la postura, el equilibrio y la guardia.' },
                  { weeks: 'SEM. 3–4', title: 'Combinar puños y patadas', learn: 'Combinaciones en paos con puños, patadas circulares y teep; primeras defensas y recuperación de la guardia.', feel: 'Empiezas a enlazar técnicas de brazos y piernas sin perder tanto la postura entre una acción y otra.' },
                  { weeks: 'SEM. 5–6', title: 'Defender y responder', learn: 'Bloqueos y defensas básicas de patadas, respuestas con puños, patadas y rodillas, siempre con ejercicios adaptados y controlados.', feel: 'Practicas reconocer una acción, protegerte y responder manteniendo el equilibrio. Los rounds también te ayudan a gestionar mejor los esfuerzos y las pausas.' },
                  { weeks: 'SEM. 7–8', title: 'Unir ataque, defensa y distancia', learn: 'Secuencias de puños, patadas, teep y rodillas; defensa, control de distancia y aplicación técnica en paos y ejercicios guiados.', feel: 'Puedes empezar a tomar decisiones técnicas con más continuidad, mantener mejor la guardia y gestionar el ritmo de cada round.' }
                ],
                outcome: 'Puedes llegar a enlazar puños, patadas y defensas en secuencias más completas, con mejor control de la distancia y la guardia.',
                next: 'Y DESPUÉS · Consolida las combinaciones y sigue trabajando timing, táctica y distancia con ejercicios adaptados a tu nivel.',
                note: 'Dos sesiones semanales ofrecen más oportunidades para repetir, corregir y conectar las técnicas durante la semana.'
              },
              3: {
                plan: 'FRECUENCIA · 3 SESIONES POR SEMANA',
                sessions: '24 sesiones orientativas',
                stages: [
                  { weeks: 'SEM. 1–2', title: 'Evaluar y construir la base', learn: 'Revisión del punto de partida y trabajo técnico de postura, guardia, desplazamientos, puños, equilibrio y coordinación.', feel: 'La frecuencia permite observar con más detalle tus hábitos técnicos y volver sobre las correcciones durante la misma semana.' },
                  { weeks: 'SEM. 3–4', title: 'Ampliar el repertorio', learn: 'Combinaciones de puños, patadas circulares y teep en paos; defensa básica, distancia y preparación física complementaria.', feel: 'Repites las técnicas con más frecuencia y empiezas a reconocer cuándo mantener la distancia, entrar o recuperar la posición.' },
                  { weeks: 'SEM. 5–6', title: 'Defender, responder y conectar', learn: 'Defensas de patadas, bloqueos, rodillas y respuestas enlazadas; introducción al clinch corto orientado al control y al golpeo, de forma progresiva.', feel: 'Trabajas la atención a la distancia y el momento de responder. La repetición te ayuda a coordinar mejor las decisiones técnicas bajo esfuerzo.' },
                  { weeks: 'SEM. 7–8', title: 'Aplicar con criterio', learn: 'Secuencias de ataque y defensa, control de distancia, timing y táctica en ejercicios guiados. El sparring solo se plantea si tu nivel y preparación lo permiten.', feel: 'Puedes empezar a elegir mejor cómo entrar, salir, defender y responder. La práctica frecuente también permite trabajar la concentración y la gestión del esfuerzo.' }
                ],
                outcome: 'Puedes llegar a conectar más recursos del Muay Thai y tomar decisiones técnicas con mayor autonomía en ejercicios adaptados a tu nivel.',
                next: 'Y DESPUÉS · El trabajo continúa según tu evolución: afinar técnica, timing y táctica, y avanzar hacia ejercicios de combate más complejos solo cuando estés preparado.',
                note: 'Tres sesiones semanales permiten volver sobre las correcciones con mayor continuidad. El clinch y cualquier ejercicio de combate se adaptan a tu nivel; el sparring no es una meta automática de la semana ocho.'
              }
            }[progressFrequency];
            return <div className="eight-week-detail" aria-live="polite">
              <div className="eight-week-planline"><span>{progress.plan}</span><strong>{progress.sessions}</strong></div>
              <ol className="eight-week-timeline">
                {progress.stages.map((stage, index) => <li className="eight-week-stage" key={stage.weeks}>
                  <div className="eight-week-stage-marker"><span>0{index + 1}</span></div>
                  <div className="eight-week-stage-copy"><span className="eight-week-stage-weeks">{stage.weeks}</span><h3>{stage.title}</h3><p className="eight-week-layer"><strong>Aprendes</strong>{stage.learn}</p><p className="eight-week-layer"><strong>Qué sentirás</strong>{stage.feel}</p></div>
                </li>)}
              </ol>
              <div className="eight-week-outcome"><span>PUEDES LLEGAR A</span><p>{progress.outcome}</p></div>
              <div className="eight-week-next"><span>{progress.next.split(' · ')[0]}</span><p>{progress.next.split(' · ').slice(1).join(' · ')}</p></div>
              {progress.note && <p className="eight-week-plan-note">{progress.note}</p>}
              <p className="eight-week-format-context">{activeService === 'individual' ? 'Formato 1:1 · Correcciones y seguimiento individual según tu plan.' : activeService === 'parejas' ? 'Formato parejas · Compartís la sesión y el ritmo de trabajo; las correcciones se adaptan a las dos personas. No equivale al seguimiento individual 1:1.' : 'Grupo reducido · Hasta 4 personas. El trabajo técnico se adapta al nivel de cada participante dentro de la dinámica del grupo; no equivale al seguimiento individual 1:1.'}</p>
            </div>;
          })()}
          <div className="eight-week-video-example">
            <p className="eyebrow">EJEMPLO ORIENTATIVO · NO ES UN CASO REAL</p>
            <h3>Qué podrías comparar en un antes y después.</h3>
            <div className="eight-week-video-compare">
              <article><span>AL EMPEZAR</span><p>La patada circular sale sin coordinar del todo el apoyo, el giro de cadera y la recuperación de la guardia.</p></article>
              <article><span>CON LA PRÁCTICA</span><p>Con la práctica, coordinas mejor el apoyo y el giro, recuperas la guardia y vuelves a una posición equilibrada.</p></article>
            </div>
            <small>La prueba visual adecuada será un vídeo real del mismo alumno, con su autorización, comparando la misma técnica.</small>
          </div>
          {activeService === 'individual' && <div className="eight-week-academy">
            <div><p className="eyebrow">MI SML + ACADEMY · EN LOS TRES PLANES</p><h3>Lo que trabajas en clase continúa entre sesiones.</h3><p>Los vídeos de tus clases te permiten revisar lo que has trabajado. En Academy puedes estudiar la ejecución técnica de cada golpe y volver a la siguiente sesión con referencias más claras para practicar y corregir.</p></div>
            <ol><li><strong>Observa</strong><span>Revisa tus propios vídeos.</span></li><li><strong>Estudia</strong><span>Consulta en Academy la técnica correcta.</span></li><li><strong>Practica</strong><span>Trabaja lo aprendido entre sesiones.</span></li><li><strong>Comprueba</strong><span>Revisamos tu evolución al volver a entrenar.</span></li></ol>
          </div>}
          <p className="eight-week-disclaimer">La evolución depende de tu frecuencia, continuidad y punto de partida.</p>
          
        </section>
        <section className='audience-fit' aria-labelledby='audience-fit-title'>
          <div className='audience-fit-heading'>
            <p className='eyebrow'>TU PUNTO DE PARTIDA</p>
            <h2 id='audience-fit-title'>¿Cuál es tu punto de partida?</h2>
          </div>
          <div className='audience-fit-grid'>
            <article className='audience-fit-card'><span className='audience-fit-index'>01</span><h3>Empiezas desde cero</h3><p>Aprendes desde los fundamentos, sin experiencia previa y sin competir con el ego de nadie.</p><p className='audience-fit-plan'>En 1:1: <strong>Arsenal</strong></p></article>
            <article className='audience-fit-card'><span className='audience-fit-index'>02</span><h3>Quieres mejorar tu forma física</h3><p>Combinas técnica, coordinación, resistencia y trabajo físico, adaptado a tu nivel.</p><p className='audience-fit-plan'>En 1:1: <strong>Striker</strong></p></article>
            <article className='audience-fit-card'><span className='audience-fit-index'>03</span><h3>Necesitas desconectar del trabajo</h3><p>Una sesión que pide atención y concentración. Sales de la rutina y te centras en otra cosa.</p><p className='audience-fit-plan'>En 1:1: <strong>Arsenal o Striker</strong></p></article>
            <article className='audience-fit-card'><span className='audience-fit-index'>04</span><h3>Buscas entrenar sin presión</h3><p>Un entorno sin presión, con ejercicios adaptados a tu nivel y correcciones durante el entrenamiento.</p><p className='audience-fit-plan'>En 1:1: <strong>Arsenal</strong></p></article>
            <article className='audience-fit-card audience-fit-card--wide'><span className='audience-fit-index'>05</span><h3>Ya tienes experiencia</h3><p>Trabajamos combinaciones, defensa, timing y estrategia. Primero vemos tu nivel y tus objetivos.</p><p className='audience-fit-plan'>En 1:1: <strong>Fight IQ, tras la primera sesión</strong></p></article>
          </div>
          <p className='audience-fit-note'>En formato 1:1, la primera sesión cuesta <strong>35 €</strong> y se descuenta del primer mes si contratas un plan mensual.</p>
        </section>
                <aside className="what-to-bring kit-upsell" aria-label="Equipamiento personal opcional">
          <div className="kit-upsell-heading">
            <p className="eyebrow">EXTRA OPCIONAL · NO NECESARIO PARA EMPEZAR</p>
            <h3>Tu propio equipo. Tu elección.</h3>
            <p>Si quieres tener tu propio material, puedes añadir este kit. Para empezar no necesitas comprar nada: yo llevo el equipo a las sesiones.</p>
          </div>
          <div className="kit-product-layout">
            <div className="kit-product-gallery">
              <div className="kit-product-main-image">
                <img src={kitGloveImages[kitGloveColor]} alt={`Guantes de boxeo Venum ${kitGloveColor === 'black' ? 'negros' : 'azules'}`} loading="lazy" />
              </div>
              <div className="kit-color-picker" role="group" aria-label="Elige el color de los guantes">
                <span className="kit-picker-label">COLOR DE LOS GUANTES</span>
                <button type="button" className={`kit-color-option ${kitGloveColor === 'black' ? 'is-selected' : ''}`} aria-pressed={kitGloveColor === 'black'} onClick={() => setKitGloveColor('black')}><img src={kitGloveImages.black} alt="" /><span>Negro</span></button>
                <button type="button" className={`kit-color-option ${kitGloveColor === 'blue' ? 'is-selected' : ''}`} aria-pressed={kitGloveColor === 'blue'} onClick={() => setKitGloveColor('blue')}><img src={kitGloveImages.blue} alt="" /><span>Azul</span></button>
              </div>
            </div>
            <div className="kit-included">
              <p className="kit-picker-label">EL KIT INCLUYE</p>
              <div className="kit-included-item"><img src="/images/kit/wolon-wraps.webp" alt="Vendas de boxeo naranjas" loading="lazy" /><span><b>02</b> Vendas naranjas</span></div>
              <div className="kit-included-item"><img src="/images/kit/skore-mouthguard.webp" alt="Protector bucal negro con caja" loading="lazy" /><span><b>03</b> Protector bucal</span></div>
              <div className="kit-included-note">Un par de guantes + vendas + protector bucal</div>
            </div>
          </div>
          <div className="kit-upsell-offer">
            <div><strong className="kit-upsell-price">{money(kitInicio.precio)}</strong><span>Pago único · kit completo</span></div>
            <a href={waLink(`Hola, quiero consultar el kit personal de entrenamiento de 65 €. Elijo los guantes de color ${kitGloveColor === 'black' ? 'negro' : 'azul'}.`)} target="_blank" rel="noopener noreferrer">Ver disponibilidad del kit {kitGloveColor === 'black' ? 'negro' : 'azul'} <span aria-hidden="true">↗</span></a>
            <small>Se entrega y se abona en persona, en efectivo.</small>
          </div>
        </aside>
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
        <p className="eyebrow">COACH / COMPETIDOR</p><h2>Experiencia dentro y fuera del ring.</h2>
        <p className="lead founder-intro">Compito en Muay Thai y K1. Esa experiencia se traduce en sesiones adaptadas a tu nivel: fundamentos claros, correcciones técnicas y una progresión con sentido. No necesitas experiencia previa ni objetivos de competición.</p>
        <CredentialGallery items={credentialItems} />
        <div className="founder-human"><figure><img src={image.chenAzotea} alt="Alex, entrenador de Striking Motion Lab" loading="lazy"/><figcaption>Alex · Entrenador</figcaption></figure><figure><img src={image.chenRing} alt="Alex compitiendo en el ring" loading="lazy"/><figcaption>Experiencia en competición · FEKM / WAKO</figcaption></figure></div>
        <div className="founder-human founder-human--portrait"><figure><img src={fotosSesion.competicion[0].src} width={fotosSesion.competicion[0].width} height={fotosSesion.competicion[0].height} alt="Competición: imagen de apoyo visual de la trayectoria deportiva" loading="lazy" decoding="async"/><figcaption>Competición · Trayectoria</figcaption></figure><figure><img src={fotosSesion.competicion[1].src} width={fotosSesion.competicion[1].width} height={fotosSesion.competicion[1].height} alt="Apoyo visual de la experiencia en competición" loading="lazy" decoding="async"/><figcaption>Apoyo visual · Competición</figcaption></figure></div>
        {dossierItems.filter((item) => item.id !== 'metodo' && item.id !== 'resenas').map((item) => <article className="proof-card" key={item.id}><small>{item.label}</small>{item.titulo && <h3>{item.titulo}</h3>}{item.datos?.map(([a, b]) => <p key={a}><b>{a}:</b> {b}</p>)}{item.texto?.map((line, i) => <p key={i}>{line}</p>)}{item.resenas?.map((review, i) => <blockquote key={review.autor || i}>“{typeof review === 'string' ? review : review.texto}”{review.autor && <cite>— {review.autor}</cite>}</blockquote>)}{item.enlace && <a href={item.enlace.href} target="_blank" rel="noopener noreferrer">{item.enlace.label} ↗</a>}</article>)}
        </div>
        <div className="training-experience-booking founder-booking-cta"><div><span className="eyebrow">TU SIGUIENTE PASO</span><h3>{activeService === 'individual' ? 'Empieza con una sesión individual.' : activeService === 'parejas' ? 'Entrenad juntos.' : 'Encuentra un grupo compatible.'}</h3><p>{selectedFormatLabel} · {selectedFrequencyLabel} · {activeService === 'individual' ? 'Primera sesión · 35 € · Sin compromiso de continuidad.' : 'Consulta disponibilidad en tu zona.'}</p></div><a className="primary-cta" href="#reserva">{activeService === 'individual' ? 'Reservar primera sesión' : 'Consultar disponibilidad'} <span aria-hidden="true">↗</span></a></div>
      </Chapter>

      <Threshold from="proof-chen" to="reserva" />
      <Chapter id="reserva" className="spatial-chapter spatial-chapter--booking">
      <div id="reserva-content" className="journey-section content-section booking-section">
        <div className="section-meta"><span>05 / 05</span><span>RESERVA</span></div>
        <p className="eyebrow">{reserva.subtitulo}</p><h2>{reserva.titulo}</h2><p className="lead">{reserva.texto} No necesitas experiencia ni traer material.</p>
        <div className="booking-calendar" aria-label="Disponibilidad y reserva según el formato elegido">
          <div className="booking-calendar-heading"><span className="eyebrow">TU SELECCIÓN</span><h3>{activeService === 'individual' ? 'Entrenamiento 1:1' : activeService === 'parejas' ? 'Entrenamiento en pareja' : 'Grupo reducido'}</h3><p>Formato {selectedFormatLabel} · {selectedFrequencyLabel}. {activeService === 'individual' ? 'Puedes consultar el calendario para reservar tu primera sesión.' : 'La disponibilidad y las condiciones se confirman por WhatsApp para este formato.'}</p><p className='booking-location-hint'>¿Prefieres entrenar cerca de ti? Las sesiones privadas son a domicilio o al aire libre, según tu zona. Los grupos se organizan según la demanda. <a href={waLink('Hola, quiero consultar entrenamiento en mi zona. Estoy en: ')} target='_blank' rel='noopener noreferrer'>Dime dónde estás ↗</a></p></div>
          {activeService === 'individual' ? <><Calendly url={site.calendly} fallbackHref={site.calendlyBase} /><a className="booking-selection-message" href={waLink(`Hola, voy a reservar una sesión inicial 1:1 de 35 €. Mi frecuencia prevista es ${selectedFrequencyLabel}. Quiero que tengas en cuenta esta preferencia para orientarme con el plan.`)} target="_blank" rel="noopener noreferrer">Enviar mi frecuencia por WhatsApp ↗</a></> : <a className="session-booking-cta" href={waLink(`Hola, quiero consultar disponibilidad para ${activeService === 'parejas' ? 'entrenar en pareja' : 'entrenar en grupo reducido'}, ${selectedFrequencyLabel}. ¿Qué opciones hay en mi zona?`)} target="_blank" rel="noopener noreferrer">Consultar disponibilidad por WhatsApp <span aria-hidden="true">↗</span></a>}
        </div>
        <div className="booking-grid booking-grid--secondary"><article><h3>¿No encuentras un horario que te encaje?</h3><p>Escríbeme y buscamos una alternativa. También puedo orientarte si todavía no sabes qué modalidad elegir.</p><a className="secondary-cta" href={waLink(`Hola, he consultado disponibilidad para formato ${selectedFormatLabel}, ${selectedFrequencyLabel}, pero no encuentro un horario que me encaje. ¿Podemos buscar una alternativa?`)} target="_blank" rel="noopener noreferrer">Consultar otro horario por WhatsApp ↗</a></article></div>
        <h3 className="subsection-title">Antes, durante y después</h3><ol className="booking-steps">{reserva.despues.map((item, i) => <li key={i}>{item}</li>)}</ol>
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

