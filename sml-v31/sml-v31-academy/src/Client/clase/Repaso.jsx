import { useEffect, useState } from 'react';
import { FALLOS, NOMBRES, ORDEN } from './fallos.js';

// Cuando el vídeo no se puede analizar solo, lo repasa el alumno: una pregunta cada vez, con el vídeo despacio.
const PREGUNTAS = NOMBRES.filter((f) => FALLOS[f].pregunta);
export default function Repaso({ video, alAcabar, alCancelar }) {
  const [dice, setDice] = useState({}), [n, setN] = useState(0), [despacio, setDespacio] = useState(true); const fallo = PREGUNTAS[n];
  useEffect(() => { const v = video.current; v.playbackRate = v.defaultPlaybackRate = despacio ? 0.4 : 1; return () => { v.playbackRate = v.defaultPlaybackRate = 1; }; }, [video, despacio]);
  const contesta = (que) => {
    const nuevas = { ...dice, [fallo]: { que, t: video.current.currentTime } }; setDice(nuevas); if (n < PREGUNTAS.length - 1) { setN(n + 1); return; }
    video.current.pause(); const grupos = PREGUNTAS.filter((f) => nuevas[f]?.que === 'si').map((f) => ({ fallo: f, momentos: [{ t: nuevas[f].t, de: Math.max(0, nuevas[f].t - 0.4), a: nuevas[f].t + 0.4 }] }));
    const ven = ORDEN.filter((p) => PREGUNTAS.some((f) => FALLOS[f].parte === p && ['si', 'no'].includes(nuevas[f]?.que)));
    alAcabar({ estado: grupos.length || ven.length ? (grupos.length ? 'fallo' : 'bien') : 'no-se-ve', aMano: true, primero: grupos[0] || null, despues: grupos.slice(1), ven, noVen: ORDEN.filter((p) => !ven.includes(p)), bien: ven.filter((p) => !grupos.some((g) => FALLOS[g.fallo].parte === p)), momentos: [] });
  };
  return <div className="msml__repaso">
    <div className="msml__repaso-modo"><span>{n + 1} de {PREGUNTAS.length}</span><button type="button" className="msml__btn msml__btn--ghost msml__refresh" aria-pressed={despacio} onClick={() => setDespacio(!despacio)}>{despacio ? 'A velocidad normal' : 'Despacio'}</button></div>
    <h4>{FALLOS[fallo].pregunta}</h4>
    <div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={() => contesta('si')}>Me pasa</button><button type="button" className="msml__btn msml__btn--ghost" onClick={() => contesta('no')}>No</button><button type="button" className="msml__btn msml__btn--ghost" onClick={() => contesta('nose')}>No lo veo</button></div>
    <div className="msml__clase-botones">{n > 0 && <button type="button" className="msml__quita" onClick={() => setN(n - 1)}>Volver a la anterior</button>}<button type="button" className="msml__quita" onClick={alCancelar}>Dejarlo</button></div>
  </div>;
}
