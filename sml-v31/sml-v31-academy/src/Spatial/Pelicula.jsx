import { useEffect, useRef } from 'react';
import { APAISADA, proyecta } from './proyector.js';

// El fondo de la portada: una película rodada en el pasillo de S/ML que avanza con el dedo.
export default function Pelicula() {
  const lienzo = useRef(null);
  useEffect(() => {
    const giro = window.matchMedia(APAISADA);
    let quita;
    const pon = () => {
      if (quita && document.activeElement?.matches('input, textarea, select')) return; // en algunos Android, el teclado encoge la pantalla: no es un giro
      quita?.();
      try { quita = proyecta(lienzo.current); } catch { document.documentElement.dataset.cine = 'no'; } // si algo falla, la página sigue con su foto
    };
    pon(); giro.addEventListener?.('change', pon); // al girar el teléfono entra la otra película
    return () => { giro.removeEventListener?.('change', pon); quita?.(); };
  }, []);
  return <canvas ref={lienzo} />;
}
