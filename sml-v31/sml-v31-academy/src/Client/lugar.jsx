import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';

// Las partes de Mi SML, cada una con su dirección (/mi-sml?ver=aprender&lesson=Jab): «atrás» y recargar funcionan. Todo pasa en la misma página:
// la sesión solo vive en ella, y con otra página habría que volver a entrar.
export function useLugar() {
  const [sitio, setSitio] = useState(() => ({ q: window.location.search, n: 0 })), ancla = useRef('');
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const alVolver = () => setSitio((s) => (s.q === window.location.search ? s : { q: window.location.search, n: s.n + 1 })); // la sala de manoplas también usa «atrás»: ahí no cambia nada
    window.addEventListener('popstate', alVolver); return () => window.removeEventListener('popstate', alVolver);
  }, []);
  useLayoutEffect(() => {
    if (!sitio.n) return; const a = ancla.current; ancla.current = '';
    if (a) document.getElementById(a)?.scrollIntoView({ block: 'start' }); else window.scrollTo(0, window.history.state?.y || 0);
  }, [sitio]);
  const p = new URLSearchParams(sitio.q);
  // `a`: a qué parte de esa pantalla se baja.
  const ir = (ver, { lesson = '', a = '' } = {}) => {
    const n = new URLSearchParams(window.location.search); ['ver', 'lesson'].forEach((k) => n.delete(k)); if (ver) n.set('ver', ver); if (lesson) n.set('lesson', lesson);
    const q = n.size ?? [...n].length ? `?${n}` : ''; ancla.current = a || (ver ? 'msml-partes' : ''); // en las otras partes, desde las pestañas: el saludo ya lo ha visto
    if (q !== window.location.search) { window.history.replaceState({ ...window.history.state, y: window.scrollY }, ''); window.history.pushState({}, '', q || window.location.pathname); }
    setSitio((s) => ({ q: window.location.search, n: s.n + 1 }));
  };
  return { ver: ['aprender', 'entrenar'].includes(p.get('ver')) ? p.get('ver') : p.get('lesson') ? 'aprender' : '', lesson: p.get('lesson') || '', ir };
}

export function Pestanas({ primera, ver, ir }) {
  return <nav className="msml__pestanas" aria-label="Partes de Mi SML">{[['', primera], ['aprender', 'Aprender'], ['entrenar', 'Entrenar']].map(([id, texto]) => <button key={id} type="button" aria-current={ver === id ? 'page' : undefined} onClick={() => ir(id)}>{texto}</button>)}</nav>;
}
// Una parte. Al salir se esconde, no se cierra: un análisis a medias o una pregunta escrita siguen ahí al volver.
export const Parte = ({ si, children }) => <div className="msml__parte" hidden={!si}>{children}</div>;

// El curso de la Academy, que se baja la primera vez que se abre.
const Curso = lazy(() => import('../Academy/Dentro.jsx'));
export function Aprender({ si, ...todo }) {
  const [abierto, setAbierto] = useState(si); useEffect(() => { if (si) setAbierto(true); }, [si]);
  return <Parte si={si}>{(abierto || si) && <Suspense fallback={<p className="msml__status" style={{ minHeight: '100vh' }} role="status">Abriendo el curso…</p>}><Curso {...todo} /></Suspense>}</Parte>;
}
