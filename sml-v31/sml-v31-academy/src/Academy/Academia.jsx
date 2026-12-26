import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MODULES } from '../../server/academyContent.mjs';
import { useProgreso } from './progreso.js';
import Curso from './Curso.jsx';
import Entreno from './Entreno.jsx';
import Leccion from './Leccion.jsx';
import './academia.css';

const RUTA = '/academia';
const minusculas = (texto) => String(texto || '').toLocaleLowerCase('es');

// Todas las lecciones seguidas. Solo se numeran las del curso: ni los entrenamientos ni el extra.
let numero = 0;
const LECCIONES = MODULES.flatMap((semana) => semana.lessons.map((l) => ({ ...l, semana, nombre: l.nombre || l.title, clave: l.clave || l.id, numero: l.tipo || !l.dia ? 0 : (numero += 1) })));
const TOTAL = numero;

export default function Academia() {
  const [direccion, setDireccion] = useState(() => window.location.search);
  const progreso = useProgreso(LECCIONES);

  // Navegación con direcciones propias: el botón «atrás», recargar y compartir una lección funcionan.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const alVolver = () => setDireccion(window.location.search);
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, []);
  const primera = useRef(true);
  useLayoutEffect(() => {
    window.scrollTo(0, window.history.state?.y || 0);
    if (primera.current) primera.current = false; else document.querySelector('.ac main')?.focus({ preventScroll: true });
  }, [direccion]);
  const ir = (destino) => (evento) => {
    if (evento) { if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button) return; evento.preventDefault(); }
    window.history.replaceState({ y: window.scrollY }, '');
    window.history.pushState({}, '', destino);
    setDireccion(window.location.search);
  };

  const pedida = minusculas(new URLSearchParams(direccion).get('lesson'));
  const leccion = pedida ? LECCIONES.find((l) => minusculas(l.title) === pedida) : null;
  useEffect(() => { if (leccion) progreso.ver(leccion.clave); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [leccion]);
  useEffect(() => { document.title = leccion ? `${leccion.nombre} | SML Academy` : 'Curso de boxeo y Muay Thai desde cero | SML Academy'; }, [leccion]);

  const comun = { lecciones: LECCIONES, total: TOTAL, progreso, ir };
  const Pantalla = leccion?.tipo ? Entreno : Leccion;
  return <div className="ac">
    <header className="ac-barra">
      <a className="ac-marca-sml" href="/"><strong>S<i>/</i>ML</strong><span>Academy</span><span className="ac-oculto">, ir al inicio de Striking Motion Lab</span></a>
      <nav aria-label="Curso">{leccion && <a href={RUTA} onClick={ir(RUTA)}>El curso</a>}<a href="/mi-sml">Mi SML</a></nav>
    </header>
    {leccion ? <Pantalla key={leccion.clave} {...comun} leccion={leccion} /> : <Curso {...comun} semanas={MODULES} />}
    <footer className="ac-pie"><a href="/">Striking Motion Lab</a><a href="/privacidad">Privacidad</a><a href="/aviso-legal">Aviso legal</a></footer>
  </div>;
}
