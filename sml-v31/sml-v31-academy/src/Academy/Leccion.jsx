import { lazy, Suspense, useState } from 'react';
import { tiene3D } from '../Muneco/momentos.js';
import { archivo } from './archivos.js';
import Reproductor from './Reproductor.jsx';
import Lamina from './Lamina.jsx';
import Comparacion from './Comparacion.jsx';
import Cronometro from './Cronometro.jsx';
import Seguir from './Seguir.jsx';

const Ventana3D = lazy(() => import('../Muneco/Ventana3D.jsx'));

const idPaso = ({ clip = 0, t }) => `${clip}-${t}`;
const minuto = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const TITULO_LAMINA = { pies: 'Así se mueven los pies', pivote: 'Así se mueven los pies', numeros: 'Cada golpe, un número' };

export default function Leccion({ leccion, lecciones, total, progreso, ir }) {
  const [orden, setOrden] = useState(null);
  const [viendo, setViendo] = useState(null); // id del paso que se está viendo
  const [en3D, setEn3D] = useState(false);
  const { clave, clips, steps, lamina, drill, check, commonErrors } = leccion;
  const comparado = commonErrors.find((e) => e.clip);
  const marcadas = progreso.marcas[clave] || [];
  const elegido = viendo && orden && idPaso(steps[orden.i]) === viendo ? orden.i : steps.findIndex((p) => idPaso(p) === viendo);
  const verPaso = (i) => {
    const { clip = 0, t, quieto } = steps[i];
    setOrden({ clip, t, quieto, i });
    setViendo(idPaso(steps[i]));
  };
  const alAvanzar = (clip, segundo) => {
    const suyos = steps.filter((p) => p.t !== undefined && (p.clip || 0) === clip);
    if (suyos.some((p) => p.quieto)) { setViendo(null); return; } // movimientos de un segundo: solo se marca el paso que se toca
    const vistos = suyos.filter((p) => p.t <= segundo + 0.05).map((p) => p.t);
    setViendo(vistos.length ? idPaso({ clip, t: Math.max(...vistos) }) : null);
  };

  return <main className="ac-leccion" tabIndex={-1}>
    <div className="ac-ver">
      <header>
        <p className="ac-ceja">{leccion.dia ? `${leccion.semana.title} · Día ${leccion.dia} · Lección ${leccion.numero} de ${total}` : 'Extra'}{progreso.completadas.includes(clave) ? ' · Hecha' : ''}</p>
        <h1>{leccion.nombre}</h1>
        <p className="ac-clave">{leccion.key}</p>
        {leccion.material && <p className="ac-material"><strong>Vas a usar:</strong> {leccion.material}</p>}
      </header>
      <Reproductor clips={clips} orden={orden} paso={steps[0].t === undefined ? null : { n: elegido + 1, total: steps.length, title: steps[elegido]?.title }} irAPaso={verPaso} alAvanzar={alAvanzar} />
      <ol className="ac-pasos" aria-label="Pasos">{steps.map((paso, i) => {
        const conVideo = paso.t !== undefined; const clip = paso.clip || 0;
        const dentro = <>
          {paso.foto ? <img src={archivo(`${paso.foto}.webp`)} alt="" width="96" height="96" loading="lazy" /> : <b>{i + 1}</b>}
          <span><strong>{paso.foto && <i>{i + 1}</i>}{paso.title}</strong><span>{paso.text}</span></span>
          {conVideo && !paso.quieto && <small aria-hidden="true">{clips.length > 1 && `Vídeo ${clip + 1} · `}{minuto(paso.t)}</small>}
        </>;
        return <li key={paso.title} className={conVideo && viendo === idPaso(paso) ? 'es-actual' : undefined}>{conVideo
          ? <button type="button" onClick={() => verPaso(i)}><span className="ac-oculto">Ver en el vídeo: </span>{dentro}</button> : <div>{dentro}</div>}</li>;
      })}</ol>
    </div>

    {lamina && <section className="ac-detalles"><div><h2>{TITULO_LAMINA[lamina.img] || 'En qué fijarte'}</h2><p>{leccion.objective}</p></div><Lamina lamina={lamina} nombre={leccion.nombre} /></section>}

    <section className={comparado ? 'ac-errores' : 'ac-errores es-texto'}>
      <div><h2>Fallos típicos</h2><p>Míralos antes de practicar. Así los reconoces si te pasan.</p></div>
      {comparado && <Comparacion {...comparado} />}
      {tiene3D(leccion) && <button type="button" className="ac-boton es-suave" onClick={() => setEn3D(true)}>Gíralo en 3D, paso a paso</button>}
      <dl>{commonErrors.filter((e) => e !== comparado).map(({ error, correction }) => <div key={error}><dt>{error}</dt><dd>{correction}</dd></div>)}</dl>
    </section>

    <section className="ac-practica">
      <div><h2>Ahora tú</h2><p>{drill.text}</p></div>
      <Cronometro drill={drill} alTerminar={(minutos) => { if (minutos) progreso.practicar(clave, minutos); }} />
    </section>

    <div className="ac-revisar">
      <section className="ac-check"><h2>¿Lo tienes?</h2>
        <ul>{check.map((senal, i) => <li key={senal}><label><input type="checkbox" checked={marcadas.includes(i)} onChange={() => progreso.marcar(clave, i, check.length)} /><span>{senal}</span></label></li>)}</ul>
        <p aria-live="polite">{marcadas.length === check.length ? 'Lo tienes. Sigue cuando quieras.' : 'Marca lo que ya te sale. Lo demás, con calma: puedes volver las veces que quieras.'}</p>
      </section>
      <p className="ac-integra"><strong>Cuando te salga</strong>{leccion.integrate}</p>
    </div>

    <details className="ac-porque"><summary>Por qué funciona</summary>{leccion.foundation.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}</details>

    <Seguir leccion={leccion} lecciones={lecciones} progreso={progreso} ir={ir} />
    {en3D && <Suspense fallback={null}><Ventana3D leccion={leccion} alCerrar={() => setEn3D(false)} /></Suspense>}
  </main>;
}
