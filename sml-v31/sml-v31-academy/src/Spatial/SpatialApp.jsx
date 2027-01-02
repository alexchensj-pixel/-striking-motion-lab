import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  site, hero, chapterById,
  dossierItems, reserva, faq, empresas, cierre, waLink
} from '../Data/Content.js';
import { image, eci } from '../Data/Media.js';
import { CASOS, casoDe, conCaso } from '../Data/Casos.js';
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
import Etapas from './Etapas.jsx';
import { trainingStepVisual } from './trainingVisuals.js';
import Comparacion from './Comparacion.jsx';
import PlanDeck from './PlanDeck.jsx';
import { Entrada, Estas, RecorridoNivel, ResenasCaso, SelectorFormato } from './Caso.jsx';
import Tarifas from './Tarifas.jsx';
import ResumenReserva from './ResumenReserva.jsx';
import SpatialBoundary from './SpatialBoundary.jsx';
import Pelicula from './Pelicula.jsx';
import Portada from './Portada.jsx';
import './plan-deck.css';
import './arreglos.css';
import '../Experience/Slot/grupos-abiertos.css';
import './claridad.css';
import './caso.css';
import './sobrio.css';
import './composicion.css';
import './movimiento.css';
import './inmersiva.css';
import './arcade.css';
import { useMovimiento } from './useMovimiento.js';

// Lo que no hace falta para leer ni para reservar se descarga después: la película del fondo y el mapa de grupos.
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

// La sesión individual, con el texto del entrenador tal cual. `foto` es el número de la foto en trainingVisuals.js.
const fasesIndividual = [
  { foto: 0, tiempo: '3–5 min', title: 'Calentamiento y movilidad', explica: 'Preparación física general y movilidad para comenzar el entrenamiento.' },
  { foto: 1, tiempo: '8–12 min', title: 'Activación técnica con boxeo', explica: 'Primer contacto con los guantes. Normalmente comenzamos con el uno-dos. Los rounds suelen durar entre 2 y 3 minutos, según la condición física.' },
  { foto: 2, tiempo: '10–15 min', title: 'Desarrollo de golpes y movimientos', explica: 'Incorporamos progresivamente golpes de puño, patadas y combinaciones que conectan el tren superior y el inferior.' },
  { foto: 3, tiempo: '10–15 min', title: 'Trabajo técnico y correcciones', clave: true, explica: 'Trabajamos postura, mecánica, rotación corporal, combinaciones, defensas y respuestas. El contenido depende de lo que necesites mejorar.' },
  { foto: 4, tiempo: '15–25 min', title: 'Trabajo con paos', clave: true, explica: 'Entrenamos directamente conmigo. Marco las acciones, recibo tus golpes y adapto el ritmo y el contacto. Habitualmente realizamos entre 3 y 5 rounds.' },
  { foto: 6, tiempo: '3–5 min', title: 'Bloque final de resistencia', explica: 'Una secuencia específica:', ejercicios: ['10 patadas con cada pierna.', '20 golpes rectos (1-2).', '20 crochets.', '5 patadas con cada pierna.'], cierre: 'Primero buscamos velocidad y ritmo con poca fuerza. En las últimas patadas aumentamos la intensidad y buscamos potencia.' },
];

function TrainingStepCard({ step, index, active, onSelect }) {
  const visual = trainingStepVisual(step.foto ?? index);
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
        <span className="training-card-time">{step.tiempo ?? (step.time === 'VARIABLE' ? 'Variable' : step.time.replace(/\b0(\d)/g, '$1') + ' min')}</span>
        <strong>{step.title}</strong>
        {step.short && <span className="training-card-short">{step.short}</span>}
      </span>
    </button>
  );
}

// Capítulos y tramos entre capítulos. La película del fondo sigue el scroll por sus medidas (proyector.js).
const Chapter = ({ id, className = '', children }) => <section id={id} data-chapter={id} data-scene={id} className={`chapter ${className}`} style={{ height: `${chapterById[id].vh}vh` }}><div className="stage">{children}</div></section>;
const Threshold = ({ from, to }) => <div className="threshold" data-threshold={`${from}>${to}`} aria-hidden="true" />;
// Las dos modalidades van siempre en la página (así Google también lee los grupos); solo se ve la elegida.
const Modalidad = ({ activa, children }) => (activa ? children : <div hidden>{children}</div>);

const navItems = [
  ['inicio', 'Inicio'], ['ocho-semanas', '8 semanas'],
  ['entrenamiento', 'Precios'], ['alex', 'Sobre Alex'], ['reserva', 'Reservar'],
  ['empresas', 'Empresas'],
];
const chapterTarget = { inicio: 'entrada', 'ocho-semanas': 'ocho-semanas', entrenamiento: 'entrenamiento', alex: 'proof-chen', reserva: 'reserva', empresas: 'empresas' };
const activeNavForChapter = { entrada: 'inicio', 'proof-chen': 'alex', reserva: 'reserva' };
// «8 semanas»: el cambio que busca quien empieza, etapa a etapa, con una foto real y su encuadre (foco).
// /images/cine/: las mismas fotos con la luz y el color de la película (scripts/pelicula/fotos.py); no se toca nada más en ellas.
const etapas = [
  { semanas: '1–2', foto: '/images/cine/exterior-poster.webp', foco: '50% 97%', titulo: 'Atreverse a empezar', texto: 'Los primeros entrenamientos pueden sentirse extraños. No conoces los movimientos, te cuesta coordinarte y quizá piensas que no se te da bien. Poco a poco empiezas a entender tu cuerpo, ganar soltura y perder el miedo a equivocarte.' },
  { semanas: '3–4', foto: '/images/cine/IMG_3476.webp', foco: '50% 19%', titulo: 'Empezar a notar el cambio', texto: 'Los movimientos empiezan a salirte con más naturalidad. Ya no tienes que pensar en cada detalle. Ganas coordinación, resistencia y confianza. Empiezas a notar que aquello que al principio parecía imposible ahora te sale.' },
  { semanas: '5–6', foto: '/images/cine/IMG_4698.webp', foco: '50% 57%', titulo: 'Sentirte más seguro', texto: 'Aprendes a defenderte, controlar las distancias y responder con criterio. Tu cuerpo se mueve mejor, tu técnica tiene más sentido y empiezas a sentir que tienes recursos que antes no tenías.' },
  { semanas: '7–8', foto: '/images/cine/IMG_4697.webp', foco: '50% 66%', titulo: 'Mirar atrás y\u00a0reconocer tu\u00a0progreso', texto: 'Lo que antes te resultaba extraño empieza a formar parte de ti. Tienes una base técnica, entiendes mejor el entrenamiento y, sobre todo, puedes comparar tu primer día con lo que eres capaz de hacer ahora.' },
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

// Baja despacio hasta un sitio. Si la página cambia de alto por el camino (se abre un bloque, llega una foto), el navegador se queda corto o ni arranca:
// en cuanto se para, se le deja en su sitio. Si la persona toca la pantalla, manda ella.
let pararBajada = () => {};
function bajarHasta(nodo) {
  if (!nodo) return;
  pararBajada();
  nodo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  let antes = -1; let quieta = 0; let veces = 0;
  const reloj = window.setInterval(() => {
    quieta = window.scrollY === antes ? quieta + 1 : 0;
    antes = window.scrollY;
    if (quieta >= 3) {
      nodo.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (window.scrollY === antes) pararBajada(); // ya estaba en su sitio
      else quieta = 0;
    }
    if ((veces += 1) > 45) pararBajada();
  }, 120);
  const gestos = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  pararBajada = () => { window.clearInterval(reloj); gestos.forEach((g) => window.removeEventListener(g, pararBajada)); };
  gestos.forEach((g) => window.addEventListener(g, pararBajada, { passive: true }));
}

const spatialHeroTitle = ['Aprende Muay\u00a0Thai', 'en 8 semanas.']; // espacio fijo: «Muay Thai» no se parte
const spatialHeroContext = 'Observación técnica, análisis individual y entrenamiento adaptado a tu nivel y tus objetivos. Aprende a moverte, golpear y defenderte con criterio.';
const spatialEvaluationText = 'No es una clase de prueba: es una sesión privada para analizar tu punto de partida, observar cómo te mueves y definir qué necesitas trabajar.';
const credentialItems = [
  { id: 'wako', src: image.credencialWako, width: 900, height: 826, alt: 'Certificado oficial WAKO a nombre de CHEN HAN: 3.º puesto en K1, categoría -57 kg, en los I Juegos de Combate 2025 · Copa de España, club GK1 Team Trust Fitness Center', caption: 'Resultado oficial de la WAKO, a mi nombre: Chen Han', eyebrow: 'Resultado de competición', stat: '3.º', detail: 'K1 · −57 KG', note: 'Juegos de Combate 2025 · Copa de España' },
  { id: 'fekm', src: image.credencialFekm, width: 900, height: 683, alt: 'Licencia federativa FEKM a nombre de CHEN HAN para Kickboxing y Muay Thai, con el Consejo Superior de Deportes y el club GK-1 Team Carabanchel', caption: 'Licencia federativa, a mi nombre: Chen Han', eyebrow: 'Acreditación federativa', stat: 'FEKM', detail: 'Kickboxing y Muay Thai', note: 'Licencia federativa · Consejo Superior de Deportes' },
];
const SessionPhoto = ({ photo, alt, caption, framing = 'portrait' }) => <figure className={`service-media service-media--portrait ${framing === 'wide' ? 'service-media--wide' : ''}`}><img src={photo.src} width={photo.width} height={photo.height} alt={alt} loading="eager" decoding="async"/><figcaption>{caption}</figcaption></figure>;

const money = (value) => `${Number(value).toLocaleString('es-ES', { maximumFractionDigits: 2 })}\u00a0€`;
// El mismo botón en toda la página: siempre dice lo mismo y siempre lleva al calendario.
const RESERVAR = `Reserva tu primera sesión · ${money(existingPlans.find((plan) => plan.id === '1-1').precio)}`;
const RESERVAR_PORTADA = RESERVAR.replace('Reserva tu', 'Reservar'); // en el botón de la portada cabe en una línea

const PROPUESTA = 'Hola, quiero preparar una experiencia con SML para mi empresa, hotel, evento o marca.';

const monthlyPlanCopy = {
  arsenal: {
    descriptor: 'Fundamentos',
    identity: 'Empiezas con evaluación y análisis en vídeo para orientar qué corregir en tus siguientes sesiones.',
    intro: 'Incluye',
    highlights: ['Vemos de dónde partes y por dónde empezar.', 'Te grabo y ves qué corregir y cómo practicarlo.', 'Comba de entrenamiento de boxeo.'],
    cta: 'Empezar con Arsenal',
  },
  striker: {
    descriptor: 'Desarrollo',
    identity: 'Añade planificación personalizada y una biblioteca de ejercicios para dar continuidad al trabajo entre sesiones.',
    intro: 'Todo Arsenal, y además',
    highlights: ['Cada sesión, planificada según lo que necesitas.', 'Elegidos para ti, para practicar entre sesiones.', 'Trabajo específico para lo que quieres conseguir.'],
    cta: 'Empezar con Striker',
    popular: true,
  },
  'fight-iq': {
    descriptor: 'Dominio',
    identity: 'Para desarrollar estrategia, estilo y preparación específica de combate con seguimiento técnico.',
    intro: 'Todo Striker, y además',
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
  const [barrioReserva, setBarrioReserva] = useState(''); // el barrio que ya ha elegido en el buscador
  const [buscaHora, setBuscaHora] = useState(false); // «¿No encuentras un horario que te encaje?», abierto
  const [horaReserva, setHoraReserva] = useState(null); // { iso } de la hora que ha tocado ahí
  const [planElegido, setPlanElegido] = useState(null); // el plan mensual con el que se llega al calendario
  const [activeService, setActiveService] = useState('individual');
  const [caso, setCaso] = useState('cero'); // el recorrido que se ve: 'cero', 'nivel' o 'empresas' (Data/Casos.js)
  const [casoElegido, setCasoElegido] = useState(false); // lo ha dicho la persona, o su enlace
  const esNivel = caso === 'nivel';
  const esEmpresas = caso === 'empresas';
  const [kitGloveColor, setKitGloveColor] = useState('black');
  const [packElegido, setPackElegido] = useState(null); // sin elegir: el de la modalidad que se está mirando
  const kitGloveImages = { black: '/images/kit/venum-black.webp', blue: '/images/kit/venum-blue.webp' };
  const [reservaALaVista, setReservaALaVista] = useState(true);
  const [worldReady, setWorldReady] = useState(false);
  const [trainingStepIndex, setTrainingStepIndex] = useState(0);
  const trainingTrackRef = useRef(null);
  const saltoRef = useRef(0); // mientras el carrusel se mueve solo, no decide qué foto está elegida
  const [diasSemana, setDiasSemana] = useState(2);
  useEffect(() => { setTrainingStepIndex(0); trainingTrackRef.current?.scrollTo({ left: 0, behavior: 'instant' }); }, [activeService]);
  const goToTrainingStep = (index) => {
    const track = trainingTrackRef.current;
    const card = track?.children?.[index];
    if (!track || !card) return;
    saltoRef.current = Date.now();
    setTrainingStepIndex(index);
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  };

  useMovimiento(caso, activeService);
  useEffect(() => contarVisita({ precios: '#service-pricing-panel', calendario: '#calendario' }), []);

  // La película del fondo empieza cuando la página ya ha cargado y el teléfono está libre: primero se lee y se puede reservar.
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
  }, [caso]); // las secciones cambian de sitio con el recorrido

  useEffect(() => {
    // El botón flotante sobra cuando ya se ve otro de reservar, los precios, los horarios (el calendario o los grupos), los packs o el bloque de empresas.
    const nodos = ['#inicio', '.camino', '.cierre-caso', '.tarifas', '#reserva-content', '#calendario', '.booking-grid--secondary', '#grupos-abiertos', '#packs', '#empresas', '.format-detail-cta', '.monthly-plans-deck', '.training-experience'].flatMap((s) => [...document.querySelectorAll(s)]);
    if (!('IntersectionObserver' in window)) { setReservaALaVista(false); return undefined; }
    const enPantalla = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? enPantalla.add(entry.target) : enPantalla.delete(entry.target)));
      setReservaALaVista(enPantalla.size > 0);
    });
    nodos.forEach((nodo) => observer.observe(nodo));
    return () => observer.disconnect();
  }, [activeService, caso]); // la lista de grupos se vuelve a poner en la página al cambiar de modalidad; las secciones, al cambiar de recorrido

  useEffect(() => {
    const validTabs = new Set(['individual', 'grupos']);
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

  const ponerCaso = (id) => {
    flushSync(() => { setCaso(id); setCasoElegido(true); });
    window.history.replaceState(null, '', conCaso(window.location.href, id));
    window.dispatchEvent(new Event('sml:recorrido')); // las animaciones vuelven a medir la página
  };
  const go = (id) => {
    if (esEmpresas && ['ocho-semanas', 'entrenamiento', 'reserva'].includes(id)) ponerCaso('cero'); // en el de empresas, lo de entrenar está guardado
    abrirOpcional(id);
    setActive(id);
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent('sml:navigate', { detail: { id } }));
    requestAnimationFrame(() => {
      bajarHasta(document.getElementById(chapterTarget[id] || id));
    });
  };
  const bajarA = (id) => bajarHasta(document.getElementById(id));
  // Todos los botones de reservar llevan al calendario propio, con lo que pone el botón ya marcado: la sesión suelta o un plan.
  const irAlCalendario = (event, { plan = null, barrio = '' } = {}) => {
    event?.preventDefault();
    setPlanElegido(plan);
    if (barrio) setBarrioReserva(barrio);
    bajarA('calendario');
  };
  // El botón flotante, a los horarios de lo que se está mirando. En 1:1 no cambia nada de lo que ya se haya elegido abajo.
  const verHorarios = () => {
    if (activeService === 'grupos') bajarA('grupos-abiertos');
    else bajarA('calendario');
  };
  const verPlanes = (event) => {
    event.preventDefault();
    setActiveService('individual');
    requestAnimationFrame(() => {
      abrirOpcional('planes-mensuales');
      bajarA('planes-mensuales');
    });
  };
  // Llegada con enlace directo (/#calendario desde /metodo, /#empresas…): abre el bloque si hace falta y baja hasta él.
  // Desde el calendario del móvil (/?plaza=…) se abre la plaza que esa persona tiene; con un grupo compartido (/?grupo=…), el buscador en ese barrio.
  useEffect(() => {
    document.documentElement.dataset.lista = 'si';
    const suyo = casoDe(new URLSearchParams(window.location.search).get('caso')); // antes de los demás, que limpian la dirección
    if (suyo) { setCaso(suyo); setCasoElegido(true); }
    const plaza = plazaDelEnlace();
    const grupo = grupoDelEnlace();
    const barrio = barrioDelEnlace();
    if (barrio) setBarrioReserva(barrio);
    if (plaza || grupo) setActiveService('grupos');
    if (plaza) setPlazaPedida(plaza);
    else if (grupo) { setGrupoPedido(grupo); setShowGroupFinder(true); }
    const pedido = plaza || grupo ? 'grupos' : window.location.hash.slice(1);
    const id = ['individual', 'parejas', 'grupos'].includes(pedido) /* «parejas» ya no se ofrece: sus enlaces antiguos llegan a la individual */ ? 'service-pricing-panel' : pedido;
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
    if (id !== 'individual') setPlanElegido(null); // los planes son para entrenar solo
    window.history.replaceState(null, '', `${window.location.search}#${id}`);
  };
  // Desde la barra se puede cambiar a mitad de lectura: lo de arriba cambia de alto, y lo que se estaba leyendo se queda en su sitio.
  const cambiarFormato = (id) => {
    const barra = document.querySelector('.selector').getBoundingClientRect().bottom;
    const leyendo = [...document.querySelectorAll('[data-tramo]')].filter((n) => n.getClientRects().length && n.getBoundingClientRect().top <= barra).pop();
    const antes = leyendo?.getBoundingClientRect().top;
    document.documentElement.style.overflowAnchor = 'none'; // si no, algunos navegadores lo compensan otra vez
    flushSync(() => chooseService(id));
    if (leyendo) window.scrollBy({ top: leyendo.getBoundingClientRect().top - antes, behavior: 'instant' });
    window.setTimeout(() => { document.documentElement.style.overflowAnchor = ''; }, 300);
  };
  // Elegir caso reordena la página sin recargarla y baja al principio de su recorrido. La dirección queda lista para mandarla.
  const elegirCaso = (id) => {
    ponerCaso(id);
    bajarA('camino');
  };
  // El botón de reservar de cada formato, el mismo en todo el recorrido.
  const boton = {
    individual: { texto: RESERVAR, href: '#calendario', ir: (event) => irAlCalendario(event) },
    grupos: { texto: 'Ver grupos y horarios', href: '#grupos', ir: (event) => verFormato(event, 'grupos') },
  }[activeService];
  const abrirBuscador = (event) => {
    event.preventDefault();
    flushSync(() => { chooseService('grupos'); setGrupoPedido(null); setShowGroupFinder(true); });
    bajarA('buscar-grupo');
  };
  const resenasDe = (autores) => autores.map((autor) => resenasItem.resenas.find((r) => r.autor === autor));
  const suyas = resenasDe(esNivel ? ['Álvaro O.C.', 'Matias Mc'] : ['María Fernández García', 'Cris']);
  const demas = resenasItem.resenas.filter((r) => !suyas.includes(r));
  const planesEnOrden = esNivel ? [...monthlyPlans.slice(1), monthlyPlans[0]] : monthlyPlans; // a quien ya entrena, primero Striker y Fight IQ

  // Las piezas del recorrido. Cada una existe una vez: lo que cambia con el caso es su sitio y si va abierta.
  const individual = activeService !== 'grupos';
  const fases = individual ? fasesIndividual : trainingSteps;
  const fase = Math.min(trainingStepIndex, fases.length - 1);
  const dos = (n) => String(n).padStart(2, '0');
  const sesionPorDentro = (
        <section className="training-experience" aria-labelledby="training-experience-title">
          <div className="training-experience-heading">
            <p className="eyebrow">{individual ? 'La experiencia de entrenamiento' : 'Clase en grupo · 60 min'}</p>
            <h2 id="training-experience-title">{individual ? '60 minutos para aprender a golpear.' : esNivel ? 'La experiencia de entrenamiento' : 'Así es tu primera sesión, paso a paso.'}</h2>
            <p className="lead">{individual
              ? 'Una sesión individual guiada por el entrenador, adaptada a tu nivel y a tus objetivos. No necesitas experiencia previa: aprenderás progresivamente, practicarás conmigo y recibirás correcciones durante todo el entrenamiento.'
              : <>{esNivel ? 'Una sesión guiada, adaptada a tu nivel y a tus objetivos.' : 'De cero a aprender a golpear, con todo guiado.'} Estos son los momentos que pueden formar parte del entrenamiento.</>}</p>
          </div>
          {individual && <div className="training-resumen">
            <h3>Así se desarrolla tu entrenamiento</h3>
            <table>
              <thead><tr><th scope="col">Fase</th><th scope="col">Tiempo estimado</th></tr></thead>
              <tbody>{fasesIndividual.map((f, i) => <tr key={f.title} data-clave={f.clave || undefined}><th scope="row"><b>{dos(i + 1)}.</b> {f.title}</th><td>{f.tiempo}</td></tr>)}</tbody>
            </table>
          </div>}
          <div ref={trainingTrackRef} className="training-experience-track" role="group" aria-label="Momentos de una sesión" onScroll={(event) => { if (Date.now() - saltoRef.current < 900) return; const track = event.currentTarget; let nearest = 0; let distance = Infinity; Array.from(track.children).forEach((card, index) => { const nextDistance = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft); if (nextDistance < distance) { distance = nextDistance; nearest = index; } }); if (nearest !== trainingStepIndex) setTrainingStepIndex(nearest); }}>
            {fases.map((step, index) => (
              <TrainingStepCard
                key={step.title}
                step={step}
                index={index}
                active={fase === index}
                onSelect={() => goToTrainingStep(index)}
              />
            ))}
          </div>
          <div className="training-experience-controls" aria-label="Navegación por las fases del entrenamiento">
            <button type="button" className="training-step-arrow" aria-label="Fase anterior" disabled={fase === 0} onClick={() => goToTrainingStep(Math.max(0, fase - 1))}>‹</button>
            <div className="training-step-dots">
              {fases.map((step, index) => <button key={step.title} type="button" className="training-step-dot" data-active={fase === index} aria-label={`Ir a fase ${index + 1}: ${step.title}`} aria-current={fase === index ? 'step' : undefined} onClick={() => goToTrainingStep(index)} />)}
            </div>
            <button type="button" className="training-step-arrow" aria-label="Fase siguiente" disabled={fase === fases.length - 1} onClick={() => goToTrainingStep(Math.min(fases.length - 1, fase + 1))}>›</button>
          </div>
          {individual ? <>
            <div className="training-experience-detail" aria-live="polite">
              {fasesIndividual.map((f, i) => <div key={f.title} hidden={i !== fase}>
                <h3>{dos(i + 1)}. {f.title}</h3>
                <p>{f.explica}</p>
                {f.ejercicios && <ul>{f.ejercicios.map((e) => <li key={e}>{e}</li>)}</ul>}
                {f.cierre && <p>{f.cierre}</p>}
              </div>)}
            </div>
            <div className="training-adaptado">
              <h3>Un entrenamiento adaptado a ti</h3>
              <div className="training-experience-levels">
                <div className="training-experience-level-card"><h4>Si empiezas desde cero</h4><p>Construimos primero los fundamentos y avanzamos cuando asimilas cada movimiento.</p></div>
                <div className="training-experience-level-card"><h4>Si ya tienes experiencia</h4><p>Profundizamos en combinaciones, defensas, esquivas, bloqueos, contraataques y situaciones técnicas más complejas.</p></div>
              </div>
              <p>No sigues una rutina genérica. Aprendes a tu ritmo, con un entrenador que trabaja contigo.</p>
            </div>
            <div className="training-primera">
              <h3>Tu primera sesión</h3>
              <p className="training-primera__precio">{money(existingPlans.find((plan) => plan.id === '1-1').precio)}</p>
              <p>Entrenamiento individual · Material incluido</p>
              <a className="portada__accion" href="#calendario" onClick={irAlCalendario}><b aria-hidden="true">A</b><span>Reservar mi primera sesión</span></a>
            </div>
            <p className="training-experience-note">Los tiempos son estimaciones orientativas. La distribución y el contenido pueden variar según el nivel, la condición física y los objetivos de cada persona.</p>
          </> : <>
            <p className="training-experience-note">Los tiempos son estimaciones orientativas, no bloques cerrados. La distribución y el contenido cambian según tu nivel, condición física y objetivos.</p>
            <div className="training-experience-levels">
              <div className="training-experience-level-card" hidden={esNivel}><div className="training-level-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.2"/><path d="M4.5 20v-1.6a5.8 5.8 0 0 1 5.8-5.8h3.4a5.8 5.8 0 0 1 5.8 5.8V20z"/></svg><h3>Si empiezas desde cero</h3></div><p>Construimos la base progresivamente. Aprendes a colocarte, mantener la guardia y ejecutar los primeros movimientos.</p></div>
              <div className="training-experience-level-card" hidden={!esNivel}><div className="training-level-heading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20v-6h4v6M10 20V9h4v11m2 0V4h4v16"/></svg><h3>Si ya tienes experiencia</h3></div><p>Profundizamos en combinaciones, defensas, esquivas, bloqueos, contraataques y situaciones técnicas más complejas.</p></div>
            </div>
          </>}
        </section>
  );
  const ochoSemanas = <>
        <p className="eyebrow">Programa de 8 semanas</p>
        <div className="semanas-inicio">
          <h2>En 8{'\u00a0'}semanas puedes dejar de sentirte un{'\u00a0'}principiante. <span>Y empezar a{'\u00a0'}sentirte{'\u00a0'}capaz.</span></h2>
          <p className="semanas-entrada">Una sesión por semana, desde cero. Cada dos semanas sabes hacer algo que antes{'\u00a0'}no{'\u00a0'}sabías.</p>
        </div>
        <Etapas etapas={etapas} logros={tecnicaPorDias[1].fases} />
        <p className="semanas-nota">Es una guía con una sesión por semana: adapto el ritmo a tu punto de partida y a cómo avances.</p>
        <div className="semanas-datos" aria-label="Qué incluyen las 8 semanas">
          <p className="dato dato--sesiones"><b>8</b><span><strong>sesiones de 60{'\u00a0'}minutos</strong>Una por semana, {activeService === 'grupos' ? '4 personas como mucho' : 'tú y yo solos'}</span></p>
          <p className="dato dato--precio"><b>{money(activeService === 'grupos' ? groupFormat.alMes[0] : planUnDia.precio)}</b><span><strong>al mes{activeService === 'grupos' ? ', en grupo' : ''}</strong>Son dos meses: {money(2 * (activeService === 'grupos' ? groupFormat.alMes[0] : planUnDia.precio))} en total. Pagas mes a mes y paras cuando quieras</span></p>
          <ul>
            <li><strong>Tus vídeos de cada clase</strong>Comparas el primer día y el{'\u00a0'}último</li>
            <li><strong>Todo el material</strong>Lo llevo yo</li>
          </ul>
        </div>
        <p className="semanas-total">{activeService === 'grupos' ? <>Individual, tú y yo solos, son <strong>{money(planUnDia.precio)} al mes</strong>.</> : <>En grupo, 4 como mucho, son <strong>{money(groupFormat.alMes[0])} al mes</strong>.</>} También puedes probar antes: una sesión individual, {money(individualFormat.precio)}, o una clase en grupo, {money(groupFormat.precio)}.</p>
        <Opcional titulo="¿Te da respeto empezar?" texto="Lo que se siente en cada etapa, sin experiencia ni estar en forma">
          <div className="semanas-sentido">
            <div className="semanas-texto">
              <p>Quizá llevas tiempo pensando en probar Muay{'\u00a0'}Thai, pero nunca encuentras el momento. Puede que te intimide no tener experiencia, que te preocupe hacer el ridículo o que simplemente no sepas por dónde empezar.</p>
              <p><strong>Es normal.</strong> Nadie nace sabiendo golpear, defenderse ni moverse como alguien que entrena.</p>
              <p>Se trata de recuperar la motivación, salir de la rutina, superar tus propios límites y tener algo de lo que sentirte orgulloso.</p>
              <p className="semanas-lema"><span>No vienes a competir con los demás.</span> <span>Vienes a descubrir de lo que eres capaz.</span></p>
            </div>
            <div className="semanas-texto semanas-sin">
              <p><strong>No necesitas estar en forma para empezar.</strong> <strong>No necesitas experiencia.</strong> <strong>Tampoco necesitas tener confianza: <span>puedes venir precisamente a construirla.</span></strong></p>
              <p>Yo me encargo de adaptar el entrenamiento a tu punto de partida, corregirte y acompañarte durante el proceso.</p>
            </div>
          </div>
          <ul className="semanas-tecnica">{etapas.map((etapa) => <li key={etapa.semanas}><b>Semanas {etapa.semanas}</b>{etapa.texto}</li>)}</ul>
        </Opcional>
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
  </>;
  const tarjetasPlanes = <>
            <div className="monthly-plans-deck"><PlanDeck key={caso} className="training-grid monthly-grid plan-grid" nombres={planesEnOrden.map((plan) => ({ id: plan.id, nombre: plan.nombre, precio: money(plan.precio) }))}>
              {planesEnOrden.map((plan) => {
                const card = monthlyPlanCopy[plan.id];
                const monthlySessions = plan.sesionesSemana * 4;
                const perSession = (plan.precio / monthlySessions).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                return <article className={`training-card monthly-card plan-card plan-card-${plan.id} ${card.popular ? 'is-popular' : ''}`} key={plan.id}>
                  <div className="plan-card-top"><span>{card.descriptor}</span>{card.popular && <strong className="plan-popular-badge">Más popular</strong>}</div>
                  <h3>{plan.nombre}</h3>
                  <p className="plan-card-identity">{card.identity}</p>
                  <div className="plan-skill-panel">
                    <div className="plan-skill-visual"><span className="plan-skill-emblem">{plan.id === 'arsenal' ? 'A' : plan.id === 'striker' ? 'S' : 'IQ'}</span><span className="plan-skill-rank">{plan.id === 'arsenal' ? 'Rango 01' : plan.id === 'striker' ? 'Rango 02' : 'Rango 03'}</span><span className="plan-skill-xp">Ruta de desarrollo</span></div>
                    <div className="plan-skill-stats">
                      {(plan.id === 'arsenal' ? [['Técnica',2],['Análisis',1],['Planificación',0],['Táctica',0]] : plan.id === 'striker' ? [['Técnica',3],['Análisis',3],['Planificación',3],['Táctica',1]] : [['Técnica',4],['Análisis',4],['Planificación',4],['Táctica',4]]).map(([label,level]) => <div className="plan-stat" key={label}><span>{label}</span><div className="plan-stat-bars" aria-label={`${label}: ${level} de 4 segmentos`}>{[1,2,3,4].map((n) => <i key={n} data-filled={n <= level} />)}</div></div>)}
                    </div>
                  </div>
                  <div className="plan-card-price"><strong>{money(plan.precio)}</strong><span>/ mes</span></div>
                  <p className="plan-card-per-session">{perSession} € / sesión</p>
                  <p className="plan-card-frequency">{plan.sesionesSemana} {plan.sesionesSemana === 1 ? 'sesión' : 'sesiones'} / semana <span>·</span> 60 min</p>
                  <div className="plan-card-content">
                    <p className="plan-card-intro"><span>{card.intro}</span><span className="plan-feature-count">{card.highlights.length} habilidades</span></p>
                    <div className="plan-feature-grid">{card.highlights.map((item, index) => {
                      const featureNames = plan.id === 'arsenal' ? ['Evaluación técnica','Análisis en vídeo','Equipo de entrenamiento'] : plan.id === 'striker' ? ['Plan personalizado','Biblioteca de ejercicios','Trabajo por objetivos'] : ['Preparación de combate','Estrategia y táctica','Estilo y sparring'];
                      const featureMarks = plan.id === 'arsenal' ? ['◎','◫','↗︎'] : plan.id === 'striker' ? ['⌘','▤','◈'] : ['⚑','⌖','✳︎'];
                      return <div className="plan-feature-tile" key={item}><span className="plan-feature-index">0{index + 1}</span><span className="plan-feature-mark">{featureMarks[index]}</span><div className="plan-feature-copy"><strong>{featureNames[index]}</strong><p>{item}</p></div><span className="plan-feature-unlock">Incluido</span></div>;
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
  </>;
  const contenidoEmpresas = <>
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
        <div className="b2b-actions"><a className="primary-cta" href={waLink(PROPUESTA)} target="_blank" rel="noopener noreferrer">Diseñar una experiencia ↗︎</a><a className="secondary-cta" href={waLink('Hola, quiero información sobre las experiencias para empresas y hoteles.')} target="_blank" rel="noopener noreferrer">Pedir información por WhatsApp ↗︎</a></div>
  </>;
  const bloqueEmpresas = (
      <div id="empresas" className="journey-section content-section business-section">
        <style>{`.business-section .b2b-intro{max-width:760px;margin-bottom:34px}.business-section .b2b-offers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:28px 0 46px}.business-section .b2b-offer{border:1px solid rgba(255,255,255,.13);background:linear-gradient(145deg,rgba(255,255,255,.055),rgba(255,255,255,.018));padding:24px;min-height:190px}.business-section .b2b-offer .eyebrow{margin-bottom:14px}.business-section .b2b-offer h3{font-size:clamp(20px,2.5vw,28px);margin:0 0 10px}.business-section .b2b-offer p{color:rgba(241,241,238,.72);line-height:1.65;margin:0}.business-section .b2b-case{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,.8fr);gap:28px;padding:28px 0;border-top:1px solid rgba(255,255,255,.16);border-bottom:1px solid rgba(255,255,255,.16);margin:24px 0 34px}.business-section .b2b-facts{display:flex;gap:24px;flex-wrap:wrap;margin:22px 0}.business-section .b2b-fact strong{display:block;font-size:34px;letter-spacing:-.03em;color:#f1f3f6}.business-section .b2b-fact span{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:rgba(241,241,238,.65)}.business-section .b2b-proposals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0 30px}.business-section .b2b-proposal{padding:20px;border:1px solid rgba(255,255,255,.12)}.business-section .b2b-proposal p{color:rgba(241,241,238,.7);line-height:1.6}.business-section .b2b-process{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:24px 0}.business-section .b2b-process article{border-left:2px solid rgba(255,255,255,.34);padding:4px 14px}.business-section .b2b-process strong{display:block;margin-bottom:7px}.business-section .b2b-process span{font-size:14px;line-height:1.55;color:rgba(241,241,238,.68)}.business-section .b2b-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}@media(max-width:680px){.business-section .b2b-offers,.business-section .b2b-proposals,.business-section .b2b-case,.business-section .b2b-process{grid-template-columns:1fr}.business-section .b2b-offer{min-height:0}.business-section .b2b-case{gap:12px}.business-section .b2b-facts{gap:18px}}`}</style>
        {esEmpresas ? contenidoEmpresas : <Opcional data-principal titulo="Empresas, hoteles y eventos" texto="Experiencias a medida en Madrid">{contenidoEmpresas}</Opcional>}
      </div>
  );
  const titular = CASOS[caso].titulo ?? spatialHeroTitle;

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <div className="world" aria-hidden="true">
      <picture className="hero-cartel" aria-hidden="true"><source media="(min-aspect-ratio: 82/100)" srcSet="/pelicula/v5/ancha-cartel.webp" width="1280" height="720" /><img src="/pelicula/v5/alta-cartel.webp" width="720" height="1280" alt="" fetchpriority="low" decoding="async" /></picture>
      {worldReady && <Pelicula />}
    </div>
    <div className="grain" aria-hidden="true" />
    <header className="topbar topbar--arcade">
      <a className="brand" href="#inicio" onClick={(e) => { e.preventDefault(); go('inicio'); }} aria-label="Striking Motion Lab, inicio">
        <span className="brand-mark">S<span>/</span>ML</span>
        <span className="brand-caption">STRIKING MOTION LAB<br/>MADRID</span>
      </a>
      <a className="topbar-booking" href="#reserva" onClick={(e) => { e.preventDefault(); go('reserva'); }} aria-label="Ir a reservas">Reservar <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M12 5l7 7-7 7" /></svg></a>
      <button className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-controls="site-navigation" aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}><span/><span/></button>
      <nav id="site-navigation" className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Navegación principal">
        {navItems.map(([id, label]) => <button key={id} type="button" aria-current={active === id ? 'location' : undefined} onClick={() => go(id)}>{label}</button>)}
        <a className="nav-metodo" href="/metodo/">Método ↗︎</a><a href="/mi-sml">Mi SML ↗︎</a>
        <a className="nav-whatsapp" href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WhatsApp · {site.whatsappVisible}</a>
      </nav>
      <a className="top-index" href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WHATSAPP {site.whatsappVisible}</a>
    </header>

    {!esEmpresas && !reservaALaVista && !showGroupFinder && !apuntando && <button className="quick-booking" type="button" onClick={verHorarios}><span>{activeService === 'grupos' ? 'Ver grupos' : 'Ver horarios'}</span><span aria-hidden="true">↗︎</span></button>}
    <main id="contenido" className="arcade">
      <>
      <Chapter id="entrada" className="spatial-chapter spatial-chapter--entry">
        <div id="inicio" className="hero journey-section hero--portada">
        <Portada caso={caso} elegido={casoElegido} onElegir={elegirCaso} titular={titular} subtitulo={CASOS[caso].subtitulo ?? hero.subtitulo} disciplinas={hero.kicker}
          accion={esEmpresas ? { texto: 'Pedir propuesta', href: waLink(PROPUESTA), fuera: true } : { texto: RESERVAR_PORTADA, href: '#calendario', onClick: irAlCalendario }}
          whatsapp={waLink('Hola, quiero información sobre los entrenamientos.')} />
        <div className="hero-spatial-layout">
          <aside className="hero-spatial-console" aria-label={esEmpresas ? 'Pedir una propuesta' : 'Reservar directamente'}>
            <p className="hero-console-label">¿Ya lo tienes claro?</p>
            <div className="hero-actions hero-actions--editorial">
              {esEmpresas
                ? <a className="primary-cta" href={waLink(PROPUESTA)} target="_blank" rel="noopener noreferrer"><span>Pedir propuesta por WhatsApp</span></a>
                : <a className="primary-cta" href="#calendario" onClick={irAlCalendario}><span>{RESERVAR}</span><svg className="hero-cta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg></a>}
            </div>
            {!esEmpresas && <p className="hero-cta-note">{hero.notaReserva}</p>}
            {!esEmpresas && <p className="hero-precios">También <a href="#grupos" onClick={(event) => verFormato(event, 'grupos')}>en grupo, {money(groupFormat.precio)} la clase</a>.</p>}
            <p className="hero-context">{CASOS[caso].contexto ?? hero.entrada}</p>
            <a className="hero-resena" href={site.maps} target="_blank" rel="noopener noreferrer" aria-label="Reseña de Juan Vara en Google. Ver todas las reseñas"><q>El mejor entrenador que he tenido. Se adapta a todos los niveles.</q><small>Juan Vara · Ver reseñas en Google</small></a>
            <div className="hero-proof">{hero.confianza}</div>
            <div className="hero-method-discovery"><a className="hero-method-link" href="/metodo/"><span className="hero-method-copy"><strong>Descubre cómo entrenamos</strong><small>El método detrás de cada sesión</small></span><span className="hero-method-arrow" aria-hidden="true">→</span></a></div>
          </aside>
        </div>
        <div className="scroll-cue">DESLIZA PARA EXPLORAR ↓</div>
        </div>
      </Chapter>
      <Chapter id="slot" className="spatial-chapter spatial-chapter--pricing">
      <div id="camino" className="journey-section content-section camino">
        <Estas caso={caso} onElegir={elegirCaso} />
        {!esEmpresas && <Entrada caso={caso} />}
      </div>
      {esEmpresas && bloqueEmpresas}
      {/* Lo de entrenar sigue en la página aunque se mire el de empresas: guardado, para Google y para no perder lo elegido. */}
      <div className="recorrido" hidden={esEmpresas}>
        <SelectorFormato formato={activeService} onElegir={cambiarFormato} />
        <div id="service-pricing-panel" className="journey-section content-section formato" data-tramo>
          <Modalidad activa={activeService === 'individual'}>
            <article className={`format-detail-card ${esNivel ? 'format-detail-card--suya-nivel' : ''}`}>
              <div className="format-detail-media"><img src={esNivel ? '/images/cine/IMG_4698.webp' : '/images/cine/IMG_3476.webp'} width="738" height="907" alt="Sesión individual: el alumno golpea las manoplas que sujeta el entrenador" loading="lazy" decoding="async"/><span>Tú y yo solos · 60 minutos</span></div>
              <div className="format-detail-copy"><p className="eyebrow">Sesión individual</p><h3>Toda la hora, para ti.</h3><div className="format-service-price">{money(individualFormat.precio)} <span>/ sesión</span></div><p>{individualFormat.texto} Donde te venga bien en Madrid, con todo el material.</p><a className="format-detail-cta" href="#calendario" onClick={irAlCalendario}>Reservar · {money(individualFormat.precio)} <span>↗︎</span></a><small>Ahora no pagas nada.</small></div>
            </article>
          </Modalidad>
          <Modalidad activa={activeService === 'grupos'}>
            <article className="format-detail-card format-detail-card--group">
              <div className="format-detail-media">{activeService === 'grupos' && <video autoPlay muted loop playsInline webkit-playsinline="true" preload="metadata" poster="/Grupo_parejas_poster.jpg" aria-label="Vídeo de entrenamiento al aire libre en grupo reducido"><source src="/Grupo_parejas_12s_safari.mp4" type="video/mp4" /></video>}<span>En equipo · máximo 4 personas</span></div>
              <div className="format-detail-copy"><p className="eyebrow">Grupo reducido</p><h3>Entrena en equipo.</h3><div className="format-service-price">{money(groupFormat.precio)} <span>/ clase suelta</span></div><p>Muay Thai, boxeo y kickboxing en grupos de hasta 4 personas. Puedes empezar desde cero: adapto los ejercicios a tu nivel y corrijo tu técnica durante la sesión.</p><p className="format-bonuses">Prueba una clase suelta, sin plan mensual. Si repites, al mes sale mejor: {money(groupFormat.alMes[0])} con 1 día por semana · {money(groupFormat.alMes[1])} con 2 días</p><p>La clase que pruebas ya cuenta como la primera del mes: con 1 día por semana, pagas {money(groupFormat.alMes[0] - groupFormat.precio)} más y te quedan 3 clases.</p><GruposAbiertos pedir={activeService === 'grupos'} abierto={apuntando} onAbrir={setApuntando} plaza={plazaPedida} onPlaza={() => setPlazaPedida(null)} Limite={SpatialBoundary} /><button type="button" className="format-group-toggle" aria-expanded={showGroupFinder} onClick={() => { setGrupoPedido(null); setShowGroupFinder((value) => !value); }}>{showGroupFinder ? 'Cerrar el buscador de barrios' : '¿No hay en tu barrio? Pide uno'} <span aria-hidden="true">{showGroupFinder ? '−' : '+'}</span></button><small>Sin permanencia. Con 3 personas de tu barrio que puedan el mismo día abro grupo ahí.</small></div>
              {showGroupFinder && <div className="format-inline-map" id="buscar-grupo"><SpatialBoundary fallback={<p className="format-map-wait">No se ha podido abrir el mapa. <a href={waLink('Hola, quiero entrenar en un grupo reducido. ¿Qué grupos hay cerca de mi zona?')} target="_blank" rel="noopener noreferrer">Pregúntame por WhatsApp</a>.</p>}><React.Suspense fallback={<p className="format-map-wait" role="status">Abriendo el mapa…</p>}><GrupoFinder inicio={grupoPedido} onClose={() => setShowGroupFinder(false)} onPlanes={() => { setShowGroupFinder(false); chooseService('individual'); }} onReservar={(barrio) => irAlCalendario(null, { barrio })} frecuencia={1} /></React.Suspense></SpatialBoundary></div>}
            </article>
          </Modalidad>
        </div>
        <div className="journey-section content-section tramo" data-tramo hidden={!esNivel}><RecorridoNivel resena="Juan Vara" visible={esNivel} /></div>
        {!esNivel && <div className="journey-section content-section tramo tramo--sesion" data-tramo>{sesionPorDentro}</div>}
        {!esNivel && <div id="ocho-semanas" className="journey-section content-section semanas-section" data-tramo>{ochoSemanas}</div>}
        <div className="journey-section content-section tramo cierre-caso" data-tramo>
          <ResenasCaso titulo={esNivel ? 'Lo que dicen de entrenar conmigo.' : 'También empezaron de cero.'} resenas={suyas} />
          <p className="cierre-caso__boton"><a className="primary-cta" href={boton.href} onClick={boton.ir}><span>{boton.texto}</span></a>{activeService === 'grupos' && <a className="cierre-caso__otro" href="#grupos" onClick={abrirBuscador}>Pide uno en tu barrio</a>}</p>
        </div>
        <div id="entrenamiento" className="journey-section content-section pricing-section" data-tramo>
          <div className="precios-cabeza"><p className="eyebrow">Precios</p><h2>{esNivel ? 'Un plan para seguir subiendo.' : 'Y si te gusta, cada semana.'}</h2>
            {activeService === 'grupos' && <p className="lead">En grupo, al mes: {money(groupFormat.alMes[0])} con 1 día por semana o {money(groupFormat.alMes[1])} con 2. Estos son los de entrenar solo conmigo:</p>}
          </div>
            <Tarifas onSesion={irAlCalendario} />
          <h3 id="planes-mensuales" className="planes-titulo">Los tres planes mensuales</h3>
          {tarjetasPlanes}
          <Opcional titulo="Comparar solo, en grupo y plan mensual" texto="Precio por clase, día, sitio y compromiso">
            <Comparacion onReservar={irAlCalendario} onGrupos={(event) => verFormato(event, 'grupos')} onPlanes={verPlanes} />
          </Opcional>
          {esNivel && <Opcional titulo="Así es una sesión por dentro" texto="60 minutos, paso a paso">{sesionPorDentro}</Opcional>}
        </div>
        {esNivel && <div id="ocho-semanas" className="journey-section content-section semanas-section semanas-section--guardada" data-tramo><Opcional data-principal titulo="Programa de 8 semanas desde cero" texto="Por si vuelves después de un tiempo, o para quien empieza contigo">{ochoSemanas}</Opcional></div>}
      </div>
      </Chapter>
      <Threshold from="slot" to="proof-chen" />
      <Chapter id="proof-chen" className="spatial-chapter spatial-chapter--founder">
      <div id="alex" className="journey-section content-section founder-section">
        <p className="eyebrow">Tu entrenador</p><h2>Experiencia dentro y fuera del ring.</h2>
        <p className="lead founder-intro">Soy Alex Chen. Compito en Muay Thai y K1, y esa experiencia la pongo a tu nivel: fundamentos claros, correcciones y una progresión con sentido. No necesitas experiencia ni querer competir.</p>
        <CredentialGallery items={credentialItems} />
        <div className="founder-human"><figure><img src="/images/cine/chen-azotea.webp" width="1289" height="981" alt="Alex Chen en una sesión con manoplas al aire libre" loading="lazy" decoding="async"/><figcaption>En una sesión, con manoplas</figcaption></figure><figure className="founder-ring"><img src="/images/cine/IMG_3495.webp" width="738" height="1600" alt="Alex Chen, con pantalón rojo, en el ring durante una competición federada FEKM" loading="lazy" decoding="async"/><figcaption>En el ring, en competición FEKM</figcaption></figure></div>
        <h3 className="resenas-titulo">{resenasItem.label}</h3>
        <div className="resenas-fila" role="group" aria-label="Reseñas de alumnos" tabIndex={0}>{demas.slice(0, 3).map((r) => <blockquote key={r.autor}><p>{r.texto}</p><cite>{r.autor}</cite></blockquote>)}</div>
        {resenasItem.enlace && <a className="resenas-enlace" href={resenasItem.enlace.href} target="_blank" rel="noopener noreferrer">{resenasItem.enlace.label} ↗︎</a>}
        <Opcional titulo="Más reseñas de alumnos" texto={`${demas.length - 3} opiniones más`}>
        <Dossier item={{ label: 'Reseñas en Google', resenas: demas.slice(3) }} />
        </Opcional>
        <Opcional titulo="Mi trayectoria" texto="Competición y formación">
        <div className="founder-human"><figure><img src="/images/cine/chen-ring.webp" width="1290" height="1146" alt="Alex Chen golpeando la pera en el gimnasio" loading="lazy" decoding="async"/><figcaption>Entrenando en el gimnasio</figcaption></figure><figure><img src="/images/cine/IMG_3491.webp" width="738" height="1600" alt="Entrenamiento con manoplas en un parque" loading="lazy" decoding="async"/><figcaption>Entrenando al aire libre</figcaption></figure></div>
        {dossierItems.filter((item) => item.id !== 'metodo' && item.id !== 'resenas').map((item) => <Dossier item={item} key={item.id} />)}
        </Opcional>
        </div>
      </Chapter>

      <Threshold from="proof-chen" to="reserva" />
      <Chapter id="reserva" className="spatial-chapter spatial-chapter--booking">
      {esEmpresas && <div className="journey-section content-section booking-section booking-section--otro"><h2>¿También quieres entrenar tú?</h2><p className="lead">Sesiones individuales y en grupo en Madrid, desde cero o con experiencia.</p><p><a className="primary-cta" href="/?caso=empiezo" onClick={(event) => { event.preventDefault(); elegirCaso('cero'); }}><span>Ver cómo entrenar</span></a></p></div>}
      <div hidden={esEmpresas}>
      <div id="reserva-content" className="journey-section content-section booking-section">
        <p className="eyebrow">{reserva.subtitulo}</p><h2>Reserva tu primera sesión.</h2><p className="lead">Voy a tu zona de Madrid y llevo todo el material. {esNivel ? 'En una hora vemos qué corregir y por dónde seguir.' : 'No necesitas experiencia.'}</p>
        <div id="calendario" className="booking-calendar" aria-label="Calendario de disponibilidad y reservas">
          <ResumenReserva plan={planElegido} onCambiar={setPlanElegido} onGrupos={(event) => verFormato(event, 'grupos')} />
          <div className="booking-calendar-heading"><h3>Elige día, hora y sitio.</h3><p className="reserva-dudas">¿Tienes alguna duda? <a href={waLink('Hola, tengo una duda antes de reservar.')} target="_blank" rel="noopener noreferrer">Escríbeme por WhatsApp ↗︎</a></p></div>
          <Calendly conResumen conNivel={esNivel} plan={planElegido} onPlan={setPlanElegido} barrio={barrioReserva} hora={horaReserva} />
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
      </div>

      {!esEmpresas && bloqueEmpresas}
      </Chapter>
      </>
    </main>

    <footer className="footer footer-complete footer--arcade">
      <div><strong>{site.nombre}</strong><p>{site.claim} · {site.ciudad}</p><p>{site.disciplinas}</p></div>
      <div><strong>Contacto</strong><a href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WhatsApp · {site.whatsappVisible}</a><a href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram · {site.instagram.handle}</a><a href={site.maps} target="_blank" rel="noopener noreferrer">Google Maps</a></div>
      <div><strong>Acceso</strong><a href="/metodo/">Descubre el método ↗︎</a><a href="/muay-thai-san-blas-canillejas/">San Blas-Canillejas ↗︎</a><a href="/mi-sml">Mi SML ↗︎</a><a href={RUTAS.privacidad}>Política de privacidad</a><a href={RUTAS.aviso}>Aviso legal</a></div>
      <p className="footer-bottom" suppressHydrationWarning>© {new Date().getFullYear()} Striking Motion Lab · Madrid, España. Los servicios se realizan con reserva previa.</p>
    </footer>
  </>;
}
export default App;

