import { useEffect, useMemo, useRef, useState } from 'react';
import { CODOS, COMBOS, MOVILIDAD, PARTES } from './contenido.js';
import { FLUJO, flujo } from './posturas.js';
import './arsenal.css';

const dos = (n) => String(n).padStart(2, '0');
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PASOS = FLUJO.map(([id]) => ({ id, ...MOVILIDAD[id] })), { partes: CUANDO } = flujo();
const LISTAS = { codos: CODOS, combos: COMBOS, movilidad: PASOS };
const TIPO = { codos: 'codo', combos: 'combo', movilidad: 'cadera' };
const LENTO = 0.5, SUAVE = 0.62; // cámara lenta; y la primera vuelta de cada combo, para aprenderlo

// El arsenal: codos, combos y movilidad, con el entrenador 3D. Cada pieza se repite dos veces y pasa a la siguiente; si eliges una, se queda en esa.
export default function Arsenal({ parte, irA, volver }) {
  const { titulo, texto } = PARTES.find((p) => p.id === parte), lista = LISTAS[parte];
  const [n, setN] = useState(0); const [golpe, setGolpe] = useState(-1);
  const [anda, setAnda] = useState(() => !quieto()); const [lento, setLento] = useState(false); const [lado, setLado] = useState(false); const [sigue, setSigue] = useState(true);
  const [estado, setEstado] = useState('cargando'); const [ritmo, setRitmo] = useState('');
  const lienzo = useRef(null), rotulo = useRef(null), barra = useRef(null), escena = useRef(null), q = useRef(0), vuelta = useRef(0), escenario = useRef(null), vivo = useRef({});
  const actual = lista[n], movil = parte === 'movilidad';
  vivo.current = { anda, lento, sigue, n, parte, lista, movil };

  useEffect(() => {
    let fuera = false; const nuevo = document.createElement('canvas'), sitio = lienzo.current; sitio.prepend(nuevo); // uno nuevo cada vez: el anterior ya no se puede volver a usar
    import('./escenario.js').then(({ montaArsenal }) => montaArsenal(nuevo)).then((e) => { if (fuera) e.suelta(); else { escena.current = e; setEstado('listo'); } }).catch(() => { if (!fuera) setEstado('fallo'); });
    return () => { fuera = true; escena.current?.suelta(); escena.current = null; nuevo.remove(); };
  }, []);

  // Qué se ve. En la movilidad es una sola pieza seguida: los pasos solo la adelantan.
  const pieza = movil ? 'movilidad' : actual.id;
  useEffect(() => {
    if (estado !== 'listo') return undefined;
    const vista = parte === 'codos' ? { desde: actual.mira, alto: actual.sube } : parte === 'combos' ? { desde: 84, alto: 9 } : { desde: 14, alto: 13 };
    const este = escena.current.pon(TIPO[parte], pieza, { lado, ...vista }); let turno = 0, antes = 0, visible = true, ahora = -2;
    if (!movil) { q.current = quieto() && este.marcas[0] ? este.marcas[0].t + 0.05 : 0; vuelta.current = 0; }
    const pinta = (ya) => {
      turno = requestAnimationFrame(pinta); if (!visible) { antes = 0; return; }
      const v = vivo.current, dt = antes ? Math.min(0.05, (ya - antes) / 1000) : 0; antes = ya; const despacio = v.lento ? LENTO : v.parte === 'combos' && vuelta.current % 2 === 0 ? SUAVE : 1;
      if (v.anda) q.current += dt * despacio;
      if (q.current >= este.dura) { q.current -= este.dura; vuelta.current += 1; if (v.sigue && !v.movil && vuelta.current >= 2) { setN((x) => (x + 1) % v.lista.length); return; } }
      setRitmo(v.parte === 'combos' ? (despacio < 1 ? 'Despacio' : 'A su ritmo') : '');
      const r = escena.current?.pinta(q.current), e = rotulo.current; if (e) { e.style.opacity = r ? r.k : 0; if (r) { e.textContent = r.texto; e.style.transform = `translate(${r.x.toFixed(1)}px, ${(r.y - r.r - 8).toFixed(1)}px) translate(-50%, -100%)`; } }
      if (barra.current) barra.current.style.transform = `scaleX(${q.current / este.dura})`;
      if (v.movil) { const i = CUANDO.findLastIndex((p) => p.t <= q.current); if (i !== v.n) setN(Math.max(0, i)); } else { const i = este.marcas.findLastIndex((m) => q.current >= m.t - 0.12 && q.current < este.dura - 0.3); if (i !== ahora) { ahora = i; setGolpe(i); } }
    };
    turno = requestAnimationFrame(pinta);
    const asoma = new IntersectionObserver((a) => { visible = a.at(-1).isIntersecting; }); asoma.observe(lienzo.current);
    return () => { cancelAnimationFrame(turno); asoma.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado, parte, pieza, lado]);

  const elige = (i) => {
    if (movil) q.current = CUANDO[i].t + 0.01; else { q.current = 0; vuelta.current = 0; setSigue(false); }
    setN(i); setAnda(true); if (escenario.current.getBoundingClientRect().top < 60) escenario.current.scrollIntoView({ block: 'start', behavior: quieto() ? 'auto' : 'smooth' }); // debajo de las pestañas de Mi SML
  };
  const agarra = useRef(null);
  const girar = { onPointerDown: (e) => { agarra.current = e.clientX; e.currentTarget.setPointerCapture?.(e.pointerId); }, onPointerMove: (e) => { if (agarra.current === null) return; escena.current?.gira((e.clientX - agarra.current) * 0.5); agarra.current = e.clientX; }, onPointerUp: () => { agarra.current = null; }, onPointerCancel: () => { agarra.current = null; } };
  const subtitulo = useMemo(() => (parte === 'codos' ? actual.nombre : parte === 'combos' ? actual.golpes.join(' + ') : 'Los dos lados'), [parte, actual]);

  return <section className="academy__program arsenal">
    <button type="button" className="academy__back" onClick={volver}>← Volver al temario</button>
    <nav className="arsenal__partes" aria-label="Arsenal">{PARTES.map((p) => <button key={p.id} type="button" aria-current={p.id === parte ? 'page' : undefined} onClick={() => irA(p)}>{p.pestana}</button>)}</nav>
    <header className="arsenal__cabecera"><h1>{titulo}</h1><p>{texto}</p></header>
    <div className="arsenal__cuerpo">
      <div className="arsenal__escena" ref={escenario}>
        <div className="arsenal__rotulo"><h2><b>{dos(n + 1)}</b> {parte === 'codos' ? actual.thai : actual.nombre}</h2><p>{subtitulo}</p></div>
        <div className={parte === 'combos' ? 'arsenal__lienzo is-dos' : 'arsenal__lienzo'} ref={lienzo} role="img" aria-label={`${actual.nombre}. ${actual.texto || actual.clave}`} {...girar}><span ref={rotulo} className="arsenal__aro" aria-hidden="true" />
          {estado !== 'listo' && <p className="arsenal__aviso" role="status">{estado === 'cargando' ? 'Cargando el entrenador 3D…' : 'Este navegador no puede mostrar el 3D. Tienes la explicación de cada movimiento en la lista.'}</p>}</div>
        {parte === 'combos' && <ol className="arsenal__golpes">{actual.golpes.map((g, i) => <li key={`${g}${i}`} className={i === golpe ? 'is-ahora' : i < golpe ? 'is-hecho' : undefined}><strong>{g}</strong><span>{actual.donde[i]}</span></li>)}</ol>}
        <p className="arsenal__clave">{actual.clave}</p>
        <div className="arsenal__barra" aria-hidden="true"><i ref={barra} /></div>
        <div className="arsenal__mandos">
          <button type="button" onClick={() => setAnda((v) => !v)}>{anda ? 'Pausar' : 'Ver'}</button>
          <button type="button" aria-pressed={lento} onClick={() => setLento((v) => !v)}>Cámara lenta</button>
          {!movil && <button type="button" aria-pressed={lado} onClick={() => setLado((v) => !v)}>{parte === 'codos' ? 'Otro brazo' : 'Zurdos'}</button>}
          {!movil && <button type="button" aria-pressed={!sigue} onClick={() => setSigue((v) => !v)}>Repetir este</button>}
          {ritmo && <span aria-hidden="true">{ritmo}</span>}
        </div>
      </div>
      <ol className="arsenal__lista">{lista.map((x, i) => <li key={x.id}><button type="button" aria-current={i === n ? 'true' : undefined} onClick={() => elige(i)}>
        <b>{dos(i + 1)}</b><span><strong>{x.thai || x.nombre}</strong>{x.thai && <em>{x.nombre}</em>}{x.golpes ? <small>{x.golpes.map((g, j) => `${g} (${x.donde[j]})`).join(' + ')}</small> : <small>{x.texto || x.clave}</small>}</span>
      </button></li>)}</ol>
    </div>
    <p className="arsenal__nota">{parte === 'codos' ? 'Practica los codos al aire o contra un saco. Con otra persona, siempre despacio, con protección y con un entrenador delante.' : parte === 'combos' ? 'Primero al aire y despacio. Cuando lo hagas sin pensar, pásalo a las manoplas o al saco.' : 'Muévete despacio y sin dolor. Si algo te pincha en la rodilla o en la ingle, acorta el recorrido.'}</p>
  </section>;
}
