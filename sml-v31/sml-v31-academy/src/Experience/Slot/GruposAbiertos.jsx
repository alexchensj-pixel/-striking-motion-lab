import React, { useEffect, useState } from 'react';
import { fechaCorta, grupos, porSitio } from '../../Data/Grupos.js';
import { usePlazas } from '../../Data/misPlazas.js';
import { recargarGrupos, useGrupos } from './useGrupos.js';

const Apuntarse = React.lazy(() => import('./Apuntarse.jsx'));

// GRUPOS ABIERTOS AHORA, en la tarjeta de precios: cada sitio con sus días y, dentro, el formulario para coger plaza.
// Salen del calendario del entrenador. Si alguien tiene plaza en un sitio que ya no está en la lista, también lo ve.
// `zona` (opcional): solo los de ese distrito, para su página; `vacio`, lo que se dice ahí si no hay ninguno.
// `pedir`: la persona ya está cerca de verlos; desde entonces se mantienen al día. `abierto`: el sitio con el formulario desplegado. `plaza`: la llave con la que se llega desde el calendario del móvil o desde un aviso.
export default function GruposAbiertos({ pedir, zona, vacio = grupos.sinAbiertos, abierto, onAbrir, plaza, onPlaza, Limite }) {
  const [pedidos, setPedidos] = useState(false);
  useEffect(() => { if (pedir) setPedidos(true); }, [pedir]);
  const { clases, fallo } = useGrupos(pedidos);
  const mias = usePlazas();
  const sitios = porSitio((clases ?? []).filter((c) => !zona || c.grupo.zona === zona));
  if (!zona) mias.forEach(({ clase }) => { if (!sitios.some((s) => s.ubicacion === clase.ubicacion)) sitios.push({ ubicacion: clase.ubicacion, cuando: `${fechaCorta(clase.fecha)} · ${clase.hora}`, clases: [] }); });

  // Llega con la llave de su plaza: en cuanto se sabe cuál es, se abre.
  const laSuya = plaza && mias.find((p) => p.llave === plaza);
  useEffect(() => { if (laSuya) { onAbrir(laSuya.clase.ubicacion); onPlaza(); } }, [laSuya?.llave]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="grupos-abiertos" id="grupos-abiertos">
    <p>Grupos abiertos ahora</p>
    {sitios.map((s) => {
      const suyo = abierto === s.ubicacion;
      const tengo = mias.some((p) => p.clase.ubicacion === s.ubicacion);
      return <React.Fragment key={s.ubicacion}>
        <button type="button" aria-expanded={suyo} onClick={() => onAbrir(suyo ? null : s.ubicacion)}><span><strong>{s.ubicacion}</strong><small>{s.cuando}</small></span><em>{suyo ? 'Cerrar' : tengo ? 'Ver mi plaza' : 'Apuntarme'}</em></button>
        {suyo && <div className="gf grupos-abiertos__alta"><Limite fallback={<p className="format-map-wait">No se ha podido abrir. Recarga la página y vuelve a intentarlo.</p>}><React.Suspense fallback={<p className="format-map-wait" role="status">Abriendo…</p>}><Apuntarse ubicacion={s.ubicacion} clases={s.clases} onCancel={() => onAbrir(null)} /></React.Suspense></Limite></div>}
      </React.Fragment>;
    })}
    {!sitios.length && <p className="grupos-abiertos__nota" role="status">{clases ? vacio : fallo ? <>{grupos.sinHorarios} <button type="button" className="grupos-abiertos__otra" onClick={recargarGrupos}>{grupos.reintentar}</button></> : grupos.cargando}</p>}
  </div>;
}
