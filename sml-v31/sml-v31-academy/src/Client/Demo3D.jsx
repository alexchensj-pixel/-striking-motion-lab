import { useState } from 'react';
import { mencionadas } from '../../server/academyBusca.mjs';
import { LECCIONES } from '../Academy/lecciones.js';
import { MOVES } from '../combat/moves.js';

const tecnicasDe = (textos) => mencionadas(textos.filter(Boolean).join('.\n')).filter((id) => MOVES[id]).slice(0, 4)
  .map((id) => ({ id, label: (LECCIONES.find((l) => l.id === id)?.nombre || MOVES[id].label).replace(/^L(?:a|os) (.)/, (_, letra) => letra.toUpperCase()) }));

// Las técnicas que nombra un texto, en el laboratorio 3D. Cerrada, un botón por técnica; abierta, la demostración.
export default function Demo3D({ textos, abierta = false }) {
  const tecnicas = tecnicasDe(textos);
  const [cual, setCual] = useState(abierta ? tecnicas[0]?.id : null);
  if (!tecnicas.length) return null;
  const current = tecnicas.find((t) => t.id === cual);
  const botones = <div className="msml-ai-visual-tabs">{tecnicas.map((t) => <button type="button" key={t.id} className={t === current ? 'is-active' : ''} aria-pressed={t === current} onClick={() => setCual(t.id)}>{t.label}</button>)}</div>;
  if (!current) return <div className="msml__en3d"><span className="msml__eyebrow">Ver en 3D</span>{botones}</div>;
  return <section className="msml-ai-visual-demo" aria-label={`Demostración en 3D: ${current.label}`}>
    <div className="msml-ai-visual-head"><div><span>DEMOSTRACIÓN VISUAL</span><strong>{current.label}</strong></div><button type="button" onClick={() => setCual(null)}>Cerrar ✕</button></div>
    {tecnicas.length > 1 && botones}
    <iframe key={current.id} title={`Demostración 3D: ${current.label}`} src={`/guardia-3d.html?embed=1&move=${current.id}`} loading="lazy" allow="fullscreen" />
    <p>Gíralo con el dedo, para en cada fase y toca «Así no» para ver el fallo típico. Es una referencia: las correcciones, siempre con tu entrenador.</p>
  </section>;
}
