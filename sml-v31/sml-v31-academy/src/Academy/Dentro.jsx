import { useEffect } from 'react';
import { LECCIONES, TOTAL } from './lecciones.js';
import Programa from './Programa.jsx';
import Leccion from './Leccion.jsx';
import './academia.css';
import './mejoras.css';

const minusculas = (texto) => String(texto || '').toLocaleLowerCase('es');

// El curso dentro de Mi SML: el mismo temario y las mismas lecciones que en /academia, sin salir de la cuenta.
// `ir(lección)`: abre una; sin lección, el temario. `alCerrarDia` y `queda`: a dónde va al completar el último de un día, y qué le falta ese día.
export default function Dentro({ progreso, lesson, ir, alCerrarDia, queda }) {
  const leccion = lesson ? LECCIONES.find((l) => minusculas(l.title) === minusculas(lesson)) : null, { completadas, vistas, ver } = progreso;
  useEffect(() => { if (leccion) ver(leccion.clave); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [leccion]);
  const comun = { lecciones: LECCIONES, total: TOTAL, progreso, siguiente: LECCIONES.find((l) => l.dia && !completadas.includes(l.clave)), empezado: completadas.length > 0 || vistas.length > 0, irAlTemario: () => ir(), abrir: ir };
  return <div className="academy academy--dentro">{leccion ? <Leccion key={leccion.clave} {...comun} leccion={leccion} alCerrarDia={alCerrarDia} queda={queda?.(leccion)} /> : <Programa {...comun} />}</div>;
}
