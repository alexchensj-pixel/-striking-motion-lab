import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  site, hero,
  dossierItems, reserva, faq, empresas, cierre, waLink
} from '../Data/Content.js';
import { image, eci, entrenamientoMedia, fotosSesion } from '../Data/Media.js';
import { CASOS, casoDe, conCaso } from '../Data/Casos.js';
import fotoPortada from '../Assets/Images/portada.webp';
import fotoPortadaMovil from '../Assets/Images/portada-movil.webp';
import { existingPlans, kitInicio, packs } from '../Data/Programs.js';
import { barrioDelEnlace, grupoDelEnlace } from '../Data/gruposApi.js';
import { plazaDelEnlace } from '../Data/misPlazas.js';
import { contarVisita } from '../Data/visita.js';
import { RUTAS } from '../Data/Legal.js';
import CredentialGallery from './CredentialGallery.jsx';
import Calendly from '../Experience/Reserva/Calendly.jsx';
import GruposAbiertos from '../Experience/Slot/GruposAbiertos.jsx';
import Etapas from './Etapas.jsx';
import { trainingStepVisual } from './trainingVisuals.js';
import Comparacion from './Comparacion.jsx';
import PlanDeck from './PlanDeck.jsx';
import { enlaceCaso, Entrada, Estas, Filtro, RecorridoNivel, ResenasCaso, SelectorFormato } from './Caso.jsx';
import Tarifas from './Tarifas.jsx';
import ResumenReserva from './ResumenReserva.jsx';
import SpatialBoundary from './SpatialBoundary.jsx';
import './portada.css'; // la última: ajusta también el calendario y el buscador de grupos

// Lo que no hace falta para leer ni para reservar se descarga después: el mapa de grupos y el buscador de horas.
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
      </span>
      <span className="training-card-copy">
        <span className="training-card-time">{step.time === 'VARIABLE' ? 'Según tu nivel' : `${step.time.replace(/\b0/g, '')} min`}</span>
        <strong>{step.title}</strong>
        <span className="training-card-short">{step.short}</span>
      </span>
    </button>
  );
}

// Cada capítulo de la página.
const Chapter = ({ id, className = '', children }) => <section id={id} className={className}>{children}</section>;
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
const etapas = [
  { semanas: '1–2', foto: entrenamientoMedia.exterior.poster, foco: '50% 100%', titulo: 'Atreverse a empezar', texto: 'Los primeros entrenamientos pueden sentirse extraños. No conoces los movimientos, te cuesta coordinarte y quizá piensas que no se te da bien. Poco a poco empiezas a entender tu cuerpo, ganar soltura y perder el miedo a equivocarte.' },
  { semanas: '3–4', foto: '/IMG_3489.webp', foco: '50% 50%', titulo: 'Empezar a notar el cambio', texto: 'Los movimientos empiezan a salirte con más naturalidad. Ya no tienes que pensar en cada detalle. Ganas coordinación, resistencia y confianza. Empiezas a notar que aquello que al principio parecía imposible ahora te sale.' },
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
  return <article className="proof-card"><small>{item.label}</small>{item.titulo && <h3>{item.titulo}</h3>}{item.datos?.map(([a, b]) => <p key={a}><b>{a}:</b> {b}</p>)}{item.texto?.map((line, i) => <p key={i}>{line}</p>)}{item.resenas?.map((review, i) => <blockquote key={review.autor || i}>“{typeof review === 'string' ? review : review.texto}”{review.autor && <cite>— {review.autor}</cite>}</blockquote>)}{item.enlace && <a href={item.enlace.href} target="_blank" rel="noopener noreferrer">{item.enlace.label}</a>}</article>;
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
  { id: 'wako', src: image.credencialWako, width: 900, height: 826, alt: 'Certificado oficial WAKO a nombre de CHEN HAN: 3.º puesto en K1, categoría -57 kg, en los I Juegos de Combate 2025 · Copa de España, club GK1 Team Trust Fitness Center', caption: 'Resultado oficial de la WAKO, a mi nombre: Chen Han', eyebrow: 'Resultado de competición', stat: '3.º', detail: 'K1 · −57 kg', note: 'Juegos de Combate 2025 · Copa de España' },
  { id: 'fekm', src: image.credencialFekm, width: 900, height: 683, alt: 'Licencia federativa FEKM a nombre de CHEN HAN para Kickboxing y Muay Thai, con el Consejo Superior de Deportes y el club GK-1 Team Carabanchel', caption: 'Licencia federativa, a mi nombre: Chen Han', eyebrow: 'Acreditación federativa', stat: 'FEKM', detail: 'Kickboxing y Muay Thai', note: 'Licencia federativa · Consejo Superior de Deportes' },
];
const SessionPhoto = ({ photo, alt, caption, framing = 'portrait' }) => <figure className={`service-media service-media--portrait ${framing === 'wide' ? 'service-media--wide' : ''}`}><img src={photo.src} width={photo.width} height={photo.height} alt={alt} loading="eager" decoding="async"/><figcaption>{caption}</figcaption></figure>;

const money = (value) => `${Number(value).toLocaleString('es-ES', { maximumFractionDigits: 2 })}\u00a0€`;
// El mismo botón en toda la página: siempre dice lo mismo y siempre lleva al calendario.
const RESERVAR = `Reserva tu primera sesión · ${money(existingPlans.find((plan) => plan.id === '1-1').precio)}`;

const PROPUESTA = 'Hola, quiero preparar una experiencia con SML para mi empresa, hotel, evento o marca.';

const monthlyPlanCopy = {
  arsenal: {
    descriptor: 'Fundamentos',
    identity: 'Empiezas con evaluación y análisis en vídeo para orientar qué corregir en tus siguientes sesiones.',
    intro: 'Incluye',
    highlights: ['Vemos de dónde partes y por dónde empezar.', 'Te grabo y ves qué corregir y cómo practicarlo.', 'Comba de entrenamiento de boxeo.'],
    nombres: ['Evaluación técnica', 'Análisis en vídeo', 'Equipo de entrenamiento'],
    cta: 'Empezar con Arsenal',
  },
  striker: {
    descriptor: 'Desarrollo',
    identity: 'Añade planificación personalizada y una biblioteca de ejercicios para dar continuidad al trabajo entre sesiones.',
    intro: 'Todo lo de Arsenal, y además',
    highlights: ['Cada sesión, planificada según lo que necesitas.', 'Elegidos para ti, para practicar entre sesiones.', 'Trabajo específico para lo que quieres conseguir.'],
    nombres: ['Plan personalizado', 'Biblioteca de ejercicios', 'Trabajo por objetivos'],
    cta: 'Empezar con Striker',
    popular: true,
  },
  'fight-iq': {
    descriptor: 'Dominio',
    identity: 'Para desarrollar estrategia, estilo y preparación específica de combate con seguimiento técnico.',
    intro: 'Todo lo de Striker, y además',
    highlights: ['Trabajo específico si quieres competir.', 'Leer al rival, elegir el momento y responder.', 'Tu forma de pelear y sparring supervisado, a tu nivel. No es obligatorio para empezar.'],
    nombres: ['Preparación de combate', 'Estrategia y táctica', 'Estilo y sparring'],
    cta: 'Empezar con Fight IQ',
  },
};

// Cuánto se trabaja cada cosa en cada plan, de 0 a 4.
const nivelesPlan = {
  arsenal: [['Técnica', 2], ['Análisis', 1], ['Planificación', 0], ['Táctica', 0]],
  striker: [['Técnica', 3], ['Análisis', 3], ['Planificación', 3], ['Táctica', 1]],
  'fight-iq': [['Técnica', 4], ['Análisis', 4], ['Planificación', 4], ['Táctica', 4]],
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
  const [sobreLaFoto, setSobreLaFoto] = useState(true); // la cabecera va en blanco encima de la foto y sobre fondo blanco después
  const [trainingStepIndex, setTrainingStepIndex] = useState(0);
  const trainingTrackRef = useRef(null);
  const pararSujecion = useRef(() => {});
  const [diasSemana, setDiasSemana] = useState(2);
  const goToTrainingStep = (index) => {
    const track = trainingTrackRef.current;
    const card = track?.children?.[index];
    if (!track || !card) return;
    setTrainingStepIndex(index);
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  };

  useEffect(() => contarVisita({ precios: '#service-pricing-panel', calendario: '#calendario' }), []);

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
    const foto = document.querySelector('.hero__foto');
    if (!foto || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entrada]) => setSobreLaFoto(entrada.isIntersecting), { rootMargin: '-72px 0px 0px 0px' });
    observer.observe(foto);
    return () => observer.disconnect();
  }, []);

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
  };
  const go = (id) => {
    if (esEmpresas && ['ocho-semanas', 'entrenamiento', 'reserva'].includes(id)) ponerCaso('cero'); // en el de empresas, lo de entrenar está guardado
    abrirOpcional(id);
    setActive(id);
    setMenuOpen(false);
    requestAnimationFrame(() => {
      bajarHasta(document.getElementById(chapterTarget[id] || id));
    });
  };
  const bajarA = (id) => { pararSujecion.current(); bajarHasta(document.getElementById(id)); };
  // Todos los botones de reservar llevan al calendario propio, con lo que pone el botón ya marcado: la sesión suelta o un plan.
  const irAlCalendario = (event, { plan = null, barrio = '' } = {}) => {
    event?.preventDefault();
    setPlanElegido(plan);
    if (barrio) setBarrioReserva(barrio);
    bajarA('calendario');
  };
  // «Reservar», en la barra que acompaña la lectura: a los horarios de lo que se está mirando. En 1:1 no cambia nada de lo que ya se haya elegido abajo.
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
    const sujetar = () => { if (leyendo) window.scrollBy({ top: leyendo.getBoundingClientRect().top - antes, behavior: 'instant' }); };
    sujetar();
    // La lista de grupos llega un momento después y también empuja: se sujeta hasta que está, o hasta que la persona toca la pantalla.
    const gestos = ['wheel', 'touchmove', 'keydown', 'mousedown'];
    const ficha = 'ResizeObserver' in window ? new ResizeObserver(sujetar) : null;
    ficha?.observe(document.getElementById('service-pricing-panel'));
    const soltar = () => { window.clearTimeout(plazo); ficha?.disconnect(); gestos.forEach((g) => window.removeEventListener(g, soltar)); document.documentElement.style.overflowAnchor = ''; };
    const plazo = window.setTimeout(soltar, 2500);
    gestos.forEach((g) => window.addEventListener(g, soltar, { passive: true }));
    pararSujecion.current(); pararSujecion.current = soltar;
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
  const sesionPorDentro = (
        <section className="training-experience" aria-labelledby="training-experience-title">
          <div className="training-experience-heading dos">
            <h2 id="training-experience-title">{esNivel ? 'La experiencia de entrenamiento' : 'Así es tu primera sesión, paso a paso.'}</h2>
            <p className="lead">{esNivel ? 'Una sesión guiada, adaptada a tu nivel y a tus objetivos.' : 'De cero a aprender a golpear, con todo guiado.'} {activeService === 'grupos' ? 'La clase en grupo' : 'El entrenamiento individual'} dura 60 minutos. Estos son los momentos que pueden formar parte del entrenamiento.</p>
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
            <div className="training-experience-level-card" hidden={esNivel}><div className="training-level-heading"><h3>Si empiezas desde cero</h3></div><p>Construimos la base progresivamente. Aprendes a colocarte, mantener la guardia y ejecutar los primeros movimientos.</p></div>
            <div className="training-experience-level-card" hidden={!esNivel}><div className="training-level-heading"><h3>Si ya tienes experiencia</h3></div><p>Profundizamos en combinaciones, defensas, esquivas, bloqueos, contraataques y situaciones técnicas más complejas.</p></div>
          </div>
        </section>
  );
  const ochoSemanas = <>
        <div className="semanas-inicio">
          <h2>En 8{'\u00a0'}semanas puedes dejar de sentirte un principiante. Y empezar a{'\u00a0'}sentirte capaz.</h2>
          <p className="semanas-entrada">Una sesión por semana, desde cero. Cada dos semanas sabes hacer algo que antes no sabías.</p>
        </div>
        <Etapas etapas={etapas} logros={tecnicaPorDias[1].fases} />
        <p className="semanas-nota">Es una guía con una sesión por semana: adapto el ritmo a tu punto de partida y a cómo avances.</p>
        <ul className="semanas-datos" aria-label="Qué incluyen las 8 semanas">
          <li><b>8 sesiones</b><span>de 60 minutos, una por semana</span></li>
          <li><b>1:1</b><span>tú y yo solos, o en grupo, 4 como mucho</span></li>
          <li><b>Tus vídeos</b><span>de cada clase: comparas el primer día y el último</span></li>
          <li><b>El material</b><span>todo, lo llevo yo</span></li>
        </ul>
        <p className="semanas-total">Las 8 semanas son dos meses: <strong>{money(planUnDia.precio)}/mes individual</strong> o <strong>{money(groupFormat.alMes[0])}/mes en grupo</strong>. Pagas mes a mes y paras cuando quieras. También puedes probar antes: una sesión individual, {money(individualFormat.precio)}, o una clase en grupo, {money(groupFormat.precio)}.</p>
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
            <div className="monthly-plans-deck"><PlanDeck key={caso} className="plan-grid" nombres={planesEnOrden.map((plan) => ({ id: plan.id, nombre: plan.nombre, precio: money(plan.precio) }))}>
              {planesEnOrden.map((plan) => {
                const card = monthlyPlanCopy[plan.id];
                const monthlySessions = plan.sesionesSemana * 4;
                const perSession = (plan.precio / monthlySessions).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                return <article className={`plan-card plan-card-${plan.id}`} key={plan.id}>
                  <p className="plan-card-top"><span>{card.descriptor}</span>{card.popular && <strong>El más popular</strong>}</p>
                  <h3>{plan.nombre}</h3>
                  <p className="plan-card-price"><strong>{money(plan.precio)}</strong><span>al mes</span></p>
                  <p className="plan-card-frequency">{plan.sesionesSemana} {plan.sesionesSemana === 1 ? 'sesión' : 'sesiones'} de 60 min por semana. {perSession} € cada una.</p>
                  <p className="plan-card-identity">{card.identity}</p>
                  <ul className="plan-card-niveles">
                    {nivelesPlan[plan.id].map(([label, level]) => <li key={label}>{label}<span role="img" aria-label={`${level} de 4`}>{[1, 2, 3, 4].map((n) => <i key={n} data-filled={n <= level} />)}</span></li>)}
                  </ul>
                  <div className="plan-card-content">
                    <p>{card.intro}</p>
                    <ul>{card.highlights.map((item, index) => <li key={item}><strong>{card.nombres[index]}</strong>{item}</li>)}</ul>
                  </div>
                  <a className="plan-card-action" href="#calendario" onClick={(event) => irAlCalendario(event, { plan: plan.id })}>{card.cta}</a>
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
          <h2>Una experiencia que convierte el combate en algo que se vive.</h2>
          <p className="lead">Deportes de combate, a medida de tu público: diseño y ejecuto experiencias de Muay Thai, boxeo y kickboxing para empresas, hoteles, eventos y marcas. Yo pongo el entrenador, el material y la coordinación; tú pones el espacio y el público.</p>
        </div>
        <div className="b2b-offers">
          <article className="b2b-offer"><h3>Empresas & equipos</h3><p>Actividades participativas para team building, bienestar y encuentros internos. Adaptadas al tamaño del grupo, al espacio y al objetivo del evento.</p></article>
          <article className="b2b-offer"><h3>Hoteles & huéspedes</h3><p>Sesiones privadas individuales, en pareja o para pequeños grupos. Una experiencia premium que el hotel puede ofrecer como actividad para sus huéspedes.</p></article>
          <article className="b2b-offer"><h3>Eventos & activaciones</h3><p>Demostraciones, introducciones guiadas y participación del público con tatami, material y dirección técnica.</p></article>
          <article className="b2b-offer"><h3>Marcas & colaboraciones</h3><p>Experiencias deportivas integradas en lanzamientos, campañas y acciones de marca, diseñadas alrededor del público y del contexto.</p></article>
        </div>
        <div className="b2b-case">
          <div>
            <p className="nota">Proyecto realizado</p><h3 className="subsection-title">El Corte Inglés · Experiencia Muay Thai</h3>
            <p>Activación realizada durante dos jornadas, con ocho intervenciones programadas de 20 minutos. Un entrenador y dos peleadores realizaron demostraciones técnicas y participación guiada. SML se encargó de la dirección deportiva y del material.</p>
            <div className="b2b-facts"><div className="b2b-fact"><strong>2</strong><span>jornadas</span></div><div className="b2b-fact"><strong>8</strong><span>intervenciones programadas</span></div><div className="b2b-fact"><strong>2026</strong><span>Madrid</span></div></div>
            <p>Un formato que combina exhibición y participación: el público no solo observa, también puede probar la actividad con acompañamiento profesional.</p>
          </div>
          <div><h4>Del concepto a la ejecución</h4><p>Montaje de zona y tatami, material, demostraciones, explicación técnica y participación guiada. Cada activación se dimensiona según el espacio, los horarios y el flujo de asistentes.</p><div className="eci-proof"><img src={eci.set} width="960" height="1200" alt="Zona de Muay Thai montada en El Corte Inglés, con el cartel, el tatami y el material" loading="lazy" decoding="async"/><img src={eci.participacion} alt="Participación guiada del público en la activación de Muay Thai de El Corte Inglés" loading="lazy"/><img src={eci.demostracionPoster} alt="Demostración técnica de Muay Thai en El Corte Inglés" loading="lazy"/></div></div>
        </div>
        <h3 className="subsection-title">Para hoteles</h3>
        <div className="b2b-proposals">
          <article className="b2b-proposal"><h3>Sesión privada para huéspedes</h3><p>Individual, en pareja o en grupos de 3–4 personas, dentro del propio hotel y sin que el huésped tenga que traer nada.</p></article>
          <article className="b2b-proposal"><h3>Adaptada a tu operativa</h3><p>Horarios, espacio y reservas se acuerdan contigo antes de empezar, para que el equipo del hotel no cargue con más trabajo.</p></article>
        </div>
        <h3 className="subsection-title">Cómo lo hacemos</h3>
        <div className="b2b-process"><article><strong>Diseñamos</strong><span>Definimos objetivo, audiencia, duración, aforo y espacio.</span></article><article><strong>Producimos</strong><span>SML aporta entrenador, material y coordinación de la experiencia.</span></article><article><strong>Activamos</strong><span>Tú aportas el espacio y el acceso al público; nosotros lo ejecutamos y ajustamos el formato.</span></article></div>
        <p>{empresas.ayuda}</p>
        <div className="b2b-actions"><a className="primary-cta" href={waLink(PROPUESTA)} target="_blank" rel="noopener noreferrer">Diseñar una experiencia</a><a className="secondary-cta" href={waLink('Hola, quiero información sobre las experiencias para empresas y hoteles.')} target="_blank" rel="noopener noreferrer">Pedir información por WhatsApp</a></div>
  </>;
  const bloqueEmpresas = (
      <div id="empresas" className="seccion business-section">
        {esEmpresas ? contenidoEmpresas : <Opcional data-principal titulo="Empresas, hoteles y eventos" texto="Experiencias a medida en Madrid">{contenidoEmpresas}</Opcional>}
      </div>
  );
  const titular = CASOS[caso].titulo ?? spatialHeroTitle;

  return <div className="portada">
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <header className={`topbar ${sobreLaFoto ? '' : 'topbar--blanca'}`}>
      <a className="brand" href="#inicio" onClick={(e) => { e.preventDefault(); go('inicio'); }} aria-label="Striking Motion Lab, inicio">
        <span className="brand-mark">S<span>/</span>ML</span>
        <span className="brand-caption">Striking Motion Lab<br/>Madrid</span>
      </a>
      <a className="topbar-booking" href="#reserva" onClick={(e) => { e.preventDefault(); go('reserva'); }} aria-label="Ir a reservas">Reservar</a>
      <button className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-controls="site-navigation" aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}><span/><span/></button>
      <nav id="site-navigation" className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Navegación principal">
        {navItems.map(([id, label]) => <button key={id} type="button" aria-current={active === id ? 'location' : undefined} onClick={() => go(id)}>{label}</button>)}
        <a className="nav-metodo" href="/metodo/">Método</a><a href="/mi-sml">Mi SML</a>
      </nav>
      <a className="top-index" href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WhatsApp {site.whatsappVisible}</a>
    </header>

    <main id="contenido">
      <>
      <Chapter id="entrada">
        <div id="inicio" className="hero" data-caso={caso}>
          <picture className="hero__foto"><source media="(min-width: 761px)" srcSet={fotoPortada} width="2000" height="1250" /><img src={fotoPortadaMovil} width="1080" height="1612" alt="Alex Chen y un alumno trabajan con manoplas en una azotea de Madrid" fetchpriority="high" /></picture>
          <div className="hero__texto">
            <h1>{titular.map((line, i) => <React.Fragment key={line}>{line}{i < titular.length - 1 && <br/>}</React.Fragment>)}</h1>
            <p>{CASOS[caso].subtitulo ?? hero.subtitulo}</p>
          </div>
          <div className="hero__pie">
            <Filtro caso={caso} elegido={casoElegido} onElegir={elegirCaso} />
            {esEmpresas
              ? <a className="hero__reservar" href={waLink(PROPUESTA)} target="_blank" rel="noopener noreferrer"><small>¿Ya lo tienes claro?</small><strong>Pide propuesta por WhatsApp</strong></a>
              : <a className="hero__reservar" href="#calendario" onClick={irAlCalendario}><small>¿Ya lo tienes claro?</small><strong>{RESERVAR}</strong></a>}
          </div>
        </div>
        <div className="carta">
          <a className="carta__cita" href={site.maps} target="_blank" rel="noopener noreferrer" aria-label="Reseña de Juan Vara en Google. Ver todas las reseñas"><q>El mejor entrenador que he tenido. Se adapta a todos los niveles.</q><small>Juan Vara · Ver reseñas en Google</small></a>
          <div className="carta__datos">
            <p className="hero-context">{CASOS[caso].contexto ?? hero.entrada}</p>
            {!esEmpresas && <p>{hero.notaReserva} También <a href="#grupos" onClick={(event) => verFormato(event, 'grupos')}>en grupo, {money(groupFormat.precio)} la clase</a>.</p>}
            <p>{hero.confianza}</p>
            <p className="carta__enlaces"><a href="/metodo/">Descubre cómo entrenamos</a>{!esEmpresas && <a href={enlaceCaso('empresas')} onClick={(event) => { event.preventDefault(); elegirCaso('empresas'); }}>¿Eres empresa, hotel o evento?</a>}</p>
          </div>
        </div>
      </Chapter>
      <Chapter id="slot" className="entrenar">
      <div id="camino" className="seccion camino">
        <Estas caso={caso} onElegir={elegirCaso} />
        {!esEmpresas && <div className="dos"><Entrada caso={caso} /></div>}
      </div>
      {esEmpresas && bloqueEmpresas}
      {/* Lo de entrenar sigue en la página aunque se mire el de empresas: guardado, para Google y para no perder lo elegido. */}
      <div className="recorrido" hidden={esEmpresas}>
        <SelectorFormato formato={activeService} onElegir={cambiarFormato} onReservar={verHorarios} />
        <div id="service-pricing-panel" className="seccion formato" data-tramo>
          <Modalidad activa={activeService === 'individual'}>
            <article className={`format-detail-card ${esNivel ? 'format-detail-card--suya-nivel' : ''}`}>
              <div className="format-detail-media"><img src={esNivel ? '/images/IMG_4698.webp' : fotosSesion.individual[1].src} width="738" height="907" alt="Sesión individual: el alumno golpea las manoplas que sujeta el entrenador" loading="lazy" decoding="async"/></div>
              <div className="format-detail-copy"><h3>Toda la hora, para ti.</h3><div className="format-service-price">{money(individualFormat.precio)} <span>la sesión de 60 minutos, tú y yo solos</span></div><p>{individualFormat.texto} Donde te venga bien en Madrid, con todo el material.</p><a className="format-detail-cta" href="#calendario" onClick={irAlCalendario}>Reservar · {money(individualFormat.precio)}</a><small>Ahora no pagas nada. Si sigues con un plan mensual, ya cuenta como tu primera sesión y pagas solo la diferencia.</small></div>
            </article>
          </Modalidad>
          <Modalidad activa={activeService === 'grupos'}>
            <article className="format-detail-card format-detail-card--group">
              <div className="format-detail-media">{activeService === 'grupos' && <video autoPlay muted loop playsInline webkit-playsinline="true" preload="metadata" poster="/Grupo_parejas_poster.jpg" aria-label="Vídeo de entrenamiento al aire libre en grupo reducido"><source src="/Grupo_parejas_12s_safari.mp4" type="video/mp4" /></video>}</div>
              <div className="format-detail-copy"><h3>Entrena en equipo.</h3><div className="format-service-price">{money(groupFormat.precio)} <span>la clase suelta, 4 personas como máximo</span></div><p>Muay Thai, boxeo y kickboxing en grupos de hasta 4 personas. Puedes empezar desde cero: adapto los ejercicios a tu nivel y corrijo tu técnica durante la sesión.</p><p className="format-bonuses">Prueba una clase suelta, sin plan mensual. Si repites, al mes sale mejor: {money(groupFormat.alMes[0])} con 1 día por semana · {money(groupFormat.alMes[1])} con 2 días</p><p>La clase que pruebas ya cuenta como la primera del mes: con 1 día por semana, pagas {money(groupFormat.alMes[0] - groupFormat.precio)} más y te quedan 3 clases.</p><GruposAbiertos pedir={activeService === 'grupos'} abierto={apuntando} onAbrir={setApuntando} plaza={plazaPedida} onPlaza={() => setPlazaPedida(null)} Limite={SpatialBoundary} /><button type="button" className="format-group-toggle" aria-expanded={showGroupFinder} onClick={() => { setGrupoPedido(null); setShowGroupFinder((value) => !value); }}>{showGroupFinder ? 'Cerrar el buscador de barrios' : '¿No hay en tu barrio? Pide uno'} <span aria-hidden="true">{showGroupFinder ? '−' : '+'}</span></button><small>Sin permanencia. Con 3 personas de tu barrio que puedan el mismo día abro grupo ahí.</small></div>
              {showGroupFinder && <div className="format-inline-map" id="buscar-grupo"><SpatialBoundary fallback={<p className="format-map-wait">No se ha podido abrir el mapa. <a href={waLink('Hola, quiero entrenar en un grupo reducido. ¿Qué grupos hay cerca de mi zona?')} target="_blank" rel="noopener noreferrer">Pregúntame por WhatsApp</a>.</p>}><React.Suspense fallback={<p className="format-map-wait" role="status">Abriendo el mapa…</p>}><GrupoFinder inicio={grupoPedido} onClose={() => setShowGroupFinder(false)} onPlanes={() => { setShowGroupFinder(false); chooseService('individual'); }} onReservar={(barrio) => irAlCalendario(null, { barrio })} frecuencia={1} /></React.Suspense></SpatialBoundary></div>}
            </article>
          </Modalidad>
        </div>
        <div className="seccion tramo" data-tramo hidden={!esNivel}><RecorridoNivel resena="Juan Vara" visible={esNivel} /></div>
        {!esNivel && <div className="seccion tramo tramo--sesion" data-tramo>{sesionPorDentro}</div>}
        {!esNivel && <div id="ocho-semanas" className="seccion semanas-section" data-tramo>{ochoSemanas}</div>}
        <div className="seccion tramo cierre-caso" data-tramo>
          <ResenasCaso titulo={esNivel ? 'Lo que dicen de entrenar conmigo.' : 'También empezaron de cero.'} resenas={suyas} />
          <p className="cierre-caso__boton"><a className="primary-cta" href={boton.href} onClick={boton.ir}><span>{boton.texto}</span></a>{activeService === 'grupos' && <a className="cierre-caso__otro" href="#grupos" onClick={abrirBuscador}>Pide uno en tu barrio</a>}</p>
        </div>
        <div id="entrenamiento" className="seccion pricing-section" data-tramo>
          <div className="precios-cabeza"><h2>{esNivel ? 'Un plan para seguir subiendo.' : 'Y si te gusta, cada semana.'}</h2>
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
        {esNivel && <div id="ocho-semanas" className="seccion semanas-section semanas-section--guardada" data-tramo><Opcional data-principal titulo="Programa de 8 semanas desde cero" texto="Por si vuelves después de un tiempo, o para quien empieza contigo">{ochoSemanas}</Opcional></div>}
      </div>
      </Chapter>
      <Chapter id="proof-chen" className="entrenador">
      <figure className="entrenador__foto"><img src={image.chenRing} width="1290" height="1146" alt="Alex Chen golpeando la pera en el gimnasio" loading="lazy" decoding="async"/></figure>
      <div id="alex" className="seccion founder-section">
        <h2>Experiencia dentro y fuera del ring.</h2>
        <p className="lead founder-intro">Soy Alex Chen. Compito en Muay Thai y K1, y esa experiencia la pongo a tu nivel: fundamentos claros, correcciones y una progresión con sentido. No necesitas experiencia ni querer competir.</p>
        <CredentialGallery items={credentialItems} />
        <div className="founder-human"><figure className="founder-ring"><img src={fotosSesion.competicion[0].src} width={fotosSesion.competicion[0].width} height={fotosSesion.competicion[0].height} alt="Alex Chen, con pantalón rojo, en el ring durante una competición federada FEKM" loading="lazy" decoding="async"/><figcaption>En el ring, en competición FEKM</figcaption></figure></div>
        <h3 className="resenas-titulo">{resenasItem.label}</h3>
        <div className="resenas-fila" role="group" aria-label="Reseñas de alumnos" tabIndex={0}>{demas.slice(0, 3).map((r) => <blockquote key={r.autor}><p>{r.texto}</p><cite>{r.autor}</cite></blockquote>)}</div>
        {resenasItem.enlace && <a className="resenas-enlace" href={resenasItem.enlace.href} target="_blank" rel="noopener noreferrer">{resenasItem.enlace.label}</a>}
        <Opcional titulo="Más reseñas de alumnos" texto={`${demas.length - 3} opiniones más`}>
        <Dossier item={{ label: 'Reseñas en Google', resenas: demas.slice(3) }} />
        </Opcional>
        <Opcional titulo="Mi trayectoria" texto="Competición y formación">
        <div className="founder-human"><figure><img src={image.chenAzotea} width="1289" height="981" alt="Alex Chen en una sesión con manoplas al aire libre" loading="lazy" decoding="async"/><figcaption>En una sesión, con manoplas</figcaption></figure><figure><img src={fotosSesion.competicion[1].src} width={fotosSesion.competicion[1].width} height={fotosSesion.competicion[1].height} alt="Entrenamiento con manoplas en un parque" loading="lazy" decoding="async"/><figcaption>Entrenando al aire libre</figcaption></figure></div>
        {dossierItems.filter((item) => item.id !== 'metodo' && item.id !== 'resenas').map((item) => <Dossier item={item} key={item.id} />)}
        </Opcional>
        </div>
      </Chapter>
      <Chapter id="reserva" className="reservar">
      {esEmpresas && <div className="seccion booking-section booking-section--otro"><h2>¿También quieres entrenar tú?</h2><p className="lead">Sesiones individuales y en grupo en Madrid, desde cero o con experiencia.</p><p><a className="primary-cta" href="/?caso=empiezo" onClick={(event) => { event.preventDefault(); elegirCaso('cero'); }}><span>Ver cómo entrenar</span></a></p></div>}
      <div hidden={esEmpresas}>
      <div id="reserva-content" className="seccion booking-section">
        <h2>Reserva tu primera sesión.</h2><p className="lead">Voy a tu zona de Madrid y llevo todo el material. {esNivel ? 'En una hora vemos qué corregir y por dónde seguir.' : 'No necesitas experiencia.'}</p>
        <div id="calendario" className="booking-calendar" aria-label="Calendario de disponibilidad y reservas">
          <ResumenReserva plan={planElegido} onCambiar={setPlanElegido} onGrupos={(event) => verFormato(event, 'grupos')} />
          <div className="booking-calendar-heading"><h3>Elige día, hora y sitio.</h3></div>
          <Calendly conResumen plan={planElegido} onPlan={setPlanElegido} barrio={barrioReserva} hora={horaReserva} />
        </div>
        <div className="booking-grid booking-grid--secondary"><article><h3>¿No encuentras un{'\u00a0'}horario que te{'\u00a0'}encaje?</h3>{buscaHora
          ? <SpatialBoundary fallback={<p>No se ha podido abrir. Recarga la página y vuelve a intentarlo.</p>}><React.Suspense fallback={<p role="status">Abriendo…</p>}><OtraHora onElegir={(iso) => setHoraReserva({ iso })} /></React.Suspense></SpatialBoundary>
          : <><p>Dime qué días puedes y te enseño todas las horas libres de esos días. Si no te va ninguna, te busco yo una.</p><button type="button" className="secondary-cta" onClick={() => setBuscaHora(true)}>Buscar hora por mis días</button></>}</article></div>
        <h3 className="subsection-title">Antes, durante y después</h3><ol className="booking-steps">{reserva.despues.map(([cuando, texto]) => <li key={cuando}><strong>{cuando}</strong>{texto}</li>)}</ol>
        <div className="faq"><h3>Preguntas frecuentes</h3>{faq.map((item, i) => <article key={item.q}><button type="button" aria-expanded={faqOpen === i} aria-controls={`faq-${i}`} onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}>{item.q}<span>{faqOpen === i ? '−' : '+'}</span></button><p id={`faq-${i}`} hidden={faqOpen !== i}>{item.a}</p></article>)}</div>
        <Opcional id="packs" titulo="Packs y kit de material" texto={`Kit completo y tu primera sesión, desde ${money(Math.min(...packs.map((p) => p.precio)))} · para ti o para regalar`}>
        <aside className="what-to-bring kit-upsell" aria-label="Equipamiento personal opcional">
          <div className="kit-upsell-heading">
            <p className="nota">Opcional: no hace falta para empezar</p>
            <h3>Tu propio equipo. Tu elección.</h3>
            <p>El kit completo y tu primera sesión, juntos: para ti o para regalar. Si solo quieres entrenar, no necesitas comprar nada: yo llevo el equipo a las sesiones.</p>
          </div>
          <div className="kit-packs" role="group" aria-label="Elige un pack o solo el kit">
            <span className="kit-picker-label">Elige tu pack</span>
            {[...packs, { id: 'kit', nombre: 'Solo el kit', sesion: 'Sin sesión', precio: kitInicio.precio }].map((p) => { const elegido = p.id === (pack?.id || 'kit'); return <button key={p.id} type="button" className={`kit-color-option ${elegido ? 'is-selected' : ''}`} aria-pressed={elegido} onClick={() => setPackElegido(p.id)}><strong>{p.nombre}</strong><small>{p.sesion}</small><b>{money(p.precio)}</b></button>; })}
          </div>
          <div className="kit-product-layout">
            <div className="kit-product-gallery">
              <div className="kit-product-main-image">
                <img src={kitGloveImages[kitGloveColor]} alt={`Guantes de boxeo Venum ${kitGloveColor === 'black' ? 'negros' : 'azules'}`} loading="lazy" />
              </div>
              <div className="kit-color-picker" role="group" aria-label="Elige el color de los guantes">
                <span className="kit-picker-label">Guantes: elige color</span>
                <button type="button" className={`kit-color-option ${kitGloveColor === 'black' ? 'is-selected' : ''}`} aria-pressed={kitGloveColor === 'black'} onClick={() => setKitGloveColor('black')}><img src={kitGloveImages.black} alt="" /><span>Negro</span></button>
                <button type="button" className={`kit-color-option ${kitGloveColor === 'blue' ? 'is-selected' : ''}`} aria-pressed={kitGloveColor === 'blue'} onClick={() => setKitGloveColor('blue')}><img src={kitGloveImages.blue} alt="" /><span>Azul</span></button>
              </div>
            </div>
            <div className={`kit-included ${pack ? 'kit-included--pack' : ''}`}>
              <p className="kit-picker-label">{pack ? `El pack ${pack.nombre} incluye` : 'El kit incluye'}</p>
              <div className="kit-included-item"><img src="/images/kit/wolon-wraps.webp" alt="Vendas de boxeo naranjas" loading="lazy" /><span>Vendas naranjas</span></div>
              <div className="kit-included-item"><img src="/images/kit/skore-mouthguard.webp" alt="Protector bucal negro con caja" loading="lazy" /><span>Protector bucal</span></div>
              {pack && <ul className="kit-included-list">{pack.ademas.map(([titulo, detalle]) => <li key={titulo}><span>{titulo}{detalle && <small>{detalle}</small>}</span></li>)}</ul>}
              <div className="kit-included-note">{pack ? `${pack.formato === 'grupo' ? `Puedes traer a un amigo a la sesión por solo ${money(groupFormat.precio)}. ` : ''}Por separado, el kit y la sesión son ${money(kitInicio.precio + formatPlans.find((p) => p.id === pack.formato).precio)}, sin comba ni rutinas.` : 'Un par de guantes + vendas + protector bucal'}</div>
            </div>
          </div>
          <div className="kit-upsell-offer">
            <div><strong className="kit-upsell-price">{money(pack ? pack.precio : kitInicio.precio)}</strong><span>Pago único · {pack ? 'kit, comba y primera sesión' : 'kit completo'}</span></div>
            <a className={pack ? 'kit-pedir' : undefined} href={waLink(pack ? `Hola, quiero el pack ${pack.nombre} de ${pack.precio} €, con los guantes de color ${guantes}. ¿Cuándo me lo puedes dar?` : `Hola, quiero consultar el kit personal de entrenamiento de ${kitInicio.precio} €. Elijo los guantes de color ${guantes}.`)} target="_blank" rel="noopener noreferrer">{pack ? `Pedir el pack ${pack.nombre}` : `Ver disponibilidad del kit ${guantes}`}</a>
            <small>Se entrega y se abona en persona, en efectivo.</small>
          </div>
        </aside>
        </Opcional>
      </div>
      </div>

      {!esEmpresas && bloqueEmpresas}
      </Chapter>
      {!esEmpresas && <div className="cierre"><img src="/images/IMG_4697.webp" width="1200" height="1500" alt="Alex Chen lanza una patada a las manoplas en un parque de Madrid, al caer la tarde" loading="lazy" decoding="async" /><p>En tu casa, en un parque o donde te venga bien en Madrid.</p><a className="primary-cta" href={boton.href} onClick={boton.ir}>{boton.texto}</a></div>}
      </>
    </main>

    <footer className="footer footer-complete">
      <div><strong>{site.nombre}</strong><p>{site.claim} · {site.ciudad}</p><p>{site.disciplinas}</p></div>
      <div><strong>Contacto</strong><a href={waLink('Hola, quiero información sobre los entrenamientos.')} target="_blank" rel="noopener noreferrer">WhatsApp · {site.whatsappVisible}</a><a href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram · {site.instagram.handle}</a><a href={site.maps} target="_blank" rel="noopener noreferrer">Google Maps</a></div>
      <div><strong>Acceso</strong><a href="/metodo/">Descubre el método</a><a href="/muay-thai-san-blas-canillejas/">San Blas-Canillejas</a><a href="/mi-sml">Mi SML</a><a href={RUTAS.privacidad}>Política de privacidad</a><a href={RUTAS.aviso}>Aviso legal</a></div>
      <p className="footer-bottom" suppressHydrationWarning>© {new Date().getFullYear()} Striking Motion Lab · Madrid, España. Los servicios se realizan con reserva previa.</p>
    </footer>
  </div>;
}
export default App;

