import { useEffect, useRef, useState } from 'react';
import { archivo } from './archivos.js';
import { minutosDe, reloj, rotuloDe, useCrono } from './crono.js';
import Parte from './Parte.jsx';

// Entrenamiento guiado: el entrenador hace cada ronda en pantalla y el reloj marca el ritmo.
export default function Entreno({ leccion, progreso }) {
  const { clave, steps, trabajo, descanso } = leccion;
  const c = useCrono({ rondas: steps.length, trabajo, descanso, preparacion: 10, alTerminar: (minutos) => progreso.practicar(clave, minutos) });
  const [elegida, setElegida] = useState(0); // ronda que se mira antes de empezar
  const enMarcha = !['listo', 'hecho'].includes(c.fase);
  const n = !enMarcha ? elegida : c.fase === 'descanso' ? c.ronda : c.ronda - 1; // en el descanso ya se ve la que viene
  const paso = steps[n];
  const caja = useRef(null);
  const minutos = minutosDe(steps.length, trabajo, descanso);
  const clips = [...new Set(steps.map((s) => s.clip))];
  const practica = progreso.practicas[clave] || {};
  const salir = () => { setElegida(n); c.reiniciar(); };
  const elegir = (i) => { setElegida(i); caja.current.scrollIntoView({ block: 'nearest' }); };

  // Solo se mueve el vídeo de la ronda; el de la siguiente se va cargando.
  useEffect(() => {
    caja.current?.querySelectorAll('video').forEach((v) => { if (v.dataset.clip === paso.clip && !(enMarcha && !c.activo)) v.play()?.catch(() => {}); else v.pause(); });
  }, [paso.clip, enMarcha, c.activo]);
  // En marcha ocupa toda la pantalla: el móvil se queda en el suelo y tú, a dos metros.
  useEffect(() => {
    if (!enMarcha) return undefined;
    const alPulsar = (e) => { if (e.key === 'Escape') salir(); };
    document.documentElement.classList.add('academy-running'); window.addEventListener('keydown', alPulsar);
    return () => { document.documentElement.classList.remove('academy-running'); window.removeEventListener('keydown', alPulsar); };
  });

  return <section className="academy__videoSection academy__videoSection--featured"><Parte n="01" rotulo="ENTRENA" titulo={`${steps.length} rondas, ${minutos} minutos`}><p className="academy__stageintro">{leccion.key} Son {trabajo} segundos de trabajo y {descanso} de descanso. Al empezar, el vídeo ocupa toda la pantalla: deja el móvil en el suelo y sígueme.</p></Parte>
    <div ref={caja} className={enMarcha ? `academy__round is-running is-${c.fase}` : 'academy__round'}>
      <figure className="academy__videoplace"><div>{clips.map((clip) => <video key={clip} data-clip={clip} className={clip === paso.clip ? 'is-visible' : undefined} src={archivo(`${clip}.mp4`)} poster={archivo(`${clip}.jpg`)} muted loop playsInline preload={clip === paso.clip || clip === steps[n + 1]?.clip ? 'auto' : 'none'} aria-hidden="true" />)}</div></figure>
      <div className="academy__timer">
        <div className="academy__timerlabels"><span>{enMarcha ? rotuloDe(c, steps.length) : c.fase === 'hecho' ? 'HECHO' : `RONDA ${n + 1} / ${steps.length}`}</span><button type="button" aria-pressed={c.sonido} onClick={c.alternarSonido}>{c.sonido ? 'Sonido: sí' : 'Sonido: no'}</button></div>
        <strong role="timer">{reloj(c.queda)}</strong>
        <div className="academy__roundnow" aria-live="polite"><h3>{enMarcha && c.fase !== 'trabajo' && <small>{c.fase === 'descanso' ? 'Ahora viene' : 'Empiezas con'}</small>}{paso.title}</h3><p>{paso.text}</p></div>
        <div className="academy__timeractions">
          <button type="button" onClick={c.alternar}>{c.activo ? 'Pausar' : enMarcha ? 'Seguir' : c.fase === 'hecho' ? 'Repetir' : 'Iniciar'}</button>
          {enMarcha && <><button type="button" onClick={c.saltar}>Siguiente</button><button type="button" onClick={salir}>Salir</button></>}
        </div>
      </div>
    </div>
    <ol className="academy__rounds" aria-label="Rondas">{steps.map((s, i) => <li key={`${s.title}${i}`}><button type="button" className="academy__lessonrow" aria-pressed={n === i} onClick={() => elegir(i)}><span className="academy__check">{String(i + 1).padStart(2, '0')}</span><span><b>{s.title}</b>{s.text}</span><span className="academy__lessonmeta">VER ↗︎</span></button></li>)}</ol>
    <div className="academy__practiceLog"><p><strong>{practica.count || 0}</strong> {practica.count === 1 ? 'vez hecho' : 'veces hecho'} · <strong>{practica.minutes || 0}</strong> minutos con el reloj</p></div>
  </section>;
}
