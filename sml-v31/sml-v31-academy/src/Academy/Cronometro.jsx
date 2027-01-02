import { reloj, rotuloDe, useCrono } from './crono.js';

// El reloj de la práctica: una ronda por cada cosa que toca. Pasa solo de la ronda al descanso y avisa con un pitido.
export default function Cronometro({ drill: { series, trabajo, descanso }, alTerminar }) {
  const c = useCrono({ rondas: series.length, trabajo, descanso, alTerminar });
  const toca = c.fase === 'descanso' ? c.ronda : c.ronda - 1; // en el descanso se anuncia la que viene
  return <div className="academy__timer">
    <div className="academy__timerlabels"><span>{rotuloDe(c, series.length)}</span><button type="button" aria-pressed={c.sonido} onClick={c.alternarSonido}>{c.sonido ? 'Sonido: sí' : 'Sonido: no'}</button></div>
    <strong role="timer">{reloj(c.queda)}</strong>
    <ol className="academy__timerounds">{series.map(({ title, text }, i) => <li key={title} className={c.fase === 'hecho' || i < toca ? 'is-done' : i === toca ? 'is-current' : undefined} aria-current={c.fase !== 'hecho' && i === toca ? 'step' : undefined}><div><strong>{title}</strong><span>{text}</span></div></li>)}</ol>
    <div className="academy__timeractions">
      <button type="button" onClick={c.alternar}>{c.activo ? 'Pausar' : { listo: 'Iniciar', hecho: 'Repetir' }[c.fase] || 'Seguir'}</button>
      <button type="button" onClick={c.reiniciar} disabled={c.fase === 'listo'}>Reiniciar</button>
      <button type="button" onClick={c.saltar} disabled={['listo', 'hecho'].includes(c.fase)}>Siguiente ronda</button>
    </div>
  </div>;
}
