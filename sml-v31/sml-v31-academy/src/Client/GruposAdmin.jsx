import { useEffect, useState } from 'react';
import { adminGroups } from './clientApi.js';

// PANEL DEL ENTRENADOR · quién se ha apuntado desde la web: cada día de grupo con sus personas y, por barrio, quién busca grupo.
// Debajo, la gente fija de cada grupo: con ese número la web sabe cuántas plazas puede ofrecer.
const alContacto = (c) => {
  if (c.includes('@')) return `mailto:${c}`;
  const n = c.replace(/\D/g, '').replace(/^00/, '');
  return `https://wa.me/${n.length === 9 ? `34${n}` : n}`;
};
const personas = (n) => `${n} ${n === 1 ? 'persona' : 'personas'}`;

export default function GruposAdmin() {
  const [datos, setDatos] = useState(null);
  const [aviso, setAviso] = useState('');
  const [quitando, setQuitando] = useState(null); // el envío que se va a quitar
  const [enviando, setEnviando] = useState(false);
  const cargar = () => adminGroups().then((d) => { setDatos(d); setAviso(''); }).catch(() => setAviso('No se han podido cargar los grupos. Vuelve a intentarlo.'));
  useEffect(() => { cargar(); }, []);

  const cambiar = async (cambio) => {
    setEnviando(true);
    try { setDatos(await adminGroups(cambio)); setAviso(''); } catch { setAviso('No se ha podido guardar el cambio. Vuelve a intentarlo.'); }
    setEnviando(false); setQuitando(null);
  };
  const bloques = datos ? [...datos.clases, ...datos.zonas] : [];
  const total = bloques.reduce((n, b) => n + b.personas.length, 0);

  return <section className="msml__section" aria-labelledby="msml-grupos-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">APUNTADOS DESDE LA WEB</span><h2 id="msml-grupos-title">Grupos</h2></div>{datos && <span className="msml__count">{personas(total)}</span>}</div>
    {aviso && <p className="msml__note" role="alert">{aviso} <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={cargar}>Volver a cargar</button></p>}
    {!datos && !aviso && <p className="msml__status">Cargando…</p>}
    {datos && !total && <p className="msml__routine-help">Cuando alguien se apunte a un grupo, saldrá aquí con su contacto.</p>}
    {bloques.map((b) => <div className="msml__apuntados" key={b.id}>
      <h3>{b.titulo}<small>{b.detalle}</small></h3>
      <ul>{b.personas.map((p) => <li key={p.envio}>
        <span><strong>{p.nombre}</strong><a href={alContacto(p.contacto)} target="_blank" rel="noopener noreferrer">{p.contacto}</a>{p.pide && <small>{p.pide}</small>}</span>
        {quitando === p.envio
          ? <span className="msml__apuntados-seguro"><small>{p.pide ? 'Sale de la lista.' : 'Su plaza vuelve a salir en la web.'}</small><button type="button" disabled={enviando} onClick={() => cambiar({ quitar: p.envio })}>{enviando ? 'Quitando…' : 'Sí, quitar'}</button><button type="button" disabled={enviando} onClick={() => setQuitando(null)}>No</button></span>
          : <button type="button" aria-label={`Quitar a ${p.nombre}`} onClick={() => setQuitando(p.envio)}>Quitar</button>}
      </li>)}</ul>
    </div>)}
    {datos && <div className="msml__apuntados">
      <h3>Gente fija<small>Quien ya viene cada semana. La web resta sus plazas y ofrece solo las que quedan.</small></h3>
      <ul>{datos.fijas.map((g) => <li key={g.id}>
        <span><strong>{g.sitio}</strong><small>{g.cuando} · {g.fijas < g.capacidad ? `${g.capacidad - g.fijas} ${g.capacidad - g.fijas === 1 ? 'plaza libre' : 'plazas libres'} cada día` : 'completo'}</small></span>
        <select aria-label={`Gente fija en ${g.sitio}, ${g.cuando}`} value={g.fijas} disabled={enviando} onChange={(e) => cambiar({ grupo: g.id, fijas: Number(e.target.value) })}>
          {Array.from({ length: g.capacidad + 1 }, (_, n) => <option key={n} value={n}>{n ? personas(n) : 'Nadie'}</option>)}
        </select>
      </li>)}</ul>
    </div>}
  </section>;
}
