import { lazy, Suspense, useEffect } from 'react';
import { PARTES } from './arsenal/contenido.js';
import { LECCIONES, TOTAL } from './lecciones.js';
import Programa from './Programa.jsx';
import Leccion from './Leccion.jsx';
import './academia.css';
import './mejoras.css';

const Arsenal = lazy(() => import('./arsenal/Arsenal.jsx')); // codos, combos y movilidad en 3D: solo aquí, para los alumnos

const minusculas = (texto) => String(texto || '').toLocaleLowerCase('es');

// El curso dentro de Mi SML: el mismo temario y las mismas lecciones que en /academia, sin salir de la cuenta, y además los codos, los combos y la movilidad.
// `ir(lección)`: abre una; sin lección, el temario. `alCerrarDia` y `queda`: a dónde va al completar el último de un día, y qué le falta ese día.
export default function Dentro({ progreso, lesson, ir, alCerrarDia, queda }) {
  const parte = lesson ? PARTES.find((p) => minusculas(p.titulo) === minusculas(lesson)) : null, abreParte = (p) => ir({ title: p.titulo });
  const leccion = lesson ? LECCIONES.find((l) => minusculas(l.title) === minusculas(lesson)) : null, { completadas, vistas, ver } = progreso;
  useEffect(() => { if (leccion) ver(leccion.clave); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [leccion]);
  const comun = { lecciones: LECCIONES, total: TOTAL, progreso, siguiente: LECCIONES.find((l) => l.dia && !completadas.includes(l.clave)), empezado: completadas.length > 0 || vistas.length > 0, irAlTemario: () => ir(), abrir: ir };
  return <div className="academy academy--dentro">{parte ? <Suspense fallback={<section className="academy__program" style={{ minHeight: '100vh' }} aria-busy="true" />}><Arsenal key={parte.id} parte={parte.id} irA={abreParte} volver={() => ir()} /></Suspense>
    : leccion ? <Leccion key={leccion.clave} {...comun} leccion={leccion} alCerrarDia={alCerrarDia} queda={queda?.(leccion)} /> : <Programa {...comun} partes={PARTES} abreParte={abreParte} />}</div>;
}
