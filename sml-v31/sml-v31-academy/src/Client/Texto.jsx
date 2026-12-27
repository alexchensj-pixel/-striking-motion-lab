import { useHecho } from './hecho.js';
import En3D from './En3D.jsx';

// El texto del entrenador IA y de las rutinas: negrita, listas, títulos y fichas de ejercicio que se pueden marcar.
const MARCA = /(\*\*.+?\*\*|__.+?__|`.+?`|\*[^\s*][^*]*\*|\[(?:ACADEMY|CONSIGNA DEL ENTRENADOR|INVESTIGACI[OÓ]N(?: ?\/ ?PROPUESTA)?|PROPUESTA)\])/i;
const origen = (t) => (/academy/i.test(t) ? 'Del curso' : /entrenador/i.test(t) ? 'De tu entrenador' : 'Propuesta de la IA');

export const enLinea = (texto) => String(texto).split(MARCA).map((t, i) => {
  if (!(i % 2)) return t;
  if (t[0] === '[') return <small key={i} className="ms-origen">{origen(t)}</small>;
  if (t[0] === '`') return <code key={i}>{t.slice(1, -1)}</code>;
  const doble = t.startsWith('**') || t.startsWith('__');
  return doble ? <strong key={i}>{t.slice(2, -2)}</strong> : <em key={i}>{t.slice(1, -1)}</em>;
});
const plano = (texto) => texto.replace(/[*_`]/g, '').trim();

function bloques(texto) {
  const salida = []; let ficha = null;
  const pon = (b) => { const donde = ficha ? ficha.dentro : salida; const ultimo = donde.at(-1); if (ultimo && ultimo.junta && ultimo.tipo === b.tipo) ultimo.lineas.push(...b.lineas); else donde.push(b); };
  const corta = () => { const ultimo = (ficha ? ficha.dentro : salida).at(-1); if (ultimo) ultimo.junta = false; };
  for (const cruda of String(texto || '').split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea) { const donde = ficha ? ficha.dentro : salida; if (donde.at(-1)?.tipo === 'p') corta(); continue; } // una línea en blanco no parte una lista
    if (/^([-*_])\1{2,}$/.test(linea)) { corta(); continue; }
    const titulo = /^(#{1,4})\s+(.+)$/.exec(linea);
    const ejercicio = titulo && /^(?:\*\*)?EJERCICIO\s*\d*\s*[:.-]\s*(.+?)(?:\*\*)?$/i.exec(titulo[2]);
    if (ejercicio) { ficha = { tipo: 'ejercicio', titulo: ejercicio[1], dentro: [], texto: '' }; salida.push(ficha); continue; }
    if (titulo && titulo[1].length <= 2) ficha = null;
    if (ficha) ficha.texto += `${linea}\n`;
    if (titulo) { pon({ tipo: 'h', texto: titulo[2] }); continue; }
    const lista = /^(?:[-*+•]|(\d{1,2})[.)])\s+(.+)$/.exec(linea);
    pon(lista ? { tipo: lista[1] ? 'ol' : 'ul', lineas: [lista[2]], junta: true } : { tipo: 'p', lineas: [linea], junta: true });
  }
  return salida;
}
// La dosis («3 rondas de 2 minutos») se ve sin abrir la ficha.
const dosisDe = (texto) => { const [, dosis = ''] = /\*\*\s*DOSIS\s*:?\s*\*\*\s*:?\s*\n?\s*(?:[-*•]\s+)?(.+)/i.exec(texto) || []; return plano(dosis).slice(0, 110); };

const Bloque = ({ b }) => {
  if (b.tipo === 'h') return <h4>{enLinea(b.texto)}</h4>;
  if (b.tipo === 'p') return <p>{b.lineas.flatMap((l, i) => (i ? [<br key={i} />, ...enLinea(l)] : enLinea(l)))}</p>;
  const Lista = b.tipo;
  return <Lista>{b.lineas.map((l, i) => <li key={i}>{enLinea(l)}</li>)}</Lista>;
};

// Cada ejercicio lleva el botón para ver su técnica en 3D; una respuesta sin ejercicios, al final. `llegando`: todavía se está escribiendo.
export default function Texto({ texto, id, abrir, llegando }) {
  const [hecho, marcar] = useHecho(`ia-${id}`);
  const partes = bloques(texto);
  const ejercicios = partes.filter((b) => b.tipo === 'ejercicio');
  return <div className="ms-texto">
    {ejercicios.length > 1 && <Avance hechos={ejercicios.filter((e) => hecho.includes(e.titulo)).length} total={ejercicios.length} que="ejercicios" />}
    {partes.map((b, i) => (b.tipo !== 'ejercicio' ? <Bloque key={i} b={b} /> : <div key={i} className="ms-ejercicio">
      <input type="checkbox" checked={hecho.includes(b.titulo)} onChange={() => marcar(b.titulo)} aria-label={`Hecho: ${plano(b.titulo)}`} />
      <details open={ejercicios.length === 1}><summary><span><strong>{enLinea(b.titulo)}</strong>{dosisDe(b.texto)}</span></summary><div>{b.dentro.map((x, k) => <Bloque key={k} b={x} />)}<En3D textos={[b.titulo]} abrir={abrir} /></div></details>
    </div>))}
    {!ejercicios.length && !llegando && <En3D textos={[texto]} abrir={abrir} />}
  </div>;
}

export function Avance({ hechos, total, que }) {
  return <p className={hechos === total ? 'ms-avance es-hecho' : 'ms-avance'}><span aria-hidden="true"><i style={{ width: `${hechos / total * 100}%` }} /></span>{hechos === total ? 'Todo hecho' : `${hechos} de ${total} ${que}`}</p>;
}
