import { useEffect, useMemo, useRef, useState } from 'react';
import { enlaceGrupo, enviarSolicitud } from '../../Data/gruposApi.js';
import {
  grupos, zonaNombre, diaNombre, DIAS, HORAS, FRECUENCIAS, frecuenciaNombre, ABRE, CAPACIDAD, enLista, enPlural, mayuscula, porSitio,
} from '../../Data/Grupos.js';
import { buscarBarrios } from '../../Data/Barrios.js';
import { MAPA, MAPA_PUNTOS, MAPA_VIEWBOX } from '../../Data/MapaMadrid.js';
import { usePlazas } from '../../Data/misPlazas.js';
import { paso } from '../../Data/visita.js';
import Apuntarse, { aTuContacto, Hecho, nombrePila, Persona, persona } from './Apuntarse.jsx';
import { recargarGrupos, useGrupos } from './useGrupos.js';
import './grupos.css';

// GRUPALES → tu barrio (escrito o en el mapa) → grupo abierto (APUNTARME), grupo formándose (UNIRME) o tu disponibilidad (PROPONER) → hecho.
// El mapa es solo la interfaz de lo que devuelve la API: los grupos abiertos y la demanda AGREGADA. Sin marcadores de personas, sin contadores propios.
const suave = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

function Formulario({ combo, zona, barrio, dia, hora, frecuenciaInicial, onDone, onCancel }) {
  const propone = !combo;
  const [f, setF] = useState({ ...persona, zona: zona || '', dias: dia ? [dia] : [], hora: hora || '19:00', frecuencia: frecuenciaInicial || 1, sitio: barrio || '' });
  const [err, setErr] = useState(null);
  const [envio, setEnvio] = useState(false);
  const set = (k, v) => { setErr(null); setF((x) => ({ ...x, [k]: v })); };
  const toggleDia = (d) => set('dias', DIAS.map(([id]) => id).filter((id) => (id === d) !== f.dias.includes(id))); // siempre en orden de semana

  const enviar = async (e) => {
    e.preventDefault();
    // Sin consentimiento no se envía nada (la API también lo exige).
    if (!f.consent) { setErr(grupos.consentError); return; }
    setEnvio(true); setErr(null);
    const datos = { ...f, consentimiento: f.consent, ...(combo ? { zona: combo.zona, dias: [combo.dia], hora: combo.hora } : {}) };
    const r = await enviarSolicitud(datos);
    setEnvio(false);
    if (r.ok) paso('barrio');
    if (r.ok) onDone({ ...datos, mejor: r.mejor, espera: combo?.estado === 'completo' }); else setErr(r.error);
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
        <button type="submit" className="sx__cta sx__cta--lleno" disabled={envio}>{envio ? 'ENVIANDO…' : propone ? grupos.proponer : combo.estado === 'completo' ? grupos.espera : grupos.unirme}</button>
        <button type="button" className="gf__link" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}

const Pips = ({ n, cap }) => (
  <span className="gf__pips" aria-hidden="true">{Array.from({ length: cap }, (_, i) => <i key={i} data-on={i < n} />)}</span>
);
// El punto de un grupo en el mapa: el de su sitio si lo conocemos; si no, el centro de su distrito.
const puntoDe = ({ ubicacion, zona }) => MAPA_PUNTOS.find((p) => ubicacion.startsWith(p.nombre)) ?? (({ cx, cy }) => ({ x: cx, y: cy }))(MAPA.find((z) => z.id === zona));
const faltan = (n) => (n === 1 ? 'falta 1 persona' : `faltan ${n} personas`);

// Quien ha pedido grupo lo puede llenar con su gente: el enlace abre este mismo barrio, día y hora.
function Compartir({ zona, dia, hora }) {
  const [copiado, setCopiado] = useState(false);
  const url = enlaceGrupo(zona, dia, hora);
  const text = `Quiero empezar Muay Thai en grupo en ${zonaNombre(zona)}, los ${enPlural(dia)} a las ${hora}. Con ${ABRE} personas se abre. ¿Te apuntas?`;
  const enviar = async () => {
    if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* lo ha cerrado */ } return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopiado(true); } catch { window.prompt('Copia este enlace:', url); }
  };
  return <button type="button" className="sx__cta" onClick={enviar}>{copiado ? 'ENLACE COPIADO' : 'INVITAR A ALGUIEN'}</button>;
}

// `frecuencia` (opcional, 1..3): precarga el campo «Frecuencia» al proponer disponibilidad.
// `inicio` (opcional): { zona, dia, hora } de un enlace compartido. `onReservar(barrio)`: a la sesión individual, con el barrio ya puesto.
export default function GrupoFinder({ onClose, onPlanes, onReservar, frecuencia, inicio }) {
  const { clases, combinaciones, fallo } = useGrupos();
  const mias = usePlazas();
  const [zona, setZona] = useState(inicio?.zona ?? null);
  const [texto, setTexto] = useState(''); // lo que escribe en el buscador de barrios
  const [barrio, setBarrio] = useState(''); // el barrio que ha elegido ahí, si no es un distrito entero
  const [accion, setAccion] = useState(null); // null | { tipo:'plaza', sitio } | { tipo:'unir', combo } | { tipo:'proponer', dia, hora }
  const [hecho, setHecho] = useState(null); // solicitud recién guardada
  const cargando = clases === null && !fallo;

  useEffect(() => { recargarGrupos(); }, []); // al abrir, siempre al día

  const sitios = useMemo(() => porSitio(clases ?? []), [clases]);
  const conGrupo = new Set(sitios.map((s) => s.zona));
  const activos = zona ? sitios.filter((s) => s.zona === zona) : [];
  const lista = zona ? combinaciones.filter((c) => c.zona === zona) : [];
  const clave = (c) => [c.zona, c.dia, c.hora].join('|');
  const sugeridos = texto === barrio ? [] : buscarBarrios(texto);

  // Desde un enlace compartido: si esa gente sigue buscando, se abre su formulario; si no, el de proponer, con el día y la hora puestos.
  const pedido = useRef(inicio?.dia ? inicio : null);
  useEffect(() => {
    if (!clases || !pedido.current) return;
    const { zona: z, dia, hora } = pedido.current;
    pedido.current = null;
    if (combinaciones.some((c) => clave(c) === clave(inicio))) setAccion({ tipo: 'unir', combo: clave(inicio) });
    else if (!sitios.some((s) => s.zona === z)) setAccion({ tipo: 'proponer', dia, hora });
  }, [clases]); // eslint-disable-line react-hooks/exhaustive-deps

  const panel = useRef(null);
  const verZona = (id, nombre = '') => {
    setZona(id); setAccion(null); setHecho(null); setBarrio(nombre); setTexto(nombre);
    // En móvil el resultado queda debajo de la lista de barrios: se lleva a la vista para que se note el cambio.
    if (id && window.matchMedia('(max-width: 900px)').matches) requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'start', behavior: suave() }));
  };
  const elegirZona = (id) => verZona(id === zona ? null : id);
  const terminado = async (datos) => { setAccion(null); setHecho(datos); setZona(datos.zona); await recargarGrupos(); };
  const abrir = (que) => { setHecho(null); setAccion(que); };
  const proponer = accion?.tipo !== 'proponer' && (
    <div className="gf__alt">
      <p className="gf__altT">{grupos.noHorarioT}</p>
      <p className="gf__nota">{grupos.noHorario}</p>
      <button type="button" className="sx__cta" onClick={() => abrir({ tipo: 'proponer' })}>{grupos.proponer}</button>
    </div>
  );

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
          <div className="gf__f gf__buscar">
            <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && sugeridos[0]) { e.preventDefault(); verZona(sugeridos[0].zona, sugeridos[0].nombre); } }} placeholder={grupos.buscar} aria-label={grupos.buscar} autoComplete="off" enterKeyHint="search" />
            {sugeridos.length > 0 && <ul className="gf__sugeridos">{sugeridos.map((b) => <li key={b.nombre}><button type="button" onClick={() => verZona(b.zona, b.nombre)}><b>{b.nombre}</b>{b.nombre !== zonaNombre(b.zona) && <small>{zonaNombre(b.zona)}</small>}</button></li>)}</ul>}
            {texto !== barrio && texto.trim().length > 3 && !sugeridos.length && <p className="gf__nota" role="status">{grupos.sinBarrio}</p>}
          </div>
          <svg className="gf__map" viewBox={MAPA_VIEWBOX} role="group" aria-label="Mapa de Madrid por barrios">
            {MAPA.map((z) => {
              const top = Math.max(0, ...combinaciones.filter((c) => c.zona === z.id).map((c) => c.solicitudes));
              const tieneActivo = conGrupo.has(z.id);
              return (
                <g key={z.id} className="gf__zone" data-on={zona === z.id} data-active={tieneActivo} data-demand={Math.min(top, CAPACIDAD)}
                  role="button" tabIndex={0} aria-pressed={zona === z.id}
                  aria-label={`${z.nombre}${tieneActivo ? ', con grupo abierto' : ''}${top ? `, ${Math.min(top, ABRE)} de ${ABRE} personas para abrir grupo` : tieneActivo ? '' : ', sin grupo todavía'}`}
                  onClick={() => elegirZona(z.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegirZona(z.id); } }}>
                  <path d={z.d} />
                  <text x={z.cx} y={tieneActivo ? z.cy - 5.5 : top ? z.cy - 2.2 : z.cy} className="gf__zn">{z.etiqueta || z.nombre}</text>
                  {top > 0 && <text x={z.cx} y={z.cy + 3.4} className="gf__zc">{Math.min(top, ABRE)}/{ABRE}</text>}
                </g>
              );
            })}
            {sitios.map((s) => ({ ...s, ...puntoDe(s) })).map((p) => <g key={p.ubicacion} className="gf__placeMarker" aria-hidden="true"><circle className="gf__placeHalo" cx={p.x} cy={p.y} r="2.4" /><circle className="gf__placeCore" cx={p.x} cy={p.y} r="1.15" /></g>)}
          </svg>
          <div className="gf__districtPicker" aria-label="Seleccionar distrito">
            {MAPA.map((z) => <button key={z.id} type="button" data-on={zona === z.id} data-active={conGrupo.has(z.id)} onClick={() => elegirZona(z.id)}>{z.nombre}{conGrupo.has(z.id) && <i>GRUPO</i>}</button>)}
          </div>
          <p className="gf__nota">{grupos.mapaAyuda}</p>
        </div>

        <div className="gf__panel" ref={panel} aria-live="polite">
          {cargando && <p className="gf__nota">{grupos.cargando}</p>}
          {fallo && <p className="gf__err">{grupos.errorCarga} <button type="button" className="gf__link" onClick={recargarGrupos}>{grupos.reintentar}</button></p>}

          {!zona && !cargando && <>
            <p className="gf__hint">Escribe tu barrio o tócalo en el mapa.</p>
            {proponer}
          </>}

          {zona && (
            <>
              <h3 className="gf__zt">{barrio || zonaNombre(zona)}</h3>
              {barrio && barrio !== zonaNombre(zona) && <p className="gf__nota">Distrito de {zonaNombre(zona)}</p>}
              {hecho && <Hecho titulo={`Hecho, ${nombrePila(hecho.nombre)}.`}>
                <p className="gf__cita"><b>{mayuscula(enLista(hecho.dias.map((d) => diaNombre(d).toLowerCase())))}, a las {hecho.hora}</b>{zonaNombre(hecho.zona)} · {frecuenciaNombre(hecho.frecuencia)}</p>
                <ul>
                  {!hecho.espera && hecho.mejor && <li>{hecho.mejor.solicitudes >= ABRE ? `Ya sois ${hecho.mejor.solicitudes} los ${enPlural(hecho.mejor.dia)}: hay gente para abrir el grupo.` : `Los ${enPlural(hecho.mejor.dia)} ${hecho.mejor.solicitudes > 1 ? `ya sois ${hecho.mejor.solicitudes}` : 'eres la primera persona'}: ${faltan(ABRE - hecho.mejor.solicitudes)} para abrirlo.`}</li>}
                  <li>{hecho.espera ? 'Es lista de espera: si queda una plaza, te aviso yo' : 'Cuando esté abierto te aviso yo, con el día y el sitio,'} {aTuContacto(hecho.contacto)}.</li>
                  <li>No tienes que escribirme ni hacer nada más.</li>
                </ul>
                {!hecho.espera && hecho.mejor && hecho.mejor.solicitudes < CAPACIDAD && <><p>¿Tienes a alguien que se apuntaría? Mándaselo y se abre antes.</p><Compartir zona={hecho.zona} dia={hecho.mejor.dia} hora={hecho.hora} /></>}
              </Hecho>}
              {!hecho && <>
                {activos.length > 0 && <section className="gf__activeSection"><p className="sx__pK gf__k">{grupos.activosK}</p><ul className="gf__list">{activos.map((s) => {
                  const abierta = accion?.tipo === 'plaza' && accion.sitio === s.ubicacion;
                  const tengo = mias.some((p) => p.clase.ubicacion === s.ubicacion);
                  return <li key={s.ubicacion} className="gf__row gf__activeRow"><div className="gf__rowMain"><div className="gf__slot"><b>{s.cuando}</b><small>{s.ubicacion}</small></div><div className="gf__activeStatus"><strong>{s.clases.some((c) => c.libres) ? 'PLAZAS DISPONIBLES' : 'COMPLETO ESTOS DÍAS'}</strong><small>Grupo abierto · máximo {Math.max(...s.grupos.map((g) => g.capacidad))}</small></div>{!abierta && <button type="button" className="sx__cta gf__join" aria-label={`${tengo ? 'Ver mi plaza' : 'Apuntarme'}: ${s.cuando}, ${s.ubicacion}`} onClick={() => abrir({ tipo: 'plaza', sitio: s.ubicacion })}>{tengo ? 'VER MI PLAZA' : grupos.apuntarme}</button>}</div>{abierta && <Apuntarse ubicacion={s.ubicacion} clases={s.clases} onCancel={() => setAccion(null)} />}</li>;
                })}</ul></section>}
                {lista.length > 0 && <section className="gf__demandSection"><p className="sx__pK gf__k">{grupos.listaK}</p><ul className="gf__list">{lista.map((c) => {
                  const abierta = accion?.tipo === 'unir' && accion.combo === clave(c);
                  return <li key={clave(c)} className="gf__row" data-estado={c.estado}>
                    <div className="gf__rowMain">
                      <div className="gf__slot"><b>{mayuscula(enPlural(c.dia))} · {c.hora}</b><small>{c.estado === 'buscando' ? `${mayuscula(faltan(ABRE - c.solicitudes))} para abrirlo` : c.estado === 'listo' ? 'Hay gente para abrirlo · queda 1 plaza' : 'Completo · lista de espera'}</small></div>
                      <div className="gf__count"><Pips n={c.solicitudes} cap={ABRE} /><b>{Math.min(c.solicitudes, ABRE)} de {ABRE}</b></div>
                      {!abierta && <button type="button" className="sx__cta gf__join" onClick={() => abrir({ tipo: 'unir', combo: clave(c) })}>{c.estado === 'completo' ? grupos.espera : grupos.unirme}</button>}
                    </div>
                    {abierta && <Formulario combo={c} barrio={barrio} onDone={terminado} onCancel={() => setAccion(null)} />}
                  </li>;
                })}</ul></section>}
                {!lista.length && !activos.length && !cargando && <p className="gf__nota">{grupos.vacioZona}</p>}
                {proponer}
              </>}
            </>
          )}

          {accion?.tipo === 'proponer' && <Formulario key={zona} zona={zona} barrio={barrio} dia={accion.dia} hora={accion.hora} frecuenciaInicial={frecuencia} onDone={terminado} onCancel={() => setAccion(null)} />}

          {zona && onReservar && <div className="gf__alt">
            <p className="gf__altT">{grupos.individualT}</p>
            <p className="gf__nota">{grupos.individual}</p>
            <button type="button" className="sx__cta" onClick={() => onReservar(barrio || zonaNombre(zona))}>{grupos.individualCta}</button>
          </div>}
        </div>
      </div>
    </section>
  );
}
