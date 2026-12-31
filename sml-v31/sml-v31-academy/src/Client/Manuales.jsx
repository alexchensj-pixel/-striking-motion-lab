import { useEffect, useRef, useState } from 'react';
import { getManualsKey } from './clientApi.js';

const MANUALES = [
  [1, 'El método', 'Cómo funciona el sistema: aprende, practica, analiza y mejora.', 17, 'MiSML-1-El-metodo.pdf', '0,8'],
  [2, 'Programa de 5 semanas', 'Tres días por semana, ronda a ronda.', 66, 'MiSML-2-Programa-5-semanas.pdf', '2,6'],
  [3, 'Guía técnica', 'Puños, defensa, patadas, rodillas, codos y combos.', 237, 'MiSML-3-Guia-tecnica.pdf', '14,5'],
  [4, 'Preparación física', 'Fuerza, core y movilidad.', 24, 'MiSML-4-Preparacion-fisica.pdf', '2,4'],
  [5, 'Análisis y progreso', 'Cómo grabarte, fallos habituales y hojas de registro.', 20, 'MiSML-5-Analisis-y-progreso.pdf', '1,4'],
];
// El archivo está cifrado en la web; la clave solo la da el servidor a quien tiene bono o ha comprado Mi SML. Se abre aquí, en su dispositivo.
async function abre(n) {
  const clave = Uint8Array.from(atob(await getManualsKey()), (c) => c.charCodeAt(0));
  const res = await fetch(`/manuales/${n}.bin`); if (!res.ok) throw new Error('manual');
  const todo = await res.arrayBuffer(), k = await crypto.subtle.importKey('raw', clave, 'AES-GCM', false, ['decrypt']);
  return URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: todo.slice(0, 12) }, k, todo.slice(12))], { type: 'application/pdf' }));
}
const AVISOS = { unauthenticated: 'La sesión ha caducado. Vuelve a entrar.', forbidden: 'Tu cuenta todavía no tiene los manuales.' };

export default function Manuales({ ejemplo = false }) {
  const [listos, setListos] = useState({}), [baja, setBaja] = useState(0), [aviso, setAviso] = useState({}), urls = useRef([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const descarga = async (n, archivo) => {
    if (ejemplo) { setAviso({ n, texto: 'Es un ejemplo. Entrando con tu cuenta de alumno, se descarga aquí.' }); return; }
    setBaja(n); setAviso({});
    try {
      const url = await abre(n); urls.current.push(url); setListos((l) => ({ ...l, [n]: url }));
      const a = document.createElement('a'); a.href = url; a.download = archivo; document.body.append(a); a.click(); a.remove();
    } catch (e) { setAviso({ n, texto: AVISOS[e?.code] || 'No se ha podido descargar. Puede ser la conexión: vuelve a intentarlo.' }); }
    finally { setBaja(0); }
  };
  return <section className="msml__section" id="msml-manuales" aria-labelledby="msml-manuales-title">
    <div className="msml__section-heading"><div><span className="msml__eyebrow">PARA LEER O IMPRIMIR</span><h2 id="msml-manuales-title">Tus manuales</h2></div><span className="msml__count">5 PDF</span></div>
    <ul className="msml__manuales">{MANUALES.map(([n, titulo, que, paginas, archivo, mb]) => <li key={n}>
      <img src={`/manuales/${n}.webp`} alt="" width="260" height="363" loading="lazy" />
      <div><h3>{titulo}</h3><p>{que}</p><small>{paginas} páginas · {mb} MB</small></div>
      {listos[n] ? <a className="msml__btn msml__btn--ghost msml__refresh" href={listos[n]} download={archivo} aria-label={`Guardar ${titulo}`}>✓ Guardar</a>
        : <button type="button" className="msml__btn msml__btn--ghost msml__refresh" disabled={baja > 0} aria-label={`Descargar ${titulo}`} onClick={() => descarga(n, archivo)}>{baja === n ? 'Descargando…' : 'Descargar'}</button>}
      <p className="msml__manuales-aviso" role="status">{aviso.n === n && aviso.texto}</p>
    </li>)}</ul>
  </section>;
}
