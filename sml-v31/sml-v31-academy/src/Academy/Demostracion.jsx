import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dos = (n) => String(n).padStart(2, '0');

// El vídeo de la lección con sus pasos: al tocar uno, el vídeo va a ese momento. Con `quieto` se para en esa postura.
export default function Demostracion({ clip, rotulo, pasos }) {
  const video = useRef(null); const parando = useRef(false);
  const [n, setN] = useState(null); // paso que se está viendo
  const [lento, setLento] = useState(Boolean(clip.lento));
  const [fallo, setFallo] = useState(false);
  const cortos = pasos.some((p) => p.quieto); // movimientos de un segundo: solo se marca el paso que se toca
  const paso = pasos.find((p) => p.n === n);
  const ritmo = () => { if (video.current) video.current.playbackRate = lento ? 0.5 : 1; };
  useEffect(ritmo, [lento]);

  const ver = (p) => {
    const v = video.current; const { top, height } = v.getBoundingClientRect();
    if (top < 0 || top + height > window.innerHeight) window.scrollTo({ top: window.scrollY + top - 12, behavior: sinMovimiento() ? 'auto' : 'smooth' });
    setN(p.n);
    if (!p.quieto) { v.currentTime = p.t; v.play().catch(() => {}); return; }
    parando.current = true;
    const fijar = () => { v.pause(); v.currentTime = p.t; parando.current = false; };
    v.play().then(fijar, fijar); // Safari no pinta el fotograma si el vídeo no ha llegado a arrancar
  };
  const alAvanzar = () => { if (!cortos && pasos.length) setN(pasos.filter((p) => p.t <= video.current.currentTime + 0.05).at(-1)?.n ?? null); };

  return <div className="academy__demo">
    <figure className="academy__videoplace">
      <video ref={video} className="academy__video" controls loop playsInline preload="metadata" poster={archivo(`${clip.id}.jpg`)} src={archivo(`${clip.id}.mp4`)} aria-label={clip.title}
        onLoadedMetadata={() => { setFallo(false); ritmo(); }} onPlay={() => { ritmo(); if (cortos && !parando.current) setN(null); }} onTimeUpdate={alAvanzar} onError={() => setFallo(true)} />
      <figcaption><span>{rotulo}{clip.title.toLocaleUpperCase('es')}</span></figcaption>
    </figure>
    <div className="academy__steps">
      {fallo && <p className="academy__stepnow" role="alert">El vídeo no carga. Puede ser la conexión. <button type="button" onClick={() => video.current.load()}>Volver a intentarlo</button></p>}
      <div className="academy__timerlabels"><span>{pasos.length > 1 ? 'PASO A PASO' : 'VELOCIDAD'}</span><button type="button" aria-pressed={lento} onClick={() => setLento((v) => !v)}>Cámara lenta: {lento ? 'sí' : 'no'}</button></div>
      {pasos.length > 0 && <>
        <ol aria-label="Pasos">{pasos.map((p) => <li key={p.n}><button type="button" aria-pressed={p.n === n} onClick={() => ver(p)}><b>{dos(p.n)}</b><span><strong>{p.title}</strong><small>{p.text}</small></span></button></li>)}</ol>
        <p className="academy__stepnow is-mobile" aria-live="polite">{paso ? <><strong>{paso.title}</strong>{paso.text}</> : 'Toca un número y el vídeo va a ese paso.'}</p>
      </>}
    </div>
  </div>;
}
