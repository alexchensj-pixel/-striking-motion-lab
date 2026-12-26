import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MOVES, MOVE_ORDER } from './combat/moves.js';
import { CAMERAS, draw } from './combat/render.js';
import './guardia3d.css';

const TECHNIQUE_NOTES={
 guard:{title:'Guardia',focus:'Postura de referencia',watch:['Alineación cómoda de cabeza y tronco','Manos en posición protectora','Base estable sin bloquear las rodillas'],errors:['Tensión excesiva en hombros','Base demasiado estrecha o rígida'],coach:'Ajustar la guardia a la persona, distancia y disciplina antes de fijarla como modelo.'},
 jab:{title:'Jab',focus:'Golpe recto con mano adelantada',watch:['Trayectoria directa hacia el objetivo','La mano contraria mantiene protección','Recuperar la mano sin perder la base'],errors:['Bajar la mano que protege','Sobreextender el codo','Perder equilibrio al alcanzar'],coach:'Revisar distancia, orientación del puño y retorno según la guardia utilizada.'},
 cross:{title:'Cross',focus:'Golpe recto con mano atrasada',watch:['Coordinación entre apoyo, cadera y tronco','Trayectoria alineada hacia el objetivo','Recuperación de la guardia y la base'],errors:['Rotar solo el brazo','Dejar atrás la recuperación','Desplazar el peso sin control'],coach:'La secuencia y el pivote dependen de la postura y del estilo; validar con el entrenador.'},
 hook:{title:'Hook',focus:'Golpe curvo',watch:['Distancia y ángulo antes de iniciar','Brazo y tronco coordinados','Controlar el equilibrio durante el giro'],errors:['Abrir demasiado el codo','Girar sin base estable'],coach:'Definir variante, altura y distancia antes de aprobar una ejecución de referencia.'},
 slip:{title:'Esquiva',focus:'Desplazamiento defensivo de cabeza y tronco',watch:['Mantener visión del oponente','Desplazamiento compacto y equilibrado','Preparar la salida o respuesta'],errors:['Inclinarse excesivamente','Cruzar los pies','Perder la referencia visual'],coach:'La dirección y amplitud dependen del golpe que se evita y de la distancia.'},
 middlekick:{title:'Middle kick',focus:'Patada circular a la altura de las costillas',watch:['Giro del pie de apoyo y de la cadera','Tibia como superficie de contacto','Inclinación del tronco para contrapesar','Mano contraria protegiendo la cabeza'],errors:['Patear solo con la pierna sin girar la cadera','Dejar la guardia abierta','Perder el equilibrio al recoger la pierna'],coach:'Definir objetivo, altura y variante antes de validar la ejecución de referencia.'},
 teep:{title:'Teep',focus:'Patada frontal de empuje',watch:['Rodilla que sube antes de extender','Empuje con la planta del pie','Tronco erguido y cadera hacia delante'],errors:['Inclinarse demasiado hacia atrás','Patear sin colocar la distancia','No recoger la pierna después del empuje'],coach:'Especificar pierna, altura y objetivo; el empuje depende de la distancia.'},
 lowkick:{title:'Low kick',focus:'Patada baja',watch:['Distancia y colocación del apoyo','Coordinación de cadera y pierna','Recuperar la base después del contacto'],errors:['Perder equilibrio','Golpear sin preparar distancia','Quedarse sin recuperación defensiva'],coach:'Especificar pierna, objetivo, superficie de contacto y variante antes de validar.'}
};
const ACADEMY_LESSONS=[
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'La guardia',detail:'Base, equilibrio y protección'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Los desplazamientos',detail:'Moverse sin perder la base'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Jab (puño adelantado)',detail:'Velocidad, distancia y retorno'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Cross (directo trasero)',detail:'Impulso y rotación coordinada'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Crochet (hook)',detail:'Trayectoria curva y pivote'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Low kick (patada baja)',detail:'Tibia, cadera y trayectoria'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Middle kick (patada media)',detail:'Rotación y contrapeso'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Rodillas',detail:'Proyección de cadera y entrada'},
 {module:'01 · Fundamentos de boxeo y Muay Thai',title:'Frontales / Teep',detail:'Control de distancia y empuje'},
 {module:'02 · Movilidad para patear',title:'Movilidad de cadera para patear',detail:'Movilidad específica de cadera'},
 {module:'03 · Práctica e integración técnica',title:'Sincronización de apoyos y rotación',detail:'Coordinar apoyos y rotación'},
 {module:'03 · Práctica e integración técnica',title:'Rutina técnica en solitario',detail:'Integración de práctica individual'},
 {module:'03 · Práctica e integración técnica',title:'Transferencia de fuerza y escalera avanzada',detail:'Transferencia de fuerza y progresión'}
];


const MOVE_ALIAS = { 'low-kick': 'lowkick', 'middle-kick': 'middlekick', lowkick: 'lowkick', middlekick: 'middlekick' };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const shortAngle = (from, to) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

function Viewer({ move, seek, playing, speed, camKey, opts, onProgress }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const live = useRef({});
  const cam = useRef({ ...CAMERAS.tres, dist: 4.2 });
  const camTarget = useRef({ ...CAMERAS.tres });
  const drag = useRef(null);
  live.current = { move, playing, speed, opts, onProgress };

  const progressRef = useRef(seek.v);
  useEffect(() => { progressRef.current = seek.v; }, [seek]);
  useEffect(() => { camTarget.current = { yaw: CAMERAS[camKey].yaw, pitch: CAMERAS[camKey].pitch }; }, [camKey]);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, last = performance.now(), lastEmit = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(160, r.width); h = Math.max(160, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const L = live.current; const m = MOVES[L.move];
      if (L.playing) {
        progressRef.current = (progressRef.current + dt * L.speed / m.duration) % 1;
        if (now - lastEmit > 90) { lastEmit = now; L.onProgress(progressRef.current); }
      }
      const c = cam.current, tg = camTarget.current;
      if (!drag.current) {
        c.yaw += shortAngle(c.yaw, tg.yaw) * 0.16; c.pitch += (tg.pitch - c.pitch) * 0.16;
      }
      draw(ctx, w, h, { id: L.move, t: progressRef.current, cam: c, opts: L.opts });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); };
  }, []);

  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const moveEv = (e) => {
    const d = drag.current; if (!d) return;
    const c = cam.current;
    c.yaw -= (e.clientX - d.x) * 0.01; c.pitch = clamp(c.pitch + (e.clientY - d.y) * 0.006, 0.02, 1.5);
    camTarget.current = { yaw: c.yaw, pitch: c.pitch };
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const up = () => { drag.current = null; };
  return <div className="viewer" ref={wrapRef}>
    <canvas ref={canvasRef} role="img" aria-label={`Esqueleto 3D ejecutando ${MOVES[move].label}`} onPointerDown={down} onPointerMove={moveEv} onPointerUp={up} onPointerCancel={up} style={{ touchAction: 'pan-y', cursor: 'grab' }} />
    <div className="viewerlabel">ESQUELETO DE REFERENCIA · ARRASTRA PARA GIRAR</div>
    <div className="viewerlegend"><i className="lg-l" />Izq. (adelante)<i className="lg-r" />Der. (atrás)</div>
  </div>;
}

function App() {
  const params = new URLSearchParams(window.location.search);
  const embedMode = params.get('embed') === '1';
  const requested = MOVE_ALIAS[params.get('move')] || params.get('move');
  const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [move, setMove] = useState(MOVE_ORDER.includes(requested) ? requested : 'jab');
  const [playing, setPlaying] = useState(!reduce);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [seek, setSeek] = useState({ v: 0, n: 0 });
  const go = (v) => { setProgress(v); setSeek((s) => ({ v, n: s.n + 1 })); };
  const [camKey, setCamKey] = useState('tres');
  const [opts, setOpts] = useState({ trail: true, ghosts: false, balance: false, labels: true });
  const data = MOVES[move];
  const phaseIndex = Math.max(0, data.phases.findIndex((ph) => progress >= ph.t0 && progress < ph.t1));
  const phase = data.phases[phaseIndex];
  const choose = (id) => { setMove(id); go(0); setPlaying(true); };
  const toPhase = (i) => { setPlaying(false); go((data.phases[i].t0 + data.phases[i].t1) / 2); };
  const onProgress = useCallback((v) => setProgress(v), []);
  const toggle = (key) => setOpts((o) => ({ ...o, [key]: !o[key] }));
  const note = TECHNIQUE_NOTES[move] || TECHNIQUE_NOTES.guard;

  return <main className={`lab3d${embedMode ? ' is-embed' : ''}`}>
    <header><a href="/">MI SML <span>ACADEMY</span></a><small>LABORATORIO DE MOVIMIENTO · REFERENCIA TÉCNICA</small></header>
    <section className="labintro"><p>01 / COMBAT SPORTS · LAB DE MOVIMIENTO</p><h1>Movement <em>Lab</em></h1><p>Un esqueleto de referencia que ejecuta cada técnica fase a fase: ve cómo gira la cadera, dónde pivota el pie y qué trayectoria sigue el golpe. Cambia de cámara, frena la animación o recorre el movimiento con el control.</p></section>
    <Viewer move={move} seek={seek} playing={playing} speed={speed} camKey={camKey} opts={opts} onProgress={onProgress} />
    <nav className="labcontrols camcontrols" aria-label="Cámara">{Object.entries(CAMERAS).map(([id, c]) => <button key={id} type="button" className={camKey === id ? 'accent' : ''} onClick={() => setCamKey(id)}>{c.label}</button>)}</nav>
    <nav className="labcontrols playcontrols" aria-label="Reproducción">
      <button type="button" className="accent" onClick={() => setPlaying((v) => !v)}>{playing ? 'Pausar' : 'Reproducir'}</button>
      <button type="button" onClick={() => { go(0); setPlaying(true); }}>Reiniciar</button>
      <button type="button" aria-pressed={opts.trail} className={opts.trail ? 'toggle-on' : ''} onClick={() => toggle('trail')}>Trayectoria</button>
      <button type="button" aria-pressed={opts.ghosts} className={opts.ghosts ? 'toggle-on' : ''} onClick={() => toggle('ghosts')}>Fases</button>
      <button type="button" aria-pressed={opts.balance} className={opts.balance ? 'toggle-on' : ''} onClick={() => toggle('balance')}>Equilibrio</button>
    </nav>
    <nav className="labcontrols movecontrols" aria-label="Técnica">{MOVE_ORDER.map((id) => <button key={id} type="button" className={move === id ? 'accent' : ''} onClick={() => choose(id)}>{MOVES[id].label}</button>)}</nav>
    <section className="phaseguide"><strong>SECUENCIA DEL MOVIMIENTO</strong>
      <div className="phasegrid">{data.phases.map((ph, i) => <button type="button" key={ph.name} className={phaseIndex === i ? 'phaseactive' : ''} onClick={() => toPhase(i)}>{`0${i + 1} · ${ph.name}`}</button>)}</div>
      <label className="phase-scrub">Fase <strong>{phase.name}</strong><input aria-label="Posición del movimiento" type="range" min="0" max="0.999" step="0.005" value={progress} onChange={(e) => { setPlaying(false); go(Number(e.target.value)); }} /></label>
      <p className="phase-cue"><b>{`0${phaseIndex + 1} · ${phase.name}.`}</b> {phase.cue}</p>
    </section>
    <section className="speedcontrol"><label htmlFor="speed">Velocidad <strong>{speed.toFixed(2)}×</strong></label><input id="speed" type="range" min="0.2" max="1.5" step="0.05" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /><span>Baja la velocidad para ver cada fase</span></section>
    <section className="technique-card"><div className="technique-head"><span>FICHA TÉCNICA · BORRADOR DE ENTRENADOR</span><strong>{note.title}</strong></div><h2>{note.focus}</h2><div className="technique-columns"><div><h3>Qué observar</h3><ul>{note.watch.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h3>Errores a vigilar</h3><ul>{note.errors.map((x) => <li key={x}>{x}</li>)}</ul></div></div><p className="coach-review"><strong>Revisión del entrenador:</strong> {note.coach}</p><small>Contenido orientativo pendiente de validación técnica. No es una prescripción biomecánica universal.</small></section>
    <section className="academy-links"><div className="academy-links-head"><div><span>MI SML ACADEMY · TEMARIO REAL</span><h2>Continúa aprendiendo</h2><p>Accede directamente a las lecciones que alimentan este laboratorio. El contenido se conserva en Academy y el laboratorio funciona como apoyo visual.</p></div><a href="/academia?view=program">Ver Academy ↗</a></div><div className="academy-lesson-grid">{ACADEMY_LESSONS.map((item, index) => <a className="academy-lesson" key={item.title} href={`/academia?lesson=${encodeURIComponent(item.title)}`}><span>{String(index + 1).padStart(2, '0')} · {item.module}</span><strong>{item.title}</strong><small>{item.detail}</small><em>Abrir lección ↗</em></a>)}</div><p className="academy-links-note">La esquiva no figura como lección independiente en el temario actual; su referencia más cercana es «Los desplazamientos». No se presenta como si el curso ya incluyera una lección específica.</p></section>
    <section className="labnote"><strong>Cómo se genera el movimiento</strong><p>El esqueleto está calculado por código: los huesos mantienen siempre su longitud, brazos y piernas se resuelven con cinemática inversa y cada técnica se define por fases clave (guardia, preparación, impacto, recuperación). Es una referencia didáctica simplificada —postura ortodoxa, ejecución de Muay Thai— y debe validarse con el entrenador antes de usarse como modelo técnico.</p></section>
    <footer>MI SML · ACADEMY <span>PROTOTIPO EN DESARROLLO</span></footer></main>;
}
createRoot(document.getElementById('root')).render(<App />);
