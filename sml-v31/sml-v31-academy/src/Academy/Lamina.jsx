import { archivo } from './archivos.js';

// Dibujo de la técnica con los detalles que importan, cada uno con el número de su paso.
const PIE = 'M3 10c5-4 17-2 20 6 2 7-3 13-5 20-1 6 0 11-1 15-2 6-10 6-12 0s0-11-1-17S-1 17 3 10z';
const DEDOS = [[5, 3, 4], [12, 1.5, 2.6], [17, 3, 2.3], [21, 6, 2.1], [24, 10, 1.9]];
// Pie visto desde arriba, con el centro en (x, y). `izq` lo refleja; `giro` en grados.
const Pie = ({ x, y, izq, giro, antes }) => <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${izq ? -1 : 1} 1) translate(-12 -28)`} className={antes ? 'ac-pie-antes' : 'ac-pie-ahora'}>
  <path d={PIE} />{DEDOS.map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} />)}
</g>;

// Guardia vista desde arriba: el pie izquierdo delante y el derecho detrás, hacia fuera.
const IZQ = { x: 58, y: 62, izq: true, giro: -6 }; const DER = { x: 104, y: 112, giro: 38 };
const HACIA = [
  { nombre: 'Hacia delante', d: [0, -30], primero: 'izq' }, { nombre: 'Hacia atrás', d: [0, 30], primero: 'der' },
  { nombre: 'A la izquierda', d: [-34, 0], primero: 'izq' }, { nombre: 'A la derecha', d: [34, 0], primero: 'der' },
];
const Pies = () => <figure className="ac-lamina ac-pies">
  <div>{HACIA.map(({ nombre, d: [dx, dy], primero }) => <div key={nombre}><p>{nombre}</p>
    <svg viewBox="0 0 160 180" role="img" aria-label={`${nombre}: primero se mueve el pie ${primero === 'izq' ? 'de delante' : 'de atrás'} y después el otro`}>
      {[[IZQ, 'izq'], [DER, 'der']].map(([p, id]) => {
        const a = { ...p, x: p.x - dx / 2, y: p.y - dy / 2 }; const b = { ...p, x: p.x + dx / 2, y: p.y + dy / 2 };
        const [ux, uy] = [Math.sign(dx), Math.sign(dy)]; const fuera = id === 'izq' ? -1 : 1;
        const [fx, fy] = dx ? [p.x, p.y + (id === 'izq' ? -40 : 42)] : [p.x + fuera * 26, p.y];
        return <g key={id}><Pie {...a} antes /><Pie {...b} />
          <path className="ac-flecha" d={`M${fx - ux * 15} ${fy - uy * 15}L${fx + ux * 15} ${fy + uy * 15}m${-ux * 7 - uy * 6} ${-uy * 7 - ux * 6}l${ux * 7 + uy * 6} ${uy * 7 + ux * 6}l${-ux * 7 + uy * 6} ${-uy * 7 + ux * 6}`} />
          <circle className="ac-orden" cx={fx - ux * 24} cy={fy - uy * 24} r="8.5" /><text x={fx - ux * 24} y={fy - uy * 24 + 4}>{primero === id ? 1 : 2}</text></g>;
      })}
    </svg></div>)}</div>
  <figcaption>Con el pie izquierdo delante. Si llevas el derecho, es lo mismo visto en un espejo.</figcaption>
</figure>;

// Pivote: se gira sobre la punta del pie de delante y el de atrás dibuja un arco. Un cuarto de vuelta.
const EJE = [58, 40];
const Pivote = () => <figure className="ac-lamina ac-pies es-pivote">
  <svg viewBox="-42 4 184 178" role="img" aria-label="El pie de delante gira sobre la punta y el de atrás dibuja un arco por detrás hasta quedar otra vez en guardia">
    <g><Pie {...IZQ} antes /><Pie {...DER} antes /></g>
    <g transform={`rotate(90 ${EJE.join(' ')})`}><Pie {...IZQ} /><Pie {...DER} /></g>
    <path className="ac-flecha" d="M97 144A113 113 0 0 1 14 144m10-5l-10 5 6 9" />
    <circle className="ac-orden" cx="90" cy="22" r="8.5" /><text x="90" y="26">1</text>
    <circle className="ac-orden" cx="56" cy="170" r="8.5" /><text x="56" y="174">2</text>
  </svg>
  <ol><li><b>1</b>Gira sobre la punta</li><li><b>2</b>El de atrás, en arco</li></ol>
  <figcaption>La línea de puntos es dónde estabas. Con el pie derecho delante, es lo mismo visto en un espejo.</figcaption>
</figure>;

const Numeros = ({ figuras }) => <figure className="ac-lamina ac-numeros"><ol>{figuras.map(({ n, img, t, mano }) => <li key={n}>
  <img src={archivo(`lamina-${img}.webp`)} alt="" width="1200" height="900" loading="lazy" /><b>{n}</b><strong>{t}</strong><span>{mano}</span>
</li>)}</ol></figure>;

// Línea suave que pasa por los puntos en orden (la «cadena» del golpe).
const curva = (p) => p.reduce((d, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [a, b, c] = [p[i - 2] || p[i - 1], p[i - 1], p[i + 1] || p[i]];
  return `${d}C${b[0] + (x - a[0]) / 6} ${b[1] + (y - a[1]) / 6} ${x - (c[0] - b[0]) / 6} ${y - (c[1] - b[1]) / 6} ${x} ${y}`;
}, '');

// «80-90 %» no se parte en dos líneas.
const sinPartir = (texto) => texto.split(/(\d+-\d+\s%)/).map((trozo, i) => (i % 2 ? <i key={trozo} className="ac-junto">{trozo}</i> : trozo));

// Los rótulos van escritos en el dibujo. En pantallas muy estrechas quedan solo los números y los textos pasan a una lista debajo.
export default function Lamina({ lamina, nombre }) {
  if (lamina.img === 'pies') return <Pies />;
  if (lamina.img === 'pivote') return <Pivote />;
  if (lamina.figuras) return <Numeros figuras={lamina.figuras} />;
  const e = (y) => y * 0.75; // el dibujo es 4:3
  return <figure className="ac-lamina">
    <img src={archivo(`lamina-${lamina.img}.webp`)} alt={`Dibujo de ${nombre.toLocaleLowerCase('es')}`} width="1200" height="900" loading="lazy" />
    <svg viewBox="0 0 100 75" aria-hidden="true">
      {lamina.cadena && <path className="ac-cadena" d={curva(lamina.marcas.map((m) => [m.a[0], e(m.a[1])]))} />}
      {lamina.marcas.map((m) => <g key={m.n}><line x1={m.x} y1={e(m.y)} x2={m.a[0]} y2={e(m.a[1])} /><circle cx={m.a[0]} cy={e(m.a[1])} r=".75" /></g>)}
    </svg>
    <ul>{lamina.marcas.map((m) => { const izq = m.x < 50; return <li key={m.n} className={izq ? 'es-izq' : undefined} style={{ top: `${m.y}%`, [izq ? 'right' : 'left']: `${izq ? 100 - m.x : m.x}%`, width: `${izq ? m.x : 100 - m.x}%` }}><b>{m.n}</b><span>{sinPartir(m.t)}</span></li>; })}</ul>
    <ol>{lamina.marcas.map((m) => <li key={m.n}><b>{m.n}</b><span>{sinPartir(m.t)}</span></li>)}</ol>
  </figure>;
}
