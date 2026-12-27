import { useEffect, useRef } from 'react';
import Tecnica3D from './Tecnica3D.jsx';

// La ventana del visor. Se cierra con el botón, con Escape, con «atrás» en Android o tocando fuera.
export default function Ventana3D({ leccion, alCerrar, enlace }) {
  const ventana = useRef(null);
  useEffect(() => {
    const d = ventana.current; const antes = document.activeElement;
    d.showModal(); document.documentElement.classList.add('m3d-abierto');
    return () => { document.documentElement.classList.remove('m3d-abierto'); antes?.focus?.({ preventScroll: true }); };
  }, []);
  return <dialog ref={ventana} className="m3d-dialogo" aria-labelledby="m3d-titulo" onClose={alCerrar} onClick={(e) => { if (e.target === ventana.current) ventana.current.close(); }}>
    <header><h2 id="m3d-titulo">{leccion.nombre || leccion.title}</h2>{enlace && <a href={enlace}>Ver la lección</a>}<button type="button" onClick={() => ventana.current.close()} aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></header>
    <Tecnica3D leccion={leccion} />
  </dialog>;
}
