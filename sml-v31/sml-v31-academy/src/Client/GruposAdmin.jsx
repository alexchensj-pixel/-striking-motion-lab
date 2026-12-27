import { useEffect, useState } from 'react';
import { getAdminGroups, removeAdminGroupRequest } from './clientApi.js';

// PANEL DEL ENTRENADOR · quién se ha apuntado desde la web: cada día de grupo con sus personas y, por barrio, quién busca grupo.
const alContacto = (c) => {
  if (c.includes('@')) return `mailto:${c}`;
  const n = c.replace(/\D/g, '').replace(/^00/, '');
  return `https://wa.me/${n.length === 9 ? `34${n}` : n}`;
};

export default function GruposAdmin() {
  const [datos, setDatos] = useState(null);
  const [aviso, setAviso] = useState('');
  const [quitando, setQuitando] = useState(null); // { envio, enviando }
  const cargar = () => getAdminGroups().then((d) => { setDatos(d); setAviso(''); }).catch(() => setAviso('No se han podido cargar los grupos. Vuelve a intentarlo.'));
  useEffect(() => { cargar(); }, []);

  const quitar = async (envio) => {
    setQuitando({ envio, enviando: true });
    try { setDatos(await removeAdminGroupRequest(envio)); setAviso(''); } catch { setAviso('No se ha podido quitar. Vuelve a intentarlo.'); }
    setQuitando(null);
  };
  const bloques = datos ? [...datos.clases, ...datos.zonas] : [];
  const total = bloques.reduce((n, b) => n + b.personas.length, 0);

  return <section className="msml__section" aria-labelledby="msml-grupos-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">APUNTADOS DESDE LA WEB</span><h2 id="msml-grupos-title">Grupos</h2></div>{datos && <span className="msml__count">{total} {total === 1 ? 'persona' : 'personas'}</span>}</div>
    {aviso && <p className="msml__note" role="alert">{aviso} <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={cargar}>Volver a cargar</button></p>}
    {!datos && !aviso && <p className="msml__status">Cargando…</p>}
    {datos && !total && <p className="msml__routine-help">Cuando alguien se apunte a un grupo, saldrá aquí con su contacto.</p>}
    {bloques.map((b) => <div className="msml__apuntados" key={b.id}>
      <h3>{b.titulo}<small>{b.detalle}</small></h3>
      <ul>{b.personas.map((p) => <li key={p.envio}>
        <span><strong>{p.nombre}</strong><a href={alContacto(p.contacto)} target="_blank" rel="noopener noreferrer">{p.contacto}</a>{p.pide && <small>{p.pide}</small>}</span>
        {quitando?.envio === p.envio
          ? <span className="msml__apuntados-seguro"><small>{p.pide ? 'Sale de la lista.' : 'Su plaza vuelve a salir en la web.'}</small><button type="button" disabled={quitando.enviando} onClick={() => quitar(p.envio)}>{quitando.enviando ? 'Quitando…' : 'Sí, quitar'}</button><button type="button" disabled={quitando.enviando} onClick={() => setQuitando(null)}>No</button></span>
          : <button type="button" aria-label={`Quitar a ${p.nombre}`} onClick={() => setQuitando({ envio: p.envio })}>Quitar</button>}
      </li>)}</ul>
    </div>)}
  </section>;
}
