import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';

const limitar = (v, a, b) => Math.min(Math.max(v, a), b);
const alto = (clip) => 56.25 / (clip.ratio === '2/3' ? 2 / 3 : 3 / 4); // % del vídeo vertical que cabe en la ventana
// Qué parte del vídeo se ve: entera de ancho, o de cerca con el cuerpo en el centro. Los clips sin `y` ya llenan la ventana.
const encuadre = (clip, cerca) => {
  const lleno = clip.y === undefined; const h = lleno ? 100 : alto(clip);
  if (!cerca) return lleno ? undefined : `translate(0, ${-(100 - h) * clip.y / 100}%)`;
  const [x, y, z] = clip.cerca;
  return `translate(${limitar(50 - x * z, 100 - 100 * z, 0)}%, ${limitar(h / 2 - y * z, h - 100 * z, 0)}%) scale(${z})`;
};
const Icono = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const sinMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Vídeo corto que se repite solo. `orden` = { clip, t, quieto } lo lleva a un momento; `alAvanzar(clip, segundo)` avisa de por dónde va.
// Con `quieto` se para en esa postura. `paso` = { n, total, title } es el que se está viendo (n = 0: ninguno).
export default function Reproductor({ clips, orden, paso, irAPaso, alAvanzar }) {
  const video = useRef(null); const caja = useRef(null); const pendiente = useRef(null);
  const [n, setN] = useState(0);
  const [andando, setAndando] = useState(false);
  const [parado, setParado] = useState(false);
  const [lento, setLento] = useState(Boolean(clips[0].lento));
  const [cerca, setCerca] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [t, setT] = useState([0, 0]);
  const clip = clips[n];

  const reproducir = () => { setParado(false); video.current?.play()?.catch(() => {}); };
  const cambiar = (i) => { if (i === n) return; setN(i); setLento(Boolean(clips[i].lento)); setParado(false); setT([0, 0]); };
  const llevar = ({ t: segundo, quieto }) => {
    const v = video.current;
    if (!quieto) { v.currentTime = segundo; reproducir(); return; }
    setParado(true);
    const fijar = () => { v.pause(); v.currentTime = segundo; };
    v.play().then(fijar, fijar); // Safari no pinta el fotograma si el vídeo no ha llegado a arrancar
  };
  useEffect(() => { if (video.current) video.current.playbackRate = lento ? 0.5 : 1; }, [lento, n]);
  useEffect(() => {
    if (!orden) return;
    if (orden.clip !== n) { cambiar(orden.clip); pendiente.current = orden; } else llevar(orden);
    const r = caja.current?.getBoundingClientRect();
    if (r && (r.top < 60 || r.top > window.innerHeight * 0.5)) window.scrollTo({ top: window.scrollY + r.top - 72, behavior: sinMovimiento() ? 'auto' : 'smooth' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden]);

  const alCargar = () => {
    setFallo(false);
    const v = video.current; v.playbackRate = lento ? 0.5 : 1; setT([0, v.duration]);
    if (pendiente.current) { llevar(pendiente.current); pendiente.current = null; } else if (!sinMovimiento()) reproducir();
  };
  const pantalla = () => {
    const v = video.current;
    if (!v.requestFullscreen) { v.webkitEnterFullscreen?.(); return; } // iPhone
    v.requestFullscreen().then(() => { v.controls = true; v.addEventListener('fullscreenchange', () => { v.controls = false; }, { once: true }); }).catch(() => {});
  };
  const alternar = () => { if (video.current.paused) reproducir(); else video.current.pause(); };

  return <div className="ac-video" ref={caja}>
    {clips.length > 1 && <div className="ac-clips" role="group" aria-label="Vídeos de la lección">{clips.map((c, i) => <button key={c.id} type="button" aria-pressed={i === n} onClick={() => cambiar(i)}><b>{i + 1}</b>{c.title}</button>)}</div>}
    <div className="ac-ventana" style={{ aspectRatio: clip.ratio === '2/3' ? '2 / 3' : '3 / 4' }}>
      <video key={clip.id} ref={video} className={clip.y === undefined ? 'es-recortado' : undefined} src={archivo(`${clip.id}.mp4`)} poster={archivo(`${clip.id}.jpg`)} muted loop playsInline preload="metadata" aria-label={clip.title}
        style={{ transform: encuadre(clip, cerca && clip.cerca) }} onClick={alternar} onLoadedMetadata={alCargar} onError={() => { setFallo(true); setAndando(false); }} onPlay={() => setAndando(true)} onPause={() => setAndando(false)}
        onTimeUpdate={(e) => { const v = e.currentTarget; setT([v.currentTime, v.duration || 0]); if (!parado) alAvanzar(n, v.currentTime); }} />
      {fallo ? <div className="ac-fallo" role="alert"><p>El vídeo no carga. Puede ser la conexión.</p><button type="button" className="ac-boton" onClick={() => video.current.load()}>Volver a intentarlo</button></div>
        : !andando && <button type="button" className={t[0] ? 'ac-play es-esquina' : 'ac-play'} onClick={reproducir} aria-label="Reproducir"><Icono d="M8 5v14l11-7z" /></button>}
    </div>
    <input type="range" min="0" max={t[1] || 1} step="0.05" value={t[0]} aria-label="Momento del vídeo" style={{ '--va': `${t[1] ? t[0] / t[1] * 100 : 0}%` }} onChange={(e) => { setParado(false); video.current.currentTime = Number(e.target.value); setT([Number(e.target.value), t[1]]); }} />
    {paso && <div className="ac-paso-a-paso">
      <button type="button" aria-label="Paso anterior" disabled={paso.n < 2} onClick={() => irAPaso(paso.n - 2)}><Icono d="M15 5l-7 7 7 7" /></button>
      <p aria-live={parado ? 'polite' : 'off'}>{paso.n ? <><b>{paso.n}</b>{paso.title}</> : 'Paso a paso'}</p>
      <button type="button" aria-label="Paso siguiente" disabled={paso.n === paso.total} onClick={() => irAPaso(paso.n)}><Icono d="M9 5l7 7-7 7" /></button>
    </div>}
    <div className="ac-mandos">
      <button type="button" onClick={alternar}><Icono d={andando ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7z'} />{andando ? 'Pausa' : 'Ver'}</button>
      <button type="button" aria-pressed={lento} onClick={() => setLento((v) => !v)}><Icono d="M12 7v5l3 2M12 3a9 9 0 1 0 9 9" />Lento</button>
      {clip.cerca && <button type="button" aria-pressed={cerca} onClick={() => setCerca((v) => !v)}><Icono d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l4 4M11 8v6M8 11h6" />De cerca</button>}
      <button type="button" onClick={pantalla} aria-label="Pantalla completa"><Icono d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></button>
    </div>
  </div>;
}
