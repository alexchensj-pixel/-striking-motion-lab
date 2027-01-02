import { ScrollTrigger } from '../Scene/Transitions/gsap.js';
import { setSegment } from '../Scene/Transitions/scrollState.js';
import { useStore } from '../App/store.js';

// Une el scroll de la página con la cámara del 3D (mismas reglas que Experience/useChapter.js y Transitions/Threshold.jsx).
// Se carga con el 3D y no antes: sin él, la portada no necesita seguir el scroll.
export function seguirScroll() {
  const capitulo = (id) => useStore.getState().setActiveChapter(id);
  const lista = [...document.querySelectorAll('[data-chapter], [data-threshold]')].flatMap((el) => {
    const { chapter, threshold } = el.dataset;
    if (chapter) {
      const mover = (self) => setSegment(chapter, self.progress);
      return [
        ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: mover, onRefresh: mover }),
        // Capítulo activo: el que ocupa el centro de la pantalla.
        ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: (self) => { if (self.isActive) capitulo(chapter); } }),
      ];
    }
    const [desde, hasta] = threshold.split('>');
    const mover = (self) => { setSegment(threshold, self.progress); if (self.isActive) capitulo(self.progress > 0 ? hasta : desde); };
    return [ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: mover, onRefresh: mover })];
  });
  // Al cambiar de recorrido la página cambia de alto: se vuelve a medir cuando termine de bajar.
  const medir = () => ScrollTrigger.refresh(true);
  window.addEventListener('sml:recorrido', medir);
  return () => { window.removeEventListener('sml:recorrido', medir); lista.forEach((t) => t.kill()); };
}
