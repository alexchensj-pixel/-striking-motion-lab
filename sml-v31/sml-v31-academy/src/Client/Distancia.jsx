import { useEffect, useState } from 'react';
import { waLink } from '../Data/Content.js';
import { LECCIONES } from '../Academy/lecciones.js';
import { useProgreso } from '../Academy/progreso.js';
import Clase from './clase/Clase.jsx';
import { FALLOS } from './clase/fallos.js';
import Entrenador from './entrenador/Entrenador.jsx';
import Entrenos from './entrenador/Entrenos.jsx';
import Fuerza from './entrenador/Fuerza.jsx';
import Juntos from './entrenador/Juntos.jsx';
import { despierta } from './entrenador/voz.js';
import LearnerExperience from './LearnerExperience.jsx';
import Manuales from './Manuales.jsx';
import { Aprender, Parte, Pestanas, useLugar } from './lugar.jsx';
import ReservaClase from './ReservaClase.jsx';
import { GRABA, puntoDePartida, semanas, siguientePaso, ULTIMA } from './semana.js';
import useEntreno from './useEntreno.js';

const LUEGO = 'sml-distancia-luego'; // lo que ha dejado para otro momento: se queda en su dispositivo
const SIN_CURSO = {};
const lee = () => { try { const x = JSON.parse(window.localStorage.getItem(LUEGO)); return Array.isArray(x) ? x : []; } catch { return []; } };
const enMedio = (t) => t.charAt(0).toLocaleLowerCase('es') + t.slice(1);
const nombre = (p) => (p.tipo === 'manoplas' ? 'Entrénalo con las manoplas' : p.tipo === 'video' ? 'Grábate y corrige' : p.leccion.nombre);
const detalle = (p) => (p.tipo === 'manoplas' ? 'Ocho rondas, unos 8 minutos, solo con lo que ya sabes.' : p.tipo === 'video' ? `Graba ${GRABA[p.n]}. La web te dice qué corregir primero.` : p.tipo === 'entreno' ? 'Todo lo de la semana, junto.' : '');

// Mi SML de quien aprende a distancia, sin ficha de alumno. Cada semana, lo mismo: aprende la lección, la entrena con las manoplas, se graba y corrige.
// `ejemplo`: en las vistas previas, para probarlo sin cuenta; lo que hace se queda en ese dispositivo.
// `soloVer`: el entrenador, viéndolo como su alumno. No se guarda nada.
export default function Distancia({ client, ejemplo = false, soloVer = false, onSessionEnded }) {
  const { ver, lesson, ir } = useLugar(), progreso = useProgreso(LECCIONES, soloVer ? SIN_CURSO : null), { completadas } = progreso;
  const { entreno, apunta, borra, sinGuardar, reintenta } = useEntreno(client.entreno, { guarda: !ejemplo && !soloVer, dispositivo: ejemplo ? 'sml-ejemplo-distancia' : undefined, alCaducar: onSessionEnded });
  const [saltados, setSaltados] = useState(lee), [mira, setMira] = useState(null), [pide, setPide] = useState(null), [reserva, setReserva] = useState(0), [grabo, setGrabo] = useState(null);
  useEffect(() => { if (soloVer) return; try { window.localStorage.setItem(LUEGO, JSON.stringify(saltados)); } catch { /* sin sitio donde guardarlo */ } }, [saltados, soloVer]);

  const todas = semanas({ completadas, entreno, saltados }), toca = siguientePaso(todas), va = toca ? toca.semana : ULTIMA, semana = todas[(mira || va) - 1], empezado = completadas.length > 0;
  const total = todas.reduce((n, s) => n + s.pasos.length, 0), hechos = todas.reduce((n, s) => n + s.hechos, 0), pct = Math.round((hechos / total) * 100);
  const enVideo = entreno.clases[0]?.primero, // Qué vídeo toca: el de esta semana el día 3; antes, otra vez el de la anterior. En la primera, su punto de partida.
    deCual = grabo ?? (!toca ? ULTIMA : toca.dia === 3 || toca.tipo === 'video' ? va : va - 1);
  const alCurso = (l) => ir('aprender', { lesson: l?.title });
  // La voz se pide con el dedo en el botón: después, el iPhone ya no deja. La sala se abre encima, sin salir de la semana.
  const entrena = (fallo) => { despierta('Prepárate.'); setPide({ fallo }); };
  const abre = (p) => { if (p.tipo === 'manoplas') { despierta('Prepárate.'); setPide({ semana: p.n }); } else if (p.tipo === 'video') { setGrabo(p.n); document.getElementById('msml-clase')?.scrollIntoView({ block: 'start' }); } else alCurso(p.leccion); };
  const queda = (l) => { // al acabar las lecciones de un día, lo que le falta ese día
    const dia = todas.find((s) => s.dias.flat().some((p) => p.leccion === l))?.dias.find((d) => d.some((p) => p.leccion === l)), p = dia?.find((x) => !x.leccion && !x.hecho && !x.saltado);
    return p ? ['Ahora, a practicarlo', p.tipo === 'manoplas' ? 'Ponte con las manoplas: 8 minutos con lo que acabas de aprender. Está en Mi semana.' : `Graba ${GRABA[p.n]} y mira qué corregir. Está en Mi semana.`] : null;
  };

  return <div className="msml__data" id="msml-partes" aria-label="Aprender a distancia">
    <Pestanas primera="Mi semana" ver={ver} ir={ir} />
    {sinGuardar && <div className="msml__note" role="alert">No se ha podido guardar lo último que has hecho.<button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={reintenta}>Volver a guardar</button></div>}
    <Parte si={!ver}>
      <div className="msml__client-hero"><div>
        <span className="msml__eyebrow">{toca ? `SEMANA ${va} DE ${ULTIMA} · DÍA ${toca.dia}` : 'LAS 5 SEMANAS, HECHAS'}</span>
        <h2>{toca ? todas[va - 1].titulo : 'Mira de dónde vienes'}</h2>
        <p>{toca ? <>Al acabar la semana: {enMedio(todas[va - 1].alAcabar)}</> : 'Pon tu primer vídeo al lado del último. Y sigue entrenando: tienes 30 combos con las manoplas.'}</p>
        <div className="msml__hero-actions">{toca ? <button type="button" className="msml__btn msml__refresh" onClick={() => abre(toca)}>{empezado || hechos ? 'Seguir' : 'Empezar'}: {nombre(toca)} →</button>
          : <><button type="button" className="msml__btn msml__refresh" onClick={() => document.getElementById('msml-clase')?.scrollIntoView({ block: 'start' })}>Comparar mis vídeos ↓</button><button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => ir('entrenar')}>Seguir entrenando →</button></>}</div>
      </div><span className="msml__hero-emblem" aria-hidden="true">SML<span>+</span></span></div>

      <section className="msml__student-focus" aria-label="Tu progreso">
        <div className="msml__student-focus-head"><div><span className="msml__eyebrow">TU ENTRENAMIENTO</span><h3>{enVideo ? FALLOS[enVideo].titulo : hechos ? 'Progreso y continuidad' : 'Así funciona'}</h3><p>{enVideo ? FALLOS[enVideo].haz : hechos ? 'Tres días por semana, unos 20 minutos. Si una semana no puedes, no pasa nada: sigues donde lo dejaste.' : 'Aprendes la lección, la entrenas con las manoplas, te grabas y la web te dice qué corregir primero. Tres días por semana, unos 20 minutos. No necesitas material.'}</p></div><span className="msml__student-focus-value">{pct}%</span></div>
        <div className="msml__student-progress" role="progressbar" aria-label="Pasos hechos del curso" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechos}><span style={{ width: `${pct}%` }} /></div>
        <small>{hechos} de {total} pasos hechos</small>
        {enVideo && <div className="msml__hero-actions"><button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => entrena(enVideo)}>Corregirlo con las manoplas</button><button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => alCurso(LECCIONES.find((l) => l.id === FALLOS[enVideo].leccion))}>Ver su lección</button></div>}
      </section>

      {!empezado && !puntoDePartida(entreno) && !saltados.includes('partida') && <section className="msml__section msml__partida" aria-labelledby="msml-partida-title">
        <div className="msml__section-heading"><div><span className="msml__eyebrow">ANTES DE EMPEZAR, SI QUIERES</span><h2 id="msml-partida-title">Tu punto de partida</h2></div></div>
        <p className="msml__clase-idea">Graba {GRABA[0]}, y guarda el vídeo. No tiene que salirte bien: en la semana 5 lo pondrás al lado del último.</p>
        <div className="msml__clase-botones"><button type="button" className="msml__btn msml__btn--ghost" onClick={() => document.getElementById('msml-clase')?.scrollIntoView({ block: 'start' })}>Ya lo tengo: analizarlo ↓</button><button type="button" className="msml__quita" onClick={() => setSaltados([...saltados, 'partida'])}>Ahora no</button></div>
      </section>}

      <section className="msml__section" aria-labelledby="msml-semana-title">
        <div className="msml__section-heading"><div><span className="msml__eyebrow">TU PLAN</span><h2 id="msml-semana-title">Semana {semana.n}: {enMedio(semana.titulo)}</h2></div><span className="msml__count">{semana.hechos} de {semana.pasos.length}</span></div>
        <div className="msml__niveles" role="group" aria-label="Elige la semana">{todas.map((s) => <button key={s.n} type="button" aria-pressed={s === semana} aria-label={`Semana ${s.n}${s.hechos === s.pasos.length ? ', hecha' : ''}`} onClick={() => setMira(s.n)}>{s.hechos === s.pasos.length ? '✓ ' : ''}{s.n}</button>)}</div>
        <p className="msml__clase-idea">{semana.idea}</p>
        {semana.dias.map((dia, i) => <div className="msml__dia" key={i}><h3 className="msml__eyebrow">DÍA {i + 1}</h3><ul className="msml__pasos">{dia.map((p) => { const suTurno = toca && p.id === toca.id && semana.n === toca.semana; return <li key={p.id} className={p.hecho ? 'is-hecho' : suTurno ? 'is-ahora' : undefined}>
          <button type="button" onClick={() => abre(p)}><b aria-hidden="true">{p.hecho ? '✓' : ''}</b><span><strong>{nombre(p)}</strong>{detalle(p) && <small>{detalle(p)}</small>}</span><em>{p.hecho ? 'Hecho' : suTurno ? 'Te toca' : p.saltado ? 'Para luego' : 'Abrir'}</em></button>
          {suTurno && !p.leccion && <button type="button" className="msml__quita" onClick={() => setSaltados([...saltados, p.id])}>Ahora no puedo: dejarlo para luego</button>}
        </li>; })}</ul></div>)}
      </section>

      <Clase clases={entreno.clases} graba={GRABA[deCual]} alGuardar={(clase) => { apunta({ clase: { ...clase, semana: entreno.clases.find((c) => c.fecha === clase.fecha)?.semana ?? deCual } }); setGrabo(null); }} alBorrar={borra} alEntrenar={entrena} alLeccion={alCurso} />

      {reserva > 0 ? <ReservaClase nombre="" conClases={false} veces={reserva} prueba={ejemplo ? 'Es un ejemplo: no se ha reservado nada.' : soloVer ? 'Lo ves como tu alumno: no se ha reservado nada.' : ''} alCerrar={() => setReserva(0)} />
        : <section className="msml__section" aria-labelledby="msml-venir-title">
          <div className="msml__section-heading"><div><span className="msml__eyebrow">SI PUEDES VENIR A MADRID</span><h2 id="msml-venir-title">Un día, en persona</h2></div></div>
          <p className="msml__clase-idea">Aquí te corrige la web. En clase te corrijo yo. Si te cuadra un día, sigues con esta misma cuenta y no pierdes nada de lo que llevas.</p>
          <button type="button" className="msml__btn msml__btn--ghost msml__refresh" onClick={() => setReserva(1)}>Ver días y horas</button>
        </section>}
      {!ejemplo && <p className="msml__clase-nota">{client.confirmado === false && 'Tu correo está sin confirmar: abre el mensaje que te llegó al crear la cuenta. '}¿Ya entrenas conmigo y no ves tus clases? <a href={waLink('Hola, entreno contigo y en Mi SML no veo mi ficha.')} target="_blank" rel="noopener noreferrer">Escríbeme y uno tu ficha ↗︎</a></p>}
    </Parte>
    <Aprender si={ver === 'aprender'} progreso={progreso} lesson={lesson} ir={alCurso} alCerrarDia={() => ir('')} queda={queda} />
    {client.manuales && <Parte si={ver === 'aprender' && !lesson}><Manuales ejemplo={ejemplo} /></Parte>}
    <Parte si={ver === 'entrenar'}>
      <Entrenos pide={pide}
        manoplas={<Entrenador entreno={entreno} pide={pide} semana={toca ? va : 0} distancia alEntrenar={apunta} alGrabar={() => ir('', { a: 'msml-clase' })} />}
        video={<><Juntos abiertas={(l) => !toca || completadas.includes(l.clave)} alLeccion={alCurso} /><Fuerza alLeccion={alCurso} /></>}
        preguntar={!soloVer && <LearnerExperience nivel="Principiante" enVideo={Boolean(enVideo)} ejemplo={ejemplo ? [] : undefined} completadas={completadas} alLeccion={alCurso} onSessionEnded={onSessionEnded} />} />
    </Parte>
  </div>;
}
