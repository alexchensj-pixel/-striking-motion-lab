import { useState } from 'react';
import { fotosSesion } from '../../Data/Media.js';
import './session-journey.css';

const stages = [
  { time: '00–05', minutes: '5 MIN', title: 'Bienvenida y evaluación', short: 'Primero, te conozco.', detail: 'Hablamos de tu experiencia, tus objetivos y tu condición actual. Compruebo tu movilidad y te explico qué vamos a trabajar para que sepas qué esperar.', learn: 'Sales con una dirección clara y una sesión adaptada a ti.' },
  { time: '05–12', minutes: '7 MIN', title: 'Calentamiento y movimiento', short: 'Preparamos el cuerpo.', detail: 'Movilidad articular, activación general y movimientos básicos de coordinación y equilibrio. La idea es prepararte, no agotarte antes de empezar.', learn: 'Reconoces cómo colocarte y moverte con más control.' },
  { time: '12–22', minutes: '10 MIN', title: 'Fundamentos técnicos', short: 'Construimos los fundamentos.', detail: 'Trabajamos la posición de combate, la guardia, el reparto del peso, los desplazamientos y los primeros golpes. Te lo muestro, lo explico y lo practicas con correcciones.', learn: 'Entiendes la postura, la guardia y cómo empezar a moverte.' },
  { time: '22–34', minutes: '12 MIN', title: 'Desarrollo técnico', short: 'Una habilidad cada vez.', detail: 'Profundizamos en una técnica concreta. Por ejemplo, jab y cross: colocación del cuerpo, origen de la fuerza, coordinación de brazos y pies y vuelta a la guardia. Sin acumular técnicas por acumular.', learn: 'Comprendes qué haces, por qué lo haces y qué debes corregir.' },
  { time: '34–46', minutes: '12 MIN', title: 'Trabajo de paos', short: 'Aplicamos la técnica contigo.', detail: 'Trabajamos con objetivos reales, distancia, escucha de indicaciones y coordinación de combinaciones. Voy ajustando y corrigiendo mientras entrenamos.', learn: 'Empiezas a conectar técnica, distancia y respuesta.' },
  { time: '46–54', minutes: '8 MIN', title: 'Trabajo en saco y aplicación', short: 'Consolidamos lo aprendido.', detail: 'Aplicamos y repetimos los movimientos y combinaciones trabajados en el saco para afianzar la ejecución, la distancia y la guardia. Priorizamos la calidad técnica y el control.', learn: 'Repites con intención y entiendes qué hace que el movimiento funcione.' },
  { time: '54–60', minutes: '6 MIN', title: 'Vuelta a la calma y feedback', short: 'Cerramos con un plan claro.', detail: 'Bajamos el ritmo, revisamos lo aprendido, identificamos errores y elegimos una corrección prioritaria. Definimos el siguiente objetivo y registro tu evolución.', learn: 'Te vas sabiendo qué has mejorado y qué toca trabajar después.' },
];

export default function SessionJourney() {
  const [active, setActive] = useState(0);
  const stage = stages[active];
  const photo = fotosSesion.individual?.[0]?.src;
  return (
    <section className="sj" aria-labelledby="sj-title">
      <div className="sj__intro">
        <p className="sj__eyebrow">ENTRENAMIENTO 1:1 · 60 MINUTOS</p>
        <h3 id="sj-title">Una sesión. <em>Siete momentos.</em></h3>
        <p>Así es una sesión privada conmigo: te explico, te acompaño y corrijo cada paso. No necesitas experiencia previa; adapto el trabajo a tu punto de partida.</p>
      </div>
      {photo && <div className="sj__visual"><img src={photo} alt="Sesión de entrenamiento individual" loading="lazy"/><span>ATENCIÓN INDIVIDUAL · A TU RITMO</span></div>}
      <div className="sj__track" role="tablist" aria-label="Momentos de una sesión">
        {stages.map((item, index) => (
          <button key={item.time} type="button" role="tab" aria-selected={active === index} aria-controls="sj-detail" onClick={() => setActive(index)} className="sj__card" data-active={active === index}>
            <span className="sj__number">{String(index + 1).padStart(2, '0')}</span>
            <span className="sj__time">{item.time} MIN</span>
            <strong>{item.title}</strong>
            <small>{item.short}</small>
          </button>
        ))}
      </div>
      <article className="sj__detail" id="sj-detail" role="tabpanel" aria-live="polite">
        <div><span className="sj__detail-time">{stage.time} MIN · {stage.minutes}</span><h4>{stage.title}</h4><p>{stage.detail}</p></div>
        <aside><span>QUÉ TE LLEVAS</span><p>{stage.learn}</p></aside>
      </article>
      <p className="sj__note">Los tiempos son orientativos. Ajusto cada sesión a tu nivel, objetivos y cómo llegas ese día. El trabajo de combate con otra persona no forma parte de una primera sesión para principiantes.</p>
      <div className="sj__audience" aria-label="Adaptación según tu experiencia">
        <article className="sj__audience-card sj__audience-card--beginner" style={{position:'relative',zIndex:20,isolation:'isolate',backgroundColor:'#090a0c',backgroundImage:'linear-gradient(145deg,#19110e 0%,#090a0c 72%)',opacity:1}}>
          <div className="sj__audience-topline"><span className="sj__audience-index">01 / INICIO</span><span className="sj__audience-rule" /></div>
          <div className="sj__audience-label" style={{display:'block',position:'relative',zIndex:2,color:'#ef815b',opacity:1,visibility:'visible'}}>TU PUNTO DE PARTIDA</div>
          <h4>Empieza desde cero.<br/><em>Con una base sólida.</em></h4>
          <p>Construimos la base progresivamente. Aprendes a colocarte, mantener la guardia y ejecutar los primeros movimientos antes de incorporar técnicas más complejas.</p>
          <span className="sj__audience-foot">SIN EXPERIENCIA PREVIA · PROGRESIÓN GUIADA</span>
        </article>
        <article className="sj__audience-card sj__audience-card--experienced" style={{position:'relative',zIndex:20,isolation:'isolate',backgroundColor:'#090a0c',backgroundImage:'linear-gradient(145deg,#151719 0%,#090a0c 72%)',opacity:1}}>
          <div className="sj__audience-topline"><span className="sj__audience-index">02 / EVOLUCIÓN</span><span className="sj__audience-rule" /></div>
          <div className="sj__audience-label" style={{display:'block',position:'relative',zIndex:2,color:'#ef815b',opacity:1,visibility:'visible'}}>PARA QUIEN YA ENTRENA</div>
          <h4>Perfecciona tu técnica.<br/><em>Amplía tus recursos.</em></h4>
          <p>Profundizamos en combinaciones, defensas, esquivas, bloqueos, contraataques, distancia y situaciones técnicas más complejas.</p>
          <span className="sj__audience-foot">TÉCNICA · LECTURA · PRECISIÓN</span>
        </article>
      </div>
    </section>
  );
}
