import { useEffect, useState } from 'react';
import { Parte } from '../lugar.jsx';

// Una sola entrada para entrenar: con las manoplas, con el vídeo o preguntando. Se ve una cada vez; las otras siguen ahí, sin perder lo que había.
// `pide`: algo ha abierto las manoplas desde otra parte; al cerrar la sala se queda en ellas. Sin `preguntar`, esa opción no sale.
export default function Entrenos({ pide, manoplas, video, preguntar }) {
  const [cual, setCual] = useState('manoplas');
  useEffect(() => { if (pide) setCual('manoplas'); }, [pide]);
  const opciones = [['manoplas', 'Con manoplas', manoplas], ['video', 'Conmigo en vídeo', video], ['preguntar', 'Preguntar', preguntar]].filter((o) => o[2]);
  return <>
    <section className="msml__section msml__entrenos" aria-labelledby="msml-entrenos-title">
      <div className="msml__section-heading"><div><span className="msml__eyebrow">TU ENTRENADOR</span><h2 id="msml-entrenos-title">¿Cómo quieres entrenar?</h2></div></div>
      <div className="msml__niveles" role="group" aria-label="Cómo entrenar">{opciones.map(([id, texto]) => <button key={id} type="button" aria-pressed={cual === id} onClick={() => setCual(id)}>{texto}</button>)}</div>
    </section>
    {opciones.map(([id, , parte]) => <Parte key={id} si={cual === id}>{parte}</Parte>)}
  </>;
}
