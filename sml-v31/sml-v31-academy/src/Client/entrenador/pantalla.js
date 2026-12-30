import { useEffect, useRef } from 'react';

// Pantalla completa de verdad: la página de debajo no se mueve, «atrás» cierra la sala y, si se va a otra cosa, se para sola.
// `que`: { fase, pausa, para, vuelve, cierra } de este momento. Devuelve cómo salir.
export function usePantalla(marco, que) {
  const ya = useRef(null); ya.current = que; const sal = () => window.history.back();
  useEffect(() => {
    const raiz = document.documentElement, antes = raiz.style.overflow, foco = document.activeElement, debajo = document.getElementById('root'); raiz.style.overflow = 'hidden'; if (debajo) debajo.inert = true; marco.current.focus(); window.history.pushState({ ...window.history.state, sala: true }, '');
    const alVolver = () => ya.current.cierra(), alIrse = () => { if (document.hidden && !['listo', 'hecho'].includes(ya.current.fase)) ya.current.para(); };
    const alPulsar = (ev) => { const { fase, pausa, para, vuelve } = ya.current; if (fase === 'hecho' || fase === 'listo') { if (ev.key === 'Escape') sal(); return; } if (ev.key === 'Escape') { ev.preventDefault(); if (pausa) vuelve(); else para(); } if (ev.key === ' ' && !ev.target.closest('button')) { ev.preventDefault(); if (pausa) vuelve(); else para(); } };
    window.addEventListener('popstate', alVolver); document.addEventListener('visibilitychange', alIrse); window.addEventListener('keydown', alPulsar);
    return () => { raiz.style.overflow = antes; if (debajo) debajo.inert = false; window.removeEventListener('popstate', alVolver); document.removeEventListener('visibilitychange', alIrse); window.removeEventListener('keydown', alPulsar); foco?.focus?.({ preventScroll: true }); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return sal;
}
