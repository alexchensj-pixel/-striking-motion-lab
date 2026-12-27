import { useEffect, useRef, useState } from 'react';
import { archivo } from '../Academy/archivos.js';
import figura from '../Assets/Muneco/figura.json';
import { MOMENTOS } from './momentos.js';
import './tecnica3d.css';

const sinMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const Icono = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// Una técnica en 3D: se gira con el dedo, se para en cada paso con la parte señalada y pasa del fallo típico a cómo se hace.
// Los textos son los de la lección. Si el navegador no puede con el 3D, sale el vídeo del fallo y la corrección.
export default function Tecnica3D({ leccion }) {
  const caja = useRef(null); const aros = useRef(null); const barra = useRef(null); const escena = useRef(null);
  const [estado, setEstado] = useState('cargando'); // cargando · listo · sin3D
  const [andando, setAndando] = useState(false);
  const [lento, setLento] = useState(false);
  const [bien, setBien] = useState(true);
  const [sitio, setSitio] = useState(null); // número de paso, 'fallo' o null: el movimiento entero
  const [girado, setGirado] = useState(false);

  const { id } = leccion;
  const datos = figura.tecnicas[id];
  const dura = datos.cuadros / figura.fps;
  const { error, correction } = leccion.commonErrors.find((e) => e.clip === `error-${id}`);
  const pasos = leccion.steps.map((paso, i) => ({ ...paso, momento: MOMENTOS[id][i] })).filter((paso) => paso.momento);
  const aro = (si) => datos.aro[si ? 'bien' : 'mal'].map(([huesos, radio]) => ({ huesos, radio: radio * 1.9 }));
  const aviso = (si) => (si ? null : { marca: aro(false), de: datos.foco[0], a: datos.foco[1] });

  useEffect(() => {
    let vivo = true; const quieto = sinMovimiento();
    const lienzo = document.createElement('canvas'); caja.current.prepend(lienzo); // uno nuevo cada vez: al soltar la escena, el suyo ya no sirve
    setEstado('cargando'); setBien(true); setSitio(null); setLento(false);
    const pinta = ({ t, marca }) => {
      if (barra.current) { barra.current.value = t / dura; barra.current.style.setProperty('--va', `${t / dura * 100}%`); }
      [...aros.current.children].forEach((c, i) => { const m = marca?.[i]; c.style.display = m ? '' : 'none'; if (m) { c.setAttribute('cx', m.x); c.setAttribute('cy', m.y); c.setAttribute('r', m.r); } });
    };
    import('./escena.js').then(({ montaMuneco }) => montaMuneco(lienzo, { tecnica: id, quieto, aviso: (a) => vivo && setAndando(a.andando), dibujado: (d) => vivo && pinta(d) }))
      .then((m) => { if (!vivo) { m.suelta(); return; } escena.current = m; setEstado('listo'); if (quieto) m.lleva(datos.clave / dura); else m.anda(true); }) // sin movimiento: el instante que importa
      .catch(() => { if (vivo) setEstado('sin3D'); });
    return () => { vivo = false; escena.current?.suelta(); escena.current = null; lienzo.remove(); };
  }, [id, datos, dura]);

  const verPaso = (i) => { setBien(true); setSitio(i); escena.current.bien(true); escena.current.paso({ lado: datos.lado, alto: datos.alto, ...pasos[i].momento }); };
  const verMal = () => { setBien(false); setSitio('fallo'); escena.current.bien(false, { aviso: aviso(false) }); escena.current.paso({ t: datos.clave, lado: datos.lado, alto: datos.alto, marca: aro(false) }); };
  const verBien = () => { setBien(true); escena.current.bien(true, sitio === 'fallo' && !andando ? { marca: aro(true) } : {}); if (andando) setSitio(null); };
  const alternar = () => { if (!andando) { setSitio(null); escena.current.ritmo(lento ? 0.4 : 1); } escena.current.anda(!andando); };
  const ritmo = () => { setLento(!lento); escena.current.ritmo(lento ? 1 : 0.4); if (!andando) { setSitio(null); escena.current.anda(true); } };
  const girar = (grados) => { const { lado, alto } = escena.current.estado(); setGirado(true); escena.current.mira(lado + grados, alto); };

  // Girar: con el dedo o el ratón encima del muñeco. Con teclado, los dos botones de abajo.
  const dedo = useRef(null);
  const mueve = (e) => { const d = dedo.current; if (!d || d.id !== e.pointerId) return; escena.current.gira(e.clientX - d.x, e.clientY - d.y); dedo.current = { id: d.id, x: e.clientX, y: e.clientY }; };
  const baja = (e) => { if (estado !== 'listo' || dedo.current) return; e.currentTarget.setPointerCapture(e.pointerId); dedo.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; setGirado(true); };
  const suelta = () => { dedo.current = null; };

  if (estado === 'sin3D') return <div className="m3d es-video">
    <div className="m3d-ventana"><video src={archivo(`error-${id}.mp4`)} poster={archivo(`error-${id}.webp`)} width="1080" height="676" autoPlay={!sinMovimiento()} controls muted loop playsInline aria-label="A la izquierda, el fallo. A la derecha, cómo se hace." /></div>
    <div className="m3d-lado"><div className="m3d-texto"><p className="es-mal"><strong>Así no</strong>{error}</p><p className="es-bien"><strong>Así sí</strong>{correction}</p></div></div>
  </div>;

  const texto = !bien ? <p className="es-mal"><strong>Así no</strong>{error}</p>
    : sitio === 'fallo' ? <p className="es-bien"><strong>Así sí</strong>{correction}</p>
      : sitio === null ? <p><strong>{leccion.nombre || leccion.title}</strong>{leccion.key} <span>Toca un número y se para en ese paso.</span></p>
        : <p><strong>{sitio + 1}. {pasos[sitio].title}</strong>{pasos[sitio].text}</p>;
  const listo = estado === 'listo';
  return <div className="m3d">
    <div className="m3d-ventana">
      <div className="m3d-modo" role="group" aria-label="Cómo se hace o el fallo típico">
        <button type="button" aria-pressed={bien} disabled={!listo} onClick={verBien}><Icono d="M5 13l4.5 4.5L19 7" />Así sí</button>
        <button type="button" className="es-mal" aria-pressed={!bien} disabled={!listo} onClick={verMal}><Icono d="M6 6l12 12M18 6L6 18" />Así no</button>
      </div>
      <div className="m3d-lienzo" ref={caja} role="img" aria-label={`Muñeco en 3D: ${leccion.nombre || leccion.title}`} onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta}>
        <svg className={bien ? undefined : 'es-mal'} aria-hidden="true"><g ref={aros}><circle /><circle /></g></svg>
        {!listo && <p role="status">Preparando el muñeco…</p>}
        {listo && !girado && <p className="m3d-pista" aria-hidden="true"><Icono d="M4 12c0-3 3.6-5 8-5s8 2 8 5-3.6 5-8 5h-2M12.5 14l-3 3 3 3" />Gíralo</p>}
      </div>
      <input ref={barra} type="range" min="0" max="1" step="0.002" defaultValue="0" disabled={!listo} aria-label="Momento del movimiento" onChange={(e) => { setSitio(null); escena.current.lleva(Number(e.target.value)); }} />
      <div className="m3d-mandos">
        <button type="button" disabled={!listo} onClick={alternar}><Icono d={andando ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7z'} />{andando ? 'Pausa' : 'Ver'}</button>
        <button type="button" disabled={!listo} aria-pressed={lento} onClick={ritmo}><Icono d="M12 7v5l3 2M12 3a9 9 0 1 0 9 9" />Lento</button>
        <button type="button" disabled={!listo} aria-label="Girar a la izquierda" onClick={() => girar(-45)}><Icono d="M4 9h10a6 6 0 0 1 0 12h-3M8 5L4 9l4 4" /></button>
        <button type="button" disabled={!listo} aria-label="Girar a la derecha" onClick={() => girar(45)}><Icono d="M20 9H10a6 6 0 0 0 0 12h3M16 5l4 4-4 4" /></button>
      </div>
    </div>
    <div className="m3d-lado">
      <ol className="m3d-pasos" aria-label="Pasos">{pasos.map((paso, i) => <li key={paso.title}><button type="button" disabled={!listo} aria-pressed={bien && sitio === i} onClick={() => verPaso(i)}><b>{i + 1}</b><span>{paso.title}</span></button></li>)}</ol>
      <div className="m3d-texto" aria-live="polite">{texto}</div>
    </div>
  </div>;
}
