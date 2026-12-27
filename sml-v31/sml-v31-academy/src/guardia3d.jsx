import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import figura from './Assets/Muneco/figura.json';
import { LECCIONES } from './Academy/lecciones.js';
import { MOVES, MOVE_ORDER, cualMove, rival } from './combat/moves.js';
import { CAMERAS, debajo, encima } from './combat/render.js';
import './guardia3d.css';

const VIDEOS = import.meta.glob('./Assets/Video/academy/error-*.mp4', { eager: true, query: '?url', import: 'default' });

// La ficha de cada técnica sale de su lección. La esquiva aún no tiene lección propia.
const ESQUIVA = {
  title: 'Esquiva', focus: 'Desplazamiento defensivo de cabeza y tronco',
  watch: ['Mantener visión del oponente', 'Desplazamiento compacto y equilibrado', 'Preparar la salida o respuesta'],
  errors: [{ error: 'Te doblas hacia delante y dejas de mirar.', correction: 'Baja con las rodillas y sal lo justo para que el golpe pase.' }, { error: 'Cruzas los pies.', correction: 'Se mueven el tronco y las rodillas. Los pies se quedan en su sitio.' }],
  coach: 'La dirección y la amplitud dependen del golpe que se evita y de la distancia.',
};
const ficha = (id) => {
  const l = LECCIONES.find((x) => x.id === id); if (!l) return ESQUIVA;
  // el primer error es el que hace el muñeco con «Así no»
  const errors = [...l.commonErrors].sort((a, b) => Boolean(b.clip) - Boolean(a.clip));
  return { title: l.title, focus: l.key, watch: l.steps.map((s) => s.title), errors, coach: l.test };
};
const ACADEMY_LESSONS = LECCIONES.filter((l) => !l.tipo || l.id === 'rutina').map((l) => ({ title: l.title, module: `${l.sigla} · ${l.semana.title}`, detail: l.lema || 'Todo el curso, en ocho rondas' }));

function Viewer({ move, seek, playing, speed, cam, opts, bien, onProgress }) {
  const cajaRef = useRef(null), fondoRef = useRef(null), marcasRef = useRef(null);
  const escena = useRef(null); const drag = useRef(null); const live = useRef({});
  const [estado, setEstado] = useState('cargando'); // cargando · listo · sin3D
  live.current = { move, seek, playing, speed, cam, opts, bien, onProgress };

  useEffect(() => {
    let vivo = true, ultimo = 0; const lienzo = document.createElement('canvas'); cajaRef.current.prepend(lienzo);
    const primera = live.current.move; const quieto = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const dibujado = (e) => {
      if (!vivo) return;
      const L = live.current; const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const [ref, pinta] of [[fondoRef, debajo], [marcasRef, encima]]) {
        const c = ref.current; const w = Math.round(e.w * dpr), h = Math.round(e.h * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pinta(ctx, e, L.opts);
      }
      const ahora = performance.now(); if (e.andando && ahora - ultimo > 90) { ultimo = ahora; L.onProgress(e.t); }
    };
    import('./Muneco/escena.js').then(({ montaMuneco }) => montaMuneco(lienzo, { tecnica: primera, ...CAMERAS.tres, dibujado, rival, quieto })).then((m) => {
      if (!vivo) { m.suelta(); return; }
      const L = live.current; escena.current = m; m.ritmo(L.speed); m.bien(L.bien); m.mira(L.cam.lado, L.cam.alto); if (L.move === primera) m.lleva(L.seek.v); else m.pon(L.move, L.seek.v); m.anda(L.playing); setEstado('listo');
    }).catch((e) => { console.error(e); if (vivo) setEstado('sin3D'); });
    return () => { vivo = false; escena.current?.suelta(); escena.current = null; lienzo.remove(); };
  }, []);
  useEffect(() => { escena.current?.pon(move, live.current.seek.v); }, [move]);
  useEffect(() => { escena.current?.lleva(seek.v); }, [seek]);
  useEffect(() => { escena.current?.anda(playing); }, [playing]);
  useEffect(() => { escena.current?.ritmo(speed); }, [speed]);
  useEffect(() => { escena.current?.bien(bien); }, [bien]);
  useEffect(() => { escena.current?.mira(cam.lado, cam.alto); }, [cam]);
  useEffect(() => { escena.current?.repinta(); }, [opts]);

  const down = (e) => { if (!escena.current) return; drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const moveEv = (e) => { const d = drag.current; if (!d) return; escena.current?.gira(e.clientX - d.x, e.clientY - d.y); drag.current = { x: e.clientX, y: e.clientY }; };
  const up = () => { drag.current = null; };
  const video = VIDEOS[`./Assets/Video/academy/error-${move}.mp4`];
  return <div className="viewer">
    <canvas ref={fondoRef} aria-hidden="true" />
    <div className="viewermuneco" ref={cajaRef} role="img" aria-label={`Muñeco 3D: ${MOVES[move].label}${bien ? '' : ', el fallo típico'}`} onPointerDown={down} onPointerMove={moveEv} onPointerUp={up} onPointerCancel={up} />
    <canvas ref={marcasRef} aria-hidden="true" />
    <div className="viewerlabel"><span>MUÑECO DE REFERENCIA · </span>ARRASTRA PARA GIRAR</div>
    <div className="viewerlegend"><i className="lg-l" />Izq. (adelante)<i className="lg-r" />Der. (atrás)</div>
    {estado === 'cargando' && <p className="viewerestado" role="status">Preparando el muñeco…</p>}
    {estado === 'sin3D' && <div className="viewerestado es-video">{video && <video key={video} src={video} controls muted loop playsInline aria-label="A la izquierda, el fallo. A la derecha, cómo se hace." />}<p>Este navegador no puede mostrar el muñeco en 3D.</p></div>}
  </div>;
}

function App() {
  const params = new URLSearchParams(window.location.search);
  const embedMode = params.get('embed') === '1';
  const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [move, setMove] = useState(cualMove(params.get('move')));
  const [playing, setPlaying] = useState(!reduce);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [seek, setSeek] = useState({ v: 0, n: 0 });
  const go = (v) => { setProgress(v); setSeek((s) => ({ v, n: s.n + 1 })); };
  const [cam, setCam] = useState({ key: 'tres', ...CAMERAS.tres });
  const [bien, setBien] = useState(true);
  const [opts, setOpts] = useState({ trail: true, ghosts: false, balance: false, labels: true });
  const data = MOVES[move];
  const phaseIndex = Math.max(0, data.phases.findIndex((ph) => progress >= ph.t0 && progress < ph.t1));
  const phase = data.phases[phaseIndex];
  const choose = (id) => { setMove(id); go(0); setPlaying(true); };
  const toPhase = (i) => { setPlaying(false); go(data.phases[i].ver); };
  // El fallo típico, visto desde donde mejor se ve. Con el movimiento parado, va al momento en que se nota.
  const fallo = () => {
    const { cuadros, clave, lado, alto } = figura.tecnicas[move];
    if (bien) { setCam({ key: '', lado, alto }); if (!playing) go(clave / (cuadros / figura.fps)); }
    setBien(!bien);
  };
  const onProgress = useCallback((v) => setProgress(v), []);
  const toggle = (key) => setOpts((o) => ({ ...o, [key]: !o[key] }));
  const note = ficha(move);
  const { error, correction } = note.errors[0];

  return <main className={`lab3d${embedMode ? ' is-embed' : ''}`}>
    <header><a href="/">MI SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · REFERENCIA TÉCNICA</small></header>
    <section className="labintro"><p>01 / COMBAT SPORTS · LAB DE MOVIMIENTO</p><h1>Movement <em>Lab</em></h1><p>Un muñeco de referencia que ejecuta cada técnica fase a fase: ve cómo gira la cadera, dónde pivota el pie y qué trayectoria sigue el golpe. Cambia de cámara, frena la animación o recorre el movimiento con el control.</p></section>
    <Viewer move={move} seek={seek} playing={playing} speed={speed} cam={cam} opts={opts} bien={bien} onProgress={onProgress} />
    <nav className="labcontrols camcontrols" aria-label="Cámara">{Object.entries(CAMERAS).map(([id, c]) => <button key={id} type="button" aria-pressed={cam.key === id} className={cam.key === id ? 'accent' : ''} onClick={() => setCam({ key: id, ...c })}>{c.label}</button>)}</nav>
    <nav className="labcontrols playcontrols" aria-label="Reproducción">
      <button type="button" className="accent" onClick={() => setPlaying((v) => !v)}>{playing ? 'Pausar' : 'Reproducir'}</button>
      <button type="button" onClick={() => { go(0); setPlaying(true); }}>Reiniciar</button>
      <button type="button" aria-pressed={opts.trail} className={opts.trail ? 'toggle-on' : ''} onClick={() => toggle('trail')}>Trayectoria</button>
      <button type="button" aria-pressed={opts.ghosts} className={opts.ghosts ? 'toggle-on' : ''} onClick={() => toggle('ghosts')}>Fases</button>
      <button type="button" aria-pressed={opts.balance} className={opts.balance ? 'toggle-on' : ''} onClick={() => toggle('balance')}>Equilibrio</button>
      <button type="button" aria-pressed={!bien} className={bien ? '' : 'toggle-mal'} onClick={fallo}>Así no</button>
    </nav>
    <nav className="labcontrols movecontrols" aria-label="Técnica">{MOVE_ORDER.map((id) => <button key={id} type="button" aria-pressed={move === id} className={move === id ? 'accent' : ''} onClick={() => choose(id)}>{MOVES[id].label}</button>)}</nav>
    <section className="phaseguide"><strong>SECUENCIA DEL MOVIMIENTO</strong>
      <div className="phasegrid">{data.phases.map((ph, i) => <button type="button" key={ph.name} className={phaseIndex === i ? 'phaseactive' : ''} onClick={() => toPhase(i)}>{`0${i + 1} · ${ph.name}`}</button>)}</div>
      <label className="phase-scrub">Fase <strong>{phase.name}</strong><input aria-label="Posición del movimiento" type="range" min="0" max="0.999" step="0.005" value={progress} onChange={(e) => { setPlaying(false); go(Number(e.target.value)); }} /></label>
      {bien ? <p className="phase-cue"><b>{`0${phaseIndex + 1} · ${phase.name}.`}</b> {phase.cue}</p>
        : <p className="phase-cue es-mal"><b>Así no.</b> {error} <b>Así sí.</b> {correction}</p>}
    </section>
    <section className="speedcontrol"><label htmlFor="speed">Velocidad <strong>{speed.toFixed(2)}×</strong></label><input id="speed" type="range" min="0.2" max="1.5" step="0.05" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /><span>Baja la velocidad para ver cada fase</span></section>
    <section className="technique-card"><div className="technique-head"><span>FICHA TÉCNICA</span><strong>{note.title}</strong></div><h2>{note.focus}</h2><div className="technique-columns"><div><h3>Qué observar</h3><ul>{note.watch.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h3>Errores a vigilar</h3><ul>{note.errors.map((x) => <li key={x.error}>{x.error} <b>{x.correction}</b></li>)}</ul></div></div><p className="coach-review"><strong>Compruébalo:</strong> {note.coach}</p><small>Guardia ortodoxa: la izquierda delante. Si eres zurdo, hazlo al revés. Contenido orientativo: si notas dolor, para.</small></section>
    <section className="academy-links"><div className="academy-links-head"><div><span>MI SML ACADEMY · TEMARIO</span><h2>Continúa aprendiendo</h2><p>Cada técnica del laboratorio tiene su lección, con el vídeo, la lámina y el entrenamiento.</p></div><a href="/academia?view=program">Ver Academy ↗</a></div><div className="academy-lesson-grid">{ACADEMY_LESSONS.map((item) => <a className="academy-lesson" key={item.title} href={`/academia?lesson=${encodeURIComponent(item.title)}`}><span>{item.module}</span><strong>{item.title}</strong><small>{item.detail}</small><em>Abrir lección ↗</em></a>)}</div><p className="academy-links-note">La esquiva todavía no tiene lección propia. La más cercana es «Los desplazamientos».</p></section>
    <section className="labnote"><strong>Cómo se genera el movimiento</strong><p>El muñeco se mueve por código: los huesos mantienen siempre su longitud y cada técnica se define por sus fases clave (guardia, preparación, impacto y recuperación), ajustadas a los vídeos del entrenador. Es una referencia para entender el movimiento; las correcciones, siempre con tu entrenador.</p></section>
    <footer>MI SML · ACADEMY <span>LABORATORIO DE MOVIMIENTO</span></footer></main>;
}
createRoot(document.getElementById('root')).render(<App />);
