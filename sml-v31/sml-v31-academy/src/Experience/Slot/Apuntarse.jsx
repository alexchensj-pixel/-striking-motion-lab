import { useEffect, useRef, useState } from 'react';
import { cambiarPlaza, cargarDemanda, enlaceCalendario, enviarSolicitud } from '../../Data/gruposApi.js';
import { comoLlegar, fechaCorta, fechaLarga, grupos, horaFin, proximasClases } from '../../Data/Grupos.js';
import { RUTAS } from '../../Data/Legal.js';
import { guardarPlazas, leerPlazas } from '../../Data/misPlazas.js';
import LegalLinks from '../../UI/Legal/LegalLinks.jsx';
import './grupos.css';

// APUNTARSE A UN GRUPO ABIERTO: eliges el día, dejas tu nombre y tu contacto, y ya está. El sitio y la hora los pone el grupo.
// Todo termina en la web: la solicitud le llega sola al entrenador (server/gruposCrm.js) y nadie tiene que escribir después.
// Quien vuelve ve su plaza, cambia de día o la deja libre.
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
  useEffect(() => {
    const nodo = caja.current;
    nodo.focus({ preventScroll: true });
    // Si el título queda por encima de la pantalla, se sube hasta él; en un móvil pequeño la caja es más alta que la pantalla.
    nodo.scrollIntoView({ block: nodo.getBoundingClientRect().top < 96 ? 'start' : 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);
  return <div className="gf__ok" role="status" tabIndex={-1} ref={caja}><strong>{titulo}</strong>{children}</div>;
}

// Los días que se pueden elegir. `nota` dice por qué uno no: «Completo», «Ya vas».
function Dias({ titulo, clases, elegida, onElegir, nota }) {
  return <div className="gf__f gf__dias"><span>{titulo}</span>
    <div className="gf__chips gf__chips--dias" role="group" aria-label={titulo}>
      {clases.map((c) => { const no = nota(c); return <button key={c.id} type="button" disabled={Boolean(no)} aria-pressed={c.id === elegida} aria-label={`${fechaLarga(c.fecha)} a las ${c.grupo.hora}${no ? `, ${no.toLowerCase()}` : ''}`} onClick={() => onElegir(c.id)}>{mayuscula(fechaCorta(c.fecha))}{no && <small>{no}</small>}</button>; })}
    </div>
  </div>;
}

const enOrden = (plazas) => [...plazas].sort((a, b) => a.clase.fecha.localeCompare(b.clase.fecha));

// Una plaza cogida: día, sitio y calendario. Si surge algo se cambia de día o se deja libre aquí mismo: nadie tiene que escribir para avisar.
function Plaza({ plaza: { llave, clase }, clases, nota, alCambiar, alLlenarse }) {
  const { grupo, fecha } = clase;
  const [paso, setPaso] = useState(null); // null · 'dia' (elige otro) · 'libre' (confirma que la deja)
  const [elegida, setElegida] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [err, setErr] = useState(null);
  const otros = clases.filter((c) => c.id !== clase.id);
  const nueva = otros.find((c) => c.id === elegida && !nota(c));
  const ir = (p) => { setErr(null); setPaso(p); };
  const enviar = async (a) => {
    setEnviando(true); setErr(null);
    const r = await cambiarPlaza(llave, a);
    setEnviando(false);
    if (r.ok) { setPaso(null); alCambiar(a ? { llave: r.plaza, clase: a } : null, a ? [`Hecho. Te espero el ${fechaLarga(a.fecha)}.`, 'Si guardaste el otro día en tu calendario, bórralo.'] : [`Hecho. Tu plaza del ${fechaLarga(fecha)} queda libre.`, 'Si la guardaste en tu calendario, bórrala.']); return; }
    if (r.codigo === 'sin-plaza') { alCambiar(null, [r.error]); return; }
    if (r.codigo === 'llena') alLlenarse(a.id);
    setErr(r.error);
  };

  return <div className="gf__plaza">
    <p className="gf__cita"><b>{mayuscula(fechaLarga(fecha))}, de {grupo.hora} a{'\u00a0'}{horaFin(grupo.hora)}</b>{grupo.ubicacion} · <a href={comoLlegar(grupo)} target="_blank" rel="noopener noreferrer">Cómo llegar ↗︎</a></p>
    {!paso && <a className="sx__cta" href={enlaceCalendario(clase.id, llave)}>GUARDAR EN MI CALENDARIO</a>}
    {!paso && llave && <button type="button" className="gf__link" onClick={() => ir('dia')}>Cambiar de día o dejar mi plaza libre</button>}
    {paso === 'dia' && <Dias titulo="¿Qué día te viene mejor?" clases={otros} elegida={nueva?.id} onElegir={(id) => { setErr(null); setElegida(id); }} nota={nota} />}
    {paso === 'libre' && <p>¿Dejas libre tu plaza del {fechaLarga(fecha)}?</p>}
    {err && <p className="gf__err" role="alert">{err}</p>}
    {paso === 'dia' && <div className="gf__btns">
      <button type="button" className="sx__cta sx__cta--lleno" disabled={!nueva || enviando} onClick={() => enviar(nueva)}>{enviando ? 'CAMBIANDO…' : 'CAMBIAR DE DÍA'}</button>
      <button type="button" className="gf__link" disabled={enviando} onClick={() => ir('libre')}>No puedo ninguno: dejar mi plaza libre</button>
      <button type="button" className="gf__link" disabled={enviando} onClick={() => ir(null)}>Volver</button>
    </div>}
    {paso === 'libre' && <div className="gf__btns">
      <button type="button" className="sx__cta sx__cta--lleno" disabled={enviando} onClick={() => enviar(null)}>{enviando ? 'ENVIANDO…' : 'SÍ, DEJARLA LIBRE'}</button>
      <button type="button" className="gf__link" disabled={enviando} onClick={() => ir(null)}>No, voy a ir</button>
    </div>}
  </div>;
}

export default function Apuntarse({ lista, llenas, onCancel }) {
  const clases = proximasClases(lista, 4);
  const deAqui = (p) => lista.some((g) => g.id === p.clase.grupo.id);
  const [mias, setMias] = useState(() => leerPlazas().filter(deAqui)); // las plazas que ya tiene en este grupo
  const [aviso, setAviso] = useState([]); // lo último que ha pasado, [título, detalle]: «Hecho, Marta. Ya tienes plaza.»
  const [otroDia, setOtroDia] = useState(false); // tiene plaza y quiere venir también otro día
  const [sinPlaza, setSinPlaza] = useState(llenas || []);
  const [elegida, setElegida] = useState(null);
  const [f, setF] = useState(persona);
  const [err, setErr] = useState(null);
  const [envio, setEnvio] = useState(false);
  const nota = (c) => (mias.some((p) => p.clase.id === c.id) ? 'Ya vas' : sinPlaza.includes(c.id) ? 'Completo' : null);
  const libres = clases.filter((c) => !nota(c));
  const clase = libres.find((c) => c.id === elegida) || libres[0];
  const set = (k, v) => { setErr(null); setF((x) => ({ ...x, [k]: v })); };
  const seLlena = (id) => setSinPlaza((x) => [...x, id]);

  useEffect(() => { guardarPlazas([...leerPlazas().filter((p) => !deAqui(p)), ...mias.filter((p) => p.llave)]); }, [mias]); // eslint-disable-line react-hooks/exhaustive-deps
  // Qué días están llenos y si las plazas guardadas siguen siendo suyas. Si no se puede consultar, lo comprueba el servidor al enviar.
  useEffect(() => {
    const llaves = mias.map((p) => p.llave);
    if (llenas && !llaves.length) return undefined;
    let vivo = true;
    cargarDemanda(llaves).then((d) => { if (!vivo) return; setSinPlaza(d.llenas); if (llaves.length) setMias((x) => x.filter((p) => !llaves.includes(p.llave) || d.mias.includes(p.llave))); }).catch(() => {});
    return () => { vivo = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const enviar = async (e) => {
    e.preventDefault();
    if (!f.consent) { setErr(grupos.consentError); return; } // la API también lo exige
    setEnvio(true); setErr(null);
    const r = await enviarSolicitud({ nombre: f.nombre, contacto: f.contacto, web: f.web, consentimiento: f.consent, grupo: clase.grupo.id, empieza: clase.fecha });
    setEnvio(false);
    // «repetida»: ya se había apuntado desde otro sitio. Se le dice sin más, pero la llave de esa plaza no se le da a nadie.
    if (r.ok || r.codigo === 'repetida') { setMias((x) => enOrden([...x, { llave: r.plaza, clase }])); setAviso([r.ok ? `Hecho, ${nombrePila(f.nombre)}. Ya tienes plaza.` : `Ya tenías plaza, ${nombrePila(f.nombre)}.`]); setOtroDia(false); return; }
    if (r.codigo === 'llena') seLlena(clase.id);
    setErr(r.error);
  };

  const [titulo, detalle] = aviso;
  if (mias.length && !otroDia) {
    return <Hecho key={titulo} titulo={titulo ?? 'Ya tienes plaza.'}>
      {detalle && <p>{detalle}</p>}
      {mias.map((p) => <Plaza key={p.clase.id} plaza={p} clases={clases} nota={nota} alCambiar={(nueva, texto) => { setMias((x) => enOrden([...x.filter((q) => q !== p), ...(nueva ? [nueva] : [])])); setAviso(texto); }} alLlenarse={seLlena} />)}
      <ul><li>{grupos.precio}</li><li>{grupos.material}</li><li>No tienes que escribirme. Si cambia algo, te aviso yo{f.contacto && ` ${aTuContacto(f.contacto)}`}.</li><li>{mias.every((p) => p.llave) ? <>Si te surge algo, cambia de día o deja tu plaza libre aquí mismo, con 24{'\u00a0'}h de antelación.</> : 'Para cambiar de día o dejar tu plaza libre, entra en la web desde donde te apuntaste.'}</li></ul>
      {libres.length > 0 && <button type="button" className="gf__link" onClick={() => setOtroDia(true)}>Apuntarme también otro día</button>}
    </Hecho>;
  }

  return <>
    {titulo && !otroDia && <Hecho titulo={titulo}><p>{detalle} Si quieres venir otro día, elígelo aquí.</p></Hecho>}
    <form className="gf__form" onSubmit={enviar} noValidate>
      {clase ? <Dias titulo={otroDia ? '¿Qué otro día vienes?' : grupos.diaK} clases={clases} elegida={clase.id} onElegir={(id) => { setErr(null); setElegida(id); }} nota={nota} /> : <p className="gf__nota">{grupos.sinDias}</p>}
      {clase && <Persona f={f} set={set} />}
      {clase && <p className="gf__nota">{grupos.precio}</p>}
      {err && <p className="gf__err" role="alert">{err}</p>}
      <div className="gf__btns">
        {clase && <button type="submit" className="sx__cta sx__cta--lleno" disabled={envio}>{envio ? 'ENVIANDO…' : grupos.apuntarme}</button>}
        <button type="button" className="gf__link" onClick={otroDia ? () => setOtroDia(false) : onCancel}>Cancelar</button>
      </div>
    </form>
  </>;
}
