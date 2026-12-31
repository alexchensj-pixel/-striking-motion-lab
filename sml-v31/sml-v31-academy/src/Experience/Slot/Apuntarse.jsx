import { useEffect, useRef, useState } from 'react';
import { cambiarPlaza, enlaceCalendario, enviarSolicitud, partesDe } from '../../Data/gruposApi.js';
import { comoLlegar, fechaCorta, fechaLarga, grupos, mayuscula } from '../../Data/Grupos.js';
import { RUTAS } from '../../Data/Legal.js';
import { guardarPlaza, soltarPlaza, usePlazas } from '../../Data/misPlazas.js';
import { paso } from '../../Data/visita.js';
import { EXPERIENCIA } from '../../Data/Reserva.js';
import Claro from '../Reserva/Claro.jsx';
import LegalLinks from '../../UI/Legal/LegalLinks.jsx';
import { recargarGrupos } from './useGrupos.js';
import './grupos.css';

// APUNTARSE A UN GRUPO ABIERTO: eliges el día, dejas tu nombre y tu contacto, y ya está. El sitio y la hora los pone el entrenador en su calendario.
// Todo termina en la web: la solicitud le llega sola (server/gruposCrm.js) y nadie tiene que escribir después.
// Quien vuelve ve su plaza, cambia de día o la deja libre. Si el entrenador ha movido o quitado la clase, también lo ve aquí.
export const persona = { nombre: '', contacto: '', consent: false, web: '' };
export const nombrePila = (nombre) => nombre.trim().split(/\s+/)[0];
export const aTuContacto = (c) => `${c.includes('@') ? 'a' : 'al'}\u00a0${c.trim().replace(/\s+/g, '\u00a0')}`; // el número no se parte en dos líneas

// Los mismos datos en todos los formularios de la web que no son el calendario.
export function Persona({ f, set, para = grupos.consent, privado = grupos.privacidad }) {
  return <>
    <label className="gf__f"><span>Nombre</span><input value={f.nombre} onChange={(e) => set('nombre', e.target.value)} autoComplete="given-name" maxLength={80} required /></label>
    <label className="gf__f"><span>WhatsApp o email</span><input value={f.contacto} onChange={(e) => set('contacto', e.target.value)} autoComplete="tel" maxLength={120} required /></label>
    <input className="gf__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.web} onChange={(e) => set('web', e.target.value)} />
    <label className="gf__check"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{para} <a href={RUTAS.privacidad} target="_blank" rel="noopener noreferrer">{grupos.consentEnlace}</a>.</span></label>
    <p className="gf__nota">{privado} <LegalLinks /></p>
  </>;
}

// Pantalla final. Se lleva a la vista y se anuncia.
export function Hecho({ titulo, children }) {
  const caja = useRef(null);
  useEffect(() => {
    const nodo = caja.current;
    nodo.focus({ preventScroll: true });
    // Si el título queda por encima de la pantalla, se sube hasta él; en un móvil pequeño la caja es más alta que la pantalla.
    nodo.scrollIntoView({ block: nodo.getBoundingClientRect().top < 96 ? 'start' : 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);
  return <div className="gf__ok" role="status" tabIndex={-1} ref={caja}><strong>{titulo}</strong>{children}</div>;
}

// Los días que se pueden elegir. Debajo de cada uno, lo que hace falta saber: la hora si no son todas iguales, «Queda 1», «Completo» o «Ya vas».
function Dias({ titulo, clases, elegida, onElegir, voy }) {
  const horas = new Set(clases.map((c) => c.hora)).size > 1;
  return <div className="gf__f gf__dias"><span>{titulo}</span>
    <div className="gf__chips gf__chips--dias" role="group" aria-label={titulo}>
      {clases.map((c) => {
        const no = voy(c) ? 'Ya vas' : !c.libres && 'Completo';
        const detalle = [horas && c.hora, no || (c.libres === 1 && 'Queda 1')].filter(Boolean).join(' · ');
        return <button key={c.id} type="button" disabled={Boolean(no)} aria-pressed={c.id === elegida} aria-label={[`${fechaLarga(c.fecha)} a las ${c.hora}`, no && no.toLowerCase(), !no && c.libres === 1 && 'queda una plaza'].filter(Boolean).join(', ')} onClick={() => onElegir(c.id)}>{mayuscula(fechaCorta(c.fecha))}{detalle && <small>{detalle}</small>}</button>;
      })}
    </div>
  </div>;
}

// Una plaza cogida: día, sitio y calendario. Si surge algo se cambia de día o se deja libre aquí mismo: nadie tiene que escribir para avisar.
function Plaza({ plaza: { llave, clase, antes, anulada }, clases, voy, contar }) {
  const [paso, setPaso] = useState(null); // null · 'dia' (elige otro) · 'libre' (confirma que la deja)
  const [elegida, setElegida] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [err, setErr] = useState(null);
  const otros = clases.filter((c) => c.id !== clase.id).slice(0, 4);
  const nueva = otros.find((c) => c.id === elegida && c.libres && !voy(c));
  const eligiendo = paso === 'dia' || (anulada && !paso && otros.length > 0);
  const ir = (p) => { setErr(null); setPaso(p); };
  const enviar = async (otra) => {
    setEnviando(true); setErr(null);
    const r = await cambiarPlaza(llave, otra);
    setEnviando(false);
    if (r.ok || r.codigo === 'sin-plaza') soltarPlaza(llave);
    if (r.ok && otra) guardarPlaza({ llave: r.plaza, clase: otra });
    recargarGrupos();
    if (r.codigo === 'sin-plaza') contar([r.error]);
    else if (!r.ok) setErr(r.error);
    else if (otra) contar([`Hecho. Te espero el ${fechaLarga(otra.fecha)}.`, 'Si guardaste el otro día en tu calendario, bórralo.']);
    else contar([anulada ? 'Hecho.' : `Hecho. Tu plaza del ${fechaLarga(clase.fecha)} queda libre.`, 'Si la guardaste en tu calendario, bórrala.']);
  };

  return <div className="gf__plaza">
    <p className="gf__cita"><b>{mayuscula(fechaLarga(clase.fecha))}, de {clase.hora} a{'\u00a0'}{clase.fin}</b>{clase.ubicacion}{!anulada && <> · <a href={comoLlegar(clase.mapa)} target="_blank" rel="noopener noreferrer">Cómo llegar ↗︎</a></>}</p>
    {anulada && <p className="gf__err">Ese día al final no hay clase. {otros.length ? 'Elige otro y tu plaza pasa a ese día.' : 'Te aviso yo cuando haya otro grupo.'}</p>}
    {antes && !anulada && <p className="gf__err">Ha cambiado: antes era el {fechaLarga(antes.fecha)} a las {antes.hora}.</p>}
    {!paso && !anulada && <a className="sx__cta" href={enlaceCalendario(clase.id, llave)}>GUARDAR EN MI CALENDARIO</a>}
    {!paso && !anulada && llave && <button type="button" className="gf__link" onClick={() => ir(otros.length ? 'dia' : 'libre')}>{otros.length ? 'Cambiar de día o dejar mi plaza libre' : 'Dejar mi plaza libre'}</button>}
    {eligiendo && <Dias titulo="¿Qué día te viene mejor?" clases={otros} elegida={nueva?.id} onElegir={(id) => { setErr(null); setElegida(id); }} voy={voy} />}
    {paso === 'libre' && <p>¿Dejas libre tu plaza del {fechaLarga(clase.fecha)}?</p>}
    {err && <p className="gf__err" role="alert">{err}</p>}
    {eligiendo && <div className="gf__btns">
      <button type="button" className="sx__cta sx__cta--lleno" disabled={!nueva || enviando} onClick={() => enviar(nueva)}>{enviando ? 'CAMBIANDO…' : 'CAMBIAR DE DÍA'}</button>
      <button type="button" className="gf__link" disabled={enviando} onClick={() => (anulada ? enviar(null) : ir('libre'))}>{anulada ? 'No puedo ninguno: quitar mi plaza' : 'No puedo ninguno: dejar mi plaza libre'}</button>
      {!anulada && <button type="button" className="gf__link" disabled={enviando} onClick={() => ir(null)}>Volver</button>}
    </div>}
    {anulada && !otros.length && <button type="button" className="gf__link" disabled={enviando} onClick={() => enviar(null)}>Entendido, quitarla de aquí</button>}
    {paso === 'libre' && <div className="gf__btns">
      <button type="button" className="sx__cta sx__cta--lleno" disabled={enviando} onClick={() => enviar(null)}>{enviando ? 'ENVIANDO…' : 'SÍ, DEJARLA LIBRE'}</button>
      <button type="button" className="gf__link" disabled={enviando} onClick={() => ir(null)}>No, voy a ir</button>
    </div>}
  </div>;
}

// `clases`: las próximas de ese sitio (porSitio, en Data/Grupos.js).
export default function Apuntarse({ ubicacion, clases, onCancel }) {
  const guardadas = usePlazas().filter((p) => p.clase.ubicacion === ubicacion);
  const [sinLlave, setSinLlave] = useState([]); // ya estaba apuntado desde otro sitio: se le dice, pero la llave de esa plaza no se le da a nadie
  const mias = [...guardadas, ...sinLlave];
  const [aviso, setAviso] = useState([]); // lo último que ha pasado, [título, detalle]: «Hecho, Marta. Ya tienes plaza.»
  const [otroDia, setOtroDia] = useState(false); // tiene plaza y quiere venir también otro día
  const [elegida, setElegida] = useState(null);
  const [f, setF] = useState(persona);
  const [err, setErr] = useState(null);
  const [envio, setEnvio] = useState(false);
  const voy = (c) => mias.some((p) => p.clase.id === c.id);
  const proximas = clases.slice(0, 4);
  const libres = proximas.filter((c) => c.libres && !voy(c));
  const clase = libres.find((c) => c.id === elegida) || libres[0];
  const set = (k, v) => { setErr(null); setF((x) => ({ ...x, [k]: v })); };

  const enviar = async (e) => {
    e.preventDefault();
    if (!f.consent) { setErr(grupos.consentError); return; } // la API también lo exige
    setEnvio(true); setErr(null);
    const r = await enviarSolicitud({ nombre: f.nombre, contacto: f.contacto, web: f.web, consentimiento: f.consent, ...partesDe(clase.id) });
    setEnvio(false);
    if (r.ok) { paso('plaza'); guardarPlaza({ llave: r.plaza, clase }); } else if (r.codigo === 'repetida') setSinLlave((x) => [...x, { clase }]);
    recargarGrupos();
    if (r.ok || r.codigo === 'repetida') { setAviso([r.ok ? `Hecho, ${nombrePila(f.nombre)}. Ya tienes plaza.` : `Ya tenías plaza, ${nombrePila(f.nombre)}.`]); setOtroDia(false); return; }
    setErr(r.error);
  };

  const [titulo, detalle] = aviso;
  if (mias.length && !otroDia) {
    return <Hecho key={titulo} titulo={titulo ?? (mias.every((p) => p.anulada) ? 'Tu clase ha cambiado.' : 'Ya tienes plaza.')}>
      {detalle && <p>{detalle}</p>}
      {mias.map((p) => <Plaza key={p.llave ?? p.clase.id} plaza={p} clases={clases} voy={voy} contar={setAviso} />)}
      {mias.some((p) => !p.anulada) && <Claro filas={[
        ['Qué llevar', grupos.material],
        ['Experiencia', EXPERIENCIA],
        ['Si no puedes', mias.every((p) => p.llave) ? <>Cambia de día o deja tu plaza libre aquí mismo, con 24{'\u00a0'}h de antelación.</> : 'Para cambiar de día o dejar tu plaza libre, entra en la web desde donde te apuntaste.'],
        ['Qué pasa ahora', <>No tienes que hacer nada más. Si cambia algo, te aviso yo{f.contacto && ` ${aTuContacto(f.contacto)}`}.</>],
        ['Pago', grupos.precio],
      ]} />}
      {libres.length > 0 && !mias.some((p) => p.anulada) && <button type="button" className="gf__link" onClick={() => setOtroDia(true)}>Apuntarme también otro día</button>}
    </Hecho>;
  }

  return <>
    {titulo && !otroDia && <Hecho titulo={titulo}><p>{detalle}{clase && ' Si quieres venir otro día, elígelo aquí.'}</p></Hecho>}
    <form className="gf__form" onSubmit={enviar} noValidate>
      {clase ? <Dias titulo={otroDia ? '¿Qué otro día vienes?' : grupos.diaK} clases={proximas} elegida={clase.id} onElegir={(id) => { setErr(null); setElegida(id); }} voy={voy} /> : <p className="gf__nota">{grupos.sinDias}</p>}
      {clase && <Persona f={f} set={set} />}
      {clase && <p className="gf__nota">{grupos.precio}</p>}
      {err && <p className="gf__err" role="alert">{err}</p>}
      <div className="gf__btns">
        {clase && <button type="submit" className="sx__cta sx__cta--lleno" disabled={envio}>{envio ? 'ENVIANDO…' : grupos.apuntarme}</button>}
        <button type="button" className="gf__link" onClick={otroDia ? () => setOtroDia(false) : onCancel}>Cancelar</button>
      </div>
      {clase && <Claro titulo="Antes de apuntarte" filas={[
        ['Dónde', <>{ubicacion}. <a href={comoLlegar(clase.mapa)} target="_blank" rel="noopener noreferrer">Cómo llegar{'\u00a0'}↗︎</a></>],
        ['Qué llevar', grupos.material],
        ['Experiencia', EXPERIENCIA],
        ['Si no puedes', <>Cambias de día o dejas tu plaza libre en la web, con 24{'\u00a0'}h de antelación.</>],
        ['Después', 'Ya tienes plaza. No tienes que escribirme: si cambia algo, te aviso yo.'],
      ]} />}
    </form>
  </>;
}
