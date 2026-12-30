import { useEffect, useMemo, useRef, useState } from 'react';
import foto from '../../Assets/Clase/entrenador.webp';
import { combo, NIVELES } from './combos.js';
import Sala, { enFila } from './Sala.jsx';
import { agrupa, comboDe, correccionDe, minutos, sesionDe, sesionDeSemana, siguiente, titulo, TRABAJO } from './sesion.js';
import { calla, despierta } from './voz.js';

const GUSTOS = 'sml-entrenador'; // si quiere voz y si es zurdo: se queda en su móvil
const lee = () => { try { return JSON.parse(localStorage.getItem(GUSTOS)) || {}; } catch { return {}; } };

// Tu entrenador con manoplas: la sesión de hoy ya preparada, y los 30 combos por si prefiere otro.
// `pide`: { fallo } abre directamente las rondas que corrigen lo que ha salido en su vídeo; sin fallo, la sesión de hoy. { semana }: la de esa semana.
// `semana`: por cuál va quien aprende a distancia; solo se le pone lo que ya se le ha explicado. `alGrabar`: a analizar un vídeo.
export default function Entrenador({ entreno, pide, semana = 0, distancia = false, alEntrenar, alGrabar }) {
  const [gustos, setGustos] = useState(lee), [sala, setSala] = useState(null), [abierto, setAbierto] = useState(false), [nivel, setNivel] = useState(null), [elegido, setElegido] = useState(null); const zurdo = Boolean(gustos.zurdo), caja = useRef(null);
  const fallo = entreno.clases[0]?.primero || null, rondas = useMemo(() => (semana && !elegido ? sesionDeSemana(entreno, semana, { fallo }) : sesionDe(entreno, { fallo, elegido })), [entreno, fallo, elegido, semana]), toca = combo(rondas.find((r) => r.que === 'Combo nuevo').ids[0]);
  const gusto = (x) => setGustos((g) => { const n = { ...g, ...x }; try { localStorage.setItem(GUSTOS, JSON.stringify(n)); } catch { /* sin sitio donde guardarlo */ } return n; });
  useEffect(() => { calla(Boolean(gustos.callado)); }, [gustos.callado]);
  useEffect(() => { if (pide) setSala(pide.fallo ? { rondas: correccionDe(pide.fallo, semana), fallo: pide.fallo } : { rondas: pide.semana ? sesionDeSemana(entreno, pide.semana, { fallo }) : rondas }); }, [pide]); // eslint-disable-line react-hooks/exhaustive-deps
  const empieza = (r) => { despierta('Prepárate.'); setSala({ rondas: r }); };
  const cuales = (g) => (g.modo === 'sorpresa' ? ['Lo que ya sabes, sin que te lo cante'] : g.ids.map((id) => enFila(combo(id).p, zurdo)));
  const verNivel = NIVELES[(nivel || toca.nivel) - 1];

  return <section ref={caja} className="msml__section msml__entrenador" id="msml-entrenador" aria-labelledby="msml-entrenador-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">{semana ? `SEMANA ${semana} · CON LO QUE YA SABES` : distancia ? 'TODOS TUS COMBOS' : 'ENTRE CLASE Y CLASE'}</span><h2 id="msml-entrenador-title">Tu entrenador con manoplas</h2></div>{entreno.sesiones > 0 && <span className="msml__count">{entreno.sesiones} {entreno.sesiones === 1 ? 'sesión' : 'sesiones'}</span>}</div>
    <div className="msml__hoy">
      <button type="button" className="msml__hoy-foto" onClick={() => empieza(rondas)} aria-label="Empezar la sesión de hoy"><img src={foto} alt="" width="720" height="900" loading="lazy" /><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500z" /></svg></span></button>
      <div className="msml__hoy-texto">
        <div className="msml__clase-texto"><h3>{fallo ? 'Tu sesión de hoy sale de tu último vídeo' : 'Tu sesión de hoy'}</h3><p>{rondas.length} rondas de {TRABAJO} segundos, {minutos(rondas)} minutos. Te canto el combo, te pongo las manoplas y tú pegas al aire.</p></div>
        <ol className="msml__rondas">{agrupa(rondas).map((g) => <li key={g.de} className={g.fallo ? 'is-tuya' : undefined}><b>{g.de === g.a ? g.de : `${g.de}–${g.a}`}</b><span><strong>{g.que}{g.fallo && `: ${titulo(g).charAt(0).toLocaleLowerCase('es')}${titulo(g).slice(1)}`}</strong>{cuales(g).map((x) => <small key={x}>{x}</small>)}</span></li>)}</ol>
        <div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={() => empieza(rondas)}>Empezar</button>{elegido && <button type="button" className="msml__btn msml__btn--ghost" onClick={() => empieza(comboDe(elegido))}>Solo este combo · {minutos(comboDe(elegido))} min</button>}<button type="button" className="msml__btn msml__btn--ghost" aria-expanded={abierto} aria-controls="msml-combos" onClick={() => setAbierto(!abierto)}>{abierto ? 'Cerrar los combos' : 'Elegir otro combo'}</button></div>
        <p className="msml__clase-nota">Sube el volumen, quita el modo silencio y deja el móvil a la altura de tu cara, a dos pasos. Que tengas sitio libre a los lados.</p>
        <button type="button" className="msml__quita" aria-pressed={zurdo} onClick={() => gusto({ zurdo: !zurdo })}>{zurdo ? 'Estás en modo zurdo. Volver a diestro' : '¿Eres zurdo? Dale la vuelta'}</button>
      </div>
    </div>
    {abierto && <div className="msml__combos" id="msml-combos">
      <div className="msml__niveles" role="group" aria-label="Nivel">{NIVELES.map((x) => <button key={x.n} type="button" aria-pressed={x === verNivel} onClick={() => setNivel(x.n)}>Nivel {x.n}</button>)}</div>
      <div className="msml__clase-texto"><h3>{verNivel.titulo}</h3><p>{verNivel.idea}</p></div>
      <ul>{verNivel.combos.map((c) => { const v = entreno.combos[c.id]?.veces || 0; return <li key={c.id}><button type="button" aria-pressed={toca.id === c.id} onClick={() => { setElegido(c.id); setAbierto(false); caja.current.scrollIntoView({ block: 'start' }); }}><strong>{enFila(c.p, zurdo)}</strong><small>{c.nuevo}</small>{v > 0 && <em>✓ {v} {v === 1 ? 'vez' : 'veces'}</em>}</button></li>; })}</ul>
    </div>}
    {sala && <Sala {...sala} zurdo={zurdo} callado={Boolean(gustos.callado)} alCallar={(callado) => gusto({ callado })} alCerrar={() => { setSala(null); setElegido(null); }} alApuntar={alEntrenar} alGrabar={() => { setTimeout(alGrabar, 350); }} luego={semana ? toca : siguiente(entreno)} sesiones={entreno.sesiones} />}
  </section>;
}
