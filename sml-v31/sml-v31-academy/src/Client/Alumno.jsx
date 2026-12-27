import { lazy, Suspense, useState } from 'react';
import { waLink } from '../Data/Content.js';
import { archivo, enlaceLeccion } from '../Academy/archivos.js';
import { LECCIONES, TOTAL } from '../Academy/lecciones.js';
import { useProgreso } from '../Academy/progreso.js';
import { cuando, fechaLarga } from './rutina.js';
import Rutina from './Rutina.jsx';
import Coach from './Coach.jsx';
import En3D, { TECNICAS, tecnicasDe } from './En3D.jsx';

const Ventana3D = lazy(() => import('../Muneco/Ventana3D.jsx'));
const euros = (n) => Number(n).toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 });
const clases = (n) => (n === 1 ? '1 clase' : `${n} clases`);
const Datos = ({ datos }) => <dl>{datos.map(([que, texto]) => <div key={que}><dt>{que}</dt><dd>{texto}</dd></div>)}</dl>;

const CORTOS = { desplazamientos: 'Moverte', 'juego-de-pies': 'Juego de pies' }; // para que el nombre quepa debajo de su miniatura en el móvil

const INFORME = [['Siguiente objetivo', 'siguienteObjetivo'], ['A corregir', 'correcciones'], ['Te salió bien', 'puntosFuertes'], ['Qué trabajamos', 'contenido'], ['Técnicas', 'tecnicas']];
const ANALISIS = [['Siguiente objetivo', 'Siguiente objetivo'], ['Qué he visto', 'Observación'], ['Por qué importa', 'Por qué importa'], ['Qué trabajamos', 'Qué trabajamos'], ['Cómo vas', 'Evolución']];
// Los textos de una clase o de un análisis, en el orden en que le sirven al alumno. Lo que no se rellenó no sale.
const textosDe = (campos, ficha, delante = '') => campos.map(([que, campo]) => [que, String(ficha[delante + campo] || '').trim()]).filter(([, t]) => t);

// Lo que ve el alumno al entrar: primero qué corregir y qué hacer en casa; después, con qué practicarlo; al final, el bono.
// `soloVer`: el entrenador mirando la ficha como la ve su alumno (sin el entrenador IA, que es de cada cuenta). `ejemplo`: con datos de muestra.
export default function Alumno({ client, soloVer = false, ejemplo, alCaducar }) {
  const [enVisor, setEnVisor] = useState(null);
  const [todas, setTodas] = useState(false);
  const progreso = useProgreso(LECCIONES);
  const informes = (client.sessionReports || []).map((r) => ({ ...r, datos: textosDe(INFORME, r) })).filter((r) => r.datos.length);
  const [ultimo, ...anteriores] = informes;
  const [rutina, ...rutinasAntes] = client.rutinas || [];
  const analisis = [...(client.movementAnalysis || [])].sort((a, b) => String(b['Fecha evaluación'] || '').localeCompare(String(a['Fecha evaluación'] || '')))
    .map((a) => ({ id: a.id, fecha: a['Fecha evaluación'], disciplina: a.Disciplina, datos: textosDe(ANALISIS, a, 'Texto cliente — ') })).filter((a) => a.datos.length);
  const { contratadas = 0, realizadas = 0, restantes = 0 } = client.clases || {};
  const plan = client.plan || {}, pago = client.pago || {};
  const nombre = String(client.nombre || '').trim().split(/\s+/)[0];
  // Lo primero que se lee: la última clase o, si no hay, el último análisis. Quien acaba de llegar empieza por la guardia.
  const guardia = TECNICAS.find((l) => l.id === 'guardia');
  const deEsto = (ceja, { fecha, datos: [[que, texto], ...resto] }) => ({ ceja: [ceja, fechaLarga(fecha)], titulo: que === 'Siguiente objetivo' ? 'Tu siguiente objetivo' : que, objetivo: texto, textos: [texto, ...resto.map(([, t]) => t)], datos: resto.filter(([q]) => q !== 'Técnicas') });
  const foco = ultimo ? deEsto('Tu última clase', ultimo) : analisis.length ? deEsto('Análisis de tu técnica', analisis[0])
    : !rutina && { ceja: ['Para empezar'], titulo: 'Lo primero, la guardia', objetivo: guardia.key, textos: ['guardia'], datos: [['Después de cada clase', 'Te dejo aquí qué hemos trabajado, qué corregir y tu siguiente objetivo.'], ['Para casa', 'Cuando te prepare una rutina, la verás aquí y podrás ir marcando lo hecho.'], ['Tu bono', 'Las clases que llevas y las que te quedan.']] };
  const historia = ultimo ? analisis : analisis.slice(1);
  const wa = (texto) => waLink(`Hola${nombre ? `, soy ${client.nombre.trim()}` : ''}. ${texto}`);
  const reservar = wa('¿Qué hueco tienes para mi próxima clase?');

  // Cuántas clases habéis dedicado a cada técnica, según los informes. Las ya trabajadas van delante.
  const veces = {}; for (const r of informes) for (const l of tecnicasDe(r.tecnicas, r.contenido)) veces[l.id] = (veces[l.id] || 0) + 1;
  const enOrden = [...TECNICAS].sort((a, b) => (veces[b.id] || 0) - (veces[a.id] || 0));
  const sigue = LECCIONES.find((l) => l.dia && !progreso.completadas.includes(l.clave));
  const vistas = LECCIONES.filter((l) => l.numero && progreso.completadas.includes(l.clave)).length;

  return <main className="ms-alumno" tabIndex={-1}>
    <header className="ms-hola">
      <h1>Hola{nombre && <>, <span>{nombre}</span></>}</h1>
      <p>{restantes > 0 ? `Te ${restantes === 1 ? 'queda' : 'quedan'} ${clases(restantes)} de tu bono.` : contratadas > 0 ? `Has hecho las ${clases(contratadas)} de tu bono.` : 'Aquí tienes lo que trabajamos en clase y con qué practicarlo en casa.'}</p>
      <a className="ac-boton es-suave" href={reservar} target="_blank" rel="noopener noreferrer">Reservar mi próxima clase<span className="ac-oculto"> por WhatsApp</span></a>
    </header>

    {foco && <section className="ms-foco">
      <div>
        <p className="ac-ceja">{foco.ceja.filter(Boolean).join(' · ')}</p>
        <h2>{foco.titulo}</h2>
        <p className="ms-objetivo">{foco.objetivo}</p>
        <En3D textos={foco.textos} abrir={setEnVisor} />
      </div>
      <Datos datos={foco.datos} />
    </section>}

    {rutina && <section className="ms-semana">
      <p className="ac-ceja">{cuando(rutina).fechas || 'Para casa'}</p>
      <h2>{cuando(rutina).titulo}</h2>
      <Rutina key={rutina.id} rutina={rutina} abrir={setEnVisor} />
      {rutinasAntes.length > 0 && <details className="ac-porque"><summary>Rutinas anteriores ({rutinasAntes.length})</summary>{rutinasAntes.map((r) => <Rutina key={r.id} rutina={r} abrir={setEnVisor} />)}</details>}
    </section>}

    <section className="ms-tecnicas">
      <h2>Las técnicas, en 3D</h2>
      <p>Toca una y gírala. Ves cada paso, el fallo típico y cómo se corrige.{Object.keys(veces).length > 0 && ' Delante están las que ya hemos trabajado en clase.'}</p>
      <ul className={todas ? 'es-todas' : undefined}>{enOrden.map((l) => <li key={l.id}><button type="button" onClick={() => setEnVisor(l)}>
        <img src={archivo(`muneco-${l.id}.webp`)} alt="" width="336" height="420" loading="lazy" />
        <strong>{CORTOS[l.id] || l.nombre}</strong>{veces[l.id] > 0 && <small>{clases(veces[l.id])}</small>}
      </button></li>)}</ul>
      <button type="button" className="ac-boton es-suave ms-todas" aria-expanded={todas} onClick={() => setTodas(!todas)}>{todas ? 'Ver menos' : `Ver las ${TECNICAS.length}`}</button>
      {!soloVer && sigue && <a className="ac-seguir" href={enlaceLeccion(sigue)}>
        <img src={archivo(sigue.tipo ? `${sigue.steps[0].clip}.webp` : `mini-${sigue.id}.webp`)} alt="" width="240" height="300" loading="lazy" />
        <span><small>{vistas ? `El curso: ${vistas} de ${TOTAL} lecciones hechas` : 'El curso, para practicar en casa'}</small><strong>{sigue.nombre}</strong><span>{sigue.short}</span></span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" /></svg>
      </a>}
    </section>

    {!soloVer && <Coach disciplina={ultimo?.disciplina} nivel={rutina?.nivel} abrir={setEnVisor} alCaducar={alCaducar} ejemplo={ejemplo} />}

    {(anteriores.length > 0 || historia.length > 0) && <section className="ms-historia">
      <h2>Tu historia</h2>
      <div>
        {historia.map((a, i) => <details key={a.id} className="ac-porque" open={i === 0}><summary><span><strong>Análisis de tu técnica</strong>{[fechaLarga(a.fecha), a.disciplina].filter(Boolean).join(' · ')}</span></summary><Datos datos={a.datos} /></details>)}
        {anteriores.map((r) => <details key={r.id} className="ac-porque"><summary><span><strong>Clase del {fechaLarga(r.fecha) || 'día sin fecha'}</strong>{[r.disciplina, r.duracionMinutos && `${r.duracionMinutos} min`, r.siguienteObjetivo].filter(Boolean).join(' · ')}</span></summary><Datos datos={r.datos} /></details>)}
      </div>
    </section>}

    <section className="ms-bono">
      {contratadas > 0 || plan.tipo ? <div>
        <h2>Tu bono</h2>
        {contratadas > 0 && <><div className="ms-huecos" aria-hidden="true">{contratadas <= 24 ? Array.from({ length: contratadas }, (_, i) => <i key={i} className={i < realizadas ? 'es-hecho' : undefined} />) : <i className="es-hecho" style={{ flexGrow: realizadas }} />}{contratadas > 24 && <i style={{ flexGrow: Math.max(0, contratadas - realizadas) }} />}</div>
          <p><strong>{realizadas} de {clases(contratadas)}</strong></p></>}
        <p>{[plan.tipo, plan.frecuencia, plan.precio != null && euros(plan.precio)].filter(Boolean).join(' · ')}</p>
        {Number(pago.importePendiente) > 0 ? <p>Pendiente de pago: {euros(pago.importePendiente)}</p> : pago.estado && <p>{/pend/i.test(pago.estado) ? 'Pago pendiente' : pago.estado}</p>}
      </div> : <div><h2>¿Necesitas algo?</h2><p>Escríbeme y te contesto yo.</p></div>}
      <a className="ac-boton" href={wa('Te escribo por esto: ')} target="_blank" rel="noopener noreferrer">Escríbeme por WhatsApp</a>
    </section>

    {enVisor && <Suspense fallback={null}><Ventana3D key={enVisor.id} leccion={enVisor} enlace={enlaceLeccion(enVisor)} alCerrar={() => setEnVisor(null)} /></Suspense>}
  </main>;
}
