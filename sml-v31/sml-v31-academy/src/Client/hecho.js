import { useState } from 'react';

// Lo que se va marcando (la rutina y los ejercicios del entrenador IA) se guarda en el dispositivo.
const CLAVE = 'sml-mi-sml-hecho';
const leer = () => { try { return JSON.parse(window.localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };

export function useHecho(id) {
  const [hecho, setHecho] = useState(() => leer()[id] || []);
  const marcar = (cosa) => {
    const nuevo = hecho.includes(cosa) ? hecho.filter((x) => x !== cosa) : [...hecho, cosa];
    setHecho(nuevo);
    const { [id]: _, ...resto } = leer(); // lo último que se toca va al final, y se guardan las 40 últimas
    try { window.localStorage.setItem(CLAVE, JSON.stringify(Object.fromEntries([...Object.entries(resto), ...(nuevo.length ? [[id, nuevo]] : [])].slice(-40)))); } catch { /* sin almacenamiento */ }
  };
  return [hecho, marcar];
}
