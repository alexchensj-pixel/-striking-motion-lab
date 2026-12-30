import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// El error y la forma correcta, lado a lado y en bucle. Es un solo vídeo con las dos mitades, para que vayan siempre a la vez.
// Arranca al entrar en pantalla y se para al salir. Si no puede arrancar, queda la portada, que ya lleva las dos marcas.
export default function Comparacion({ clip, error, porque, correction, nombre }) {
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

  return <div className="academy__compare">
    <figure className="academy__videoplace">
      <video ref={video} src={archivo(`${clip}.mp4`)} poster={archivo(`${clip}.webp`)} width="1080" height="676" muted loop playsInline preload="none" aria-label="A la izquierda, el error. A la derecha, cómo se hace." onClick={alternar} onPlay={() => setAndando(true)} onPause={() => setAndando(false)} />
      <figcaption><span>{nombre.toLocaleUpperCase('es')}</span><button type="button" onClick={alternar}>{andando ? 'Pausar' : 'Ver en movimiento'}</button></figcaption>
    </figure>
    <div className="academy__comparetext">
      <div className="academy__callout academy__callout--no"><strong>Así no</strong><p><b>{error}</b> {porque}</p></div>
      <div className="academy__callout academy__callout--yes"><strong>Así sí</strong><p>{correction}</p></div>
    </div>
  </div>;
}
