import { partesDe } from './rutina.js';
import { useHecho } from './hecho.js';
import En3D from './En3D.jsx';
import { Avance, enLinea } from './Texto.jsx';

// La rutina, día por día, para ir marcándola.
export default function Rutina({ rutina, abrir }) {
  const [hecho, marcar] = useHecho(`rutina-${rutina.id}`);
  const partes = partesDe(rutina.contenido).map((parte, p) => ({ ...parte, lineas: parte.lineas.map((l, i) => ({ ...l, clave: `${p}-${i}` })) }));
  const tareas = partes.flatMap((p) => p.lineas).filter((l) => l.tipo === 'hacer');
  return <div className="ms-rutina">
    <div className="ms-rutina-cabeza"><h3>{rutina.titulo}</h3>{rutina.objetivo && <p><strong>Para qué:</strong> {rutina.objetivo}</p>}
      {tareas.length > 1 && <Avance hechos={tareas.filter((t) => hecho.includes(t.clave)).length} total={tareas.length} que="hechos" />}</div>
    <div className="ms-dias">{partes.map((parte, p) => <section key={p} className={parte.nota ? 'es-nota' : undefined}>
      {parte.titulo && <h4>{parte.titulo}</h4>}
      {parte.lineas.map((l) => (l.tipo === 'hacer'
        ? <label key={l.clave}><input type="checkbox" checked={hecho.includes(l.clave)} onChange={() => marcar(l.clave)} /><span>{enLinea(l.texto)}</span></label>
        : l.tipo === 'rotulo' ? <h5 key={l.clave}>{l.texto}</h5> : <p key={l.clave}>{enLinea(l.texto)}</p>))}
      {!parte.nota && <En3D textos={[parte.titulo, ...parte.lineas.map((l) => l.texto)]} abrir={abrir} />}
    </section>)}</div>
  </div>;
}
