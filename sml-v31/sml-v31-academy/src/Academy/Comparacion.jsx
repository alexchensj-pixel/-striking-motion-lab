import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// El fallo y la forma correcta, lado a lado y en bucle. Es un solo vídeo con las dos mitades, para que vayan siempre a la vez.
// Arranca al entrar en pantalla y se para al salir. Si no puede arrancar, queda la portada, que ya lleva las dos marcas.
export default function Comparacion({ clip, error, correction }) {
  const video = useRef(null); const parado = useRef(false);
  const [andando, setAndando] = useState(false);
  const reproducir = () => video.current?.play()?.catch(() => {});
  useEffect(() => {
    const mira = new IntersectionObserver((avisos) => {
      if (avisos.at(-1).intersectionRatio < 0.39) video.current?.pause(); else if (!parado.current && !sinMovimiento()) reproducir();
    }, { threshold: 0.4 });
    mira.observe(video.current);
    return () => mira.disconnect();
  }, []);
  const alternar = () => { parado.current = andando; if (andando) video.current.pause(); else reproducir(); };

  return <figure className="ac-compara">
    <div>
      <video ref={video} src={archivo(`${clip}.mp4`)} poster={archivo(`${clip}.webp`)} width="1080" height="676" muted loop playsInline preload="none" aria-label="A la izquierda, el fallo. A la derecha, cómo se hace." onClick={alternar} onPlay={() => setAndando(true)} onPause={() => setAndando(false)} />
      <button type="button" onClick={alternar} aria-label={andando ? 'Parar el vídeo' : 'Ver el vídeo'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={andando ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7z'} /></svg></button>
    </div>
    <figcaption>
      <p className="es-fallo"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>Así no</b>{error}</p>
      <p><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7" /></svg>Así sí</b>{correction}</p>
    </figcaption>
  </figure>;
}
