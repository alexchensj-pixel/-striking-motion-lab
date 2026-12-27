import Demo3D from './Demo3D.jsx';
import { enLinea } from './Respuesta.jsx';
import { useHecho } from './hecho.js';
import { partesDe } from './rutina.js';

// El contenido de una rutina, día por día, para ir marcándolo. Lo marcado se guarda en el dispositivo.
export default function Rutina({ id, contenido }) {
  const [hecho, marcar] = useHecho(`rutina-${id}`);
  const partes = partesDe(contenido).map((parte, p) => ({ ...parte, lineas: parte.lineas.map((l, i) => ({ ...l, clave: `${p}-${i}` })) }));
  const tareas = partes.flatMap((p) => p.lineas).filter((l) => l.tipo === 'hacer');
  const hechas = tareas.filter((l) => hecho.includes(l.clave)).length;
  return <div className="msml__routine-content msml__routine-content--live">
    {tareas.length > 1 && <div className="msml-ai-session-progress"><div><strong>Tu semana</strong><span>{hechas === tareas.length ? 'Todo hecho' : `${hechas} de ${tareas.length} hechos`}</span></div><div className="msml-ai-session-track"><span style={{ width: `${hechas / tareas.length * 100}%` }} /></div></div>}
    {partes.map((parte, p) => <section key={p}>
      {parte.titulo && <h4>{parte.titulo}</h4>}
      {parte.lineas.map((l) => (l.tipo === 'hacer'
        ? <label key={l.clave}><input type="checkbox" checked={hecho.includes(l.clave)} onChange={() => marcar(l.clave)} /><span>{enLinea(l.texto)}</span></label>
        : l.tipo === 'rotulo' ? <h5 key={l.clave}>{l.texto}</h5> : <p key={l.clave}>{enLinea(l.texto)}</p>))}
      {!parte.nota && <Demo3D textos={[parte.titulo, ...parte.lineas.map((l) => l.texto)]} />}
    </section>)}
  </div>;
}
