import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dos = (n) => String(n).padStart(2, '0');

// Un ejercicio de la lección: qué vas a hacer y por qué, sus pasos por escrito con la foto de cada uno y, al final, el vídeo para verlo en movimiento.
// Al tocar «Ver en el vídeo», va a ese momento. Con `quieto` se para en esa postura. Sin `id` no hay vídeo: solo el texto y las fotos.
// `Visor`: el entrenador 3D en lugar de un vídeo (codos y combos). Se maneja igual: tocar un paso lo lleva a ese segundo.
export default function Demostracion({ clip, rotulo, pasos, Visor }) {
  const video = useRef(null); const parando = useRef(false); const lista = useRef(null);
  const [n, setN] = useState(null); // paso que se está viendo
  const [lento, setLento] = useState(Boolean(clip.lento));
  const [fallo, setFallo] = useState(false);
  const cortos = pasos.some((p) => p.quieto); // movimientos de un segundo: solo se marca el paso que se toca
  const paso = pasos.find((p) => p.n === n);
  const ritmo = () => { if (video.current) video.current.playbackRate = lento ? 0.5 : 1; };
  useEffect(ritmo, [lento]);

  const llevarA = (elemento, hueco) => { const { top, height } = elemento.getBoundingClientRect(); if (top < 0 || top + height > window.innerHeight) window.scrollTo({ top: window.scrollY + top - hueco, behavior: sinMovimiento() ? 'auto' : 'smooth' }); };
  const ver = (p) => {
    const v = video.current;
    if (Visor) { v.ir(p); llevarA(v.caja, 70); return; }
    llevarA(v, 12);
    setN(p.n);
    if (!p.quieto) { v.currentTime = p.t; v.play().catch(() => {}); return; }
    parando.current = true;
    const fijar = () => { v.pause(); v.currentTime = p.t; parando.current = false; };
    v.play().then(fijar, fijar); // Safari no pinta el fotograma si el vídeo no ha llegado a arrancar
  };
  const volver = () => llevarA(lista.current.children[pasos.indexOf(paso)], 12);
  const alAvanzar = () => { if (!cortos && pasos.length) setN(pasos.filter((p) => p.t <= video.current.currentTime + 0.05).at(-1)?.n ?? null); };

  return <article className={`academy__demo${clip.id || Visor ? '' : ' is-text'}`}>
    <div className="academy__demotext">
      <p className="academy__eyebrow">{rotulo}</p><h3>{clip.title}</h3>
      <p>{clip.explica}</p>
      {clip.cambia && <p><strong>Qué cambia:</strong> {clip.cambia}</p>}
      {pasos.length > 0 && <ol ref={lista} className="academy__steps">{pasos.map((p) => <li key={p.n} className={p.n === n ? 'is-current' : undefined}>
        <div className="academy__stephead"><img src={archivo(`${p.foto}.webp`)} alt="" width="240" height="240" loading="lazy" /><div><b>{dos(p.n)}</b><h4>{p.title}</h4>{(clip.id || Visor) && <button type="button" aria-pressed={p.n === n} aria-label={`${Visor ? 'Ver en 3D' : 'Ver en el vídeo'}: ${p.title}`} onClick={() => ver(p)}>{Visor ? 'Ver en 3D' : 'Ver en el vídeo'}</button>}</div></div>
        <p>{p.text}</p>
      </li>)}</ol>}
      {clip.despues && <p className="academy__after"><strong>Después, sin pared:</strong> {clip.despues}</p>}
    </div>
    {Visor && <div className="academy__demovideo">
      <div className="academy__watch"><strong>Ahora, en movimiento, fíjate en esto</strong><ul className="academy__points">{clip.fijate.map((punto) => <li key={punto}>{punto}</li>)}</ul></div>
      <Visor mando={video} clip={clip} pasos={pasos} alPaso={setN} />
      {paso && <button type="button" className="academy__backstep" onClick={volver}>↑ Volver al paso {dos(paso.n)}</button>}
    </div>}
    {clip.id && <div className="academy__demovideo">
      <div className="academy__watch"><strong>Ahora, en el vídeo, fíjate en esto</strong><ul className="academy__points">{clip.fijate.map((punto) => <li key={punto}>{punto}</li>)}</ul></div>
      <figure className="academy__videoplace">
        <video ref={video} className="academy__video" controls loop playsInline preload="metadata" poster={archivo(`${clip.id}.jpg`)} src={archivo(`${clip.id}.mp4`)} aria-label={clip.title}
          onLoadedMetadata={() => { setFallo(false); ritmo(); }} onPlay={() => { ritmo(); if (cortos && !parando.current) setN(null); }} onTimeUpdate={alAvanzar} onError={() => setFallo(true)} />
      </figure>
      {fallo && <p className="academy__stepnow" role="alert">El vídeo no carga. Puede ser la conexión. <button type="button" onClick={() => video.current.load()}>Volver a intentarlo</button></p>}
      <div className="academy__timerlabels"><span aria-live="polite">{paso ? `${dos(paso.n)} · ${paso.title}` : 'EN MOVIMIENTO'}</span><button type="button" aria-pressed={lento} onClick={() => setLento((v) => !v)}>Cámara lenta: {lento ? 'sí' : 'no'}</button></div>
      {paso && cortos && <button type="button" className="academy__backstep" onClick={volver}>↑ Volver al paso {dos(paso.n)}</button>}
    </div>}
  </article>;
}
