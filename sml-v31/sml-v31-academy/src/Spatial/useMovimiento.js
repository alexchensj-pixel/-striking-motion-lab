import { useEffect } from 'react';

// El movimiento de la portada va con el dedo: cada bloque recibe --p (0 al asomar, 1 colocado) y --q (0 al llegar arriba, 1 al irse)
// y movimiento.css hace el resto. Sin JavaScript o con «reducir movimiento» no se pone nada y todo sale colocado.
const BLOQUES = [
  ['texto', '.content-section h2, .content-section h2 + .lead, .semanas-entrada, .format-detail-copy h3, .planes-titulo, .resenas-caso blockquote:first-child p'],
  ['foto', '.format-detail-card, .founder-section > .founder-human > figure'],
  ['cifra', '.dato, .tarifa, .credential-gallery__item'],
  ['sube', '.training-experience-track, .semanas-fases, .monthly-plans-deck, .hero-resena'],
  ['portada', '.hero-spatial-copy'],
];
const RECORRIDO = { texto: .28, foto: .9, cifra: .5, sube: .34, portada: .5 }; // en cuánta pantalla se coloca cada uno
const entre = (x) => Math.min(1, Math.max(0, x));
const arribaDe = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; }; // sin contar las transformaciones

export function useMovimiento(...cambios) {
  useEffect(() => {
    const raiz = document.getElementById('contenido');
    if (!raiz || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let piezas = [], turno = 0;
    const pinta = () => {
      turno = 0;
      const y = window.scrollY, alto = window.innerHeight, queda = document.documentElement.scrollHeight - alto - y;
      piezas.forEach((z) => {
        const top = z.top - y;
        const p = queda < 4 ? 1 : entre((alto * .96 - top) / (alto * RECORRIDO[z.tipo]));
        const q = entre(-top / Math.max(1, z.alto));
        if (z.p !== p) { z.p = p; z.el.style.setProperty('--p', p.toFixed(3)); }
        if (z.q !== q) { z.q = q; z.el.style.setProperty('--q', q.toFixed(3)); }
      });
    };
    const pide = () => { turno ||= requestAnimationFrame(pinta); };
    const mide = () => {
      const antes = new Map(piezas.map((z) => [z.el, z]));
      piezas = BLOQUES.flatMap(([tipo, donde]) => [...raiz.querySelectorAll(donde)].filter((el) => el.offsetParent && !el.closest('.opcional')).map((el) => {
        el.dataset.mov = tipo;
        return { ...antes.get(el), el, tipo, top: arribaDe(el), alto: el.offsetHeight };
      }));
      pide();
    };
    mide();
    const mira = new ResizeObserver(mide);
    mira.observe(raiz);
    window.addEventListener('scroll', pide, { passive: true });
    window.addEventListener('resize', mide);
    return () => {
      cancelAnimationFrame(turno); mira.disconnect();
      window.removeEventListener('scroll', pide); window.removeEventListener('resize', mide);
      piezas.forEach(({ el }) => { el.style.removeProperty('--p'); el.style.removeProperty('--q'); delete el.dataset.mov; });
    };
  }, cambios); // eslint-disable-line react-hooks/exhaustive-deps
}
