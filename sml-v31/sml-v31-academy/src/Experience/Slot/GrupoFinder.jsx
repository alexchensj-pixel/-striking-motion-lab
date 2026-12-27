import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cargarDemanda, enviarSolicitud } from '../../Data/gruposApi.js';
import {
  grupos, GRUPOS_ACTIVOS, zonaNombre, diaNombre, DIAS, HORAS, FRECUENCIAS, frecuenciaNombre,
} from '../../Data/Grupos.js';
import { MAPA, MAPA_PUNTOS, MAPA_VIEWBOX } from '../../Data/MapaMadrid.js';
import { leerPlazas } from '../../Data/misPlazas.js';
import Apuntarse, { aTuContacto, Hecho, nombrePila, Persona, persona } from './Apuntarse.jsx';
import './grupos.css';

// GRUPALES → BUSCAR MI GRUPO → mapa de barrios → barrio → grupo abierto (APUNTARME) o franja (UNIRME / PROPONER MI DISPONIBILIDAD) → hecho.
// El mapa es solo la interfaz de la demanda AGREGADA que devuelve la API. Sin marcadores de personas, sin contadores propios.
const enLista = (dias) => new Intl.ListFormat('es').format(dias.map((d) => diaNombre(d).toLowerCase()));

function Formulario({ combo, zona, frecuenciaInicial, onDone, onCancel }) {
  const propone = !combo;
  const [f, setF] = useState({ ...persona, zona: zona || '', dias: [], hora: '19:00', frecuencia: frecuenciaInicial || 1, sitio: '' });
  const [err, setErr] = useState(null);
  const [envio, setEnvio] = useState(false);
  const set = (k, v) => { setErr(null); setF((x) => ({ ...x, [k]: v })); };
  const toggleDia = (d) => set('dias', DIAS.map(([id]) => id).filter((id) => (id === d) !== f.dias.includes(id))); // siempre en orden de semana

  const enviar = async (e) => {
    e.preventDefault();
    // Sin consentimiento no se envía nada (la API también lo exige).
    if (!f.consent) { setErr(grupos.consentError); return; }
    setEnvio(true); setErr(null);
    const datos = propone
      ? { ...f, consentimiento: f.consent }
      : { ...f, zona: combo.zona, dias: [combo.dia], hora: combo.hora, frecuencia: combo.frecuencia, consentimiento: f.consent };
    const r = await enviarSolicitud(datos);
    setEnvio(false);
    if (r.ok) onDone({ ...datos, mejor: r.mejor, espera: Boolean(combo) && combo.estado !== 'abierto' }); else setErr(r.error);
  };

  return (
    <form className="gf__form" onSubmit={enviar} noValidate>
      {propone && (
        <>
          <label className="gf__f"><span>Barrio</span>
            <select value={f.zona} onChange={(e) => set('zona', e.target.value)} required>
              <option value="" disabled>Elige tu barrio</option>
              {MAPA.map((z) => <option key={z.id} value={z.id}>{z.nombre}</option>)}
            </select>
          </label>
          <div className="gf__f"><span>Días disponibles</span>
            <div className="gf__chips" role="group" aria-label="Días disponibles">
              {DIAS.map(([id, nombre, corto]) => (
                <button key={id} type="button" aria-pressed={f.dias.includes(id)} aria-label={nombre} onClick={() => toggleDia(id)}>{corto}</button>
              ))}
            </div>
          </div>
          <label className="gf__f"><span>Franja horaria (inicio)</span>
            <select value={f.hora} onChange={(e) => set('hora', e.target.value)}>{HORAS.map((h) => <option key={h}>{h}</option>)}</select>
          </label>
          <label className="gf__f"><span>Frecuencia</span>
            <select value={f.frecuencia} onChange={(e) => set('frecuencia', Number(e.target.value))}>{FRECUENCIAS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label className="gf__f gf__f--ancho"><span>¿Te viene bien algún sitio? (opcional)</span><input value={f.sitio} onChange={(e) => set('sitio', e.target.value)} autoComplete="off" maxLength={120} placeholder="Un parque, una plaza o una calle" /></label>
        </>
      )}
      <Persona f={f} set={set} />
      {err && <p className="gf__err" role="alert">{err}</p>}
      <div className="gf__btns">
        <button type="submit" className="sx__cta sx__cta--lleno" disabled={envio}>{envio ? 'ENVIANDO…' : propone ? grupos.proponer : combo.estado === 'abierto' ? grupos.unirme : grupos.espera}</button>
        <button type="button" className="gf__link" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}

const Pips = ({ n, cap }) => (
  <span className="gf__pips" aria-hidden="true">{Array.from({ length: cap }, (_, i) => <i key={i} data-on={i < n} />)}</span>
);

// `frecuencia` (opcional, 1..3): precarga el campo «Frecuencia» al proponer disponibilidad (la elegida en Training). No cambia la demanda:
// sigue siendo zona + día + hora + frecuencia.
export default function GrupoFinder({ onClose, onPlanes, onReservar, frecuencia }) {
  const [combos, setCombos] = useState(null); // null = cargando
  const [llenas, setLlenas] = useState([]); // clases de grupos abiertos sin plazas
  const [fallo, setFallo] = useState(false);
  const [zona, setZona] = useState(null);
  const [accion, setAccion] = useState(null); // null | { tipo:'plaza', grupo } | { tipo:'unir', combo } | { tipo:'proponer' }
  const [hecho, setHecho] = useState(null); // solicitud recién guardada

  const cargar = useCallback(async () => {
    try { const d = await cargarDemanda(); setCombos(d.combinaciones); setLlenas(d.llenas); setFallo(false); } catch { setFallo(true); setCombos((c) => c ?? []); }
  }, []);
  // Se vuelve a consultar al abrir, tras cada solicitud y cuando la persona regresa a la pestaña.
  useEffect(() => { cargar(); window.addEventListener('focus', cargar); return () => window.removeEventListener('focus', cargar); }, [cargar]);

  const porZona = useMemo(() => {
    const m = {};
    (combos ?? []).forEach((c) => { (m[c.zona] ??= []).push(c); });
    return m;
  }, [combos]);
  const lista = zona ? porZona[zona] ?? [] : [];
  const activos = zona ? GRUPOS_ACTIVOS.filter((g) => g.zona === zona) : [];
  const gruposEnMapa = new Set(GRUPOS_ACTIVOS.map((g) => g.zona));

  const panel = useRef(null);
  const elegirZona = (id) => {
    setZona((z) => (z === id ? null : id)); setAccion(null); setHecho(null);
    // En móvil el resultado queda debajo de la lista de barrios: se lleva a la vista para que se note el cambio.
    if (id !== zona && window.matchMedia('(max-width: 900px)').matches) requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };
  const terminado = async (datos) => { setAccion(null); setHecho(datos); setZona(datos.zona); await cargar(); };

  return (
    <section className="gf" aria-label={grupos.cta}>
      <div className="gf__top">
        <button type="button" className="gf__link" onClick={onClose}>← Grupo reducido</button>
        <button type="button" className="gf__link" onClick={onPlanes}>{grupos.verPlanes}</button>
      </div>

      <p className="gf__nota gf__intro">{grupos.intro}</p>

      <div className="gf__grid">
        <div className="gf__mapWrap">
          <p className="sx__pK gf__k">{grupos.mapaK}</p>
          <svg className="gf__map" viewBox={MAPA_VIEWBOX} role="group" aria-label="Mapa de Madrid por barrios">
            {MAPA.map((z) => {
              const cs = porZona[z.id] ?? [];
              const top = cs.reduce((m, c) => (c.solicitudes > m ? c.solicitudes : m), 0);
              const tieneActivo = gruposEnMapa.has(z.id);
              const cap = cs[0]?.capacidad ?? 4;
              return (
                <g key={z.id} className="gf__zone" data-on={zona === z.id} data-active={tieneActivo} data-demand={top > 0 ? Math.min(top, cap) : 0}
                  role="button" tabIndex={0} aria-pressed={zona === z.id}
                  aria-label={`${z.nombre}${tieneActivo ? ', con grupo abierto' : ''}${top ? `, ${Math.min(top, cap)} de ${cap} solicitudes en la combinación más avanzada` : tieneActivo ? '' : ', sin solicitudes'}`}
                  onClick={() => elegirZona(z.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegirZona(z.id); } }}>
                  <path d={z.d} />
                  <text x={z.cx} y={tieneActivo ? z.cy - 5.5 : z.cy} className="gf__zn">{z.etiqueta || z.nombre}</text>
                  {top > 0 && <text x={z.cx} y={z.cy + 3.4} className="gf__zc">{Math.min(top, cap)}/{cap}</text>}
                </g>
              );
            })}
            {MAPA_PUNTOS.map((p) => <g key={p.id} className="gf__placeMarker" aria-hidden="true"><circle className="gf__placeHalo" cx={p.x} cy={p.y} r="2.4" /><circle className="gf__placeCore" cx={p.x} cy={p.y} r="1.15" /><title>{p.nombre}</title></g>)}
          </svg>
          <div className="gf__districtPicker" aria-label="Seleccionar distrito">
            {MAPA.map((z) => <button key={z.id} type="button" data-on={zona === z.id} data-active={gruposEnMapa.has(z.id)} onClick={() => elegirZona(z.id)}>{z.nombre}{gruposEnMapa.has(z.id) && <i>GRUPO</i>}</button>)}
          </div>
          <p className="gf__nota">{grupos.mapaAyuda}</p>
        </div>

        <div className="gf__panel" ref={panel} aria-live="polite">
          {combos === null && <p className="gf__nota">Consultando disponibilidad…</p>}
          {fallo && <p className="gf__err">{grupos.errorCarga} <button type="button" className="gf__link" onClick={cargar}>{grupos.reintentar}</button></p>}

          {!zona && accion?.tipo !== 'proponer' && combos !== null && (
            <>
              <p className="gf__hint">Selecciona tu barrio en el mapa.</p>
              <div className="gf__alt">
                <p className="gf__altT">{grupos.noHorarioT}</p>
                <p className="gf__nota">{grupos.noHorario}</p>
                <button type="button" className="sx__cta" onClick={() => setAccion({ tipo: 'proponer' })}>{grupos.proponer}</button>
              </div>
            </>
          )}

          {zona && (
            <>
              <h3 className="gf__zt">{zonaNombre(zona)}</h3>
              {hecho && <Hecho titulo={`Hecho, ${nombrePila(hecho.nombre)}.`}>
                <p className="gf__cita"><b>{enLista(hecho.dias).replace(/^./, (l) => l.toUpperCase())}, a las {hecho.hora}</b>{zonaNombre(hecho.zona)} · {frecuenciaNombre(hecho.frecuencia)}</p>
                <ul>
                  {!hecho.espera && hecho.mejor?.solicitudes > 1 && <li>Con esta solicitud ya sois {hecho.mejor.solicitudes} de 4 los {diaNombre(hecho.mejor.dia).toLowerCase()}{/o$/.test(hecho.mejor.dia) ? 's' : ''}.</li>}
                  <li>{hecho.espera ? 'Es lista de espera: si queda una plaza, te aviso yo' : 'Cuando haya grupo te aviso yo, con el día y el sitio,'} {aTuContacto(hecho.contacto)}.</li>
                  <li>No tienes que escribirme ni hacer nada más.</li>
                </ul>
                {onReservar && <p>¿Prefieres no esperar? <button type="button" className="gf__link" onClick={onReservar}>Reserva una sesión individual, donde tú digas</button></p>}
              </Hecho>}
              {!hecho && <>
              {activos.length > 0 && <section className="gf__activeSection"><p className="sx__pK gf__k">{grupos.activosK}</p><ul className="gf__list">{activos.map((g) => { const abierta = accion?.tipo === 'plaza' && accion.grupo === g.id; const tengo = leerPlazas().some((p) => p.clase.grupo.id === g.id); return <li key={g.id} className="gf__row gf__activeRow"><div className="gf__rowMain"><div className="gf__slot"><b>{g.diasTexto} · {g.hora}</b><small>{g.ubicacion}</small></div><div className="gf__activeStatus"><strong>PLAZAS DISPONIBLES</strong><small>Grupo activo · máximo {g.capacidad}</small></div>{!abierta && <button type="button" className="sx__cta gf__join" aria-label={`${tengo ? 'Ver mi plaza' : 'Apuntarme'}: ${g.diasTexto.toLowerCase()} a las ${g.hora}, ${g.ubicacion}`} onClick={() => { setHecho(null); setAccion({ tipo: 'plaza', grupo: g.id }); }}>{tengo ? 'VER MI PLAZA' : grupos.apuntarme}</button>}</div>{abierta && <Apuntarse lista={[g]} llenas={llenas} onCancel={() => setAccion(null)} />}</li>; })}</ul></section>}
              {lista.length > 0 && <section className="gf__demandSection"><p className="sx__pK gf__k">{grupos.demandaK}</p><p className="gf__nota">Solicitudes de personas que buscan coincidir en esta zona; no son grupos confirmados.</p></section>}
              {lista.length === 0 && activos.length === 0 && <p className="gf__nota">{grupos.vacioZona}</p>}
              {lista.length > 0 && <p className="sx__pK gf__k">{grupos.listaK}</p>}
              <ul className="gf__list">
                {lista.map((c) => {
                  const key = [c.zona, c.dia, c.hora, c.frecuencia].join('|');
                  const abierta = accion?.tipo === 'unir' && accion.combo === key;
                  const cuenta = Math.min(c.solicitudes, c.capacidad);
                  return (
                    <li key={key} className="gf__row" data-estado={c.estado}>
                      <div className="gf__rowMain">
                        <div className="gf__slot"><b>{diaNombre(c.dia)} · {c.hora}</b>
                          <small>{frecuenciaNombre(c.frecuencia)}</small></div>
                        <div className="gf__count"><Pips n={cuenta} cap={c.capacidad} />
                          <b>{cuenta}/{c.capacidad}</b>
                          <small>{c.estado === 'confirmado' ? 'Grupo confirmado por SML' : c.estado === 'completo' ? 'Solicitudes completas · pendiente de validar por SML' : 'solicitudes'}
                            {c.solicitudes > c.capacidad ? ` · +${c.solicitudes - c.capacidad} en espera` : ''}</small></div>
                        {!abierta && <button type="button" className="sx__cta gf__join" onClick={() => { setHecho(null); setAccion({ tipo: 'unir', combo: key }); }}>{c.estado === 'abierto' ? grupos.unirme : grupos.espera}</button>}
                      </div>
                      {abierta && <Formulario combo={c} onDone={terminado} onCancel={() => setAccion(null)} />}
                    </li>
                  );
                })}
              </ul>
              {accion?.tipo !== 'proponer' && (
                <div className="gf__alt">
                  <p className="gf__altT">{grupos.noHorarioT}</p>
                  <p className="gf__nota">{grupos.noHorario}</p>
                  <button type="button" className="sx__cta" onClick={() => { setHecho(null); setAccion({ tipo: 'proponer' }); }}>{grupos.proponer}</button>
                </div>
              )}
              </>}
            </>
          )}

          {accion?.tipo === 'proponer' && <Formulario zona={zona} frecuenciaInicial={frecuencia} onDone={terminado} onCancel={() => setAccion(null)} />}
        </div>
      </div>
    </section>
  );
}
