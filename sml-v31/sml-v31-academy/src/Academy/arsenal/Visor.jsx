import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { CODOS, COMBOS } from './contenido.js';
import './arsenal.css';

const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches, dos = (n) => String(n).padStart(2, '0');
const LENTO = 0.4, SUAVE = 0.62; // cámara lenta; y la primera vuelta de cada combo, para aprenderlo

// El vídeo de los codos, los combos y la rutina de cadera: el entrenador 3D, en bucle. `clip.en3d`: qué se ve, [codo · combo · cadera, cuál]. `mando`: con él, `ir(paso)` lo lleva a ese paso.
export default function Visor({ mando, clip, pasos, alPaso }) {
  const [parte, pieza] = clip.en3d, codo = CODOS.find((c) => parte === 'codo' && c.id === pieza), combo = COMBOS.find((c) => parte === 'combo' && c.id === pieza);
  const [cual, setCual] = useState(0); const [anda, setAnda] = useState(() => !quieto()); const [lento, setLento] = useState(Boolean(clip.lento)); const [lado, setLado] = useState(false);
  const [estado, setEstado] = useState('espera'); const [ritmo, setRitmo] = useState(''); // espera · cargando · listo · fallo
  const caja = useRef(null), sitio = useRef(null), rotulo = useRef(null), barra = useRef(null), escena = useRef(null), agarra = useRef(null), q = useRef(quieto() ? pasos[0].t : 0), vuelta = useRef(0), vivo = useRef({});
  vivo.current = { anda, lento };
  useImperativeHandle(mando, () => ({ get caja() { return caja.current; }, ir: (p) => { q.current = p.t; vuelta.current = 0; setCual(pasos.indexOf(p)); setAnda(!p.quieto); } }));

  // Se prepara al acercarse a la pantalla: antes de eso, la lección no carga nada del 3D.
  useEffect(() => {
    let fuera = false; const lienzo = document.createElement('canvas'), aqui = sitio.current; aqui.prepend(lienzo); // uno nuevo cada vez: el anterior ya no se puede volver a usar
    const llega = new IntersectionObserver((a) => {
      if (!a.at(-1).isIntersecting) return; llega.disconnect(); setEstado('cargando');
      import('./escenario.js').then(({ montaArsenal }) => montaArsenal(lienzo)).then((e) => { if (fuera) e.suelta(); else { escena.current = e; setEstado('listo'); } }).catch(() => { if (!fuera) setEstado('fallo'); });
    }, { rootMargin: '900px' });
    llega.observe(aqui); return () => { fuera = true; llega.disconnect(); escena.current?.suelta(); escena.current = null; lienzo.remove(); };
  }, []);

  useEffect(() => {
    if (estado !== 'listo') return undefined;
    const vista = codo ? { desde: codo.mira, alto: codo.sube } : combo ? { desde: 84, alto: 9 } : { desde: 14, alto: 13 }, este = escena.current.pon(parte, pieza, { lado, ...vista }); let turno = 0, antes = 0, visible = true;
    const pinta = (ya) => {
      turno = requestAnimationFrame(pinta); if (!visible) { antes = 0; return; }
      const v = vivo.current, dt = antes ? Math.min(0.05, (ya - antes) / 1000) : 0, despacio = v.lento ? LENTO : combo && vuelta.current % 2 === 0 ? SUAVE : 1; antes = ya;
      if (v.anda) { q.current += dt * despacio; if (q.current >= este.dura) { q.current -= este.dura; vuelta.current += 1; } setCual(Math.max(0, pasos.findLastIndex((p) => p.t - (combo ? 0.12 : 0) <= q.current))); }
      setRitmo(combo ? (despacio < 1 ? 'Despacio' : 'A su ritmo') : '');
      const r = escena.current?.pinta(q.current), e = rotulo.current; if (e) { e.style.opacity = r ? r.k : 0; if (r) { e.textContent = r.texto; e.style.transform = `translate(${r.x.toFixed(1)}px, ${(r.y - r.r - 8).toFixed(1)}px) translate(-50%, -100%)`; } }
      if (barra.current) barra.current.style.transform = `scaleX(${q.current / este.dura})`;
    };
    turno = requestAnimationFrame(pinta);
    const asoma = new IntersectionObserver((a) => { visible = a.at(-1).isIntersecting; }); asoma.observe(sitio.current);
    return () => { cancelAnimationFrame(turno); asoma.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado, parte, pieza, lado]);
  useEffect(() => { alPaso(anda ? null : pasos[cual].n); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [anda, cual]);

  const girar = { onPointerDown: (e) => { agarra.current = e.clientX; e.currentTarget.setPointerCapture?.(e.pointerId); }, onPointerMove: (e) => { if (agarra.current === null) return; escena.current?.gira((e.clientX - agarra.current) * 0.5); agarra.current = e.clientX; }, onPointerUp: () => { agarra.current = null; }, onPointerCancel: () => { agarra.current = null; } };
  return <div className="arsenal__escena" ref={caja}>
    <div className="arsenal__rotulo"><strong><b>{dos(pasos[cual].n)}</b> {pasos[cual].title}</strong></div>
    <div className={combo ? 'arsenal__lienzo is-dos' : 'arsenal__lienzo'} ref={sitio} role="img" aria-label={`${clip.title}, en 3D. Se puede girar.`} {...girar}><span ref={rotulo} className="arsenal__aro" aria-hidden="true" />
      {estado !== 'listo' && <p className="arsenal__aviso" role="status">{estado === 'fallo' ? 'Este navegador no puede mostrar el 3D. Tienes cada paso explicado, con su foto, en esta misma lección.' : 'Cargando el entrenador 3D…'}</p>}</div>
    {combo && <ol className="arsenal__golpes">{combo.golpes.map((g, i) => <li key={`${g}${i}`} className={i === cual ? 'is-ahora' : i < cual ? 'is-hecho' : undefined}><strong>{g}</strong><span>{combo.donde[i]}</span></li>)}</ol>}
    <div className="arsenal__barra" aria-hidden="true"><i ref={barra} /></div>
    <div className="arsenal__mandos">
      <button type="button" onClick={() => setAnda((v) => !v)}>{anda ? 'Pausar' : 'Ver'}</button>
      <button type="button" aria-pressed={lento} onClick={() => setLento((v) => !v)}>Cámara lenta</button>
      {parte !== 'cadera' && <button type="button" aria-pressed={lado} onClick={() => setLado((v) => !v)}>Otro lado</button>}
      {ritmo && <span aria-hidden="true">{ritmo}</span>}
    </div>
  </div>;
}
