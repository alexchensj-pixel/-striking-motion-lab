import { NOMBRE_FASE, reloj, useCrono } from './crono.js';

// El reloj de cada lección: una ronda por cada cosa que toca practicar.
export default function Cronometro({ drill: { series, trabajo, descanso }, alTerminar }) {
  const c = useCrono({ rondas: series.length, trabajo, descanso, alTerminar });
  const toca = c.fase === 'descanso' ? c.ronda : c.ronda - 1; // en el descanso se anuncia la que viene
  return <div className={`ac-crono es-${c.fase}`}>
    <div className="ac-crono-marcador">
      <p className="ac-crono-fase"><strong>{NOMBRE_FASE[c.fase]}</strong><span>Ronda {c.ronda} de {series.length}</span></p>
      <p className="ac-crono-reloj" role="timer" aria-label={`${NOMBRE_FASE[c.fase]}, quedan ${c.queda} segundos`}>{reloj(c.queda)}</p>
      <div className="ac-crono-barra" aria-hidden="true"><i style={{ width: `${c.dura ? (1 - c.queda / c.dura) * 100 : 100}%` }} /></div>
    </div>
    <ol className="ac-series" aria-label="Rondas">{series.map((serie, i) => <li key={serie} className={c.fase === 'hecho' || i < toca ? 'es-hecha' : i === toca ? 'es-esta' : undefined} aria-current={c.fase !== 'hecho' && i === toca ? 'step' : undefined}><b>{i + 1}</b>{serie}</li>)}</ol>
    <div className="ac-crono-pie">
      <div className="ac-crono-botones">
        <button type="button" className="ac-boton" onClick={c.alternar}>{c.activo ? 'Pausa' : c.fase === 'listo' ? 'Empezar' : c.fase === 'hecho' ? 'Repetir' : 'Seguir'}</button>
        <button type="button" onClick={c.reiniciar} disabled={c.fase === 'listo'}>Reiniciar</button>
        <button type="button" aria-pressed={c.sonido} onClick={c.alternarSonido}>Sonido</button>
      </div>
      <p className="ac-crono-plan">{series.length} rondas de {trabajo} s con {descanso} s de descanso</p>
    </div>
  </div>;
}
