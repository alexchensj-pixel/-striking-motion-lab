import { useRef, useState } from 'react';

// Las cuatro etapas de las 8 semanas. En el móvil van en fila y se pasan con el dedo, con las mismas flechas y puntos que «La experiencia de entrenamiento»;
// en pantallas grandes son la rejilla de siempre y los mandos no se ven (arreglos.css).
export default function Etapas({ etapas, logros }) {
  const fila = useRef(null), hacia = useRef(null), [n, setN] = useState(0), [cerca, setCerca] = useState(false), ultima = etapas.length - 1;
  const sitio = (i) => fila.current.children[i].offsetLeft - fila.current.children[0].offsetLeft;
  const va = (i) => { hacia.current = i; setN(i); fila.current.scrollTo({ left: sitio(i), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const alDeslizar = ({ currentTarget: f }) => {
    const x = f.scrollLeft, i = x >= f.scrollWidth - f.clientWidth - 2 ? ultima : etapas.reduce((a, _, k) => (Math.abs(sitio(k) - x) < Math.abs(sitio(a) - x) ? k : a), 0);
    if (hacia.current !== null && i !== hacia.current) return; hacia.current = null; setN(i); // mientras va a la que se ha pedido, los puntos no pasan por las de en medio
  };
  const suelta = () => { hacia.current = null; };
  // Las fotos esperan a que se llegue a esta parte; en cuanto carga una, se piden las demás, para que al pasar ya estén.
  return <>
    <ol ref={fila} className="semanas-fases" onScroll={alDeslizar} onPointerDown={suelta} onWheel={suelta} onKeyDown={suelta}>
      {etapas.map((etapa, i) => <li key={etapa.semanas}><img src={etapa.foto} style={{ objectPosition: etapa.foco }} alt="" loading={cerca ? 'eager' : 'lazy'} decoding="async" onLoad={() => setCerca(true)} /><div><span>Semanas {etapa.semanas}</span><div className="nivel-barra" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 7, 8].map((nivel) => <i key={nivel} data-lleno={nivel <= (i + 1) * 2 || undefined} />)}<b>Nivel {(i + 1) * 2}/8</b></div><h4>{etapa.titulo}</h4><p className="semanas-logro"><b>Al acabar la semana {etapa.semanas.at(-1)}</b>{logros[i]}</p></div></li>)}
    </ol>
    <div className="training-experience-controls semanas-mandos" role="group" aria-label="Pasar las etapas">
      <button type="button" className="training-step-arrow" aria-label="Etapa anterior" disabled={n === 0} onClick={() => va(n - 1)}>‹</button>
      <div className="training-step-dots">{etapas.map((etapa, i) => <button key={etapa.semanas} type="button" className="training-step-dot" data-active={n === i} aria-label={`Semanas ${etapa.semanas}: ${etapa.titulo}`} aria-current={n === i ? 'step' : undefined} onClick={() => va(i)} />)}</div>
      <button type="button" className="training-step-arrow" aria-label="Etapa siguiente" disabled={n === ultima} onClick={() => va(n + 1)}>›</button>
    </div>
  </>;
}
