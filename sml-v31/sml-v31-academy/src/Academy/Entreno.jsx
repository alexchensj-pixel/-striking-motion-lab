import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';
import { NOMBRE_FASE, minutosDe, useCrono } from './crono.js';
import Seguir from './Seguir.jsx';

const Icono = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// Entrenamiento guiado: el entrenador hace cada ronda en pantalla y el reloj marca el ritmo.
export default function Entreno({ leccion, lecciones, progreso, ir }) {
  const { clave, steps, trabajo, descanso, check } = leccion;
  const c = useCrono({ rondas: steps.length, trabajo, descanso, preparacion: 10, alTerminar: (minutos) => { if (minutos) progreso.practicar(clave, minutos); } });
  const [elegida, setElegida] = useState(0); // ronda que se mira antes de empezar
  const enMarcha = !['listo', 'hecho'].includes(c.fase);
  const hechas = c.fase === 'descanso' ? c.ronda : c.ronda - 1;
  const n = enMarcha ? hechas : elegida; // en el descanso ya se ve la que viene
  const paso = steps[n];
  const escena = useRef(null); const final = useRef(null);
  const marcadas = progreso.marcas[clave] || [];
  const minutos = minutosDe(steps.length, trabajo, descanso);
  const clips = [...new Set(steps.map((s) => s.clip))];
  const salir = () => { setElegida(n); c.reiniciar(); };

  // Solo se mueve el vídeo de la ronda; el de la siguiente se va cargando.
  useEffect(() => {
    escena.current?.querySelectorAll('video').forEach((v) => {
      if (v.dataset.clip === paso.clip && !(enMarcha && !c.activo)) v.play()?.catch(() => {}); else v.pause();
    });
  }, [paso.clip, enMarcha, c.activo]);
  // En marcha ocupa toda la pantalla: el móvil se queda en el suelo y tú, a dos metros.
  useEffect(() => {
    if (!enMarcha) return undefined;
    document.documentElement.classList.add('ac-sin-desplazar');
    return () => document.documentElement.classList.remove('ac-sin-desplazar');
  }, [enMarcha]);
  useEffect(() => { if (c.fase === 'hecho') { progreso.completar(clave); final.current?.scrollIntoView(); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [c.fase]);

  return <main className="ac-entreno" tabIndex={-1} onKeyDown={(e) => { if (e.key === 'Escape' && enMarcha) salir(); }}>
    <header hidden={enMarcha}>
      <p className="ac-ceja">{leccion.semana.title} · Día 3{progreso.completadas.includes(clave) ? ' · Hecho' : ''}</p>
      <h1>{leccion.short}</h1>
      <p className="ac-clave">{leccion.key}</p>
    </header>

    <section ref={escena} className={enMarcha ? `ac-escena es-grande es-${c.fase}` : 'ac-escena'} aria-label={leccion.nombre}>
      <div className="ac-escena-video">
        {clips.map((clip) => <video key={clip} data-clip={clip} className={clip === paso.clip ? 'es-visible' : undefined} src={archivo(`${clip}.mp4`)} poster={archivo(`${clip}.jpg`)} muted loop playsInline preload={clip === paso.clip || clip === steps[n + 1]?.clip ? 'auto' : 'none'} aria-hidden={clip !== paso.clip} />)}
      </div>
      {enMarcha && <div className="ac-tramos" aria-hidden="true">{steps.map((s, i) => <i key={`${s.title}${i}`}><b style={{ width: `${i < hechas ? 100 : i === hechas && c.fase === 'trabajo' ? (1 - c.queda / trabajo) * 100 : 0}%` }} /></i>)}</div>}
      <div className="ac-escena-info">
        <p className="ac-escena-ronda">{c.fase === 'preparate' ? 'Colócate. Empiezas con' : c.fase === 'descanso' ? 'Descansa. Ahora viene' : `Ronda ${n + 1} de ${steps.length}`}</p>
        <h2 aria-live="polite">{paso.title}</h2>
        <p className="ac-escena-pista">{paso.text}</p>
        {enMarcha && <p className="ac-escena-reloj" role="timer" aria-label={`${NOMBRE_FASE[c.fase]}, quedan ${c.queda} segundos`}>{c.queda}</p>}
        <div className="ac-escena-botones">
          <button type="button" className="ac-boton" onClick={c.alternar}>{c.activo ? 'Pausa' : enMarcha ? 'Seguir' : c.fase === 'hecho' ? 'Otra vuelta' : `Empezar · ${minutos} min`}</button>
          {enMarcha && <>
            <button type="button" onClick={c.saltar} aria-label="Pasar a lo siguiente"><Icono d="M6 5l9 7-9 7zM19 5v14" /></button>
            <button type="button" aria-pressed={c.sonido} aria-label="Sonido" onClick={c.alternarSonido}><Icono d={c.sonido ? 'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' : 'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4'} /></button>
            <button type="button" aria-label="Salir del entrenamiento" onClick={salir}><Icono d="M6 6l12 12M18 6L6 18" /></button>
          </>}
        </div>
      </div>
    </section>

    <section className="ac-rondas" hidden={enMarcha}>
      <h2>{steps.length} rondas, {minutos} minutos</h2>
      <p>{trabajo} segundos de trabajo y {descanso} de descanso. Si te quedas con ganas, da otra vuelta.</p>
      <ol>{steps.map((s, i) => <li key={`${s.title}${i}`}><button type="button" aria-pressed={elegida === i} onClick={() => { setElegida(i); escena.current.scrollIntoView({ block: 'nearest' }); }}>
        <img src={archivo(`${s.clip}.webp`)} alt="" width="240" height="240" loading="lazy" /><span><strong><b>{i + 1}</b>{s.title}</strong><span>{s.text}</span></span>
      </button></li>)}</ol>
    </section>

    <section className="ac-check ac-paso-semana" ref={final} hidden={enMarcha}>
      <h2>{c.fase === 'hecho' ? 'Hecho. ' : ''}¿Pasas de semana?</h2>
      <ul>{check.map((senal, i) => <li key={senal}><label><input type="checkbox" checked={marcadas.includes(i)} onChange={() => progreso.marcar(clave, i, check.length)} /><span>{senal}</span></label></li>)}</ul>
      <p aria-live="polite">{marcadas.length >= 2 ? 'Con esto puedes seguir adelante.' : 'Con dos de tres puedes seguir. Si no, repite la semana con calma: nadie te está mirando.'}</p>
      <p className="ac-integra"><strong>Grábate</strong>{leccion.despues}</p>
    </section>

    {!enMarcha && <Seguir leccion={leccion} lecciones={lecciones} progreso={progreso} ir={ir} />}
  </main>;
}
