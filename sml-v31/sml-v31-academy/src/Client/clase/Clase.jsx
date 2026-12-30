import { useEffect, useRef, useState } from 'react';
import { abre, deCerca, despierta, ir, ojo, quienSale, sigue, POR_SEGUNDO } from './analizar.js';
import { FALLOS, ORDEN, PARTES, paraGuardar, resumen, vecesDe } from './fallos.js';
import { confirma, mide } from './medir.js';
import { ajusta, enElMomento, encuadre, esqueleto, foto, marca, minuto, pinta, recuadro, retrato } from './pintar.js';
import { hasta as lejosDe } from './seguir.js';
import Comparar from './Comparar.jsx';
import { AVISOS, Elegir } from './Elegir.jsx';
import Repaso from './Repaso.jsx';
import { Anterior, Asi, Resultado, Titular } from './Resultado.jsx';

const APARATO = window.matchMedia('(pointer: coarse)').matches ? 'móvil' : 'ordenador';
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const luego = (s) => (s < 90 ? `${Math.max(5, Math.ceil(s / 5) * 5)} segundos` : `${Math.round(s / 60)} minutos`);

// Analiza tu clase. El alumno elige el vídeo, toca dónde sale y ve qué corregir primero. Todo pasa en su dispositivo: lo único que se guarda son los números.
// `clases`: lo que salió en sus vídeos anteriores, del más nuevo al más viejo. `alEntrenar(fallo)`: a entrenar justo eso. `conClases`: ya ha dado alguna, así que tiene vídeos suyos que comparar.
// `graba`: solo en quien aprende a distancia, qué tiene que grabar esta vez. `alLeccion`: a la lección de ese fallo.
export default function Clase({ clases = [], conClases, graba, alGuardar, alBorrar, alEntrenar, alLeccion, alReservar }) {
  const [paso, setPaso] = useState('inicio'), [viene, setViene] = useState('inicio'); // inicio · abriendo · toca · quien · mirando · resultado · repaso · comparar (y de dónde ha venido)
  const [aviso, setAviso] = useState('');
  const [baja, setBaja] = useState(null); // de 0 a 1 mientras se descarga lo que hace falta para analizar
  const [momento, setMomento] = useState(0);
  const [personas, setPersonas] = useState(null), [caras, setCaras] = useState([]); // quién sale en este momento, y una foto de cada uno
  const [tocado, setTocado] = useState(false);
  const [va, setVa] = useState(null); // cómo va el análisis
  const [medida, setMedida] = useState(null), [quitados, setQuitados] = useState([]), [repasado, setRepasado] = useState(null);
  const [cual, setCual] = useState(0), [fotos, setFotos] = useState({}); // qué momento se está viendo, y una foto de cada uno
  const caja = useRef(null), video = useRef(null), lienzo = useRef(null), mirador = useRef(null), url = useRef(''), para = useRef({}), turno = useRef(0), pedido = useRef(null), trozo = useRef(90), visto = useRef(null), archivo = useRef(null);
  const r = repasado || (medida && resumen(medida, quitados)), primero = r?.primero, fallo = primero && FALLOS[primero.fallo], largo = video.current?.duration || 0;

  const suelta = () => { para.current.ya = para.current.fuera = true; turno.current += 1; mirador.current?.cierra(); mirador.current = null; if (url.current) URL.revokeObjectURL(url.current); url.current = ''; };
  useEffect(() => suelta, []);
  const limpia = () => { setAviso(''); setPersonas(null); setTocado(false); setVa(null); setMedida(null); setRepasado(null); setQuitados([]); setCual(0); setFotos({}); pedido.current = null; visto.current = null; };
  const alInicio = () => { suelta(); limpia(); video.current.removeAttribute('src'); video.current.load(); setPaso('inicio'); };
  const falla = (e, sigueEn) => { setAviso(e?.codigo || 'no-puede'); if (sigueEn) setPaso(sigueEn); };
  const prepara = () => {
    if (mirador.current) return mirador.current; let m; try { m = ojo(setBaja); } catch { const preparado = Promise.reject(Object.assign(new Error('no-puede'), { codigo: 'no-puede' })); preparado.catch(() => {}); return { preparado }; }
    mirador.current = m; m.preparado.catch(() => { m.cierra(); if (mirador.current === m) mirador.current = null; }).then(() => setBaja(null)); return m;
  };

  const elige = async (f) => {
    para.current.ya = para.current.fuera = true; turno.current += 1; if (url.current) URL.revokeObjectURL(url.current); url.current = URL.createObjectURL(f); archivo.current = f;
    limpia(); setPaso('abriendo'); prepara();
    try { await abre(video.current, url.current); } catch (e) { if (e?.codigo === 'toca') setPaso('toca'); else falla(e, 'inicio'); return; }
    ensena(Math.min(2, video.current.duration / 4));
  };
  // Un momento del vídeo, y quién sale en él.
  const ensena = async (t) => {
    const yo = ++turno.current, v = video.current; setMomento(t); setPersonas(null); setCaras([]); setPaso('quien'); setAviso('');
    await new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); }); await ir(v, t); if (yo !== turno.current) return; dibuja([]);
    try {
      const m = prepara(); await m.preparado; if (yo !== turno.current) return; const { todos, ms } = await quienSale(v, m); if (yo !== turno.current) return;
      trozo.current = Math.max(30, Math.min(90, Math.floor(150 / (POR_SEGUNDO * (ms * 0.6 + 60) / 1000) / 15) * 15)); // en un móvil lento se mira un trozo más corto: que no espere más de dos minutos y medio
      todos.sort((a, b) => a.centro[0] - b.centro[0]); setPersonas(todos); setCaras(todos.map((x) => retrato(v, x.p))); dibuja(todos); if (pedido.current) { const q = pedido.current; pedido.current = null; empieza(q, todos); }
    } catch (e) { if (yo === turno.current) falla(e, 'inicio'); }
  };
  const dibuja = (todos) => { const l = lienzo.current, v = video.current; ajusta(l); const { g, z } = pinta(l, v, [0, 0, v.videoWidth]); todos.forEach((x) => recuadro(g, x.p, z, l.width / 190)); };
  const alTocar = (e) => {
    if (paso !== 'quien') return; const b = lienzo.current.getBoundingClientRect(), k = video.current.videoWidth / b.width / video.current.videoHeight, q = [(e.clientX - b.left) * k, (e.clientY - b.top) * k];
    if (personas) empieza(q, personas); else { pedido.current = q; setTocado(true); }
  };
  const empieza = async (toque, todos) => { // `toque`: dónde se ha tocado, en altos de imagen
    const v = video.current, m = mirador.current, yo = ++turno.current, en = v.currentTime; setAviso(''); setTocado(true);
    const cerca = (x) => lejosDe(x, toque) < 1; let gente = todos;
    try { if (!gente.some(cerca)) gente = (await quienSale(v, m, toque)).todos; } catch (e) { falla(e); return; } if (yo !== turno.current) return;
    if (!gente.some(cerca)) { setTocado(false); falla({ codigo: 'nadie' }); return; }
    const L = trozo.current, desde = v.duration <= L ? 0 : Math.max(0, Math.min(en, v.duration - L)), hasta = Math.min(v.duration, desde + L), esta = { ya: false }; para.current = esta;
    setVa({ hecho: 0, desde, hasta, cuenta: {}, momentos: [] }); setPaso('mirando'); let camara = null, zona = null, n = 0, pantalla = null; const inicio = performance.now(); navigator.wakeLock?.request('screen').then((w) => { pantalla = w; }).catch(() => {}); // que no se apague la pantalla a medias
    try {
      const datos = await sigue({ video: v, mirador: m, todos: gente, toque, en, desde, hasta, para: esta, alVer: ({ t, p, hecho, puntos }) => {
        const l = lienzo.current; if (!l || esta.fuera) return; const forma = ajusta(l); n += 1; if (p) ({ q: camara, zona } = encuadre(p, v.videoHeight, forma, camara));
        const { g, z } = pinta(l, v, zona || [0, 0, v.videoWidth]); if (p) esqueleto(g, p, z, l.width / 95);
        if (n % 12 && hecho < 1) return; const momentos = vecesDe(mide({ puntos: puntos(), porSegundo: POR_SEGUNDO, desde, hasta }));
        setVa({ hecho, t, desde, hasta, momentos, cuenta: Object.fromEntries(ORDEN.map((x) => [x, momentos.filter((q) => FALLOS[q.fallo].parte === x).length])), queda: n > 15 ? (performance.now() - inicio) / 1000 * (1 - hecho) / hecho : null });
      } });
      if (esta.fuera) return;
      // Antes de decirle nada, se vuelve a mirar cada momento, más de cerca. Lo que no sale en las dos miradas no se le dice.
      const una = mide(datos), sospecha = resumen(una), grupos = [sospecha.primero, ...sospecha.despues].filter(Boolean).map((g) => g.momentos), cola = [sospecha.suelta, ...Array.from({ length: 8 }, (_, i) => grupos.map((g) => g[i])).flat()].filter(Boolean); let vistos = new Map();
      if (cola.length) {
        const ver = ({ q, t, p }) => { const l = lienzo.current; if (!l || esta.fuera) return; const { zona: z0 } = encuadre(p, v.videoHeight, ajusta(l), null, 3.9), { g, z } = pinta(l, v, z0); marca(g, q, p, z, l.width / 60); setVa((x) => ({ ...x, repasa: t })); };
        setVa((x) => ({ ...x, hecho: 1, repasa: cola[0].t })); vistos = await deCerca({ video: v, mirador: m, datos, momentos: cola, para: esta, alVer: ver }).catch(() => vistos); if (esta.fuera) return;
      }
      const { medida: nueva, datos: mejores } = confirma(datos, una, vistos), q = resumen(nueva), album = {}; visto.current = { ...mejores, fecha: new Date().toISOString() };
      for (const x of q.primero?.momentos.slice(0, 8) || []) { await ir(v, x.t); if (esta.fuera) return; album[x.t] = foto(v, enElMomento(mejores.puntos, x.t), x); }
      setFotos(album); setMedida(nueva); setCual(0); setPaso('resultado');
      if (['fallo', 'bien'].includes(q.estado)) alGuardar?.(paraGuardar(nueva, q, visto.current.fecha));
    } catch (e) { if (!esta.fuera) falla(e, 'quien'); } finally { setTocado(false); pantalla?.release().catch(() => {}); }
  };
  const compara = () => { setViene(paso); setPaso('comparar'); };
  const quita = () => { const nuevos = [...quitados, primero.momentos[Math.min(cual, primero.momentos.length - 1)].t]; setQuitados(nuevos); setCual(0); alGuardar?.(paraGuardar(medida, resumen(medida, nuevos), visto.current.fecha)); };
  const acaba = (q) => { visto.current = { puntos: [], fecha: new Date().toISOString() }; setRepasado(q); setCual(0); setPaso('resultado'); alGuardar?.({ fecha: visto.current.fecha, dura: Math.round(largo), visto: 100, aMano: true, ven: q.ven, primero: q.primero?.fallo || null, veces: Object.fromEntries([q.primero, ...q.despues].filter(Boolean).map((g) => [g.fallo, g.momentos.length])) }); };

  // El resultado: su momento, despacio y en bucle, parado un instante donde pasa.
  const q = paso === 'resultado' && primero ? primero.momentos[Math.min(cual, primero.momentos.length - 1)] : null, clave = q ? `${primero.fallo}${q.t}` : '';
  useEffect(() => {
    if (!q) return undefined; const v = video.current, l = lienzo.current, puntos = visto.current.puntos, a = Math.max(0, q.de - 0.8), b = Math.min(v.duration - 0.05, q.a + 0.6), tambien = r.momentos.filter((x) => FALLOS[x.fallo].parte !== fallo.parte && x.t > q.de - 0.12 && x.t < q.a + 0.12); let vivo = true, id = 0, reloj = 0, camara = null, zona = null, parado = false, volviendo = true;
    const pon = () => { const t = v.currentTime, p = enElMomento(puntos, t), forma = ajusta(l); if (p) ({ q: camara, zona } = encuadre(p, v.videoHeight, forma, camara, 4.2)); const { g, z } = pinta(l, v, zona || encaja(v, forma)); if (p && t > q.de - 0.12 && t < q.a + 0.12) [q, ...tambien].forEach((x) => marca(g, x, p, z, l.width / 60)); };
    const vuelve = () => { volviendo = true; v.pause(); ir(v, a).then(() => { if (!vivo) return; volviendo = parado = false; v.playbackRate = 0.4; v.play().catch(() => {}); }); };
    const cada = () => { if (!vivo) return; if (!volviendo) { if (v.currentTime >= b || v.ended) vuelve(); else if (!parado && v.currentTime >= q.t) { parado = true; v.pause(); reloj = setTimeout(() => { if (vivo) v.play().catch(() => {}); }, 900); } } pon(); id = requestAnimationFrame(cada); };
    if (quieto()) ir(v, q.t).then(() => { if (vivo) pon(); }); else { vuelve(); cada(); }
    return () => { vivo = false; cancelAnimationFrame(id); clearTimeout(reloj); v.pause(); v.playbackRate = 1; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  useEffect(() => { if (['quien', 'mirando', 'resultado', 'repaso', 'comparar'].includes(paso)) caja.current.scrollIntoView({ block: 'start', behavior: quieto() ? 'auto' : 'smooth' }); }, [paso]);

  const proporcion = video.current?.videoWidth ? video.current.videoWidth / video.current.videoHeight : 1, entero = { aspectRatio: String(proporcion), width: `min(100%, ${Math.round(60 * proporcion)}vh)` }, elegir = { alElegir: elige, alIr: prepara };
  const cartel = paso === 'quien' && !personas ? (baja !== null ? `Preparando el análisis · ${Math.round(baja * 100)} %` : 'Buscando quién sale…') : paso === 'quien' && tocado ? 'Te sigo a ti' : paso === 'mirando' && va?.repasa !== undefined ? `Compruebo el ${minuto(va.repasa)}` : '', ultimo = paso === 'mirando' && va?.repasa === undefined && va?.momentos.findLast((x) => Math.abs(x.t - va.t) < 0.9);
  return <section className="msml__section msml__clase" id="msml-clase" aria-labelledby="msml-clase-title" ref={caja}>
    <div className="msml__section-heading"><div><span className="msml__eyebrow">{graba ? 'DESPUÉS DE ENTRENAR' : 'DESPUÉS DE CADA CLASE'}</span><h2 id="msml-clase-title">{graba ? 'Analiza tu vídeo' : 'Analiza tu clase'}</h2></div>{clases.length > 0 && <span className="msml__count">{clases.length} {clases.length === 1 ? 'vídeo' : 'vídeos'}</span>}</div>
    {aviso && <div className="msml__note" role="alert">{AVISOS[aviso] || AVISOS['no-puede']}{(aviso === 'no-puede' || !AVISOS[aviso]) && url.current && <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => { setAviso(''); setPaso('repaso'); }}>Repasarlo yo</button>}{aviso === 'sin-red' && url.current && <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => ensena(momento)}>Volver a intentarlo</button>}</div>}

    {paso === 'inicio' && <>
      <p className="msml__clase-idea">{graba ? `Graba ${graba}. ${clases.length ? 'Mira si te sigue pasando lo mismo.' : 'La web te dice qué corregir primero, con los segundos exactos, y lo entrenas aquí mismo.'}` : clases.length ? 'Sube tu último vídeo y mira si te sigue pasando lo mismo.' : 'Sube el vídeo que te mando al acabar la clase. Te digo qué corregir primero, con los segundos exactos, y lo entrenas aquí mismo.'}</p>
      <div className="msml__subir" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) elige(e.dataTransfer.files[0]); }}><svg width="50" height="50" viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><rect x="5" y="11" width="32" height="32" rx="3" /><path d="M37 23l12-7v22l-12-7M21 35V20M14.500 26l6.500-6.500 6.500 6.500" /></svg><Elegir {...elegir}>Sube tu vídeo</Elegir><small>{graba ? 'Apoya el móvil para que se te vea de lado y de cuerpo entero, sin la luz detrás. Guarda siempre el vídeo.' : '¿Te llegó por WhatsApp? Guárdalo antes en tus fotos.'}</small><small>El vídeo no sale de tu {APARATO}: aquí solo se guarda qué te ha salido.{graba && ' Lo corrige la web, con los fallos de tus lecciones. No ve el ritmo ni la respiración.'}</small></div>
      {clases.length > 0 && <Anterior clases={clases} alEntrenar={alEntrenar} alBorrar={alBorrar} />}
      {(conClases || clases.length > 1) && <div className="msml__cambio"><div className="msml__clase-texto"><h3>Así empezaste, así entrenas hoy</h3><p>Pon uno de tus primeros vídeos al lado del último y mira lo que has cambiado.</p></div><div className="msml__clase-botones"><button type="button" className="msml__btn msml__btn--ghost" onClick={compara}>Ver mi cambio</button></div></div>}
    </>}
    {paso === 'comparar' && <Comparar ultimo={viene === 'resultado' ? archivo.current : null} clases={clases} alVolver={() => setPaso(viene)} alReservar={alReservar} />}

    <div className={`msml__clase-paso is-${paso}`} hidden={paso === 'inicio' || paso === 'comparar'}>
      {paso === 'abriendo' && <p className="msml__clase-idea" role="status">Abriendo tu vídeo…</p>}
      {paso === 'toca' && <button type="button" className="msml__btn" onClick={() => despierta(video.current).then(() => ensena(Math.min(2, video.current.duration / 4)), (e) => falla(e, 'inicio'))}>Toca para empezar</button>}
      {paso === 'quien' && <div className="msml__clase-texto"><h3>Toca dónde sales tú</h3><p>Te sigo solo a ti, aunque haya más gente.</p></div>}
      {paso === 'mirando' && <div className="msml__clase-texto"><h3>{va.repasa === undefined ? (graba ? 'Analizando tu vídeo' : 'Analizando tu clase') : 'Lo miro otra vez, más de cerca'}</h3><p>{va.repasa !== undefined ? 'Antes de decirte un fallo, compruebo que lo es.' : va.queda ? `Quedan unos ${luego(va.queda)}. No cierres esta página.` : 'No cierres esta página.'}</p></div>}
      {paso === 'resultado' && r && <Titular r={r} dura={medida?.dura || largo} distancia={Boolean(graba)} />}
      {paso === 'repaso' && <div className="msml__clase-texto"><h3>Repásalo tú</h3><p>Mira tu vídeo despacio. Cuando algo te pase, para ahí y toca «Me pasa».</p></div>}

      <div className={`msml__clase-ver${q ? ' is-dos' : ''}`} hidden={paso === 'abriendo' || paso === 'toca' || (paso === 'resultado' && !q)}>
        <div className="msml__clase-tu" style={paso === 'quien' || paso === 'repaso' ? entero : undefined}>
          <video ref={video} muted playsInline disableRemotePlayback controls={paso === 'repaso'} aria-label="Tu vídeo" />
          <canvas ref={lienzo} hidden={paso === 'repaso'} onClick={alTocar} role="img" aria-label={paso === 'quien' ? 'Una imagen de tu vídeo. Toca encima de ti.' : 'Tú, en tu vídeo'} />
          {cartel && <span className="msml__clase-cartel" role="status">{cartel}</span>}
          {ultimo && <span className="msml__clase-cartel is-mal">{FALLOS[ultimo.fallo].aqui}</span>}
          {q && <span className="msml__clase-marca">TÚ</span>}
        </div>
        {q && <Asi clip={fallo.clip} />}
      </div>

      {paso === 'quien' && <>
        {caras.length > 0 && !tocado && <div className="msml__momentos" role="group" aria-label="Quién eres">{caras.map((c, i) => <button key={personas[i].centro.join()} type="button" aria-label={`Soy la persona ${i + 1}`} onClick={() => empieza(personas[i].centro, personas)}><img src={c} alt="" /><span>Soy yo</span></button>)}</div>}
        <label className="msml__clase-barra"><span>¿No se te ve bien? Elige otro momento</span><input type="range" min={0} max={Math.max(0.1, largo - 0.1)} step={0.1} value={momento} onChange={(e) => ensena(Number(e.target.value))} aria-valuetext={minuto(momento)} /><output>{minuto(momento)}</output></label>
        {largo > trozo.current && <p className="msml__clase-nota">Es un vídeo largo: miro {trozo.current} segundos a partir de aquí.</p>}
        <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={alInicio}>Cancelar</button>
      </>}
      {paso === 'mirando' && <>
        <div className="msml__tira" role="progressbar" aria-label="Análisis de tu vídeo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(va.hecho * 100)}><i style={{ width: `${va.hecho * 100}%` }} />{va.momentos.map((x) => <b key={`${x.fallo}${x.t}`} style={{ left: `${(x.de - va.desde) / (va.hasta - va.desde) * 100}%`, width: `${Math.max(1.5, (x.a - x.de) / (va.hasta - va.desde) * 100)}%` }} />)}</div>
        <ul className="msml__filas">{ORDEN.map((x) => <li key={x} className={va.cuenta[x] ? 'is-mal' : ''}><span>{PARTES[x].nombre}</span><em>{va.cuenta[x] ? `${va.cuenta[x]} ${va.cuenta[x] === 1 ? 'aviso' : 'avisos'}` : 'mirando…'}</em></li>)}</ul>
        {va.repasa === undefined && <button type="button" className="msml__btn msml__btn--ghost msml__refresh" disabled={va.hecho < 0.05} onClick={() => { para.current.ya = true; }}>Parar y ver el resultado</button>}
      </>}
      {paso === 'resultado' && r && <Resultado r={r} medida={medida} fotos={fotos} clases={clases.filter((c) => c.fecha !== visto.current.fecha)} cual={q ? Math.min(cual, primero.momentos.length - 1) : 0} setCual={setCual} quita={medida ? quita : null} queda={Boolean(medida) && largo > medida.dura + 5} alEntrenar={alEntrenar} alLeccion={alLeccion} alRepaso={() => { limpia(); setPaso('repaso'); }} otroMomento={() => { setMedida(null); ensena(momento); }}><Elegir {...elegir} fantasma>Analizar otro vídeo</Elegir>{(conClases || clases.length > 1) && <button type="button" className="msml__btn msml__btn--ghost" onClick={compara}>Compararlo con el primero</button>}</Resultado>}
      {paso === 'repaso' && <Repaso video={video} alAcabar={acaba} alCancelar={alInicio} />}
    </div>
  </section>;
}
// El vídeo entero, centrado, cuando no hay puntos a los que seguir.
const encaja = (v, forma) => { const W = v.videoWidth, H = v.videoHeight, ancho = Math.max(W, H / forma); return [(W - ancho) / 2, (H - ancho * forma) / 2, ancho]; };
