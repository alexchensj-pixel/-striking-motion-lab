import { archivo } from './archivos.js';

const dos = (n) => String(n).padStart(2, '0');

// Pie visto desde arriba, con el centro en (x, y). `izq` lo refleja; `giro` en grados.
const PIE = 'M3 10c5-4 17-2 20 6 2 7-3 13-5 20-1 6 0 11-1 15-2 6-10 6-12 0s0-11-1-17S-1 17 3 10z';
const DEDOS = [[5, 3, 4], [12, 1.5, 2.6], [17, 3, 2.3], [21, 6, 2.1], [24, 10, 1.9]];
const Pie = ({ x, y, izq, giro, antes }) => <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${izq ? -1 : 1} 1) translate(-12 -28)`} className={antes ? 'is-before' : 'is-now'}>
  <path d={PIE} />{DEDOS.map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} />)}
</g>;
const Orden = ({ x, y, n }) => <g className="is-order"><circle cx={x} cy={y} r="8.5" /><text x={x} y={y + 4}>{n}</text></g>;

// Guardia vista desde arriba: el pie izquierdo delante y el derecho detrás, hacia fuera.
const IZQ = { x: 58, y: 62, izq: true, giro: -6 }; const DER = { x: 104, y: 112, giro: 38 };
const HACIA = [
  { nombre: 'Hacia delante', d: [0, -30], primero: 'izq' }, { nombre: 'Hacia atrás', d: [0, 30], primero: 'der' },
  { nombre: 'A la izquierda', d: [-34, 0], primero: 'izq' }, { nombre: 'A la derecha', d: [34, 0], primero: 'der' },
];
const Pies = () => <div className="academy__feet">
  <ul>{HACIA.map(({ nombre, d: [dx, dy], primero }) => <li key={nombre}>
    <svg viewBox="0 0 160 180" role="img" aria-label={`${nombre}: primero se mueve el pie ${primero === 'izq' ? 'de delante' : 'de atrás'} y después el otro`}>
      {[[IZQ, 'izq'], [DER, 'der']].map(([p, id]) => {
        const a = { ...p, x: p.x - dx / 2, y: p.y - dy / 2 }; const b = { ...p, x: p.x + dx / 2, y: p.y + dy / 2 };
        const [ux, uy] = [Math.sign(dx), Math.sign(dy)]; const fuera = id === 'izq' ? -1 : 1;
        const [fx, fy] = dx ? [p.x, p.y + (id === 'izq' ? -40 : 42)] : [p.x + fuera * 26, p.y];
        return <g key={id}><Pie {...a} antes /><Pie {...b} />
          <path className="is-arrow" d={`M${fx - ux * 15} ${fy - uy * 15}L${fx + ux * 15} ${fy + uy * 15}m${-ux * 7 - uy * 6} ${-uy * 7 - ux * 6}l${ux * 7 + uy * 6} ${uy * 7 + ux * 6}l${-ux * 7 + uy * 6} ${-uy * 7 + ux * 6}`} />
          <Orden x={fx - ux * 24} y={fy - uy * 24} n={primero === id ? 1 : 2} /></g>;
      })}
    </svg><span>{nombre}</span></li>)}</ul>
  <p>Con el pie izquierdo delante. Si llevas el derecho, es lo mismo visto en un espejo.</p>
</div>;

// Pivote: se gira sobre la punta del pie de delante y el de atrás dibuja un arco. Un cuarto de vuelta.
const Pivote = () => <div className="academy__feet is-pivot">
  <svg viewBox="-42 4 184 178" role="img" aria-label="1: el pie de delante gira sobre la punta. 2: el de atrás dibuja un arco por detrás hasta quedar otra vez en guardia.">
    <Pie {...IZQ} antes /><Pie {...DER} antes />
    <g transform="rotate(90 58 40)"><Pie {...IZQ} /><Pie {...DER} /></g>
    <path className="is-arrow" d="M97 144A113 113 0 0 1 14 144m10-5l-10 5 6 9" />
    <Orden x={90} y={22} n={1} /><Orden x={56} y={170} n={2} />
  </svg>
  <ol className="academy__marks"><li><b>1</b>Gira sobre la punta del pie de delante.</li><li><b>2</b>El de atrás dibuja un arco por detrás.</li></ol>
  <p>La línea de puntos es dónde estabas. Con el pie derecho delante, es lo mismo visto en un espejo.</p>
</div>;

// Por qué lado sales, visto desde arriba: enfrente, quien te lanza el golpe; en negro, tú. Hacia la izquierda es el mismo dibujo en un espejo.
const Brazo = ({ d }) => <><path className="is-edge" d={d} /><path className="is-arm" d={d} /></>;
const Lados = ({ casos, curvo }) => <div className="academy__feet is-sides">
  <ul>{casos.map(({ t, lado }) => <li key={t}>
    <svg viewBox="10 10 140 164" role="img" aria-label={`Visto desde arriba. ${t}.`}><g transform={lado < 0 ? 'translate(160) scale(-1 1)' : undefined}>
      <path className="is-before" d="M58 133a22 8 0 0 0 44 0" /><circle className="is-before" cx="80" cy="120" r="12.5" />
      <g className="is-you" transform={curvo ? 'translate(120 142) rotate(-6)' : 'translate(116 142) rotate(-14)'}>
        <rect x="-28" y="-8" width="56" height="17" rx="8.5" /><Brazo d="M-22-1L-13-25" /><Brazo d="M22-1L13-25" /><circle cx="-9" cy="-29" r="7.5" /><circle cx="9" cy="-29" r="7.5" /><circle cy="-13" r="12.5" />
      </g>
      <g className="is-rival">
        <rect x="51" y="19" width="58" height="17" rx="8.5" /><Brazo d="M57 28L66 52" /><circle cx="69" cy="55" r="7.5" />
        <Brazo d={curvo ? 'M104 28L139 66L72 110' : 'M104 28L83 104'} /><circle cx={curvo ? 68 : 81} cy={curvo ? 112 : 110} r="8.5" /><circle cx="80" cy="32" r="12.5" />
      </g>
      <path className="is-arrow" d="M76 149C80 164 98 168 119 166m-8-6l8 6-7 6" />
    </g></svg><span>{t}</span></li>)}</ul>
  <p>Visto desde arriba{curvo ? '' : ', los dos con el pie izquierdo delante'}. Tú, en negro. El círculo de puntos es donde estaba tu cabeza.</p>
</div>;

const Numeros = ({ figuras }) => <ol className="academy__combo">{figuras.map(({ n, img, t, mano }) => <li key={n}><img src={archivo(`lamina-${img}.webp`)} alt="" loading="lazy" /><b>{n}</b><strong>{t}</strong><span>{mano}</span></li>)}</ol>;

// Las posturas del vídeo, pegadas en el cuaderno.
const Fotos = ({ steps }) => <ol className="academy__photos">{steps.map((p, i) => <li key={p.title}><img src={archivo(`${p.foto}.webp`)} alt="" width="240" height="240" loading="lazy" /><span><b>{i + 1}</b>{p.title}</span></li>)}</ol>;

// La tira de abajo de la lámina: las mismas posturas en pequeño, una por paso.
const Secuencia = ({ steps }) => <div className="academy__strip"><h3>Secuencia</h3><ol>{steps.map((p, i) => <li key={p.title}><img src={archivo(`${p.foto}.webp`)} alt="" width="240" height="240" loading="lazy" /><b>{i + 1}</b><span>{p.title}</span></li>)}</ol></div>;

// El dibujo, con sus notas escritas a mano y una flecha a la parte del cuerpo. En el móvil quedan los números y las notas van debajo.
const flecha = ({ x, y, a: [ax, ay] }) => {
  const [x1, y1, x2, y2] = [x, y * 0.75, ax, ay * 0.75]; const [dx, dy] = [x2 - x1, y2 - y1]; const largo = Math.hypot(dx, dy) || 1;
  const comba = Math.min(largo * 0.16, 3) * (dx > 0 === dy > 0 ? 1 : -1); const [cx, cy] = [(x1 + x2) / 2 - dy / largo * comba, (y1 + y2) / 2 + dx / largo * comba];
  const giro = Math.atan2(y2 - cy, x2 - cx); const punta = (g) => `${x2 - 1.9 * Math.cos(giro + g)} ${y2 - 1.9 * Math.sin(giro + g)}`;
  return `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}M${punta(0.5)}L${x2} ${y2}L${punta(-0.5)}`;
};
const Dibujo = ({ lamina: { img, marcas }, nombre }) => <>
  <div className="academy__drawing">
    <img src={archivo(`lamina-${img}.webp`)} alt={`Dibujo: ${nombre}`} width="1200" height="900" loading="lazy" />
    <svg viewBox="0 0 100 75" aria-hidden="true">{marcas.map((m) => <path key={m.n} d={flecha(m)} />)}</svg>
    <ul aria-hidden="true">{marcas.map((m) => { const izq = m.x < 50; return <li key={m.n} className={izq ? 'is-left' : undefined} style={{ top: `${m.y}%`, [izq ? 'right' : 'left']: `${izq ? 100 - m.x : m.x}%`, width: `${izq ? m.x : 100 - m.x}%` }}><b>{m.n}</b><span>{m.t}</span></li>; })}</ul>
  </div>
  <div className="academy__marksbox"><h3>Puntos clave</h3><ol className="academy__marks">{marcas.map((m) => <li key={m.n}><b>{m.n}</b>{m.t}</li>)}</ol></div>
</>;

// El cuaderno de la lección: el dibujo con sus notas y, debajo, el principio, la secuencia, la autoevaluación y el apunte del entrenador.
export default function Cuaderno({ leccion }) {
  const { title, nombre, numero, short, objective, key: idea, steps, check, commonErrors, test, lamina, lema } = leccion;
  const apunte = commonErrors.find((e) => e.clip) || commonErrors[0];
  return <section className="academy__lessonboard" aria-label={`Lámina didáctica de ${title}`}>
    <div className="academy__lessonboardtop">
      <div className="academy__notebookbrand"><span>SML</span><div><strong>ACADEMY</strong><small>ESTUDIO DE MOVIMIENTO</small></div></div>
      <span className="academy__boardtag">CUADERNO BIOMECÁNICO · {dos(steps.length)} CLAVES</span>
    </div>
    <div className="academy__boardtitle"><p className="academy__eyebrow">LECTURA TÉCNICA · {short}</p><h2>{title}</h2><p>{objective}</p></div>
    <figure className="academy__boardillustration">
      <div className="academy__sheet">
        <p className="academy__sheettitle"><b>{numero ? `${numero}. ` : ''}{nombre}</b><small>{lema}</small></p>
        {lamina?.img === 'pies' ? <Pies /> : lamina?.img === 'pivote' ? <Pivote /> : lamina?.casos ? <Lados {...lamina} /> : lamina?.figuras ? <Numeros figuras={lamina.figuras} /> : lamina ? <Dibujo lamina={lamina} nombre={nombre} /> : <Fotos steps={steps} />}
        {lamina && <Secuencia steps={steps} />}
      </div>
      <figcaption>
        <div className="academy__sheetbox"><h3>Errores comunes</h3><ul>{commonErrors.map(({ error }) => <li key={error}><span aria-hidden="true">✗</span>{error}</li>)}</ul></div>
        <strong>LECTURA VISUAL</strong><span>Observa la postura, la trayectoria y la recuperación. Contrasta cada detalle con los pasos de esta lección.</span>
      </figcaption>
    </figure>
    <div className="academy__boardgrid">
      <section className="academy__boardfocus"><span className="academy__boardsectionno">01 / PRINCIPIO</span><h3>Qué debes entender</h3><p>{idea}</p><div className="academy__boardtest"><strong>PRUEBA DE CONTROL</strong><p>{test}</p></div></section>
      <section className="academy__boardsequence"><div className="academy__boardsectionhead"><span className="academy__boardsectionno">02 / MÉTODO</span><h3>SECUENCIA DE EJECUCIÓN</h3></div>
        <ol className="academy__boardsteps">{steps.map((step, i) => <li key={step.title}><span className="academy__boardstepnum">{dos(i + 1)}</span><div><h4>{step.title}</h4><p>{step.text}</p></div>{i < steps.length - 1 && <span className="academy__boardarrow" aria-hidden="true">↘︎</span>}</li>)}</ol></section>
      <section className="academy__boardchecks"><span className="academy__boardsectionno">03 / AUTOEVALUACIÓN</span><h3>Señales de una buena ejecución</h3><ul>{check.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul></section>
      <section className="academy__boardcoach"><span className="academy__boardsectionno">04 / APUNTE DEL ENTRENADOR</span><h3>Corrige una cosa cada vez</h3><p>{apunte.correction}</p><div className="academy__boardnote"><span>CLAVE</span><p>Calidad de movimiento antes que potencia. Si aparece dolor, detén la práctica.</p></div></section>
    </div>
    <div className="academy__boardfooter"><span>SML ACADEMY · APRENDER · OBSERVAR · CORREGIR</span><span>{title.toLocaleUpperCase('es')}</span></div>
  </section>;
}
