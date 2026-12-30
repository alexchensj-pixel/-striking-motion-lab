import { useEffect, useRef, useState } from 'react';
import { cambia, VACIO } from '../../server/entreno.js';
import { saveTraining } from './clientApi.js';

// Lo que el alumno lleva hecho por su cuenta. Se ve al momento y se guarda por detrás, de uno en uno.
// `guarda`: false en el ejemplo y cuando lo mira el entrenador, para no apuntarle nada a nadie.
// `dispositivo`: el nombre con el que se guarda en este móvil, en el ejemplo de quien aprende a distancia.
const enMovil = (clave) => { try { return JSON.parse(window.localStorage.getItem(clave)); } catch { return null; } };
export default function useEntreno(inicial, { guarda, dispositivo, alCaducar }) {
  const [entreno, setEntreno] = useState(() => ({ ...VACIO, ...inicial, ...(dispositivo && enMovil(dispositivo)) })), [sinGuardar, setSinGuardar] = useState([]); const cola = useRef(Promise.resolve()), ultimo = useRef(0);
  useEffect(() => { if (inicial) setEntreno({ ...VACIO, ...inicial }); }, [inicial]);
  useEffect(() => { if (dispositivo) try { window.localStorage.setItem(dispositivo, JSON.stringify(entreno)); } catch { /* sin sitio donde guardarlo */ } }, [dispositivo, entreno]);
  const manda = (cambio) => {
    if (!guarda) return; const yo = ++ultimo.current;
    cola.current = cola.current.then(() => saveTraining(cambio)).then((e) => { if (yo === ultimo.current) setEntreno(e); }, (e) => { if (e?.code === 'unauthenticated') alCaducar?.(); else setSinGuardar((x) => [...x, cambio]); });
  };
  return {
    entreno,
    apunta: (cambio) => { setEntreno((e) => cambia(e, cambio) || e); manda(cambio); },
    borra: () => { setEntreno({ ...VACIO }); setSinGuardar([]); manda(null); },
    sinGuardar: sinGuardar.length > 0,
    reintenta: () => { const cambios = sinGuardar; setSinGuardar([]); cambios.forEach(manda); },
  };
}
