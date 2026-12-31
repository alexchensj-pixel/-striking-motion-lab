import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { reloj } from '../../Academy/crono.js';
import foto from '../../Assets/Clase/entrenador.webp';
import { EJERCICIOS } from './ejercicios.js';
import { compas } from './juntos.js';
import { usePantalla } from './pantalla.js';
import { cantidad, cuantas, loQueViene, pasosDe, trasElCircuito } from './rutinas.js';
import { calla, callate, despierta, di, pita } from './voz.js';

// Una rutina de fuerza, a pantalla completa. Las series las termina quien entrena; los descansos y lo que va por tiempo, el reloj. `rutina`: una de rutinas.js.
export default function SalaFuerza({ rutina, callado, alCallar, alCerrar }) {
  const { bloques } = rutina, [pasos] = useState(() => pasosDe(rutina)), marco = useRef(null), caja = useRef(null), dibuja = useRef(null), dicho = useRef(''), cuenta = useRef({ suma: 0, de: 0 }), total = useRef(0);
  const [i, setI] = useState(0), [van, setVan] = useState(0), [pausa, setPausa] = useState(false), [estado, setEstado] = useState('viene'); // `van`: segundos en este paso; `estado`, el 3D: viene, listo o no puede
  const hecho = i >= pasos.length, paso = pasos[Math.min(i, pasos.length - 1)], { que, b, segundos, serie, de, lado } = paso, descansa = que === 'descansa', e = (loQueViene(pasos, Math.min(i, pasos.length - 1)) || paso).e, bloque = bloques[b];
  const espera = que === 'bloque' || que === 'otra', tapa = hecho || pausa || espera, tope = Array.isArray(segundos) ? segundos[1] : segundos, queda = tope ? Math.max(0, tope - van) : 0, viene = descansa ? loQueViene(pasos, i) : null, id = e?.id, delOtro = lado === 2;
  const ve = (n) => { total.current += hecho || espera ? 0 : van; cuenta.current = { suma: 0, de: performance.now() }; setVan(0); setI(n); };
  const va = useRef(null); va.current = { corre: !pausa && !hecho };

  // El reloj cuenta aunque se apague la pantalla o se cambie de canción.
  useEffect(() => {
    if (tapa) return undefined; cuenta.current.de = performance.now(); let pantalla = null, vivo = true; navigator.wakeLock?.request('screen').then((w) => { if (vivo) pantalla = w; else w.release(); }).catch(() => {});
    const cada = setInterval(() => setVan(Math.floor(cuenta.current.suma + (performance.now() - cuenta.current.de) / 1000)), 200);
    return () => { vivo = false; clearInterval(cada); cuenta.current.suma += (performance.now() - cuenta.current.de) / 1000; pantalla?.release().catch(() => {}); };
  }, [tapa, i]);
  useEffect(() => {
    if (tapa || !tope) return; if (van >= tope && que !== 'calienta') { pita(880, 0.4); navigator.vibrate?.(180); ve(i + 1); return; } if (van && queda <= 3 && queda > 0) pita(520, 0.09);
  }, [van]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let vivo = true, mio = null; const lienzo = document.createElement('canvas'), sitio = caja.current; sitio.append(lienzo);
    import('./compa.js').then((x) => x.montaCompa(lienzo, { guantes: false })).then((d) => { if (!vivo) { d.suelta(); return; } mio = dibuja.current = d; setEstado('listo'); }).catch(() => { if (vivo) setEstado('no'); });
    return () => { vivo = false; dibuja.current = null; mio?.suelta(); lienzo.remove(); };
  }, []);
  useEffect(() => {
    const d = dibuja.current; if (!d || !id) return undefined; d.pon(id, delOtro); const marca = compas(EJERCICIOS[id].dura); let cada;
    const gira = () => { cada = requestAnimationFrame(gira); d.pinta(marca(performance.now() / 1000, va.current.corre, null)); }; gira(); return () => cancelAnimationFrame(cada);
  }, [estado, id, delOtro]);

  // La voz: qué toca, cuánto y cuándo se acaba el descanso. Cada cosa, una vez.
  useEffect(() => {
    if (pausa) { callate(); return; }
    const [clave, texto] = hecho ? ['fin', 'Rutina hecha. Buen trabajo.'] : que === 'bloque' ? [`b${i}`, `${bloque.titulo}. ${bloque.nota}.`] : que === 'otra' ? [`o${i}`, `${paso.hechas} series hechas. ¿Haces una más?`]
      : que === 'calienta' ? (van >= segundos[1] ? ['c2', '15 minutos. Ya estás listo.'] : van >= segundos[0] ? ['c1', '10 minutos. Si ya estás caliente, sigue.'] : ['c0', e.texto])
        : descansa ? (queda <= 10 && van ? [`d${i}b`, `Diez segundos. Prepárate: ${viene.e.titulo}.`] : [`d${i}`, `Descansa ${segundos / 60} minutos.`])
          : Array.isArray(segundos) && van >= segundos[0] ? [`h${i}b`, `${segundos[0]} segundos. Si puedes, sigue hasta ${segundos[1]}.`] : [`h${i}`, delOtro ? 'Cambia de lado.' : `${e.titulo}. Serie ${serie}. ${e.voz || ''} ${serie === 1 ? e.texto : ''}`];
    if (dicho.current === clave) return; dicho.current = clave; di(texto);
  }, [i, van, pausa]); // eslint-disable-line react-hooks/exhaustive-deps

  const para = () => { if (!document.hidden && !espera) setPausa(true); }, vuelve = () => { despierta(); setPausa(false); };
  const sal = usePantalla(marco, { fase: hecho ? 'hecho' : que, pausa, para, vuelve, cierra: () => { callate(); alCerrar(); } });
  const sigue = () => { despierta(); ve(i + 1); }, atras = pasos.slice(0, i).map((p, k) => (p.que === 'haz' ? k : -1)).filter((k) => k >= 0).pop(), minutos = Math.max(1, Math.round(total.current / 60));
  const corto = que === 'calienta' || (que === 'haz' && !e.reps && !segundos), grande = descansa || (que === 'haz' && segundos) ? reloj(queda) : corto ? reloj(van) : e?.reps;
  const debajo = descansa ? 'Descansa' : que === 'calienta' ? `De ${segundos[0] / 60} a ${segundos[1] / 60} minutos` : Array.isArray(segundos) ? `De ${segundos[0]} a ${segundos[1]} segundos` : segundos ? 'A tope' : e?.reps ? `repeticiones${lado ? (delOtro ? ', segundo lado' : ', primer lado') : ''}` : 'A tu ritmo';

  return createPortal(<div ref={marco} className="msml msml__sala msml__juntos-sala" role="dialog" aria-modal="true" aria-label={rutina.titulo} tabIndex={-1}>
    <div className="msml__sala-figura">
      <div className="msml__sala-arriba">
        <span className="msml__eyebrow">{!hecho && <>{bloque.titulo}<b>{serie ? `Serie ${serie} de ${de}` : rutina.titulo}</b></>}</span>
        <span className="msml__sala-iconos"><button type="button" aria-pressed={!callado} aria-label="Voz y sonido" onClick={() => { calla(!callado); alCallar(!callado); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />{callado ? <path d="m16 9.500 5 5m0-5-5 5" /> : <path d="M15.500 9a4.200 4.200 0 0 1 0 6m2.500-8.500a7.800 7.800 0 0 1 0 11" />}</svg></button>
          <button type="button" aria-label="Salir" onClick={hecho || espera ? sal : para}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></span>
      </div>
      <div className={`msml__juntos-cuerpo${tapa ? ' is-atras' : ''}`} aria-hidden={tapa || undefined}>
        <div className="msml__juntos-reloj"><strong className={descansa && queda <= 10 ? 'is-poco' : undefined}>{grande}</strong><span>{debajo}</span></div>
        <div className="msml__juntos-dos is-solo"><figure><div className="msml__juntos-marco"><div className="msml__juntos-3d" ref={caja}>{estado !== 'listo' && <img src={foto} alt="" />}</div></div></figure></div>
        <div className="msml__juntos-texto"><h3>{descansa && <span className="msml__eyebrow">Ahora viene</span>}{e?.titulo}</h3><p>{descansa ? `Serie ${viene.serie} de ${viene.de}` : e?.texto}</p></div>
      </div>
      {pausa && !hecho && <div className="msml__sala-descanso"><h3>En pausa</h3><p>{e.titulo}</p><div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={vuelve}>Seguir</button>{atras !== undefined && <button type="button" className="msml__btn msml__btn--ghost" onClick={() => { vuelve(); ve(atras); }}>Repetir la serie anterior</button>}<button type="button" className="msml__btn msml__btn--ghost" onClick={sal}>Terminar</button></div></div>}
      {!pausa && que === 'bloque' && !hecho && <div className="msml__sala-descanso"><h3>{bloque.titulo}</h3><p>{bloque.nota}</p>{bloque.tipo !== 'calienta' && <ul className="msml__fuerza-lista">{bloque.ejercicios.map((x) => <li key={x.id}><span>{x.titulo}</span><b>{bloque.tipo === 'series' && `${cuantas(bloque.series)} × `}{cantidad(x)}</b></li>)}</ul>}<div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={sigue}>{b ? 'Empezar' : 'Empezar a calentar'}</button></div></div>}
      {!pausa && que === 'otra' && !hecho && <div className="msml__sala-descanso"><h3>{paso.hechas} series hechas</h3><p>¿Haces una más?</p><div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={sigue}>Sí, una más</button><button type="button" className="msml__btn msml__btn--ghost" onClick={() => ve(trasElCircuito(pasos, i))}>No, ya está</button></div></div>}
      {hecho && <div className="msml__sala-descanso is-hecho"><h3>Rutina hecha</h3><p>{rutina.titulo}, en {minutos} {minutos === 1 ? 'minuto' : 'minutos'}.</p><div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={sal}>Volver a Mi SML</button></div></div>}
    </div>
    {!hecho && <div className="msml__sala-panel">
      <ol className="msml__etapas" style={{ gridTemplateColumns: `repeat(${bloques.length},1fr)` }} aria-label="Cómo va">{bloques.map((x, k) => <li key={x.titulo} className={k < b ? 'is-ya' : undefined} aria-current={k === b ? 'step' : undefined} aria-label={x.titulo} />)}</ol>
      <div className="msml__sala-botones is-dos"><button type="button" onClick={pausa ? vuelve : para} disabled={espera}>{pausa ? 'Seguir' : 'Pausa'}</button><button type="button" className="is-hecho" onClick={sigue} disabled={tapa}>{descansa ? 'Saltar el descanso' : que === 'calienta' ? 'Ya he calentado' : 'Hecho'}</button></div>
    </div>}
  </div>, document.body);
}
