import { archivo, enlaceLeccion } from './archivos.js';
import { minutosDe } from './crono.js';

const Icono = ({ hecha }) => <span className={hecha ? 'ac-estado es-hecha' : 'ac-estado'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={hecha ? 'm5 12.5 4.5 4.5L19 7' : 'M9 6l6 6-6 6'} /></svg><span className="ac-oculto">{hecha ? 'Hecha' : 'Abrir'}</span></span>;

const Fila = ({ l, hecha, ir }) => <li><a href={enlaceLeccion(l)} onClick={ir(enlaceLeccion(l))} className={l.tipo ? 'es-entreno' : undefined}>
  {l.tipo ? <span className="ac-minutos"><b>{minutosDe(l.steps.length, l.trabajo, l.descanso)}</b>min</span> : <img src={archivo(`mini-${l.id}.webp`)} alt="" width="240" height="300" loading="lazy" />}
  <span className="ac-leccion-texto"><strong>{l.numero ? `${l.numero}. ` : ''}{l.nombre}</strong><small>{l.short}</small></span>
  <Icono hecha={hecha} />
</a></li>;

// Las semanas, con sus días y lo que toca en cada uno.
export default function Temario({ semanas, lecciones, progreso, ir }) {
  return <ol className="ac-semanas">{semanas.map((semana) => {
    const suyas = lecciones.filter((l) => l.semana === semana);
    const dias = [...new Set(suyas.map((l) => l.dia))];
    return <li key={semana.id} id={`semana-${semana.id}`} className="ac-semana">
      <div className="ac-semana-cabeza"><div>
        <p className="ac-ceja">{semana.title}</p>
        <h3>{semana.cambio}</h3>
        <p>{semana.description}</p>
        {semana.alAcabar && <p className="ac-logro"><strong>Al acabarla</strong>{semana.alAcabar}</p>}
      </div></div>
      <ol className="ac-dias">{dias.map((dia) => <li key={dia}>
        {dia > 0 && <p className="ac-dia">Día {dia}</p>}
        <ol className="ac-lecciones">{suyas.filter((l) => l.dia === dia).map((l) => <Fila key={l.clave} l={l} hecha={progreso.completadas.includes(l.clave)} ir={ir} />)}</ol>
      </li>)}</ol>
    </li>;
  })}</ol>;
}
