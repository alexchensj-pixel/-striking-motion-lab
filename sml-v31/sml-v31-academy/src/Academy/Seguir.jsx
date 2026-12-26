import { enFrase, enlaceLeccion } from './archivos.js';

// Final de cada lección: la otra del mismo día o, si el día está hecho, volver al curso y descansar.
export default function Seguir({ leccion, lecciones, progreso, ir }) {
  const hecha = progreso.completadas.includes(leccion.clave);
  const siguiente = leccion.dia ? lecciones[lecciones.indexOf(leccion) + 1] : null;
  const mismoDia = siguiente && siguiente.semana === leccion.semana && siguiente.dia === leccion.dia;
  const proximas = siguiente?.dia ? lecciones.filter((l) => l.semana === siguiente.semana && l.dia === siguiente.dia) : [];
  const terminar = (destino) => (evento) => { progreso.completar(leccion.clave); ir(destino)(evento); };
  if (mismoDia) {
    return <nav className="ac-siguiente" aria-label="Seguir">
      <a className="ac-boton" href={enlaceLeccion(siguiente)} onClick={terminar(enlaceLeccion(siguiente))}>{hecha ? 'Siguiente' : 'Hecho · Siguiente'}: {siguiente.nombre}</a>
      <a className="ac-enlace" href="/academia" onClick={ir('/academia')}>Ver todo el curso</a>
    </nav>;
  }
  return <nav className="ac-siguiente es-fin" aria-label="Seguir">
    {proximas.length > 0 ? <div><h2>Por hoy, ya está</h2><p>Descansa un día. Después te toca{siguiente.semana !== leccion.semana ? ` empezar la ${siguiente.semana.title.toLocaleLowerCase('es').replace(' ', '\u00a0')}` : ''}: {enFrase(proximas)}.</p></div>
      : leccion.dia ? <div>{hecha ? <><h2>Mira atrás</h2><p>Hace cuatro semanas no sabías dónde poner los pies. Ahora entrenas por tu cuenta.</p></>
        : <><h2>Es el último</h2><p>Cuando acabes esta rutina, habrás hecho el curso entero.</p></>}</div> : null}
    <a className="ac-boton" href="/academia" onClick={terminar('/academia')}>{hecha ? 'Volver al curso' : leccion.dia ? `Hecho · ${proximas.length ? `Día ${leccion.dia} terminado` : 'Curso terminado'}` : 'Hecho'}</a>
    {proximas.length > 0 && <a className="ac-enlace" href={enlaceLeccion(siguiente)} onClick={terminar(enlaceLeccion(siguiente))}>Quiero seguir hoy</a>}
  </nav>;
}
