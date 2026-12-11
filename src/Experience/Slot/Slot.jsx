import { useEffect, useRef, useState } from 'react';
import Chapter from '../Chapter.jsx';
import SessionJourney from './SessionJourney.jsx';
import GrupoFinder from './GrupoFinder.jsx';
import { slotState, reflectDrum, pingMachine, pullLever } from './slotState.js';
import {
  training, preguntas, salidas, detalleDe, desdeGrupo, planesMensuales, planLinea, planes, starterKit, trainingUi, sesionesPrecios, sesionesTitulo,
  MODALIDADES_COMBO, CAPACIDAD_BANDEJA, MIN_MODALIDADES, FRECUENCIA_NUM, sesionesDe, propuestaCombinacion, conteo, armarPlan,
} from '../../Data/Slot.js';
import { grupos } from '../../Data/Grupos.js';
import { useStore } from '../../App/store.js';
import { waLink, hero } from '../../Data/Content.js';
import { goToSection, scrollToChapterProgress } from '../../Scene/Transitions/navigation.js';
import { stepOf } from '../../Scene/Camera/waypoints.js';
import { useStation } from '../useStation.js';
import { FaqContextual } from '../Faq/Faq.jsx';
import { useThresholdFade, smoothstep } from '../useThresholdFade.js';

function Opciones({ pregunta, value, onPick }) {
  return (
    <section className="tr__q" data-n={pregunta.opciones.length} data-id={pregunta.id} aria-labelledby={`tr-q-${pregunta.id}`}>
      <h3 className="tr__qh" id={`tr-q-${pregunta.id}`}>
        <span className="tr__qn">{pregunta.n}</span><span className="tr__qt">{pregunta.q}</span>
      </h3>
      <div className="tr__opts" role="group" aria-labelledby={`tr-q-${pregunta.id}`}>
        {pregunta.opciones.map((o) => <button key={o.id} type="button" className="tr__opt" data-on={value === o.id} aria-pressed={value === o.id} onClick={() => onPick(value === o.id ? null : o.id)}>{o.label}</button>)}
      </div>
    </section>
  );
}

const FACE_DE_FORMATO = { '1-1': '1-1', duo: 'duo', grupo: 'grupo' };
const PASOS = [{ id: 'formato', label: 'ELECCIÓN' }, { id: 'frecuencia', label: 'FRECUENCIA' }, { id: 'opcion', label: 'COMBINACIÓN' }, { id: 'accion', label: 'RESULTADO' }];
const N = PASOS.length;
const PASO = { directo: 0, frecuencia: 1, combinacion: 2, resultado: 3 };
const pad = (n) => String(n + 1).padStart(2, '0');

function Placa({ id, on, wide, children }) {
  const ref = useRef(null);
  useStation(ref, `slot-${id}`, { d0: 4.4, min: 0.78, max: 1.12 });
  return <div ref={ref} className="sp tr__plate" data-on={on} data-wide={wide || undefined} data-step={id} aria-hidden={!on} inert={!on ? '' : undefined}>{children}</div>;
}

const precioSesion = (f) => { const x = sesionesPrecios.find((y) => y.formato === f); return x ? `${x.precio} € ${x.unidad}` : ''; };
const trainingOpacity = (seg) => smoothstep(seg['asesoria-lab>slot'] ?? 0, 0.55, 0.9);

export default function Slot() {
  useThresholdFade('slot', trainingOpacity);
  const format = useStore((s) => s.selectedFormat);
  const frequency = useStore((s) => s.selectedFrequency);
  const selectFormat = useStore((s) => s.selectFormat);
  const selectFrequency = useStore((s) => s.selectFrequency);
  const setPlanHibrido = useStore((s) => s.setPlanHibrido);
  const setBookingPlan = useStore((s) => s.setBookingPlan);
  const [paso, setPaso] = useState(0);
  const [via, setVia] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [origen, setOrigen] = useState('directo');
  const directo = salidas.some((o) => o.id === format) ? format : null;
  const salida = salidas.find((o) => o.id === directo) || null;
  const esGrupo = directo === 'grupo';
  const n = sesionesDe(frequency);
  const [counts, setCounts] = useState(() => propuestaCombinacion(n));
  useEffect(() => { setCounts(propuestaCombinacion(n)); }, [n]);
  const total = MODALIDADES_COMBO.reduce((t, m) => t + (counts[m.id] || 0), 0);
  const distintas = MODALIDADES_COMBO.filter((m) => counts[m.id] > 0).length;
  const valid = n > 0 && total === n && (n < MIN_MODALIDADES || distintas >= MIN_MODALIDADES);
  const cambia = (id, d) => setCounts((c) => {
    const v = (c[id] || 0) + d;
    if (v < 0 || (d > 0 && total >= n)) return c;
    return { ...c, [id]: v };
  });
  useEffect(() => { setPlanHibrido(n >= MIN_MODALIDADES && valid ? armarPlan(counts) : null); }, [n, valid, counts, setPlanHibrido]);
  const comboTexto = valid ? MODALIDADES_COMBO.filter((m) => counts[m.id] > 0).map((m) => conteo(counts[m.id], m)).join(' + ') : null;
  const preciosCombo = valid ? `${MODALIDADES_COMBO.filter((m) => counts[m.id] > 0).map((m) => `${m.nombre} ${precioSesion(m.id).split(' ')[0]} €`).join(' · ')} · por sesión` : null;
  const hayGrupoEnCombo = valid && counts.grupo > 0;
  useEffect(() => { slotState.show = true; return () => { slotState.show = false; slotState.bays = Array(CAPACIDAD_BANDEJA).fill(null); }; }, []);
  useEffect(() => {
    const bays = n > 0 ? MODALIDADES_COMBO.flatMap((m) => Array(counts[m.id] || 0).fill(m.id)) : [];
    while (bays.length < CAPACIDAD_BANDEJA) bays.push(null);
    slotState.bays = bays.slice(0, CAPACIDAD_BANDEJA);
  }, [counts, n]);
  useEffect(() => { slotState.freq = FRECUENCIA_NUM[frequency] ?? null; return () => { slotState.freq = null; }; }, [frequency]);
  const irAPaso = (i) => scrollToChapterProgress('slot', (i + 0.5) / N);
  const reservar = () => goToSection('book');
  const salir = () => pullLever(reservar);
  const abrirGrupo = (donde) => { setOrigen(donde); setBuscando(true); };
  useEffect(() => { if (!esGrupo && origen === 'directo') setBuscando(false); }, [esGrupo, origen]);
  const pickSalida = (id) => {
    setBookingPlan(null);
    setVia('directo');
    if (directo === id) { selectFormat(null); setBuscando(false); pingMachine(); return; }
    selectFormat(id); reflectDrum(FACE_DE_FORMATO[id]);
    if (id === 'grupo') abrirGrupo('directo'); else setBuscando(false);
  };
  const pickFreq = (v) => { setBookingPlan(null); setVia('frecuencia'); setBuscando(false); selectFrequency(v); pingMachine(); };
  const configurar = () => { setBookingPlan(null); setVia('frecuencia'); setBuscando(false); pingMachine(); irAPaso(PASO.frecuencia); };
  const volverDirecto = () => { setVia('directo'); setBuscando(false); irAPaso(PASO.directo); };
  const limpiar = () => { setBookingPlan(null); selectFormat(null); selectFrequency(null); setBuscando(false); setVia(null); pingMachine(); };
  const picks = { frecuencia: [frequency, pickFreq] };
  const pregunta = (id) => { const q = preguntas.find((x) => x.id === id); return <Opciones pregunta={q} value={picks[id][0]} onPick={picks[id][1]} />; };
  const actual = PASOS[paso].id;
  const label = (id, v) => preguntas.find((x) => x.id === id).opciones.find((o) => o.id === v)?.label;
  const verCombo = via === 'frecuencia' || !directo;
  const resNombre = verCombo ? comboTexto : salida?.nombre ?? null;
  const resPrecio = verCombo ? preciosCombo : (directo ? precioSesion(directo) : null);
  const resBoton = (verCombo && comboTexto) || (!verCombo && directo === '1-1');
  const valores = { formato: salida ? salida.nombre : null, frecuencia: frequency ? label('frecuencia', frequency) : null, opcion: comboTexto };
  const finder = (
    <section className="tr__panel" id="tr-grupo" aria-label="Grupo reducido">
      <h3 className="tr__ph">GRUPO REDUCIDO</h3><p className="tr__pt">{trainingUi.grupoTexto}</p>
      <GrupoFinder onClose={() => setBuscando(false)} onPlanes={() => { setBuscando(false); irAPaso(PASO.resultado); }} frecuencia={n || undefined} />
    </section>
  );
  return (
    <Chapter id="slot" onProgress={(p) => setPaso(stepOf(p, N))}>
      <div className="tr" data-paso={actual} data-via={via || undefined}>
        <header className="tr__head"><p className="tr__kicker">{training.kicker}</p><h2 className="tr__title">{training.titulo}</h2><p className="tr__intro exs__sr">{training.intro}</p></header>
        <ol className="tr__rail" aria-label={training.kicker}>
          {PASOS.map((p, i) => <li key={p.id} data-on={i === paso} data-set={!!valores[p.id]}><button type="button" aria-current={i === paso ? 'step' : undefined} onClick={() => irAPaso(i)}><span className="tr__rn">{pad(i)}</span><span className="tr__rl">{p.label}</span>{valores[p.id] && <span className="tr__rv">{valores[p.id]}</span>}</button></li>)}
          <li className="tr__res" data-ready={!!resNombre} aria-live="polite">
            <span className="tr__resK">RESULTADO</span><span className="tr__resV">{resNombre ? <><span className="tr__resP">{resNombre}</span>{resPrecio && <span className="tr__resU">{resPrecio}</span>}</> : <span className="tr__resU">Elige un formato o configura tu frecuencia</span>}</span>
            {resBoton && <button type="button" className="tr__resBtn" onClick={salir}>{verCombo ? trainingUi.ctaHibrido : trainingUi.ctaSesion}</button>}
          </li>
        </ol>
        <Placa id="formato" on={actual === 'formato'} wide={buscando && origen === 'directo'}>
          <div className="tr__qs">
            <section className="tr__monthly" aria-labelledby="tr-monthly-h">
              <h3 className="tr__gh" id="tr-monthly-h">PLANES MENSUALES</h3>
              <p className="tr__monthlyIntro">Empieza por el plan que encaja contigo. Al elegirlo, continuarás al siguiente paso con tu selección guardada.</p>
              <ol className="tr__journey" aria-label="Cómo reservar"><li><span className="tr__journeyNum">1</span><span><strong>Elige tu plan</strong><small>Frecuencia y precio claros</small></span></li><li><span className="tr__journeyNum">2</span><span><strong>Continúa</strong><small>Tu elección se conserva</small></span></li><li><span className="tr__journeyNum">3</span><span><strong>Organiza tu sesión</strong><small>Sigue el flujo de reserva</small></span></li></ol>
              <div className="tr__monthlyGrid">
                {planesMensuales.items.map((p) => {
                  const detalle = planes.find((x) => x.id === p.id);
                  const frecuenciaId = { arsenal: '1-dia', striker: '2-dias', 'fight-iq': '3-dias' }[p.id];
                  return <article className={`tr__monthlyCard tr__monthlyCard--${p.id}${p.id === 'striker' ? ' is-featured' : ''}`} key={p.id} data-plan={p.id}>
                    {p.id === 'striker' && <p className="tr__monthlyBadge">RECOMENDADO</p>}
                    <p className="tr__monthlyFrequency">{p.frecuencia}</p><h4 className="tr__monthlyName">{p.nombre}</h4>
                    <p className="tr__monthlyPrice"><strong>{p.precio} €</strong><span>/mes</span></p><p className="tr__monthlyLema">{detalle?.lema}</p>
                    <ul className="tr__monthlyIncludes">{(detalle?.incluye || []).map((item) => <li key={item}>{item}</li>)}</ul>
                    <button type="button" className="tr__btn tr__btn--main" onClick={() => { setBookingPlan(p.id); selectFormat(null); selectFrequency(frecuenciaId); setVia('frecuencia'); setBuscando(false); salir(); }}>ELEGIR {p.nombre.toUpperCase()}</button>
                  </article>;
                })}
              </div>
            </section>
            <section className="tr__direct" aria-labelledby="tr-direct-h">
              <h3 className="tr__gh" id="tr-direct-h">¿Prefieres probar primero?</h3><p className="tr__directIntro">Explora sesiones sueltas y otros formatos sin elegir un plan mensual.</p>
              <div className="tr__outs" role="group" aria-labelledby="tr-direct-h">
                {salidas.map((o) => <button key={o.id} type="button" className="tr__out" data-on={directo === o.id} aria-pressed={directo === o.id} onClick={() => pickSalida(o.id)}><span className="tr__outN">{o.nombre}</span><span className="tr__outL">{o.linea}</span><span className="tr__outP">{o.precio}</span></button>)}
              </div>
              <div className="tr__tarifas" aria-label="Tarifas"><p className="tr__tarK">{sesionesTitulo}</p><ul className="tr__tarL tr__tarL--ses">{sesionesPrecios.map((x) => <li key={x.id}>{x.nombre} · {x.precio} €{x.unidad}</li>)}</ul><p className="tr__tarK">{planesMensuales.titulo}</p><ul className="tr__tarL">{planesMensuales.items.map((p) => <li key={p.id}>{planLinea(p)}</li>)}</ul></div>
              <FaqContextual q="¿Cómo sé qué plan elegir?" />
              <div className="tr__sel" aria-live="polite">{salida && <>
                <p className="tr__ct">{detalleDe(salida.formato)}</p><p className="tr__unit">{precioSesion(salida.formato)}{esGrupo ? ` · ${desdeGrupo}` : ''}</p>
                {directo === '1-1' && <button type="button" className="tr__btn" data-main="true" onClick={salir}>{trainingUi.ctaSesion}</button>}
                {directo === 'duo' && <a className="tr__btn" data-main="true" href={waLink('Hola, quiero información para entrenar en pareja en Striking Motion Lab.')} target="_blank" rel="noopener noreferrer">{trainingUi.ctaParejas}</a>}
                {esGrupo && !buscando && <button type="button" className="tr__btn" data-main="true" onClick={() => abrirGrupo('directo')}>{grupos.cta}</button>}
              </>}</div>
              {esGrupo && buscando && origen === 'directo' && finder}
            </section>
            <button type="button" className="tr__door" onClick={configurar}><span className="tr__doorN">{trainingUi.configurar}</span><span className="tr__doorL">{trainingUi.configurarLinea}</span></button>
            {(directo || frequency) && <button type="button" className="tr__clear" onClick={limpiar}>{trainingUi.limpiar}</button>}
            <button type="button" className="tr__clear" onClick={() => goToSection('explore')}>{hero.noSe.pre} → {hero.noSe.accion}</button>
          </div>
        </Placa>
        <Placa id="frecuencia" on={actual === 'frecuencia'}><div className="tr__qs">
          {pregunta('frecuencia')}{n > 0 && comboTexto && <p className="tr__read" aria-live="polite">{trainingUi.tuCombinacion}: {comboTexto}</p>}
          {!frequency && <p className="tr__ct">{trainingUi.sinFrecuencia}</p>}
          {frequency === 'variable' && <div className="tr__sel"><p className="tr__ct">{trainingUi.variableTexto}</p><button type="button" className="tr__btn" data-main="true" onClick={salir}>{trainingUi.evalCta}</button></div>}
          <button type="button" className="tr__clear" onClick={volverDirecto}>{trainingUi.volverDirecto}</button>
        </div></Placa>
        <Placa id="opcion" on={actual === 'opcion'}><section className="tr__panel" aria-label={trainingUi.combinacionTitulo}>
          <h3 className="tr__ph">{trainingUi.combinacionTitulo}</h3><p className="tr__pt">{n > 0 ? `${n} ${n === 1 ? 'día' : 'días'} a la semana. ${trainingUi.semanaLinea}` : trainingUi.sinFrecuencia}</p>
          {n >= MIN_MODALIDADES && <ul className="tr__mix">{MODALIDADES_COMBO.map((m) => <li key={m.id}><span className="tr__mixN">{m.nombre}</span><span className="tr__step"><button type="button" aria-label={`Quitar una sesión ${m.nombre}`} disabled={!counts[m.id]} onClick={() => { cambia(m.id, -1); reflectDrum(m.id); }}>−</button><b aria-live="polite">{counts[m.id] || 0}</b><button type="button" aria-label={`Añadir una sesión ${m.nombre}`} disabled={total >= n} onClick={() => { cambia(m.id, 1); reflectDrum(m.id); }}>+</button></span></li>)}</ul>}
          {n === 1 && <p className="tr__ct">{trainingUi.unaSesion}</p>}
          {n > 0 && <p className="tr__read" aria-live="polite">{valid ? comboTexto : total === n ? trainingUi.hibridoRegla : `${total} de ${n} sesiones`}</p>}
          {valid ? <button type="button" className="tr__btn tr__btn--main" onClick={salir}>{trainingUi.ctaHibrido}</button> : n === 0 && <button type="button" className="tr__btn" onClick={() => irAPaso(PASO.frecuencia)}>{trainingUi.configurar}</button>}
        </section></Placa>
        <Placa id="accion" on={actual === 'accion'} wide={buscando && origen === 'combo'}>
          {comboTexto && verCombo ? <section className="tr__eval" aria-label={trainingUi.resultadoTitulo}>
            <h3 className="tr__ph">{trainingUi.resultadoTitulo}</h3><p className="tr__resultado">{comboTexto}</p><p className="tr__pt">{trainingUi.semanaLinea}</p><p className="tr__unit">{preciosCombo}</p>
            <button type="button" className="tr__btn tr__btn--main" onClick={salir}>{trainingUi.ctaHibrido}</button>
            {hayGrupoEnCombo && !buscando && <button type="button" className="tr__btn" onClick={() => abrirGrupo('combo')}>{trainingUi.grupoAnclar}</button>}
            {buscando && origen === 'combo' && finder}
            <aside className="tr__ref" aria-label={trainingUi.referencia1a1}><p className="tr__refK">{trainingUi.referencia1a1}</p>{planesMensuales.items.map((p) => <p className="tr__refP" key={p.id}>{planLinea(p)}</p>)}<p className="tr__refP">{starterKit.nombre} {starterKit.precio} € · {starterKit.etiqueta}</p></aside>
          </section> : <section className="tr__eval" aria-label="Evaluación inicial"><h3 className="tr__ph">{trainingUi.evalTitulo}</h3><p className="tr__pt">{trainingUi.evalTexto}</p><button type="button" className="tr__btn tr__btn--main" onClick={salir}>{trainingUi.evalCta}</button></section>}
        </Placa>
      </div>
      <SessionJourney />
    </Chapter>
  );
}
