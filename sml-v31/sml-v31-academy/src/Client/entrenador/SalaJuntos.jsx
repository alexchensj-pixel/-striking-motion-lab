import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { archivo } from '../../Academy/archivos.js';
import { reloj, useCrono } from '../../Academy/crono.js';
import foto from '../../Assets/Clase/entrenador.webp';
import { EJERCICIOS } from './ejercicios.js';
import { compas, enVoz } from './juntos.js';
import { usePantalla } from './pantalla.js';
import { calla, callate, contexto, despierta, di } from './voz.js';

// Tu vídeo y el entrenador 3D, uno al lado del otro y a la vez, a pantalla completa. `clase`: una de juntos.js.
export default function SalaJuntos({ clase, zurdo, callado, alCallar, alCerrar, alLeccion }) {
  const { rondas, trabajo, descanso, guantes = true } = clase, marco = useRef(null), caja = useRef(null), video = useRef(null), dibuja = useRef(null), dicho = useRef('');
  const [estado, setEstado] = useState('viene'), [pausa, setPausa] = useState(false); // el 3D: viene, listo o no puede
  const crono = useCrono({ rondas: rondas.length, trabajo, descanso, preparacion: 10, contexto, mudo: callado, alTerminar: () => { setTimeout(() => di('Hecho. Buen trabajo.'), 700); } });
  const { fase, ronda: n, activo, queda } = crono, viene = fase === 'descanso', i = viene ? n : n - 1, r = rondas[i], trabaja = fase === 'trabajo', corre = !pausa && fase !== 'hecho';
  const cambiado = Boolean(r.mitad) && trabaja && queda <= trabajo / 2, lado = cambiado !== Boolean(zurdo);
  const va = useRef(null); va.current = { corre };

  // El 3D. Si este móvil no puede, queda el vídeo solo, más grande, y todo lo demás funciona igual.
  useEffect(() => {
    let vivo = true, mio = null; const lienzo = document.createElement('canvas'), sitio = caja.current; sitio.append(lienzo); const espera = setTimeout(() => setEstado((x) => (x === 'viene' ? 'tarda' : x)), 9000);
    import('./compa.js').then((x) => x.montaCompa(lienzo, { guantes })).then((d) => { if (!vivo) { d.suelta(); return; } mio = dibuja.current = d; setEstado('listo'); }).catch(() => { if (vivo) setEstado('no'); });
    return () => { vivo = false; clearTimeout(espera); dibuja.current = null; mio?.suelta(); lienzo.remove(); };
  }, []);
  useEffect(() => { if (estado !== 'viene' && fase === 'listo') crono.alternar(); }, [estado]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const d = dibuja.current; if (!d) return undefined; d.pon(r.ejercicio, lado); const marca = compas(EJERCICIOS[r.ejercicio].dura); let id;
    const gira = () => { id = requestAnimationFrame(gira); const v = video.current, puede = v && v.readyState >= 2 && !v.paused && !v.seeking; d.pinta(marca(performance.now() / 1000, va.current.corre, puede ? v.currentTime : null)); }; gira(); return () => cancelAnimationFrame(id);
  }, [estado, r, lado]);
  useEffect(() => { const v = video.current; if (!v) return; if (corre) v.play()?.catch(() => {}); else v.pause(); }, [corre, r]);

  // La voz: qué viene, cuándo cambiar de lado y cuándo se acaba. Cada cosa, una vez.
  useEffect(() => {
    if (!activo) { if (fase !== 'hecho') callate(); return undefined; }
    const nueva = `${enVoz(r.titulo)}. ${enVoz(r.texto)}`, [clave, texto, tarda] = fase === 'preparate' ? ['empieza', `Empezamos con ${nueva}`, 1300] : viene ? [`d${n}`, `Descansa. Ahora viene: ${nueva}`, 900] : cambiado && queda > trabajo / 2 - 3 ? [`c${n}`, r.mitad, 0] : trabaja && trabajo > 30 && queda <= 10 && queda > 7 ? [`f${n}`, 'Últimos diez segundos.', 0] : [];
    if (!clave || dicho.current === clave) return undefined; const id = setTimeout(() => { dicho.current = clave; di(texto); }, tarda); return () => clearTimeout(id);
  }, [fase, n, activo, cambiado, trabaja && queda <= 10]); // eslint-disable-line react-hooks/exhaustive-deps

  const para = () => { if (activo) crono.alternar(); setPausa(true); }, vuelve = () => { despierta(); setPausa(false); if (!activo && fase !== 'listo') crono.alternar(); };
  const sal = usePantalla(marco, { fase, pausa, para, vuelve, cierra: () => { callate(); alCerrar(); } });
  const hecho = fase === 'hecho', solo = estado === 'no';

  return createPortal(<div ref={marco} className="msml msml__sala msml__juntos-sala" role="dialog" aria-modal="true" aria-label={clase.titulo} tabIndex={-1}>
    <div className="msml__sala-figura">
      <div className="msml__sala-arriba">
        <span className="msml__eyebrow">{!hecho && <>Ronda {i + 1} de {rondas.length}<b>{clase.titulo}</b></>}</span>
        <span className="msml__sala-iconos"><button type="button" aria-pressed={!callado} aria-label="Voz y sonido" onClick={() => { calla(!callado); alCallar(!callado); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />{callado ? <path d="m16 9.500 5 5m0-5-5 5" /> : <path d="M15.500 9a4.200 4.200 0 0 1 0 6m2.500-8.500a7.800 7.800 0 0 1 0 11" />}</svg></button>
          <button type="button" aria-label="Salir" onClick={hecho || fase === 'listo' ? sal : para}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></span>
      </div>
      <div className={`msml__juntos-cuerpo${pausa || hecho ? ' is-atras' : ''}`} aria-hidden={pausa || hecho || undefined}>
        <div className="msml__juntos-reloj"><strong className={trabaja && queda <= Math.min(10, trabajo / 4) ? 'is-poco' : undefined}>{trabaja || fase === 'listo' ? reloj(fase === 'listo' ? trabajo : queda) : queda}</strong><span>{trabaja ? (r.mitad ? (cambiado ? 'Segunda mitad' : 'Primera mitad') : 'Trabaja') : viene ? 'Descansa' : 'Prepárate'}</span></div>
        <div className={`msml__juntos-dos${solo ? ' is-solo' : ''}`}>
          <figure><div className="msml__juntos-marco"><video key={r.clip} ref={video} src={archivo(`${r.clip}.mp4`)} poster={archivo(`${r.clip}.jpg`)} className={lado ? 'is-reves' : undefined} autoPlay muted loop playsInline disablePictureInPicture preload="auto" aria-label={`Vídeo: ${r.titulo}`} /></div><figcaption>En vídeo</figcaption></figure>
          {!solo && <figure><div className="msml__juntos-marco"><div className="msml__juntos-3d" ref={caja}>{estado !== 'listo' && <img src={foto} alt="" />}</div></div><figcaption>Entrenador online</figcaption></figure>}
        </div>
        <div className="msml__juntos-texto"><h3>{!trabaja && fase !== 'listo' && <span className="msml__eyebrow">{viene ? 'Ahora viene' : 'Empiezas con'}</span>}{r.titulo}</h3><p>{cambiado ? r.mitad : r.texto}</p></div>
      </div>
      {pausa && !hecho && <div className="msml__sala-descanso"><h3>En pausa</h3><p>{r.titulo}. Ronda {i + 1} de {rondas.length}.</p><div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={vuelve}>Seguir</button><button type="button" className="msml__btn msml__btn--ghost" onClick={() => { sal(); setTimeout(alLeccion, 350); }}>Ver la lección</button><button type="button" className="msml__btn msml__btn--ghost" onClick={sal}>Terminar</button></div></div>}
      {hecho && <div className="msml__sala-descanso is-hecho"><h3>Entrenamiento hecho</h3><p>{rondas.length} rondas de {trabajo % 60 ? `${trabajo} segundos` : `${trabajo / 60} minutos`}: {clase.titulo.charAt(0).toLocaleLowerCase('es')}{clase.titulo.slice(1)}.</p><div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={sal}>Volver a Mi SML</button></div></div>}
    </div>
    {rondas[i + 1] && <video className="msml__juntos-luego" src={archivo(`${rondas[i + 1].clip}.mp4`)} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />}
    {!hecho && <div className="msml__sala-panel">
      <ol className="msml__etapas" style={{ gridTemplateColumns: `repeat(${rondas.length},1fr)` }} aria-label="Cómo va">{rondas.map((x, k) => <li key={x.clip} className={k < i ? 'is-ya' : undefined} aria-current={k === i ? 'step' : undefined} aria-label={x.titulo} />)}</ol>
      <div className="msml__sala-botones is-dos"><button type="button" onClick={pausa ? vuelve : para} disabled={fase === 'listo'}>{pausa ? 'Seguir' : 'Pausa'}</button><button type="button" onClick={() => { if (pausa) vuelve(); crono.saltar(); }} disabled={fase === 'listo'}>{viene ? 'Saltar el descanso' : fase === 'preparate' ? 'Empezar ya' : i + 1 < rondas.length ? 'Siguiente' : 'Terminar'}</button></div>
    </div>}
  </div>, document.body);
}
