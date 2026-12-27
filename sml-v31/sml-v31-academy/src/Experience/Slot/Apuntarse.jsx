import { useEffect, useRef, useState } from 'react';
import { cargarDemanda, enlaceCalendario, enviarSolicitud } from '../../Data/gruposApi.js';
import { comoLlegar, fechaCorta, fechaLarga, grupos, horaFin, proximasClases } from '../../Data/Grupos.js';
import { RUTAS } from '../../Data/Legal.js';
import LegalLinks from '../../UI/Legal/LegalLinks.jsx';
import './grupos.css';

// APUNTARSE A UN GRUPO ABIERTO: eliges el día, dejas tu nombre y tu contacto, y ya está. El sitio y la hora los pone el grupo.
// Todo termina en la web: la solicitud le llega sola al entrenador (server/gruposCrm.js) y nadie tiene que escribir después.
export const persona = { nombre: '', contacto: '', consent: false, web: '' };
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const nombrePila = (nombre) => nombre.trim().split(/\s+/)[0];
export const aTuContacto = (c) => `${c.includes('@') ? 'a' : 'al'}\u00a0${c.trim().replace(/\s+/g, '\u00a0')}`; // el número no se parte en dos líneas

// Los mismos datos en los dos formularios (grupo abierto y zona sin grupo).
export function Persona({ f, set }) {
  return <>
    <label className="gf__f"><span>Nombre</span><input value={f.nombre} onChange={(e) => set('nombre', e.target.value)} autoComplete="given-name" maxLength={80} required /></label>
    <label className="gf__f"><span>WhatsApp o email</span><input value={f.contacto} onChange={(e) => set('contacto', e.target.value)} autoComplete="tel" maxLength={120} required /></label>
    <input className="gf__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.web} onChange={(e) => set('web', e.target.value)} />
    <label className="gf__check"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{grupos.consent} <a href={RUTAS.privacidad} target="_blank" rel="noopener noreferrer">{grupos.consentEnlace}</a>.</span></label>
    <p className="gf__nota">{grupos.privacidad} <LegalLinks /></p>
  </>;
}

// Pantalla final. Se lleva a la vista y se anuncia.
export function Hecho({ titulo, children }) {
  const caja = useRef(null);
  useEffect(() => { caja.current?.focus({ preventScroll: true }); caja.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, []);
  return <div className="gf__ok" role="status" tabIndex={-1} ref={caja}><strong>{titulo}</strong>{children}</div>;
}

export default function Apuntarse({ lista, llenas, onCancel }) {
  const clases = proximasClases(lista, 4);
  const [sinPlaza, setSinPlaza] = useState(llenas || []);
  const [elegida, setElegida] = useState(null);
  const [f, setF] = useState(persona);
  const [err, setErr] = useState(null);
  const [envio, setEnvio] = useState(false);
  const [hecho, setHecho] = useState(null);
  const libres = clases.filter((c) => !sinPlaza.includes(c.id));
  const clase = libres.find((c) => c.id === elegida) || libres[0];
  const set = (k, v) => { setErr(null); setF((x) => ({ ...x, [k]: v })); };

  // Desde la tarjeta de precios aún no se sabe qué días están llenos. Si no se puede consultar, lo comprueba el servidor al enviar.
  useEffect(() => { if (llenas) return undefined; let vivo = true; cargarDemanda().then((d) => { if (vivo) setSinPlaza(d.llenas); }).catch(() => {}); return () => { vivo = false; }; }, [llenas]);

  const enviar = async (e) => {
    e.preventDefault();
    if (!f.consent) { setErr(grupos.consentError); return; } // la API también lo exige
    setEnvio(true); setErr(null);
    const r = await enviarSolicitud({ nombre: f.nombre, contacto: f.contacto, web: f.web, consentimiento: f.consent, grupo: clase.grupo.id, empieza: clase.fecha });
    setEnvio(false);
    if (r.ok || r.codigo === 'repetida') { setHecho({ clase, ya: !r.ok }); return; }
    if (r.codigo === 'llena') setSinPlaza((x) => [...x, clase.id]);
    setErr(r.error);
  };

  if (hecho) {
    const { grupo, fecha, id } = hecho.clase;
    return <Hecho titulo={hecho.ya ? `Ya tenías plaza, ${nombrePila(f.nombre)}.` : `Hecho, ${nombrePila(f.nombre)}. Ya tienes plaza.`}>
      <p className="gf__cita"><b>{mayuscula(fechaLarga(fecha))}, de {grupo.hora} a{'\u00a0'}{horaFin(grupo.hora)}</b>{grupo.ubicacion} · <a href={comoLlegar(grupo)} target="_blank" rel="noopener noreferrer">Cómo llegar ↗</a></p>
      <ul><li>{grupos.precio}</li><li>{grupos.material}</li><li>No tienes que escribirme. Si cambia algo, te aviso yo {aTuContacto(f.contacto)}.</li><li>Si no puedes venir, avísame con 24{'\u00a0'}h.</li></ul>
      <a className="sx__cta" href={enlaceCalendario(id)}>GUARDAR EN MI CALENDARIO</a>
    </Hecho>;
  }

  return (
    <form className="gf__form" onSubmit={enviar} noValidate>
      {clase ? <div className="gf__f gf__dias"><span>{grupos.diaK}</span>
        <div className="gf__chips gf__chips--dias" role="group" aria-label={grupos.diaK}>
          {clases.map((c) => { const llena = sinPlaza.includes(c.id); return <button key={c.id} type="button" disabled={llena} aria-pressed={c.id === clase.id} aria-label={`${fechaLarga(c.fecha)} a las ${c.grupo.hora}${llena ? ', sin plazas' : ''}`} onClick={() => { setErr(null); setElegida(c.id); }}>{mayuscula(fechaCorta(c.fecha))}{llena && <small>Completo</small>}</button>; })}
        </div>
      </div> : <p className="gf__nota">{grupos.sinDias}</p>}
      {clase && <Persona f={f} set={set} />}
      {clase && <p className="gf__nota">{grupos.precio}</p>}
      {err && <p className="gf__err" role="alert">{err}</p>}
      <div className="gf__btns">
        {clase && <button type="submit" className="sx__cta sx__cta--lleno" disabled={envio}>{envio ? 'ENVIANDO…' : grupos.apuntarme}</button>}
        <button type="button" className="gf__link" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
}
