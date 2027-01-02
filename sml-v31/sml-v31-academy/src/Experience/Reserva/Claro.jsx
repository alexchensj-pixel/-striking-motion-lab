import './Claro.css';

// Las respuestas que dan tranquilidad a quien reserva por primera vez (Data/Reserva.js). `filas`: [pregunta, respuesta]; las vacías no salen.
export default function Claro({ titulo, filas }) {
  return <div className="claro">
    {titulo && <p className="claro__titulo">{titulo}</p>}
    <dl>{filas.filter(Boolean).map(([pregunta, respuesta]) => <div key={pregunta}><dt>{pregunta}</dt><dd>{respuesta}</dd></div>)}</dl>
  </div>;
}
