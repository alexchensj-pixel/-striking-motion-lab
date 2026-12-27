import { useState } from 'react';
import { useHecho } from './hecho.js';

// Lo que escribe el entrenador IA: negrita, listas, títulos y una ficha por ejercicio, que se abre y se marca.
const MARCA = /(\*\*.+?\*\*|__.+?__|`.+?`|\*[^\s*][^*]*\*|\[(?:ACADEMY|CONSIGNA DEL ENTRENADOR|INVESTIGACI[OÓ]N(?: ?\/ ?PROPUESTA)?|PROPUESTA)\])/i;
const origen = (t) => (/academy/i.test(t) ? 'Del curso' : /entrenador/i.test(t) ? 'De tu entrenador' : 'Propuesta de la IA');

export const enLinea = (texto) => String(texto).split(MARCA).map((t, i) => {
  if (!(i % 2)) return t;
  if (t[0] === '[') return <small key={i} className="msml-ai-source">{origen(t)}</small>;
  if (t[0] === '`') return <code key={i}>{t.slice(1, -1)}</code>;
  return t.startsWith('**') || t.startsWith('__') ? <strong key={i}>{t.slice(2, -2)}</strong> : <em key={i}>{t.slice(1, -1)}</em>;
});

function bloques(texto) {
  const salida = []; let ficha = null;
  const donde = () => (ficha ? ficha.dentro : salida);
  const pon = (b) => { const ultimo = donde().at(-1); if (ultimo?.junta && ultimo.tipo === b.tipo) ultimo.lineas.push(...b.lineas); else donde().push(b); };
  for (const cruda of String(texto || '').split(/\r?\n/)) {
    const linea = cruda.trim(); const ultimo = donde().at(-1);
    if (!linea) { if (ultimo?.tipo === 'p') ultimo.junta = false; continue; } // una línea en blanco no parte una lista
    if (/^([-*_])\1{2,}$/.test(linea)) { if (ultimo) ultimo.junta = false; continue; }
    const titulo = /^(#{1,4})\s+(.+)$/.exec(linea);
    const ejercicio = titulo && /^(?:\*\*)?EJERCICIO\s*\d*\s*[:.-]\s*(.+?)(?:\*\*)?$/i.exec(titulo[2]);
    if (ejercicio) { ficha = { tipo: 'ejercicio', titulo: ejercicio[1], dentro: [], texto: '' }; salida.push(ficha); continue; }
    if (titulo && titulo[1].length <= 2) ficha = null;
    if (ficha) ficha.texto += `${linea}\n`;
    if (titulo) { pon({ tipo: `h${Math.max(2, titulo[1].length)}`, texto: titulo[2] }); continue; }
    const lista = /^(?:[-*+•]|(\d{1,2})[.)])\s+(.+)$/.exec(linea);
    pon(lista ? { tipo: lista[1] ? 'ol' : 'ul', lineas: [lista[2]], junta: true } : { tipo: 'p', lineas: [linea], junta: true });
  }
  return salida;
}
// La dosis («3 rondas de 2 minutos») se ve sin abrir la ficha.
const dosisDe = (texto) => { const [, dosis = ''] = /\*\*\s*DOSIS\s*:?\s*\*\*\s*:?\s*\n?\s*(?:[-*•]\s+)?(.+)/i.exec(texto) || []; return dosis.replace(/[*_`]/g, '').trim().slice(0, 110); };

const Bloque = ({ b }) => {
  if (b.texto) { const Titulo = b.tipo; return <Titulo>{enLinea(b.texto)}</Titulo>; }
  if (b.tipo === 'p') return <p>{b.lineas.flatMap((l, i) => (i ? [<br key={i} />, ...enLinea(l)] : enLinea(l)))}</p>;
  const Lista = b.tipo;
  return <Lista>{b.lineas.map((l, i) => <li key={i}>{enLinea(l)}</li>)}</Lista>;
};

export default function Respuesta({ texto, id }) {
  const [hecho, marcar] = useHecho(`ia-${id}`);
  const [abiertas, setAbiertas] = useState([]);
  const partes = bloques(texto);
  const ejercicios = partes.filter((b) => b.tipo === 'ejercicio'); const hechos = ejercicios.filter((e) => hecho.includes(e.titulo)).length;
  return <div className="msml-ai-richtext">
    {ejercicios.length > 0 && <div className="msml-ai-session-progress"><div><strong>Tu sesión</strong><span>{hechos} de {ejercicios.length} {ejercicios.length === 1 ? 'ejercicio completado' : 'ejercicios completados'}</span></div><div className="msml-ai-session-track"><span style={{ width: `${hechos / ejercicios.length * 100}%` }} /></div></div>}
    {partes.map((b, i) => {
      if (b.tipo !== 'ejercicio') return <Bloque key={i} b={b} />;
      const si = hecho.includes(b.titulo), abierta = abiertas.includes(i), dosis = dosisDe(b.texto);
      return <section key={i} className={`msml-ai-exercise-card${si ? ' is-complete' : ''}`}>
        <div className="msml-ai-exercise-card-head"><div><div className="msml-ai-exercise-kicker">EJERCICIO</div><h3>{enLinea(b.titulo)}</h3></div><span className="msml-ai-exercise-state">{si ? 'COMPLETADO' : 'PENDIENTE'}</span></div>
        {dosis && <p className="msml-ai-exercise-dose">{dosis}</p>}
        <button type="button" className="msml-ai-exercise-details" aria-expanded={abierta} onClick={() => setAbiertas(abierta ? abiertas.filter((x) => x !== i) : [...abiertas, i])}>{abierta ? 'Ocultar instrucciones −' : 'Ver instrucciones +'}</button>
        {abierta && <div className="msml-ai-exercise-body">{b.dentro.map((x, k) => <Bloque key={k} b={x} />)}</div>}
        <button type="button" className="msml-ai-exercise-done" aria-pressed={si} onClick={() => marcar(b.titulo)}>{si ? '✓ Hecho · Desmarcar' : 'Marcar como completado'}</button>
      </section>;
    })}
  </div>;
}
