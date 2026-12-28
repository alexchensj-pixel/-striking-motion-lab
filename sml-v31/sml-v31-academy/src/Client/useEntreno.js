import { useEffect, useRef, useState } from 'react';
import { cambia, VACIO } from '../../server/entreno.js';
import { saveTraining } from './clientApi.js';

// Lo que el alumno lleva hecho por su cuenta. Se ve al momento y se guarda por detrás, de uno en uno.
// `guarda`: false en el ejemplo y cuando lo mira el entrenador, para no apuntarle nada a nadie.
export default function useEntreno(inicial, { guarda, alCaducar }) {
  const [entreno, setEntreno] = useState({ ...VACIO, ...inicial }), [sinGuardar, setSinGuardar] = useState([]); const cola = useRef(Promise.resolve()), ultimo = useRef(0);
  useEffect(() => { if (inicial) setEntreno({ ...VACIO, ...inicial }); }, [inicial]);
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
