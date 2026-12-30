import { useEffect, useRef, useState } from 'react';
import { abre, despierta, ir } from './analizar.js';
import { AVISOS, Elegir } from './Elegir.jsx';
import { cambios, FALLOS } from './fallos.js';
import { minuto } from './pintar.js';

// Uno de sus primeros vídeos al lado de uno de ahora, los dos a la vez y en bucle. Tampoco salen de su móvil: al cerrar la página no queda nada.
const LADOS = [['antes', 'ANTES', 'Uno de tus primeros vídeos'], ['ahora', 'AHORA', 'Uno de tus últimos vídeos']];
const SEGUIDOS = 12; // segundos que se ven antes de volver a empezar
const VACIO = { estado: 'vacio', desde: 0, largo: 0, forma: 0, aviso: '' }; // vacio · abriendo · toca · listo
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dia = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');

// Si los dos son verticales, uno al lado del otro; si los dos son apaisados, uno encima del otro (así lo pone el estilo en el móvil).
function encaje(formas) {
  if (formas.length === 2 && formas.every((f) => f > 1.1)) return { apaisados: true, forma: Math.max(...formas) };
  return { apaisados: false, forma: formas.length && formas.every((f) => f <= 1.1) ? Math.max(9 / 16, Math.min(...formas)) : 3 / 4 };
}

export default function Comparar({ ultimo, clases, alVolver, alReservar }) {
  const [lados, setLados] = useState({ antes: VACIO, ahora: VACIO }), [viendo, setViendo] = useState(() => !quieto()), [despacio, setDespacio] = useState(false);
  const videos = useRef({}), urls = useRef({});
  const { antes, ahora } = lados, listos = antes.estado === 'listo' && ahora.estado === 'listo', cambio = cambios(clases);
  const pon = (id, x) => setLados((l) => ({ ...l, [id]: { ...l[id], ...x } }));

  // `como`: cómo se abre. La segunda vez, si el móvil lo pide, con un toque.
  const carga = async (id, como) => {
    const v = videos.current[id], mia = urls.current[id];
    try { await como(v, mia); if (urls.current[id] !== mia) return; await ir(v, 0.05); if (urls.current[id] === mia) pon(id, { estado: 'listo', desde: 0, largo: v.duration, forma: v.videoWidth / v.videoHeight }); }
    catch (e) { if (urls.current[id] === mia) pon(id, e?.codigo === 'toca' ? { estado: 'toca' } : { ...VACIO, aviso: e?.codigo || 'no-se-abre' }); }
  };
  const elige = (id, f) => { if (urls.current[id]) URL.revokeObjectURL(urls.current[id]); urls.current[id] = URL.createObjectURL(f); pon(id, { ...VACIO, estado: 'abriendo' }); carga(id, abre); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (ultimo) elige('ahora', ultimo); return () => Object.values(urls.current).forEach((u) => URL.revokeObjectURL(u)); }, []);

  useEffect(() => {
    if (!listos) return undefined;
    const a = videos.current.antes, b = videos.current.ahora, ritmo = despacio ? 0.5 : 1, dura = Math.max(0.4, Math.min(SEGUIDOS, a.duration - antes.desde, b.duration - ahora.desde) - 0.08);
    let vivo = true, id = 0, reloj = 0, volviendo = true, frena = null;
    const vuelve = async () => {
      volviendo = true; frena = null; a.pause(); b.pause(); await Promise.all([ir(a, antes.desde), ir(b, ahora.desde)]); if (!vivo || !viendo) return;
      reloj = setTimeout(async () => { try { a.playbackRate = b.playbackRate = ritmo; await Promise.all([a.play(), b.play()]); volviendo = false; } catch (e) { if (vivo && e?.name !== 'AbortError') setViendo(false); } }, 450); // un instante quietos: se ve de dónde sale cada uno
    };
    const cada = () => {
      if (!volviendo) {
        const va = a.currentTime - antes.desde, vb = b.currentTime - ahora.desde;
        if (va >= dura || vb >= dura || a.ended || b.ended) vuelve();
        else { // el que se adelanta afloja hasta que el otro le alcanza
          if (Math.abs(va - vb) > 0.08) frena = va > vb ? a : b; else if (Math.abs(va - vb) < 0.02) frena = null;
          for (const v of [a, b]) { const r = v === frena ? ritmo * 0.8 : ritmo; if (v.playbackRate !== r) v.playbackRate = r; }
        }
      }
      id = requestAnimationFrame(cada);
    };
    vuelve(); if (viendo) cada();
    return () => { vivo = false; cancelAnimationFrame(id); clearTimeout(reloj); a.pause(); b.pause(); };
  }, [listos, viendo, despacio, antes.desde, ahora.desde, antes.largo, ahora.largo]);
  // Con el ahorro de batería, el iPhone solo deja poner un vídeo en marcha con el dedo en el botón.
  const alterna = () => { if (!viendo) Object.values(videos.current).forEach((v) => v.play().catch(() => {})); setViendo(!viendo); };

  const { apaisados, forma } = encaje([antes.forma, ahora.forma].filter(Boolean));
  return <div className="msml__clase-paso">
    <div className="msml__clase-texto"><h3>{listos ? 'Así empezaste. Así entrenas hoy.' : 'Tu primer vídeo y el último'}</h3><p>{listos ? 'Si uno va por delante del otro, mueve su barra hasta que empiecen igual.' : 'Elige dos en los que hagas lo mismo: el mismo golpe o el mismo combo. Los ves a la vez.'}</p></div>
    <div className={`msml__lados${apaisados ? ' is-apaisado' : ''}`}>{LADOS.map(([id, marca, pide]) => { const l = lados[id]; return <div className="msml__lado" key={id}>
      <div className="msml__clase-tu" style={{ aspectRatio: String(forma) }}>
        <video ref={(v) => { videos.current[id] = v; }} muted playsInline disableRemotePlayback aria-label={pide} />
        {l.estado === 'vacio' && <Elegir clase="msml__hueco" alElegir={(f) => elige(id, f)}><svg width="38" height="38" viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><rect x="5" y="11" width="32" height="32" rx="3" /><path d="M37 23l12-7v22l-12-7M21 35V20M14.500 26l6.500-6.500 6.500 6.500" /></svg><b>{pide}</b></Elegir>}
        {l.estado === 'toca' && <button type="button" className="msml__hueco" onClick={() => carga(id, despierta)}><b>Toca para verlo</b></button>}
        {l.estado === 'abriendo' && <span className="msml__clase-cartel" role="status">Abriendo…</span>}
        <span className={`msml__clase-marca${id === 'ahora' ? ' is-bien' : ' is-antes'}`}>{marca}</span>
      </div>
      {l.aviso && <p className="msml__clase-nota" role="alert">{AVISOS[l.aviso] || AVISOS['no-se-abre']}</p>}
      {l.estado === 'listo' && <Elegir clase="msml__quita" alElegir={(f) => elige(id, f)}>Cambiar este vídeo</Elegir>}
    </div>; })}</div>
    {listos && <>
      <div className="msml__empieza">{LADOS.map(([id, marca]) => { const l = lados[id], tope = Math.max(0.1, Math.floor((l.largo - 1) * 10) / 10), mueve = (x) => pon(id, { desde: Math.max(0, Math.min(tope, Math.round(x * 10) / 10)) }); return <div key={id}>
        <span>{marca}</span><button type="button" aria-label={`${marca}: empezar un poco antes`} onClick={() => mueve(l.desde - 0.2)}>‹</button><input type="range" min={0} max={tope} step={0.1} value={l.desde} aria-label={`${marca}: dónde empieza`} aria-valuetext={minuto(l.desde)} onChange={(e) => mueve(Number(e.target.value))} /><button type="button" aria-label={`${marca}: empezar un poco después`} onClick={() => mueve(l.desde + 0.2)}>›</button><output>{minuto(l.desde)}</output>
      </div>; })}</div>
      <div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={alterna}>{viendo ? 'Parar' : 'Ver los dos a la vez'}</button><button type="button" className="msml__btn msml__btn--ghost" aria-pressed={despacio} onClick={() => setDespacio(!despacio)}>{despacio ? 'A su velocidad' : 'Más despacio'}</button></div>
    </>}
    {cambio && <div className="msml__cambios"><span className="msml__eyebrow">TUS VÍDEOS ANALIZADOS · {dia(cambio.de)} → {dia(cambio.a)}</span><ul className="msml__balance">{cambio.lista.map((x) => <li key={x.fallo} className={x.mejor ? 'is-bien' : ''}><b aria-hidden="true">{x.mejor ? '✓' : '→'}</b><span><strong>{FALLOS[x.fallo].titulo}:</strong> {x.mejor ? `antes, cada ${x.antes} segundos. Ahora, ${x.ahora ? `cada ${x.ahora}` : `ninguna vez en ${cambio.dura}`}.` : 'es lo que te queda por entrenar.'}</span></li>)}</ul></div>}
    <div className="msml__clase-botones">{listos && alReservar && <button type="button" className="msml__btn msml__btn--ghost" onClick={alReservar}>Reservar mi próxima clase</button>}<button type="button" className="msml__quita" onClick={alVolver}>Volver</button></div>
  </div>;
}
