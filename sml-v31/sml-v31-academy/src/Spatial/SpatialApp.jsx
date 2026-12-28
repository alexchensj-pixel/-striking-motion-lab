import React, { useEffect, useRef, useState } from 'react';
import {
  site, hero, chapterById,
  dossierItems, reserva, faq, empresas, cierre, waLink
} from '../Data/Content.js';
import { image, eci, entrenamientoMedia, fotosSesion } from '../Data/Media.js';
import { existingPlans, kitInicio, packs } from '../Data/Programs.js';
import { barrioDelEnlace, grupoDelEnlace } from '../Data/gruposApi.js';
import { plazaDelEnlace } from '../Data/misPlazas.js';
import { contarVisita } from '../Data/visita.js';
import { RUTAS } from '../Data/Legal.js';
import CredentialGallery from './CredentialGallery.jsx';
import Calendly from '../Experience/Reserva/Calendly.jsx';
import GruposAbiertos from '../Experience/Slot/GruposAbiertos.jsx';
import './styles.css';
import './mobile-header-refinement.css';
import './inline-group-map.css';
import './training-step-visuals.css';
import './mobile-refinement.css';
import { trainingStepVisual } from './trainingVisuals.js';
import Comparacion from './Comparacion.jsx';
import PlanDeck from './PlanDeck.jsx';
import SpatialBoundary from './SpatialBoundary.jsx';
import './plan-deck.css';
import './arreglos.css';
import '../Experience/Slot/grupos-abiertos.css';

// Lo que no hace falta para leer ni para reservar se descarga después: el fondo 3D y el mapa de grupos.
const LegacyWorld = React.lazy(() => import('./LegacyWorld.jsx'));
const GrupoFinder = React.lazy(() => import('../Experience/Slot/GrupoFinder.jsx'));
const OtraHora = React.lazy(() => import('../Experience/Reserva/OtraHora.jsx'));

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

// Capítulos y tramos entre capítulos. El 3D, cuando llega, sigue el scroll por estas marcas (seguimientoScroll.js).
const Chapter = ({ id, className = '', children }) => <section id={id} data-chapter={id} data-scene={id} className={`chapter ${className}`} style={{ height: `${chapterById[id].vh}vh` }}><div className="stage">{children}</div></section>;
const Threshold = ({ from, to }) => <div className="threshold" data-threshold={`${from}>${to}`} aria-hidden="true" />;
// Las tres modalidades van siempre en la página (así Google también lee parejas y grupos); solo se ve la elegida.
const Modalidad = ({ activa, children }) => (activa ? children : <div hidden>{children}</div>);

const navItems = [
  ['inicio', 'Inicio'], ['ocho-semanas', '8 semanas'],
  ['entrenamiento', 'Precios'], ['alex', 'Sobre Alex'], ['reserva', 'Reservar'],
  ['empresas', 'Empresas'],
];
const chapterTarget = { inicio: 'entrada', 'ocho-semanas': 'ocho-semanas', entrenamiento: 'entrenamiento', alex: 'proof-chen', reserva: 'reserva', empresas: 'empresas' };
const activeNavForChapter = { entrada: 'inicio', 'proof-chen': 'alex', reserva: 'reserva' };
// «8 semanas»: el cambio que busca quien empieza, etapa a etapa, con una foto real y su encuadre (foco).
const etapas = [
  { semanas: '1–2', foto: '/images/IMG_4695.webp', foco: '50% 8%', titulo: 'Atreverse a empezar', texto: 'Los primeros entrenamientos pueden sentirse extraños. No conoces los movimientos, te cuesta coordinarte y quizá piensas que no se te da bien. Poco a poco empiezas a entender tu cuerpo, ganar soltura y perder el miedo a equivocarte.' },
  { semanas: '3–4', foto: '/IMG_3476.webp', foco: '50% 19%', titulo: 'Empezar a notar el cambio', texto: 'Los movimientos empiezan a salirte con más naturalidad. Ya no tienes que pensar en cada detalle. Ganas coordinación, resistencia y confianza. Empiezas a notar que aquello que al principio parecía imposible ahora te sale.' },
  { semanas: '5–6', foto: '/images/IMG_4698.webp', foco: '50% 57%', titulo: 'Sentirte más seguro', texto: 'Aprendes a defenderte, controlar las distancias y responder con criterio. Tu cuerpo se mueve mejor, tu técnica tiene más sentido y empiezas a sentir que tienes recursos que antes no tenías.' },
  { semanas: '7–8', foto: '/images/IMG_4697.webp', foco: '50% 66%', titulo: 'Mirar atrás y\u00a0reconocer tu\u00a0progreso', texto: 'Lo que antes te resultaba extraño empieza a formar parte de ti. Tienes una base técnica, entiendes mejor el entrenamiento y, sobre todo, puedes comparar tu primer día con lo que eres capaz de hacer ahora.' },
];
// Detalle técnico según los días que entrena (bloque opcional). Sesiones = días × 8; el plan y su precio salen de Programs.js.
const tecnicaPorDias = {
  1: {
    resultado: 'Te llevas una base bien hecha: guardia, golpes rectos, pies y bloqueos.',
    fases: [
      'Te colocas, te cubres y das tus primeros golpes con buena técnica.',
      'Golpeas con más seguridad y empiezas a mover los pies.',
      'Bloqueas y te apartas con pasos sencillos, siempre en ejercicios guiados.',
      'Unes golpes, pies y defensa en combinaciones cortas que controlas.',
    ],
  },
  2: {
    resultado: 'Lo que aprendes en una sesión lo fijas en la siguiente, antes de que se te olvide.',
    fases: [
      'Te colocas, te cubres y das tus primeros golpes con buena técnica.',
      'Unes puños, patadas y pies. La fuerza sale de la cadera, no solo del brazo.',
      'Bloqueas, esquivas y respondes en ejercicios guiados.',
      'Ataque, defensa y pies en la misma combinación, sin pararte a pensar cada paso.',
    ],
  },
  3: {
    resultado: 'El ritmo más rápido: más repeticiones y primeras nociones de táctica.',
    fases: [
      'Guardia, protección y golpes rectos con más repeticiones desde el principio.',
      'Combinas puños y patadas con la fuerza de la cadera.',
      'Alternas bloqueos, esquivas y contraataques guiados.',
      'Secuencias completas: cuándo entrar, cuándo salir y con qué golpe.',
    ],
  },
};
// Información que se abre solo si interesa: el recorrido hasta reservar no obliga a pasar por ella.
function Opcional({ titulo, texto, children, ...rest }) {
  return <details className="opcional" {...rest}><summary><span><strong>{titulo}</strong><small>{texto}</small></span><i aria-hidden="true" /></summary><div className="opcional__contenido">{children}</div></details>;
}
const resenasItem = dossierItems.find((item) => item.id === 'resenas');
function Dossier({ item }) {
  return <article className="proof-card"><small>{item.label}</small>{item.titulo && <h3>{item.titulo}</h3>}{item.datos?.map(([a, b]) => <p key={a}><b>{a}:</b> {b}</p>)}{item.texto?.map((line, i) => <p key={i}>{line}</p>)}{item.resenas?.map((review, i) => <blockquote key={review.autor || i}>“{typeof review === 'string' ? review : review.texto}”{review.autor && <cite>— {review.autor}</cite>}</blockquote>)}{item.enlace && <a href={item.enlace.href} target="_blank" rel="noopener noreferrer">{item.enlace.label} ↗︎</a>}</article>;
}
const abrirOpcional = (id) => {
  const nodo = document.getElementById(id);
  const bloque = nodo?.closest('details.opcional') || nodo?.querySelector(':scope > details[data-principal]');
  if (bloque) bloque.open = true;
};

const spatialHeroTitle = ['Aprende Muay\u00a0Thai', 'en 8 semanas.']; // espacio fijo: «Muay Thai» no se parte
const spatialHeroContext = 'Observación técnica, análisis individual y entrenamiento adaptado a tu nivel y tus objetivos. Aprende a moverte, golpear y defenderte con criterio.';
const spatialEvaluationText = 'No es una clase de prueba: es una sesión privada para analizar tu punto de partida, observar cómo te mueves y definir qué necesitas trabajar.';
const credentialItems = [
  { id: 'wako', src: image.credencialWako, width: 900, height: 826, alt: 'Certificado oficial WAKO a nombre de CHEN HAN: 3.º puesto en K1, categoría -57 kg, en los I Juegos de Combate 2025 · Copa de España, club GK1 Team Trust Fitness Center', caption: 'Resultado oficial de la WAKO, a mi nombre: Chen Han', eyebrow: 'RESULTADO DE COMPETICIÓN', stat: '3.º', detail: 'K1 · −57 KG', note: 'Juegos de Combate 2025 · Copa de España' },
  { id: 'fekm', src: image.credencialFekm, width: 900, height: 683, alt: 'Licencia federativa FEKM a nombre de CHEN HAN para Kickboxing y Muay Thai, con el Consejo Superior de Deportes y el club GK-1 Team Carabanchel', caption: 'Licencia federativa, a mi nombre: Chen Han', eyebrow: 'ACREDITACIÓN FEDERATIVA', stat: 'FEKM', detail: 'KICKBOXING + MUAY THAI', note: 'Licencia federativa · Consejo Superior de Deportes' },
];
const SessionPhoto = ({ photo, alt, caption, framing = 'portrait' }) => <figure className={`service-media service-media--portrait ${framing === 'wide' ? 'service-media--wide' : ''}`}><img src={photo.src} width={photo.width} height={photo.height} alt={alt} loading="eager" decoding="async"/><figcaption>{caption}</figcaption></figure>;

const money = (value) => `${Number(value).toLocaleString('es-ES', { maximumFractionDigits: 2 })}\u00a0€`;
// El mismo botón en toda la página: siempre dice lo mismo y siempre lleva al calendario.
const RESERVAR = `Reserva tu primera sesión · ${money(existingPlans.find((plan) => plan.id === '1-1').precio)}`;

const monthlyPlanCopy = {
  arsenal: {
    descriptor: 'FUNDAMENTOS',
    identity: 'Empiezas con evaluación y análisis en vídeo para orientar qué corregir en tus siguientes sesiones.',
    intro: 'INCLUYE',
    highlights: ['Vemos de dónde partes y por dónde empezar.', 'Te grabo y ves qué corregir y cómo practicarlo.', 'Comba de entrenamiento de boxeo.'],
    cta: 'Empezar con Arsenal',
  },
  striker: {
    descriptor: 'DESARROLLO',
    identity: 'Añade planificación personalizada y una biblioteca de ejercicios para dar continuidad al trabajo entre sesiones.',
    intro: 'TODO ARSENAL +',
    highlights: ['Cada sesión, planificada según lo que necesitas.', 'Elegidos para ti, para practicar entre sesiones.', 'Trabajo específico para lo que quieres conseguir.'],
    cta: 'Empezar con Striker',
    popular: true,
  },
  'fight-iq': {
    descriptor: 'DOMINIO',
    identity: 'Para desarrollar estrategia, estilo y preparación específica de combate con seguimiento técnico.',
    intro: 'TODO STRIKER +',
    highlights: ['Trabajo específico si quieres competir.', 'Leer al rival, elegir el momento y responder.', 'Tu forma de pelear y sparring supervisado, a tu nivel. No es obligatorio para empezar.'],
    cta: 'Empezar con Fight IQ',
  },
};

const planComparisonRows = [
  { label: 'Técnica y vídeo', arsenal: 'Evaluación + análisis en vídeo', striker: 'Incluido', fightIq: 'Incluido' },
  { label: 'Personalización', arsenal: '—', striker: 'Plan + biblioteca + objetivos', fightIq: 'Incluida' },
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
  const [apuntando, setApuntando] = useState(null); // el sitio del grupo abierto con el formulario desplegado en la tarjeta
  const [plazaPedida, setPlazaPedida] = useState(null); // la llave de su plaza, si llega con el enlace de su calendario
  const [grupoPedido, setGrupoPedido] = useState(null); // barrio, día y hora de un enlace compartido
  const [personas, setPersonas] = useState(1); // para cuántos es la reserva del calendario
  const [barrioReserva, setBarrioReserva] = useState(''); // el barrio que ya ha elegido en el buscador
  const [buscaHora, setBuscaHora] = useState(false); // «¿No encuentras un horario que te encaje?», abierto
  const [horaReserva, setHoraReserva] = useState(null); // { iso } de la hora que ha tocado ahí
  const [planElegido, setPlanElegido] = useState(null); // el plan mensual con el que se llega al calendario
  const [activeService, setActiveService] = useState('individual');
  const [kitGloveColor, setKitGloveColor] = useState('black');
  const [packElegido, setPackElegido] = useState(null); // sin elegir: el de la modalidad que se está mirando
  const kitGloveImages = { black: '/images/kit/venum-black.webp', blue: '/images/kit/venum-blue.webp' };
  const [reservaALaVista, setReservaALaVista] = useState(true);
  const [worldReady, setWorldReady] = useState(false);
  const [trainingStepIndex, setTrainingStepIndex] = useState(1);
  const trainingTrackRef = useRef(null);
  const [diasSemana, setDiasSemana] = useState(2);
  const goToTrainingStep = (index) => {
    const track = trainingTrackRef.current;
    const card = track?.children?.[index];
    if (!track || !card) return;
    setTrainingStepIndex(index);
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  };

  useEffect(() => contarVisita({ precios: '.comparar', calendario: '#calendario' }), []);

  // El 3D del fondo empieza cuando la página ya ha cargado y el teléfono está libre: primero se lee y se puede reservar.
  useEffect(() => {
    let turno;
    const libre = window.requestIdleCallback || ((hacer) => window.setTimeout(hacer, 300));
    const empezar = () => { turno = libre(() => setWorldReady(true), { timeout: 1500 }); };
    if (document.readyState === 'complete') empezar();
    else window.addEventListener('load', empezar, { once: true });
    return () => { window.removeEventListener('load', empezar); (window.cancelIdleCallback || window.clearTimeout)(turno); };
  }, []);

  useEffect(() => {
    const ids = navItems.map(([id]) => id);
    const nodes = ids.map((id) => document.getElementById(chapterTarget[id] || id)).filter(Boolean);
    if (!('IntersectionObserver' in window)) return undefined;
    // Con dos secciones a la vista manda la última que ha entrado, no la que avisa más tarde.
    const enPantalla = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? enPantalla.add(entry.target) : enPantalla.delete(entry.target)));
      const actual = nodes.filter((node) => enPantalla.has(node)).pop();
      if (actual) setActive(activeNavForChapter[actual.id] || actual.id);
    }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, .15, .35, .6] });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // El botón flotante sobra cuando ya se ve otro de reservar, la comparación, los horarios (el calendario o los grupos), los packs o el bloque de empresas.
    const nodos = ['.hero-actions', '.semanas-cierre .primary-cta', '.comparar', '.session-booking-cta', '.founder-booking-cta', '#calendario', '.booking-grid--secondary', '#grupos-abiertos', '#packs', '#empresas'].map((s) => document.querySelector(s)).filter(Boolean);
    if (!('IntersectionObserver' in window)) { setReservaALaVista(false); return undefined; }
    const enPantalla = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? enPantalla.add(entry.target) : enPantalla.delete(entry.target)));
      setReservaALaVista(enPantalla.size > 0);
    });
    nodos.forEach((nodo) => observer.observe(nodo));
    return () => observer.disconnect();
  }, [activeService]); // la lista de grupos se vuelve a poner en la página al cambiar de modalidad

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

  // El menú del móvil también se cierra tocando fuera o con Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const cerrar = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !e.target.closest('.topbar'))) setMenuOpen(false); };
    window.addEventListener('pointerdown', cerrar);
    window.addEventListener('keydown', cerrar);
    return () => { window.removeEventListener('pointerdown', cerrar); window.removeEventListener('keydown', cerrar); };
  }, [menuOpen]);

  const go = (id) => {
    abrirOpcional(id);
    setActive(id);
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent('sml:navigate', { detail: { id } }));
    requestAnimationFrame(() => {
      const target = document.getElementById(chapterTarget[id] || id);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  const bajarA = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  // Todos los botones de reservar llevan al calendario propio, con lo que pone el botón ya marcado: la sesión suelta, dos personas o un plan.
  const irAlCalendario = (event, { dos = false, plan = null, barrio = '' } = {}) => {
    event?.preventDefault();
    setPersonas(dos ? 2 : 1);
    setPlanElegido(plan);
    if (barrio) setBarrioReserva(barrio);
    bajarA('calendario');
  };
  // El botón flotante, a los horarios de lo que se está mirando. En 1:1 no cambia nada de lo que ya se haya elegido abajo.
  const verHorarios = () => {
    if (activeService === 'grupos') bajarA('grupos-abiertos');
    else if (activeService === 'parejas') irAlCalendario(null, { dos: true });
    else bajarA('calendario');
  };
  const verPlanes = (event) => {
    event.preventDefault();
    setActiveService('individual');
    requestAnimationFrame(() => {
      abrirOpcional('planes-mensuales');
      document.getElementById('planes-mensuales')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  // Llegada con enlace directo (/#calendario desde /metodo, /#empresas…): abre el bloque si hace falta y baja hasta él.
  // Desde el calendario del móvil (/?plaza=…) se abre la plaza que esa persona tiene; con un grupo compartido (/?grupo=…), el buscador en ese barrio.
  useEffect(() => {
    document.documentElement.dataset.lista = 'si';
    const plaza = plazaDelEnlace();
    const grupo = grupoDelEnlace();
    const barrio = barrioDelEnlace();
    if (barrio) setBarrioReserva(barrio);
    if (plaza || grupo) setActiveService('grupos');
    if (plaza) setPlazaPedida(plaza);
    else if (grupo) { setGrupoPedido(grupo); setShowGroupFinder(true); }
    const pedido = plaza || grupo ? 'grupos' : window.location.hash.slice(1);
    const id = ['individual', 'parejas', 'grupos'].includes(pedido) ? 'entrenamiento' : pedido;
    if (!id || !document.getElementById(id)) return undefined;
    abrirOpcional(id);
    // De un salto (sin recorrer toda la página) y repetido mientras cargan las imágenes, hasta que la persona toque algo.
    let quieto = true;
    const parar = () => { quieto = false; };
    const gestos = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    gestos.forEach((gesto) => window.addEventListener(gesto, parar, { passive: true }));
    const ir = () => {
      const nodo = (plaza && document.getElementById('grupos-abiertos')) || (grupo && (document.querySelector('#buscar-grupo .gf__panel') || document.getElementById('buscar-grupo'))) || document.getElementById(id);
      if (quieto) (nodo?.querySelector(':scope > details[data-principal]') || nodo)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const tiempos = [0, 250, 700, 1500].map((ms) => window.setTimeout(ir, ms));
    return () => { tiempos.forEach(window.clearTimeout); gestos.forEach((gesto) => window.removeEventListener(gesto, parar)); };
  }, []);
  const formatPlans = existingPlans.filter((plan) => plan.tipo === 'formato');
  const monthlyPlans = existingPlans.filter((plan) => plan.tipo === 'mensual');
  const planDias = monthlyPlans.find((plan) => plan.sesionesSemana === diasSemana);
  const planUnDia = monthlyPlans.find((plan) => plan.sesionesSemana === 1);
  const individualFormat = formatPlans.find((plan) => plan.id === '1-1');
  const coupleFormat = formatPlans.find((plan) => plan.id === 'duo');
  const groupFormat = formatPlans.find((plan) => plan.id === 'grupo');
  const pack = packElegido === 'kit' ? null : packs.find((p) => p.id === packElegido) || packs.find((p) => (p.formato === 'grupo') === (activeService === 'grupos'));
  const guantes = kitGloveColor === 'black' ? 'negro' : 'azul';
  // De la comparación a un formato: se abre el suyo y se baja hasta él; en grupos, hasta los que hay abiertos.
  const verFormato = (event, id) => {
    event.preventDefault();
    chooseService(id);
    requestAnimationFrame(() => bajarA(id === 'grupos' ? 'grupos-abiertos' : 'service-pricing-panel'));
  };
  const chooseService = (id) => {
    setActiveService(id);
    if (id === 'individual') setPersonas(1); // quien venía de mirar «Parejas» vuelve a reservar para uno
    window.history.replaceState(null, '', `#${id}`);
  };

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    {worldReady ? <React.Suspense fallback={<div className="world" aria-hidden="true" />}><SpatialBoundary fallback={<div className="world-fallback" aria-hidden="true" />}><LegacyWorld /></SpatialBoundary></React.Suspense> : <div className="world" aria-hidden="true" />}
    <div className="grain" aria-hidden="true" />
    <header className="topbar">
      <a className="brand" href="#inicio" onClick={(e) => { e.preventDefault(); go('inicio'); }} aria-label="Striking Motion Lab, inicio">
        <span className="brand-mark">S<span>/</span>ML</span>
        <span className="brand-caption">STRIKING MOTION LAB<br/>MADRID</span>
      </a>
      <a className="topbar-booking" href="#reserva" onClick={(e) => { e.preventDefault(); go('reserva'); }} aria-label="Ir a reservas">RESERVAR <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M12 5l7 7-7 7" /></svg></a>
      <button className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-controls="site-navigation" aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}><span/><span/></button>
      <nav id="site-navigation" className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Navegación principal">
        {navItems.map(([id, label]) => <button key={id} type="button" aria-current={active === id ? 'location' : undefined} onClick={() => go(id)}>{label}</button>)}
        <a className="nav-metodo" href="/metodo/">Método ↗︎</a><a href="/academia/">Academia ↗︎</a><a href="/mi-sml">Mi SML ↗︎</a>
      </nav>
      <a className="top-index" href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WHATSAPP {site.whatsappVisible}</a>
    </header>

    {!reservaALaVista && !showGroupFinder && !apuntando && <button className="quick-booking" type="button" onClick={verHorarios}><span>VER HORARIOS</span><span aria-hidden="true">↗︎</span></button>}
    <main id="contenido">
      <>
      <Chapter id="entrada" className="spatial-chapter spatial-chapter--entry">
        <div id="inicio" className="hero journey-section">
        <div className="hero-spatial-layout">
          <div className="hero-spatial-copy">
            <p className="hero-overline">{hero.kicker}</p>
            <h1>{spatialHeroTitle.map((line, i) => <React.Fragment key={line}>{line}{i < spatialHeroTitle.length - 1 && <br/>}</React.Fragment>)}</h1>
            <p className="hero-subtitle">{hero.subtitulo}</p>
            <p className="hero-context">{hero.entrada}</p>
            <div className="hero-start-note">{hero.sinExperiencia}</div>
            <div className="hero-actions hero-actions--editorial">
              <a className="primary-cta" href="#calendario" onClick={irAlCalendario}><span>{RESERVAR}</span><svg className="hero-cta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
            </div>
            <p className="hero-cta-note">{hero.notaReserva}</p>
            <a className="hero-resena" href={site.maps} target="_blank" rel="noopener noreferrer" aria-label="Reseña de Juan Vara en Google. Ver todas las reseñas"><q>El mejor entrenador que he tenido. Se adapta a todos los niveles.</q><small>Juan Vara · Ver reseñas en Google</small></a>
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
            <div className="hero-quicklinks"><button type="button" onClick={() => { chooseService('grupos'); go('entrenamiento'); }}>Grupos desde 55 €/mes</button><button type="button" onClick={() => go('empresas')}>Empresas y eventos</button></div>
            <div className="hero-method-discovery"><a className="hero-method-link" href="/metodo/"><span className="hero-method-copy"><strong>DESCUBRE CÓMO ENTRENAMOS</strong><small>El método detrás de cada sesión</small></span><span className="hero-method-arrow" aria-hidden="true">→</span></a></div>
          </aside>
        </div>
        <div className="scroll-cue">DESLIZA PARA EXPLORAR ↓</div>
        </div>
      </Chapter>
      <Chapter id="slot" className="spatial-chapter spatial-chapter--pricing">
      <div id="ocho-semanas" className="journey-section content-section semanas-section">
        <p className="eyebrow">PROGRAMA DE 8 SEMANAS</p>
        <div className="semanas-inicio">
          <h2>En 8{'\u00a0'}semanas puedes dejar de sentirte un principiante. <span>Y empezar a{'\u00a0'}sentirte capaz.</span></h2>
          <div className="semanas-texto">
            <p>Quizá llevas tiempo pensando en probar Muay{'\u00a0'}Thai, pero nunca encuentras el momento. Puede que te intimide no tener experiencia, que te preocupe hacer el ridículo o que simplemente no sepas por dónde empezar.</p>
            <p><strong>Es normal.</strong> Nadie nace sabiendo golpear, defenderse ni moverse como alguien que entrena.</p>
            <p>Por eso he creado un programa de 8{'\u00a0'}semanas para que empieces desde cero, sin presión y sin tener que demostrar nada a nadie.</p>
            <p className="semanas-lema"><span>No vienes a competir con los demás.</span> <span>Vienes a descubrir de lo que eres capaz.</span></p>
          </div>
        </div>
        <h3 className="semanas-titulo">Tu cambio empieza mucho antes de dominar una técnica.</h3>
        <ol className="semanas-fases">
          {etapas.map((etapa, i) => <li key={etapa.semanas}><img src={etapa.foto} style={{ objectPosition: etapa.foco }} alt="" loading="lazy" decoding="async" /><div><span>SEMANAS {etapa.semanas}</span><h4>{etapa.titulo}</h4><p>{etapa.texto}</p><p className="semanas-logro"><b>Al acabar la semana {etapa.semanas.at(-1)}</b>{tecnicaPorDias[1].fases[i]}</p></div></li>)}
        </ol>
        <p className="semanas-nota">Es una guía con una sesión por semana: adapto el ritmo a tu punto de partida y a cómo avances.</p>
        <div className="semanas-sentido">
          <div className="semanas-texto">
            <h3 className="semanas-titulo">No se trata solamente de aprender Muay{'\u00a0'}Thai.</h3>
            <p>Se trata de recuperar la motivación, salir de la rutina, superar tus propios límites y tener algo de lo que sentirte orgulloso.</p>
            <p>De llegar a entrenar sin saber muy bien qué haces y terminar disfrutando de algo que antes ni siquiera te atrevías a probar.</p>
          </div>
          <div className="semanas-texto semanas-sin">
            <p><strong>No necesitas estar en forma para empezar.</strong> <strong>No necesitas experiencia.</strong> <strong>Tampoco necesitas tener confianza: <span>puedes venir precisamente a construirla.</span></strong></p>
            <p>Yo me encargo de adaptar el entrenamiento a tu punto de partida, corregirte y acompañarte durante el proceso.</p>
          </div>
        </div>
        <div className="semanas-cierre">
          <p className="semanas-dame">Dame 8{'\u00a0'}semanas. <span>Empezamos desde donde estés.</span></p>
          <ul className="semanas-incluye" aria-label="Qué incluyen las 8 semanas">
            <li><strong>8 sesiones de 60 minutos</strong>, una por semana.</li>
            <li><strong>Tú y yo solos</strong>, en tu zona de Madrid. O <strong>en grupo</strong>, de 4 personas como mucho.</li>
            <li><strong>Un objetivo en cada etapa</strong>, para que sepas qué toca y qué has conseguido.</li>
            <li><strong>Tus vídeos de cada clase.</strong> Al final comparas el primer día con el último.</li>
            <li><strong>Todo el material</strong>: lo llevo yo.</li>
          </ul>
          <div className="semanas-compra">
            <dl className="semanas-precio">
              <div><dt>Individual</dt><dd><b>{money(planUnDia.precio * 2)}</b>2 meses de {money(planUnDia.precio)}</dd></div>
              <div><dt>En grupo</dt><dd><b>{money(groupFormat.alMes[0] * 2)}</b>2 meses de {money(groupFormat.alMes[0])}</dd></div>
            </dl>
            <a className="primary-cta" href="#calendario" onClick={irAlCalendario}><span>{RESERVAR}</span></a>
            <p className="semanas-nota">Empiezas con una sesión individual. Si sigues con el plan individual, esos 35{'\u00a0'}€ cuentan: te los descuento del primer mes. Pagas mes a mes y paras cuando quieras.</p>
          </div>
          <blockquote>“Nunca había entrenado artes marciales, y he dado con él dos clases y es una pasada todo lo que he aprendido en solo dos días […] si tienes dudas, no lo pienses y apúntate, te encantará”<cite>María Fernández García · Reseña en Google</cite></blockquote>
        </div>
        <Opcional titulo="Qué entrenamos en cada etapa" texto="Según vengas 1, 2 o 3 días por semana · sesiones y plan">
          <p className="semanas-pregunta" id="semanas-pregunta">¿Cuántos días puedes entrenar por semana?</p>
          <div className="semanas-dias" role="group" aria-labelledby="semanas-pregunta">
            {[1, 2, 3].map((dias) => <button key={dias} type="button" aria-pressed={diasSemana === dias} onClick={() => setDiasSemana(dias)}><strong>{dias} {dias === 1 ? 'día' : 'días'}</strong><small>{dias * 8} sesiones</small></button>)}
          </div>
          <p className="semanas-resultado" aria-live="polite">{tecnicaPorDias[diasSemana].resultado}</p>
          <ul className="semanas-tecnica">
            {tecnicaPorDias[diasSemana].fases.map((texto, i) => <li key={etapas[i].semanas}><b>Semanas {etapas[i].semanas}</b>{texto}</li>)}
          </ul>
          {planDias && <a className="semanas-plan" href="#planes-mensuales" onClick={verPlanes}>Ver el plan de {diasSemana} {diasSemana === 1 ? 'día' : 'días'}: {planDias.nombre}, {money(planDias.precio)}/mes</a>}
        </Opcional>
      </div>
      <div id="entrenamiento" className="journey-section content-section pricing-section">
        <div className="pricing-format-chooser">
          <div className="pricing-format-intro"><span className="eyebrow">ELIGE TU FORMATO</span><h3>¿Cómo quieres entrenar?</h3><p>Tres formas de empezar. En todas llevo yo el material y no hay permanencia.</p></div>
          <Comparacion onReservar={irAlCalendario} onGrupos={(event) => verFormato(event, 'grupos')} onPlanes={verPlanes} onParejas={(event) => verFormato(event, 'parejas')} />
          <p className="pricing-dentro">Mira cada uno por dentro</p>
          <nav className="pricing-tabs pricing-format-cards" role="tablist" aria-label="Tipo de entrenamiento">
            <button type="button" id="tab-individual" role="tab" aria-selected={activeService === 'individual'} aria-controls="service-pricing-panel" className={`pricing-tab pricing-format-card ${activeService === 'individual' ? 'is-active' : ''}`} onClick={() => chooseService('individual')}>
              <span className="pricing-format-image"><img src={fotosSesion.individual[0].src} width={fotosSesion.individual[0].width} height={fotosSesion.individual[0].height} alt="" loading="lazy"/></span><span className="pricing-format-copy"><strong>1:1</strong><small>Corrección y plan individual</small></span>
            </button>
            <button type="button" id="tab-parejas" role="tab" aria-selected={activeService === 'parejas'} aria-controls="service-pricing-panel" className={`pricing-tab pricing-format-card ${activeService === 'parejas' ? 'is-active' : ''}`} onClick={() => chooseService('parejas')}>
              <span className="pricing-format-image"><img src={fotosSesion.parejas[0].src} width={fotosSesion.parejas[0].width} height={fotosSesion.parejas[0].height} alt="" loading="lazy"/></span><span className="pricing-format-copy"><strong>Parejas</strong><small>Compartid sesión y ritmo</small></span>
            </button>
            <button type="button" id="tab-grupos" role="tab" aria-selected={activeService === 'grupos'} aria-controls="service-pricing-panel" className={`pricing-tab pricing-format-card ${activeService === 'grupos' ? 'is-active' : ''}`} onClick={() => chooseService('grupos')}>
              <span className="pricing-format-image"><img src="/Grupo_parejas_poster.jpg" width="512" height="508" alt="" loading="lazy"/></span><span className="pricing-format-copy"><strong>Grupos reducidos</strong><small>Con más gente · máx.{'\u00a0'}4</small></span>
            </button>
          </nav>
        </div>
        <div id="service-pricing-panel" className="pricing-tab-panel" role="tabpanel" aria-labelledby={`tab-${activeService}`}>
          <Modalidad activa={activeService === 'individual'}>
            <div className="format-detail-media"><img src={fotosSesion.individual[0].src} width={fotosSesion.individual[0].width} height={fotosSesion.individual[0].height} alt="Sesión individual al aire libre: el alumno golpea las manoplas que sujeta el entrenador" loading="lazy"/><span>SESIÓN INDIVIDUAL · ATENCIÓN PERSONALIZADA</span></div>
            <div id="session-suelta" className="single-session-card">
              <div className="session-card-heading">
                <small>SESIÓN INDIVIDUAL · 60 MIN</small>
                <h3>Sesión suelta 1:1</h3>
                <p>{individualFormat.texto}</p>
              </div>
              <div className="session-benefits" aria-label="Qué trabajaremos en la sesión">
                <div className="session-benefit"><span className="session-benefit-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="1.5"/><path d="M23 9 28 4"/></svg></span><span>Conoce<br/>tu nivel</span></div>
                <div className="session-benefit"><span className="session-benefit-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M18 3 7 18h8l-1 11 11-16h-8l1-10Z"/></svg></span><span>Trabaja tu<br/>técnica</span></div>
                <div className="session-benefit"><span className="session-benefit-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M5 27V18h5v9M14 27V11h5v16M23 27V4h5v23"/></svg></span><span>Identifica qué<br/>mejorar</span></div>
              </div>
              <div className="session-purchase-row">
                <div className="session-price-wrap"><strong>{money(individualFormat.precio)}</strong><span>/ sesión</span></div>
                <a className="session-booking-cta" href="#calendario" onClick={irAlCalendario}>{RESERVAR} <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
              </div>
              <div className="session-credit-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a.6.6 0 0 1 0 .8Z"/><circle cx="8" cy="9" r="1.2"/></svg><p>Si después contratas un plan mensual, <strong>descontaré estos 35 €</strong> del primer mes.</p></div>
              <p className="format-risk-note">60 min · Sin plan mensual ni permanencia · cambios con 24 h de antelación.</p>
            </div>
            <Opcional titulo="Ver los planes mensuales" texto="Arsenal, Striker y Fight IQ · desde 110 €/mes">
            <div id="planes-mensuales" className="plan-cards-heading">
              <div><p className="eyebrow">PLANES MENSUALES · 1:1</p><h3 className="subsection-title">Elige tu plan de entrenamiento.</h3></div>
              <p>Sesión suelta: 35 €. Planes mensuales desde 110 €/mes. Cada plan añade frecuencia y trabajo específico.</p>
            </div>
            <div className="monthly-plans-deck"><PlanDeck className="training-grid monthly-grid plan-grid">
              {monthlyPlans.map((plan) => {
                const card = monthlyPlanCopy[plan.id];
                const monthlySessions = plan.sesionesSemana * 4;
                const perSession = (plan.precio / monthlySessions).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                return <article className={`training-card monthly-card plan-card plan-card-${plan.id} ${card.popular ? 'is-popular' : ''}`} key={plan.id}>
                  <div className="plan-card-top"><span>{card.descriptor}</span>{card.popular && <strong className="plan-popular-badge">MÁS POPULAR</strong>}</div>
                  <h3>{plan.nombre}</h3>
                  <p className="plan-card-identity">{card.identity}</p>
                  <div className="plan-skill-panel">
                    <div className="plan-skill-visual"><span className="plan-skill-emblem">{plan.id === 'arsenal' ? 'A' : plan.id === 'striker' ? 'S' : 'IQ'}</span><span className="plan-skill-rank">{plan.id === 'arsenal' ? 'RANGO 01' : plan.id === 'striker' ? 'RANGO 02' : 'RANGO 03'}</span><span className="plan-skill-xp">RUTA DE DESARROLLO</span></div>
                    <div className="plan-skill-stats">
                      {(plan.id === 'arsenal' ? [['TÉCNICA',2],['ANÁLISIS',1],['PLANIFICACIÓN',0],['TÁCTICA',0]] : plan.id === 'striker' ? [['TÉCNICA',3],['ANÁLISIS',3],['PLANIFICACIÓN',3],['TÁCTICA',1]] : [['TÉCNICA',4],['ANÁLISIS',4],['PLANIFICACIÓN',4],['TÁCTICA',4]]).map(([label,level]) => <div className="plan-stat" key={label}><span>{label}</span><div className="plan-stat-bars" aria-label={`${label}: ${level} de 4 segmentos`}>{[1,2,3,4].map((n) => <i key={n} data-filled={n <= level} />)}</div></div>)}
                    </div>
                  </div>
                  <div className="plan-card-price"><strong>{money(plan.precio)}</strong><span>/ mes</span></div>
                  <p className="plan-card-per-session">{perSession} € / sesión</p>
                  <p className="plan-card-frequency">{plan.sesionesSemana} {plan.sesionesSemana === 1 ? 'sesión' : 'sesiones'} / semana <span>·</span> 60 min</p>
                  <div className="plan-card-content">
                    <p className="plan-card-intro"><span>{card.intro}</span><span className="plan-feature-count">{card.highlights.length} HABILIDADES</span></p>
                    <div className="plan-feature-grid">{card.highlights.map((item, index) => {
                      const featureNames = plan.id === 'arsenal' ? ['Evaluación técnica','Análisis en vídeo','Equipo de entrenamiento'] : plan.id === 'striker' ? ['Plan personalizado','Biblioteca de ejercicios','Trabajo por objetivos'] : ['Preparación de combate','Estrategia y táctica','Estilo y sparring'];
                      const featureMarks = plan.id === 'arsenal' ? ['◎','◫','↗︎'] : plan.id === 'striker' ? ['⌘','▤','◈'] : ['⚑','⌖','✳︎'];
                      return <div className="plan-feature-tile" key={item}><span className="plan-feature-index">0{index + 1}</span><span className="plan-feature-mark">{featureMarks[index]}</span><div className="plan-feature-copy"><strong>{featureNames[index]}</strong><p>{item}</p></div><span className="plan-feature-unlock">INCLUIDO</span></div>;
                    })}</div>
                  </div>
                  <a className="plan-card-action" href="#calendario" onClick={(event) => irAlCalendario(event, { plan: plan.id })}><span>{card.cta}</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
                  <p className="plan-card-footnote">Reservas tu primera sesión y ahora no pagas nada. Sin permanencia · cambios con 24 h y recuperación en el mismo mes según disponibilidad.</p>
                </article>;
              })}
            </PlanDeck></div>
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
            </Opcional>
          </Modalidad>
          <Modalidad activa={activeService === 'parejas'}>
            <article className="format-detail-card">
              <div className="format-detail-media"><img src={fotosSesion.parejas[0].src} width={fotosSesion.parejas[0].width} height={fotosSesion.parejas[0].height} alt="Sesión de entrenamiento en pareja" loading="lazy"/><span>ENTRENAMIENTO COMPARTIDO · 2 PERSONAS</span></div>
              <div className="format-detail-copy"><p className="eyebrow">ENTRENAMIENTO COMPARTIDO</p><h3>Entrenad juntos.</h3><div className="format-service-price">{money(coupleFormat.precio)} <span>/ persona / sesión</span></div><p>{coupleFormat.texto}</p><a className="format-detail-cta" href="#calendario" onClick={(event) => irAlCalendario(event, { dos: true })}>Reservar para dos · {money(coupleFormat.precio * 2)} <span>↗︎</span></a><small>Sin permanencia · cambios con 24 h de antelación. Los 35{'\u00a0'}€ de una sesión individual no se descuentan en este formato.</small></div>
            </article>
          </Modalidad>
          <Modalidad activa={activeService === 'grupos'}>
            <article className="format-detail-card format-detail-card--group">
              <div className="format-detail-media">{activeService === 'grupos' && <video autoPlay muted loop playsInline webkit-playsinline="true" preload="metadata" poster="/Grupo_parejas_poster.jpg" aria-label="Vídeo de entrenamiento al aire libre en grupo reducido"><source src="/Grupo_parejas_12s_safari.mp4" type="video/mp4" /></video>}<span>ENTRENAMIENTO EN EQUIPO · MÁXIMO 4 PERSONAS</span></div>
              <div className="format-detail-copy"><p className="eyebrow">GRUPO REDUCIDO</p><h3>Entrena en equipo.</h3><div className="format-service-price">{money(groupFormat.precio)} <span>/ persona / sesión</span></div><p>Muay Thai, boxeo y kickboxing en grupos de hasta 4 personas. Puedes empezar desde cero: adapto los ejercicios a tu nivel y corrijo tu técnica durante la sesión.</p><p className="format-bonuses">Al mes: {money(groupFormat.alMes[0])} con 1 día por semana · {money(groupFormat.alMes[1])} con 2 días</p><GruposAbiertos pedir={activeService === 'grupos' || active === 'entrenamiento'} abierto={apuntando} onAbrir={setApuntando} plaza={plazaPedida} onPlaza={() => setPlazaPedida(null)} Limite={SpatialBoundary} /><button type="button" className="format-group-toggle" aria-expanded={showGroupFinder} onClick={() => { setGrupoPedido(null); setShowGroupFinder((value) => !value); }}>{showGroupFinder ? 'Cerrar el buscador de barrios' : '¿No hay en tu barrio? Búscalo o ábrelo'} <span aria-hidden="true">{showGroupFinder ? '−' : '+'}</span></button><small>Sin permanencia. Con 3 personas de tu barrio que puedan el mismo día abro grupo ahí.</small></div>
              {showGroupFinder && <div className="format-inline-map" id="buscar-grupo"><SpatialBoundary fallback={<p className="format-map-wait">No se ha podido abrir el mapa. <a href={waLink('Hola, quiero entrenar en un grupo reducido. ¿Qué grupos hay cerca de mi zona?')} target="_blank" rel="noopener noreferrer">Pregúntame por WhatsApp</a>.</p>}><React.Suspense fallback={<p className="format-map-wait" role="status">Abriendo el mapa…</p>}><GrupoFinder inicio={grupoPedido} onClose={() => setShowGroupFinder(false)} onPlanes={() => { setShowGroupFinder(false); chooseService('individual'); }} onReservar={(barrio) => irAlCalendario(null, { barrio })} frecuencia={1} /></React.Suspense></SpatialBoundary></div>}
            </article>
          </Modalidad>
        </div>
        <Opcional titulo="Así es una sesión por dentro" texto="60 minutos, paso a paso">
        <section className="training-experience" aria-labelledby="training-experience-title">
          <div className="training-experience-heading">
            <p className="eyebrow">ENTRENAMIENTO INDIVIDUAL · 60 MIN</p>
            <h2 id="training-experience-title">La experiencia de entrenamiento</h2>
            <p className="lead">De cero a aprender a golpear. Una sesión guiada, adaptada a tu nivel y a tus objetivos. Estos son los momentos que pueden formar parte del entrenamiento.</p>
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
            <a className="training-experience-reserve" href="#calendario" onClick={irAlCalendario}>{RESERVAR} <svg className="training-reserve-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></a>
            <p className="training-experience-reserve-note">Sesión privada · 60 minutos · Adaptada a tu nivel y objetivos.</p>
          </div>
          <div className="training-experience-coach">
            <figure className="training-experience-coach-photo"><img src={image.chenRing} alt="Alex Chen golpeando la pera en el gimnasio" loading="lazy" decoding="async" /></figure>
            <div className="training-experience-coach-copy">
              <span className="eyebrow">TU ENTRENADOR</span>
              <h3>Soy Alex Chen</h3>
              <p>Entreno Muay Thai, boxeo y K1. Compito en España y entreno a personas de todos los niveles, desde cero hasta quienes buscan mejorar su rendimiento.</p>
            </div>
            <ul className="training-experience-coach-points" aria-label="Enfoque del entrenador">
              <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v4a4 4 0 0 1-8 0V4ZM8 6H5v2a4 4 0 0 0 4 4m7-6h3v2a4 4 0 0 1-4 4m-3 0v4m-4 4h8m-7-4h6" /></svg><span>Experiencia real<br/>en competición</span></li>
              <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m10 7h-3M5 12H2m10 10v-3" /></svg><span>Entrenamiento<br/>personalizado</span></li>
              <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M5 17l5-6 4 3 6-8m-4 0h4v4" /></svg><span>Progreso<br/>medible</span></li>
            </ul>
          </div>
        </section>
        </Opcional>
      </div>
      </Chapter>
      <Threshold from="slot" to="proof-chen" />
      <Chapter id="proof-chen" className="spatial-chapter spatial-chapter--founder">
      <div id="alex" className="journey-section content-section founder-section">
        <p className="eyebrow">TU ENTRENADOR</p><h2>Experiencia dentro y fuera del ring.</h2>
        <p className="lead founder-intro">Soy Alex Chen. Compito en Muay Thai y K1, y esa experiencia la pongo a tu nivel: fundamentos claros, correcciones y una progresión con sentido. No necesitas experiencia ni querer competir.</p>
        <CredentialGallery items={credentialItems} />
        <div className="founder-human"><figure><img src={image.chenAzotea} width="1289" height="981" alt="Alex Chen en una sesión con manoplas al aire libre" loading="lazy" decoding="async"/><figcaption>En una sesión, con manoplas</figcaption></figure><figure className="founder-ring"><img src={fotosSesion.competicion[0].src} width={fotosSesion.competicion[0].width} height={fotosSesion.competicion[0].height} alt="Alex Chen, con pantalón rojo, en el ring durante una competición federada FEKM" loading="lazy" decoding="async"/><figcaption>En el ring, en competición FEKM</figcaption></figure></div>
        <Dossier item={{ ...resenasItem, resenas: resenasItem.resenas.slice(0, 3) }} />
        <Opcional titulo="Más reseñas de alumnos" texto={`${resenasItem.resenas.length - 3} opiniones más`}>
        <Dossier item={{ label: 'Reseñas en Google', resenas: resenasItem.resenas.slice(3) }} />
        </Opcional>
        <Opcional titulo="Mi trayectoria" texto="Competición y formación">
        <div className="founder-human"><figure><img src={image.chenRing} width="1290" height="1146" alt="Alex Chen golpeando la pera en el gimnasio" loading="lazy" decoding="async"/><figcaption>Entrenando en el gimnasio</figcaption></figure><figure><img src={fotosSesion.competicion[1].src} width={fotosSesion.competicion[1].width} height={fotosSesion.competicion[1].height} alt="Entrenamiento con manoplas en un parque" loading="lazy" decoding="async"/><figcaption>Entrenando al aire libre</figcaption></figure></div>
        {dossierItems.filter((item) => item.id !== 'metodo' && item.id !== 'resenas').map((item) => <Dossier item={item} key={item.id} />)}
        </Opcional>
        </div>
        <div className="training-experience-booking founder-booking-cta"><div><span className="eyebrow">TU PRIMER PASO</span><h3>Empieza con una{'\u00a0'}sesión individual.</h3><p>60 minutos · Adaptada a tu nivel · Sin compromiso de continuidad.</p></div><a className="primary-cta" href="#calendario" onClick={irAlCalendario}>{RESERVAR} <span aria-hidden="true">↗︎</span></a></div>
      </Chapter>

      <Threshold from="proof-chen" to="reserva" />
      <Chapter id="reserva" className="spatial-chapter spatial-chapter--booking">
      <div id="reserva-content" className="journey-section content-section booking-section">
        <p className="eyebrow">{reserva.subtitulo}</p><h2>{reserva.titulo}</h2><p className="lead">{reserva.texto}</p>
        <div id="calendario" className="booking-calendar" aria-label="Calendario de disponibilidad y reservas">
          <div className="booking-calendar-heading"><span className="eyebrow">DISPONIBILIDAD EN TIEMPO REAL</span><h3>Elige día, hora y sitio.</h3></div>
          <Calendly personas={personas} onPersonas={setPersonas} plan={planElegido} onPlan={setPlanElegido} barrio={barrioReserva} hora={horaReserva} />
        </div>
        <div className="booking-grid booking-grid--secondary"><article><h3>¿No encuentras un{'\u00a0'}horario que te{'\u00a0'}encaje?</h3>{buscaHora
          ? <SpatialBoundary fallback={<p>No se ha podido abrir. Recarga la página y vuelve a intentarlo.</p>}><React.Suspense fallback={<p role="status">Abriendo…</p>}><OtraHora onElegir={(iso) => setHoraReserva({ iso })} /></React.Suspense></SpatialBoundary>
          : <><p>Dime qué días puedes y te enseño todas las horas libres de esos días. Si no te va ninguna, te busco yo una.</p><button type="button" className="secondary-cta" onClick={() => setBuscaHora(true)}>Buscar hora por mis días</button></>}</article></div>
        <h3 className="subsection-title">Antes, durante y después</h3><ol className="booking-steps">{reserva.despues.map(([cuando, texto]) => <li key={cuando}><strong>{cuando}</strong>{texto}</li>)}</ol>
        <div className="faq"><h3>Preguntas frecuentes</h3>{faq.map((item, i) => <article key={item.q}><button type="button" aria-expanded={faqOpen === i} aria-controls={`faq-${i}`} onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}>{item.q}<span>{faqOpen === i ? '−' : '+'}</span></button><p id={`faq-${i}`} hidden={faqOpen !== i}>{item.a}</p></article>)}</div>
        <Opcional id="packs" titulo="Packs y kit de material" texto={`Kit completo y tu primera sesión, desde ${money(Math.min(...packs.map((p) => p.precio)))} · para ti o para regalar`}>
        <aside className="what-to-bring kit-upsell" aria-label="Equipamiento personal opcional">
          <div className="kit-upsell-heading">
            <p className="eyebrow">EXTRA OPCIONAL · NO NECESARIO PARA EMPEZAR</p>
            <h3>Tu propio equipo. Tu elección.</h3>
            <p>El kit completo y tu primera sesión, juntos: para ti o para regalar. Si solo quieres entrenar, no necesitas comprar nada: yo llevo el equipo a las sesiones.</p>
          </div>
          <div className="kit-packs" role="group" aria-label="Elige un pack o solo el kit">
            <span className="kit-picker-label">ELIGE TU PACK</span>
            {[...packs, { id: 'kit', nombre: 'Solo el kit', sesion: 'Sin sesión', precio: kitInicio.precio }].map((p) => { const elegido = p.id === (pack?.id || 'kit'); return <button key={p.id} type="button" className={`kit-color-option ${elegido ? 'is-selected' : ''}`} aria-pressed={elegido} onClick={() => setPackElegido(p.id)}><strong>{p.nombre}</strong><small>{p.sesion}</small><b>{money(p.precio)}</b></button>; })}
          </div>
          <div className="kit-product-layout">
            <div className="kit-product-gallery">
              <div className="kit-product-main-image">
                <img src={kitGloveImages[kitGloveColor]} alt={`Guantes de boxeo Venum ${kitGloveColor === 'black' ? 'negros' : 'azules'}`} loading="lazy" />
              </div>
              <div className="kit-color-picker" role="group" aria-label="Elige el color de los guantes">
                <span className="kit-picker-label"><b>01</b> GUANTES · ELIGE COLOR</span>
                <button type="button" className={`kit-color-option ${kitGloveColor === 'black' ? 'is-selected' : ''}`} aria-pressed={kitGloveColor === 'black'} onClick={() => setKitGloveColor('black')}><img src={kitGloveImages.black} alt="" /><span>Negro</span></button>
                <button type="button" className={`kit-color-option ${kitGloveColor === 'blue' ? 'is-selected' : ''}`} aria-pressed={kitGloveColor === 'blue'} onClick={() => setKitGloveColor('blue')}><img src={kitGloveImages.blue} alt="" /><span>Azul</span></button>
              </div>
            </div>
            <div className={`kit-included ${pack ? 'kit-included--pack' : ''}`}>
              <p className="kit-picker-label">{pack ? `EL PACK ${pack.nombre.toUpperCase()} INCLUYE` : 'EL KIT INCLUYE'}</p>
              <div className="kit-included-item"><img src="/images/kit/wolon-wraps.webp" alt="Vendas de boxeo naranjas" loading="lazy" /><span><b>02</b> Vendas naranjas</span></div>
              <div className="kit-included-item"><img src="/images/kit/skore-mouthguard.webp" alt="Protector bucal negro con caja" loading="lazy" /><span><b>03</b> Protector bucal</span></div>
              {pack && <ul className="kit-included-list">{pack.ademas.map(([titulo, detalle], i) => <li key={titulo}><b>{String(i + 4).padStart(2, '0')}</b><span>{titulo}{detalle && <small>{detalle}</small>}</span></li>)}</ul>}
              <div className="kit-included-note">{pack ? `${pack.formato === 'grupo' ? `Puedes traer a un amigo a la sesión por solo ${money(groupFormat.precio)}. ` : ''}Por separado, el kit y la sesión son ${money(kitInicio.precio + formatPlans.find((p) => p.id === pack.formato).precio)}, sin comba ni rutinas.` : 'Un par de guantes + vendas + protector bucal'}</div>
            </div>
          </div>
          <div className="kit-upsell-offer">
            <div><strong className="kit-upsell-price">{money(pack ? pack.precio : kitInicio.precio)}</strong><span>Pago único · {pack ? 'kit, comba y primera sesión' : 'kit completo'}</span></div>
            <a className={pack ? 'kit-pedir' : undefined} href={waLink(pack ? `Hola, quiero el pack ${pack.nombre} de ${pack.precio} €, con los guantes de color ${guantes}. ¿Cuándo me lo puedes dar?` : `Hola, quiero consultar el kit personal de entrenamiento de ${kitInicio.precio} €. Elijo los guantes de color ${guantes}.`)} target="_blank" rel="noopener noreferrer">{pack ? `Pedir el pack ${pack.nombre}` : `Ver disponibilidad del kit ${guantes}`} <span aria-hidden="true">↗︎</span></a>
            <small>Se entrega y se abona en persona, en efectivo.</small>
          </div>
        </aside>
        </Opcional>
      </div>

      <div id="empresas" className="journey-section content-section business-section">
        <style>{`.business-section .b2b-intro{max-width:760px;margin-bottom:34px}.business-section .b2b-offers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:28px 0 46px}.business-section .b2b-offer{border:1px solid rgba(255,255,255,.13);background:linear-gradient(145deg,rgba(255,255,255,.055),rgba(255,255,255,.018));padding:24px;min-height:190px}.business-section .b2b-offer .eyebrow{margin-bottom:14px}.business-section .b2b-offer h3{font-size:clamp(20px,2.5vw,28px);margin:0 0 10px}.business-section .b2b-offer p{color:rgba(241,241,238,.72);line-height:1.65;margin:0}.business-section .b2b-case{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,.8fr);gap:28px;padding:28px 0;border-top:1px solid rgba(255,255,255,.16);border-bottom:1px solid rgba(255,255,255,.16);margin:24px 0 34px}.business-section .b2b-facts{display:flex;gap:24px;flex-wrap:wrap;margin:22px 0}.business-section .b2b-fact strong{display:block;font-size:30px;color:#54d9e8}.business-section .b2b-fact span{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:rgba(241,241,238,.65)}.business-section .b2b-proposals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0 30px}.business-section .b2b-proposal{padding:20px;border:1px solid rgba(255,255,255,.12)}.business-section .b2b-proposal p{color:rgba(241,241,238,.7);line-height:1.6}.business-section .b2b-process{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:24px 0}.business-section .b2b-process article{border-left:2px solid #54d9e8;padding:4px 14px}.business-section .b2b-process strong{display:block;margin-bottom:7px}.business-section .b2b-process span{font-size:14px;line-height:1.55;color:rgba(241,241,238,.68)}.business-section .b2b-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}@media(max-width:680px){.business-section .b2b-offers,.business-section .b2b-proposals,.business-section .b2b-case,.business-section .b2b-process{grid-template-columns:1fr}.business-section .b2b-offer{min-height:0}.business-section .b2b-case{gap:12px}.business-section .b2b-facts{gap:18px}}`}</style>
        <Opcional data-principal titulo="Empresas, hoteles y eventos" texto="Experiencias a medida en Madrid">
        <div className="b2b-intro">
          <p className="eyebrow">DEPORTES DE COMBATE, A MEDIDA DE TU PÚBLICO</p>
          <h2>Una experiencia que convierte el combate en algo que se vive.</h2>
          <p className="lead">Diseño y ejecuto experiencias de Muay Thai, boxeo y kickboxing para empresas, hoteles, eventos y marcas. Yo pongo el entrenador, el material y la coordinación; tú pones el espacio y el público.</p>
        </div>
        <div className="b2b-offers">
          <article className="b2b-offer"><p className="eyebrow">01 / EMPRESAS</p><h3>Empresas & equipos</h3><p>Actividades participativas para team building, bienestar y encuentros internos. Adaptadas al tamaño del grupo, al espacio y al objetivo del evento.</p></article>
          <article className="b2b-offer"><p className="eyebrow">02 / HOTELES</p><h3>Hoteles & huéspedes</h3><p>Sesiones privadas individuales, en pareja o para pequeños grupos. Una experiencia premium que el hotel puede ofrecer como actividad para sus huéspedes.</p></article>
          <article className="b2b-offer"><p className="eyebrow">03 / EVENTOS</p><h3>Eventos & activaciones</h3><p>Demostraciones, introducciones guiadas y participación del público con tatami, material y dirección técnica.</p></article>
          <article className="b2b-offer"><p className="eyebrow">04 / MARCAS</p><h3>Marcas & colaboraciones</h3><p>Experiencias deportivas integradas en lanzamientos, campañas y acciones de marca, diseñadas alrededor del público y del contexto.</p></article>
        </div>
        <div className="b2b-case">
          <div>
            <p className="eyebrow">PROYECTO REALIZADO</p><h3 className="subsection-title">El Corte Inglés · Experiencia Muay Thai</h3>
            <p>Activación realizada durante dos jornadas, con ocho intervenciones programadas de 20 minutos. Un entrenador y dos peleadores realizaron demostraciones técnicas y participación guiada. SML se encargó de la dirección deportiva y del material.</p>
            <div className="b2b-facts"><div className="b2b-fact"><strong>2</strong><span>jornadas</span></div><div className="b2b-fact"><strong>8</strong><span>intervenciones programadas</span></div><div className="b2b-fact"><strong>2026</strong><span>Madrid</span></div></div>
            <p>Un formato que combina exhibición y participación: el público no solo observa, también puede probar la actividad con acompañamiento profesional.</p>
          </div>
          <div><p className="eyebrow">DEL CONCEPTO A LA EJECUCIÓN</p><p>Montaje de zona y tatami, material, demostraciones, explicación técnica y participación guiada. Cada activación se dimensiona según el espacio, los horarios y el flujo de asistentes.</p><div className="eci-proof"><img src={eci.set} width="960" height="1200" alt="Zona de Muay Thai montada en El Corte Inglés, con el cartel, el tatami y el material" loading="lazy" decoding="async"/><img src={eci.participacion} alt="Participación guiada del público en la activación de Muay Thai de El Corte Inglés" loading="lazy"/><img src={eci.demostracionPoster} alt="Demostración técnica de Muay Thai en El Corte Inglés" loading="lazy"/></div></div>
        </div>
        <p className="eyebrow">PARA HOTELES</p>
        <div className="b2b-proposals">
          <article className="b2b-proposal"><h3>Sesión privada para huéspedes</h3><p>Individual, en pareja o en grupos de 3–4 personas, dentro del propio hotel y sin que el huésped tenga que traer nada.</p></article>
          <article className="b2b-proposal"><h3>Adaptada a tu operativa</h3><p>Horarios, espacio y reservas se acuerdan contigo antes de empezar, para que el equipo del hotel no cargue con más trabajo.</p></article>
        </div>
        <p className="eyebrow">CÓMO LO HACEMOS</p>
        <div className="b2b-process"><article><strong>01 · Diseñamos</strong><span>Definimos objetivo, audiencia, duración, aforo y espacio.</span></article><article><strong>02 · Producimos</strong><span>SML aporta entrenador, material y coordinación de la experiencia.</span></article><article><strong>03 · Activamos</strong><span>Tú aportas el espacio y el acceso al público; nosotros lo ejecutamos y ajustamos el formato.</span></article></div>
        <p>{empresas.ayuda}</p>
        <div className="b2b-actions"><a className="primary-cta" href={waLink('Hola, quiero preparar una experiencia con SML para mi empresa, hotel, evento o marca.')} target="_blank" rel="noopener noreferrer">Diseñar una experiencia ↗︎</a><a className="secondary-cta" href={waLink('Hola, quiero información sobre las experiencias para empresas y hoteles.')} target="_blank" rel="noopener noreferrer">Pedir información por WhatsApp ↗︎</a></div>
        </Opcional>
      </div>
      </Chapter>
      </>
    </main>

    <footer className="footer footer-complete">
      <div><strong>{site.nombre}</strong><p>{site.claim} · {site.ciudad}</p><p>{site.disciplinas}</p></div>
      <div><strong>Contacto</strong><a href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WhatsApp · {site.whatsappVisible}</a><a href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram · {site.instagram.handle}</a><a href={site.maps} target="_blank" rel="noopener noreferrer">Google Maps</a></div>
      <div><strong>Acceso</strong><a href="/metodo/">Descubre el método ↗︎</a><a href="/muay-thai-san-blas-canillejas/">San Blas-Canillejas ↗︎</a><a href="/academia/">Academia ↗︎</a><a href="/mi-sml">Mi SML ↗︎</a><a href={RUTAS.privacidad}>Política de privacidad</a><a href={RUTAS.aviso}>Aviso legal</a></div>
      <p className="footer-bottom" suppressHydrationWarning>© {new Date().getFullYear()} Striking Motion Lab · Madrid, España. Los servicios se realizan con reserva previa.</p>
    </footer>
  </>;
}
export default App;

