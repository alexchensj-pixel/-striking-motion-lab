// Cabecera de cada parte de la lección: número, rótulo y título.
export default function Parte({ n, rotulo, titulo, children }) {
  return <div className="academy__lessonstage"><span>{n}</span><div><p className="academy__eyebrow">{rotulo}</p><h2>{titulo}</h2>{children}</div></div>;
}
