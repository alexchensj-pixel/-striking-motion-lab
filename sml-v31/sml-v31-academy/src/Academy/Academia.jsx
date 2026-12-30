import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { waLink } from '../Data/Content.js';
import heroLab from '../Assets/Images/hero-lab.webp';
import stillMuayThai from '../Assets/Images/still-muay-thai.jpg';
import { LECCIONES, SEMANAS, TOTAL, enlaceLeccion } from './lecciones.js';
import { useProgreso } from './progreso.js';
import Comparacion from './Comparacion.jsx';
import Programa from './Programa.jsx';
import Leccion from './Leccion.jsx';
import { PARTES } from './arsenal/contenido.js';
import './academia.css';
import './mejoras.css';
import './arsenal/arsenal.css';

const Arsenal = lazy(() => import('./arsenal/Arsenal.jsx'));

const INICIO = '/academia'; const TEMARIO = '/academia?view=program'; const ARSENAL = '/academia?view=arsenal&parte=';
const minusculas = (texto) => String(texto || '').toLocaleLowerCase('es');
const INFORMACION = waLink('Hola, quiero información sobre el curso online de Boxeo y Muay Thai para principiantes de SML Academy.');

const SEMANA = [
  ['Aprende', 'La lección en vídeo y paso a paso, con su error más común al lado.'],
  ['Entrena', 'Un entrenador en 3D te pone las manoplas y te canta el combo. Solo con golpes que ya conoces.'],
  ['Grábate', 'Medio minuto con el móvil. El vídeo no sale de él.'],
  ['Corrige', 'La web te dice qué cambiar primero y te lleva a la lección y al ejercicio. Al final, comparas tu primer vídeo con el último.'],
];

export default function Academia() {
  const [direccion, setDireccion] = useState(() => window.location.search);
  const progreso = useProgreso(LECCIONES);
  const { completadas, vistas, ver } = progreso;

  // Cada pantalla tiene su dirección: el botón «atrás», recargar y compartir una lección funcionan.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const alVolver = () => setDireccion(window.location.search);
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, []);
  useLayoutEffect(() => { window.scrollTo(0, window.history.state?.y || 0); }, [direccion]);
  const ir = (destino) => {
    window.history.replaceState({ y: window.scrollY }, '');
    window.history.pushState({}, '', destino);
    setDireccion(window.location.search);
  };

  const parametros = new URLSearchParams(direccion);
  const pedida = minusculas(parametros.get('lesson'));
  const leccion = pedida ? LECCIONES.find((l) => minusculas(l.title) === pedida) : null;
  const arsenal = parametros.get('view') === 'arsenal' && !pedida ? PARTES.find((p) => p.id === parametros.get('parte')) || PARTES[0] : null;
  const vista = leccion ? 'lesson' : arsenal ? 'arsenal' : pedida || parametros.get('view') === 'program' ? 'program' : 'home'; // si la lección no existe, el temario
  useEffect(() => { if (leccion) ver(leccion.clave); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [leccion]);
  useEffect(() => { document.title = leccion || arsenal ? `${(leccion || arsenal).title || arsenal.titulo} | SML Academy` : 'Curso de boxeo y Muay Thai desde cero | SML Academy'; }, [leccion, arsenal]);

  // Lo primero del curso que falta por hacer. Si no se ha abierto ninguna lección, todavía no se ha empezado.
  const siguiente = LECCIONES.find((l) => l.dia && !completadas.includes(l.clave));
  const empezado = completadas.length > 0 || vistas.length > 0;
  const comun = { lecciones: LECCIONES, total: TOTAL, progreso, siguiente, empezado, irAlTemario: () => ir(TEMARIO), abrir: (l) => ir(enlaceLeccion(l)) };

  return <main className="academy">
    <header className="academy__topbar">
      <a className="academy__brand" href="/" aria-label="SML Striking Motion Lab: volver a la web"><strong>SML</strong><span>STRIKING MOTION LAB</span></a>
      <div className="academy__topright"><span>ACADEMY</span><a href="/mi-sml">MI SML ↗︎</a></div>
    </header>

    {vista === 'home' && <>
      <section className="academy__hero">
        <img className="academy__heroimage" src={heroLab} alt="Espacio de entrenamiento de Striking Motion Lab" />
        <div className="academy__herooverlay" />
        <div className="academy__herocopy"><p className="academy__eyebrow"><span /> SML ACADEMY · CURSO ONLINE PARA PRINCIPIANTES</p><h1>No solo<br/>golpees.<br/><em>Entiende el movimiento.</em></h1><p className="academy__intro">Aprende los fundamentos del boxeo y el Muay Thai desde cero. Comprende cómo se coloca el cuerpo, cómo se coordina cada movimiento y qué observar al practicar, con explicaciones paso a paso y vídeos técnicos.</p><div className="academy__heroactions"><button className="academy__button academy__button--accent" onClick={() => (empezado && siguiente ? ir(enlaceLeccion(siguiente)) : ir(TEMARIO))}>{empezado && siguiente ? `Seguir: ${siguiente.nombre}` : 'Explorar el curso'} <span>↗︎</span></button><a className="academy__button" href={INFORMACION} target="_blank" rel="noopener noreferrer">Solicitar información <span>↗︎</span></a></div></div>
        <div className="academy__herofoot"><span>BOXEO · MUAY THAI · FUNDAMENTOS TÉCNICOS</span><span>{TOTAL} LECCIONES · VÍDEOS TÉCNICOS</span></div>
      </section>
      <section className="academy__section academy__featured"><div className="academy__sectionhead"><p className="academy__eyebrow">EL ENFOQUE · COMPRENDER PARA PRACTICAR</p><p className="academy__muted">SIN EXPERIENCIA PREVIA</p></div><div className="academy__featuregrid"><div className="academy__featureimage"><img src={stillMuayThai} alt="Entrenamiento técnico de Muay Thai"/><span className="academy__imageindex">FUNDAMENTOS · TÉCNICA · MOVIMIENTO</span></div><div className="academy__featurecopy"><p className="academy__eyebrow">DE LO BÁSICO A LA INTEGRACIÓN</p><h2>Entiende qué haces.<br/><em>Y qué debes observar.</em></h2><p>Empieza por la guardia y los desplazamientos. Después estudia los puños, la defensa, las patadas, las rodillas, la movilidad de cadera y la coordinación de apoyos y rotación. Cada lección te explica qué es la técnica, para qué sirve, cuándo se usa y cómo se hace, qué errores evitar y cómo practicarla en casa. Los vídeos te la enseñan en movimiento.</p><div className="academy__stats"><div><strong>{String(SEMANAS.length).padStart(2, '0')}</strong><span>SEMANAS</span></div><div><strong>{TOTAL}</strong><span>LECCIONES</span></div><div><strong>0</strong><span>EXPERIENCIA PREVIA REQUERIDA</span></div></div><div className="academy__heroactions"><button className="academy__button academy__button--accent" onClick={() => ir(TEMARIO)}>Ver temario <span>→</span></button><a className="academy__button" href={INFORMACION} target="_blank" rel="noopener noreferrer">Solicitar información <span>↗︎</span></a></div></div></div></section>
      <Muestra abrir={comun.abrir} />
      <section className="academy__section"><div className="academy__sectionhead"><p className="academy__eyebrow">ARSENAL DE MUAY THAI · EN 3D</p><p className="academy__muted">MÍRALO, FRÉNALO Y GÍRALO</p></div>
        <div className="arsenal__puertas">{PARTES.map((p) => <button key={p.id} type="button" onClick={() => ir(ARSENAL + p.id)}><strong>{p.titulo}</strong><span>{p.texto}</span><i>Ver →</i></button>)}</div>
      </section>
      <section className="academy__section academy__semana"><div className="academy__sectionhead"><p className="academy__eyebrow">ASÍ ES TU SEMANA · A DISTANCIA</p><p className="academy__muted">TRES DÍAS, UNOS 20 MINUTOS</p></div><div className="academy__featurecopy"><h2>No es ver vídeos.<br/><em>Es entrenar.</em></h2><p>Con tu cuenta de Mi SML, cada semana tiene un plan. Sabes qué te toca hoy, lo practicas y compruebas si te sale.</p></div>
        <ol>{SEMANA.map(([que, como], i) => <li key={que}><span>0{i + 1}</span><strong>{que}</strong><p>{como}</p></li>)}</ol>
        <div className="academy__heroactions"><a className="academy__button academy__button--accent" href="/mi-sml">Empezar mi semana <span>→</span></a><a className="academy__button" href="/mi-sml?prueba">Probar las manoplas, sin cuenta <span>→</span></a></div>
      </section>
      <section className="academy__discipline"><div className="academy__disciplinehead"><p className="academy__eyebrow"><span /> DOS DISCIPLINAS · CONTEXTOS DISTINTOS</p><h2>Se parecen.<br/><em>No son lo mismo.</em></h2></div><div className="academy__disciplinegrid"><article><span>01 / BOXEO</span><h3>Puños, distancia y desplazamientos.</h3><p>El boxeo se centra en el uso de los puños y en cómo la posición, el juego de pies y la distancia ayudan a atacar y defender frente a otros puñetazos.</p></article><article><span>02 / MUAY THAI</span><h3>Más armas. Otras decisiones.</h3><p>Además de los puños, el Muay Thai incorpora patadas, rodillas, codos y clinch, según las reglas y el contexto. Por eso, la guardia, el equilibrio y las opciones defensivas no deben interpretarse como si ambas disciplinas fueran idénticas.</p></article></div><p className="academy__disciplinefoot">El curso aborda fundamentos técnicos de ambas disciplinas. La aplicación táctica completa y la práctica con oposición requieren aprendizaje específico y supervisión adecuada.</p></section>
      <section className="academy__principles"><div><span>01</span><strong>Construye la base</strong><p>Empieza por la guardia, el equilibrio y los desplazamientos antes de enlazar movimientos más complejos.</p></div><div><span>02</span><strong>Observa la mecánica</strong><p>Identifica cómo intervienen los apoyos, la cadera, el torso y los brazos en las técnicas del curso.</p></div><div><span>03</span><strong>Practica con intención</strong><p>Sigue las pautas de práctica y utiliza las comprobaciones para revisar aspectos concretos de tu ejecución.</p></div></section>
      <footer className="academy__footer"><span>SML ACADEMY</span><span>Boxeo · Muay Thai · Fundamentos técnicos</span><a href="/">Volver a SML ↗︎</a></footer>
    </>}

    {vista === 'arsenal' && <Suspense fallback={<section className="academy__program" aria-busy="true" />}><Arsenal key={arsenal.id} parte={arsenal.id} irA={(id) => ir(ARSENAL + id)} volver={() => ir(INICIO)} /></Suspense>}
    {vista === 'program' && <Programa {...comun} volver={() => ir(INICIO)} />}
    {vista === 'lesson' && <Leccion key={leccion.clave} {...comun} leccion={leccion} />}
    <div className="academy__bottomline"><span>STRIKING MOTION LAB</span><span>CURSO ONLINE · PRINCIPIANTES · DESDE CASA</span></div>
  </main>;
}

// Cuatro técnicas con su error más común al lado de cómo se hace.
const TECNICAS = ['jab', 'crochet', 'rodillas', 'bloqueo'].map((id) => LECCIONES.find((l) => l.id === id));
function Muestra({ abrir }) {
  const [leccion, setLeccion] = useState(TECNICAS[0]);
  return <section className="academy__section academy__errors">
    <div className="academy__sectionhead"><p className="academy__eyebrow">EL ERROR Y LA CORRECCIÓN · EN VÍDEO</p><p className="academy__muted">EN CADA TÉCNICA</p></div>
    <div className="academy__featuregrid">
      <div className="academy__featurecopy"><h2>Así no.<br/><em>Así sí.</em></h2><p>En casa no hay nadie que te diga si lo haces bien. Por eso cada técnica trae su error más común al lado de la forma correcta: sabes en qué fijarte antes de practicar.</p>
        <div className="academy__timeractions" role="group" aria-label="Elige una técnica">{TECNICAS.map((l) => <button key={l.id} type="button" aria-pressed={l === leccion} onClick={() => setLeccion(l)}>{l.nombre.split(' ')[0]}</button>)}</div>
      </div>
      <div><Comparacion key={leccion.id} {...leccion.commonErrors.find((e) => e.clip)} nombre={leccion.nombre} /><button className="academy__button" onClick={() => abrir(leccion)}>Ver la lección <span>→</span></button></div>
    </div>
  </section>;
}
