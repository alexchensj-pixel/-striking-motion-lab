import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCrono } from '../../Academy/crono.js';
import foto from '../../Assets/Clase/entrenador.webp';
import { combo, PIEZA } from './combos.js';
import { CABEZA } from './guion.js';
import { ETAPAS, motor, muestra, NOMBRE, PISTA } from './motor.js';
import { apuntes, DESCANSO, minutos, titulo, TRABAJO } from './sesion.js';
import { calla, callate, canta, contexto, despierta, di, golpe } from './voz.js';

const ahora = () => performance.now() / 1000;
const REVES = { esd: 'esi', esi: 'esd' };
// Cómo se llama cada ficha. Para un zurdo todo va del otro lado.
export const ficha = (x, zurdo) => (!zurdo ? PIEZA[x].n : x === 'mld' ? '← media luna' : PIEZA[REVES[x] || x].n);
export const enFila = (piezas, zurdo) => piezas.map((x) => ficha(x, zurdo).replace(/ /g, '\u00a0')).join('\u00a0· '); // ningún renglón empieza por el punto
const MIRALO = 'Míralo primero. Luego te toca a ti.';
const clave = (c) => c.p.find((x) => c.de && !combo(c.de).p.includes(x)) || c.p[0]; // lo que este combo añade al anterior
const conQue = (x, zurdo) => { const p = PIEZA[x]; if (!p?.lado || p.clase === 'defensa') return ''; return `${p.clase === 'pierna' ? 'pierna' : 'mano'} ${(p.lado === 'I') !== zurdo ? 'izquierda' : 'derecha'}`; };
// El tamaño sale de cuántas letras hay que meter en la fila: un combo largo también cabe entero.
const Fichas = ({ piezas, zurdo, hay = piezas.length, encendidas = 0, oculto }) => <div className="msml__fichas" style={{ '--n': piezas.length, '--letras': piezas.reduce((n, x) => n + Math.max(2.3, ficha(x, zurdo).length), 0) }} aria-hidden="true">{piezas.map((x, i) => (oculto && i >= encendidas ? null : <span key={i} className={i < encendidas ? 'is-ya' : i >= hay ? 'is-luego' : undefined}>{ficha(x, zurdo)}</span>))}</div>;

// Lo que se dice en el descanso: qué viene ahora. Así, al empezar la ronda, ya se sabe.
function presenta(r, anterior) {
  if (r.modo === 'sorpresa') return 'La última, sin avisar. Mira lo que te pongo y responde.';
  const { p, nuevo } = combo(r.ids[0]); if (anterior && anterior.que === r.que && anterior.ids[0] === r.ids[0]) return r.modo === 'rapido' ? 'Ahora, lo mismo más rápido.' : 'Ahora, lo mismo, seguido.';
  if (r.fallo) return anterior?.fallo ? `Ahora con ${canta(p)}.` : `Ahora, tu corrección. ${r.aviso}`;
  return `${r.que === 'Combo nuevo' ? 'Ahora, el combo nuevo' : 'Ahora, repaso'}: ${canta(p)}. ${r.que === 'Combo nuevo' ? `${nuevo}.` : ''}`;
}

// La sala: el entrenador a pantalla completa. `rondas`: lo que toca (sesion.js). `alApuntar(…)`: lo que ha hecho, al acabar o al salir. `luego` y `sesiones`: qué combo tocará la próxima vez y cuántas lleva.
export default function Sala({ rondas, fallo, zurdo, callado, alCallar, alCerrar, alApuntar, alGrabar, luego, sesiones }) {
  const marco = useRef(null), caja = useRef(null), dibuja = useRef(null), queda = useRef(Infinity), ultima = useRef(0), hechas = useRef(new Set()), apuntado = useRef(false);
  const [e, setE] = useState(null), [listo, setListo] = useState(false), [ver, setVer] = useState(false), [pausa, setPausa] = useState(false), [deLado, setDeLado] = useState(false), [cambia, setCambia] = useState(false);
  const m = useRef(null), demo = useRef(null); m.current ||= motor({ di, golpe, alCambiar: setE });
  const crono = useCrono({ rondas: rondas.length, trabajo: TRABAJO, descanso: DESCANSO, preparacion: ver ? 13 : fallo ? 8 : 5, contexto, mudo: callado, alTerminar: () => { hechas.current.add(rondas.length); apunta(); setTimeout(() => di('Hecho. Buen trabajo.'), 700); } });
  const { fase, ronda: n, activo } = crono, ronda = rondas[n - 1], viene = rondas[n], r = fase === 'descanso' && viene ? viene : ronda;
  // Mientras espera su turno ve el combo de lado, con los dos. Dos segundos antes, el entrenador vuelve a ponerse delante.
  const espera = !pausa && (fase === 'preparate' || fase === 'descanso'), ensena = espera && ver && r.modo !== 'sorpresa', mira = ensena && crono.queda > 2 ? r : null, mirando = useRef(null); mirando.current = mira;

  function apunta() {
    if (apuntado.current) return; const hecho = apuntes(rondas, hechas.current); if (hecho) { apuntado.current = true; alApuntar(hecho); }
  }
  const cierra = useRef(null); cierra.current = () => { callate(); apunta(); alCerrar(); };

  // De lado, lo que ocupan los textos: el nombre del golpe, arriba (o a la izquierda, con el móvil tumbado), y la frase, abajo.
  const hueco = () => { const f = caja.current.parentElement, c = f.querySelector('.msml__sala-combo'), voz = f.querySelector('.msml__sala-voz'), tumbado = c.offsetWidth < f.clientWidth / 2; return { arriba: tumbado ? 66 : c.offsetTop + c.offsetHeight + 4, izquierda: tumbado ? c.offsetLeft + c.offsetWidth : 0, abajo: voz ? f.clientHeight - voz.offsetTop + 8 : 14 }; };
  // Cuánto hay que bajar al entrenador para que el nombre del golpe no le tape la cara: depende de lo alta que sea la pantalla.
  const mide = () => { if (!caja.current) return 0; const f = caja.current.parentElement, c = f.querySelector('.msml__sala-combo'), px = c.offsetWidth < f.clientWidth / 2 ? 0 : Math.max(0, Math.round(c.offsetTop + c.offsetHeight - f.clientHeight * CABEZA)); caja.current.style.setProperty('--baja', `${px}px`); return px; };

  // El 3D. Mientras llega, o si este móvil no puede, se ve su foto y la sesión funciona igual.
  useEffect(() => {
    let vivo = true, mio = null; const lienzo = document.createElement('canvas'); caja.current.append(lienzo); const espera = setTimeout(() => setListo(true), 9000); mide(); window.addEventListener('resize', mide);
    import('./manoplas.js').then((x) => x.montaEntrenador(lienzo, { zurdo, baja: mide, hueco })).then((d) => { if (!vivo) { d.suelta(); return; } mio = dibuja.current = d; setVer(true); setListo(true); }).catch(() => { if (vivo) setListo(true); });
    return () => { vivo = false; clearTimeout(espera); window.removeEventListener('resize', mide); dibuja.current = null; mio?.suelta(); lienzo.remove(); };
  }, [zurdo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let id; const gira = () => { id = requestAnimationFrame(gira); if (demo.current) dibuja.current?.pinta(...demo.current(ahora())); else { const p = m.current.en(ahora(), queda.current); dibuja.current?.pinta(p); } }; gira(); return () => cancelAnimationFrame(id); }, []);
  useEffect(() => { if (listo && fase === 'listo') crono.alternar(); }, [listo]); // eslint-disable-line react-hooks/exhaustive-deps
  queda.current = fase === 'trabajo' ? crono.queda : Infinity;

  // De una vista a otra, con un fundido.
  useEffect(() => {
    if (!mira && !demo.current) return undefined; setCambia(true);
    const alMarcar = (x) => { if (mirando.current === mira) setE(x); }; // en cuanto le toca a él, las fichas son de su ronda
    const id = setTimeout(() => { if (mira) m.current.quieto(mira); demo.current = mira && dibuja.current ? muestra(mira, dibuja.current.combina, alMarcar) : null; setDeLado(!!demo.current); setCambia(false); }, 190); return () => clearTimeout(id);
  }, [mira]);

  // Qué hace en cada momento de la sesión.
  useEffect(() => {
    if (fase === 'trabajo' && activo) { if (ultima.current === n) m.current.sigue(ahora(), crono.queda); else { ultima.current = n; m.current.empieza(ronda, ahora(), !callado); } return undefined; }
    m.current.para(fase === 'descanso' ? viene : fase === 'preparate' ? ronda : null); if (fase === 'descanso' && activo) hechas.current.add(n);
    const texto = !activo ? '' : fase === 'preparate' ? (fallo ? ronda.aviso : ver ? MIRALO : '') : fase === 'descanso' && viene ? `Descansa. ${presenta(viene, ronda)}` : ''; if (!texto) { if (!activo && fase !== 'hecho') callate(); return undefined; }
    const id = setTimeout(() => di(texto), fase === 'preparate' ? 1300 : 900); return () => clearTimeout(id);
  }, [fase, n, activo]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pantalla completa de verdad: la página de debajo no se mueve, «atrás» cierra la sala y, si se va a otra cosa, se para sola.
  const para = () => { if (activo) crono.alternar(); setPausa(true); }, vuelve = () => { despierta(); setPausa(false); if (!activo && fase !== 'listo') crono.alternar(); }; const teclas = useRef(null); teclas.current = { para, vuelve, pausa, fase };
  useEffect(() => {
    const raiz = document.documentElement, antes = raiz.style.overflow, foco = document.activeElement, debajo = document.getElementById('root'); raiz.style.overflow = 'hidden'; if (debajo) debajo.inert = true; marco.current.focus(); window.history.pushState({ ...window.history.state, sala: true }, '');
    const alVolver = () => cierra.current(), alIrse = () => { if (document.hidden && !['listo', 'hecho'].includes(teclas.current.fase)) teclas.current.para(); };
    const alPulsar = (ev) => { const { fase: f, pausa: p } = teclas.current; if (f === 'hecho' || f === 'listo') { if (ev.key === 'Escape') sal(); return; } if (ev.key === 'Escape') { ev.preventDefault(); if (p) teclas.current.vuelve(); else teclas.current.para(); } if (ev.key === ' ' && !ev.target.closest('button')) { ev.preventDefault(); if (p) teclas.current.vuelve(); else teclas.current.para(); } };
    window.addEventListener('popstate', alVolver); document.addEventListener('visibilitychange', alIrse); window.addEventListener('keydown', alPulsar);
    return () => { raiz.style.overflow = antes; if (debajo) debajo.inert = false; window.removeEventListener('popstate', alVolver); document.removeEventListener('visibilitychange', alIrse); window.removeEventListener('keydown', alPulsar); foco?.focus?.({ preventScroll: true }); };
  }, []);
  const sal = () => window.history.back();

  const trabaja = fase === 'trabajo' && !pausa, golpes = trabaja || (ensena && deLado), nombre = golpes && e?.ahora ? NOMBRE[e.ahora] : '';
  const frase = r.aviso || (titulo(r) ? `${titulo(r)}.` : r.modo !== 'sorpresa' && PISTA[combo(r.ids[0]).p[0]]);
  const enMuestra = !mira ? 'Te toca. Manos a las orejas.' : fase === 'preparate' && !fallo ? MIRALO : r.aviso || PISTA[clave(combo(r.ids[0]))];
  return createPortal(<div ref={marco} className={`msml msml__sala${zurdo ? ' is-zurdo' : ''}${ensena ? ' is-lado' : ''}`} role="dialog" aria-modal="true" aria-label="Tu entrenador con manoplas" tabIndex={-1}>
    <div className="msml__sala-figura">
      <div className={`msml__sala-3d${cambia ? ' is-cambia' : trabaja || ensena || fase === 'listo' ? '' : ' is-atras'}`} ref={caja}>{!ver && <img src={foto} alt="" />}</div>
      <div className="msml__sala-arriba">
        <span className="msml__eyebrow">{fase !== 'hecho' && <>Ronda {fase === 'descanso' ? n + 1 : n} de {rondas.length}<b>{r.que}</b></>}</span>
        {(trabaja || ensena) && <strong className={trabaja && crono.queda <= 5 ? 'is-poco' : undefined}>{crono.queda}{ensena && <small>{mira && fase === 'descanso' ? 'Descansa' : 'Prepárate'}</small>}</strong>}
        <span className="msml__sala-iconos"><button type="button" aria-pressed={!callado} aria-label="Voz y sonido" onClick={() => { calla(!callado); alCallar(!callado); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />{callado ? <path d="m16 9.500 5 5m0-5-5 5" /> : <path d="M15.500 9a4.200 4.200 0 0 1 0 6m2.500-8.500a7.800 7.800 0 0 1 0 11" />}</svg></button>
          <button type="button" aria-label="Salir" onClick={fase === 'hecho' || fase === 'listo' ? sal : para}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></span>
      </div>
      <div className={`msml__sala-combo${golpes ? '' : ' is-fuera'}`} aria-hidden="true"><Fichas piezas={[]} {...e} zurdo={zurdo} /><p className="msml__sala-nombre">{nombre}<small>{e?.ahora && conQue(e.ahora, zurdo)}</small></p></div>
      {trabaja && e?.voz && <p className="msml__sala-voz"><span>«{e.voz.replace(/[.]$/, '')}»</span></p>}
      {ensena && <p className="msml__sala-voz"><span>{enMuestra}</span></p>}
      {fase === 'listo' && <p className="msml__sala-voz"><span>Tu entrenador se está poniendo las manoplas…</span></p>}
      {espera && !ensena && <div className="msml__sala-descanso">
        <span className="msml__eyebrow">{fase === 'preparate' ? 'Prepárate' : 'Descansa'}</span><strong>{crono.queda}</strong>
        <div><span className="msml__eyebrow">{fase === 'preparate' ? 'Empiezas con' : 'Ahora viene'} · {r.que.toLocaleLowerCase('es')}</span>
          {r.modo === 'sorpresa' ? <h3>Mira lo que te pongo y responde</h3> : <Fichas piezas={combo(r.ids[0]).p} zurdo={zurdo} />}
          {frase && <p>{frase}</p>}</div>
        {fase === 'descanso' && <button type="button" className="msml__btn msml__btn--ghost" onClick={crono.saltar}>Saltar el descanso</button>}
      </div>}
      {pausa && fase !== 'hecho' && <div className="msml__sala-descanso"><h3>En pausa</h3><p>Si lo dejas aquí, se guarda lo que ya has hecho.</p><div className="msml__clase-botones"><button type="button" className="msml__btn" onClick={vuelve}>Seguir</button><button type="button" className="msml__btn msml__btn--ghost" onClick={sal}>Terminar</button></div></div>}
      {fase === 'hecho' && <div className="msml__sala-descanso is-hecho"><h3>{fallo ? 'Corrección hecha' : 'Sesión hecha'}</h3><p>{rondas.length} rondas, {minutos(rondas)} minutos. {fallo ? 'Ahora, comprueba si te sale:' : sesiones > 1 ? `Ya llevas ${sesiones} sesiones.` : 'Es tu primera sesión.'}</p>
        {!fallo && luego && <div><span className="msml__eyebrow">La próxima vez</span><Fichas piezas={luego.p} zurdo={zurdo} /><p>{luego.nuevo}.</p></div>}
        {fallo && <p className="msml__corrige"><strong>Grábate 20 segundos haciendo {enFila(combo(rondas[0].ids[0]).p, zurdo)}.</strong>De lado, de cuerpo entero y sin la luz detrás. Analízalo y verás si ya no te pasa.</p>}
        <div className="msml__clase-botones">{fallo && <button type="button" className="msml__btn" onClick={() => { alGrabar(); sal(); }}>Analizar mi vídeo</button>}<button type="button" className={`msml__btn${fallo ? ' msml__btn--ghost' : ''}`} onClick={sal}>Volver a Mi SML</button></div></div>}
    </div>
    {fase !== 'hecho' && <div className="msml__sala-panel">
      <p>{r.modo === 'sorpresa' ? 'Lo que ya sabes, sin que te lo cante' : titulo(r) || enFila(combo(r.ids[0]).p, zurdo)}</p>
      <ol className="msml__etapas" aria-label="Cómo va">{ETAPAS.map((x, i) => <li key={x} aria-current={trabaja && e?.etapa === i ? 'step' : undefined}>{x}</li>)}</ol>
      <div className="msml__sala-botones">{ensena ? <button type="button" className="is-solo" onClick={crono.saltar}>{fase === 'preparate' ? 'Empezar ya' : 'Saltar el descanso'}</button> : <><button type="button" disabled={!trabaja} onClick={() => m.current.ritmo(-1)}>Más despacio</button><button type="button" disabled={!trabaja} onClick={() => m.current.otra(ahora(), crono.queda)}>Otra vez</button><button type="button" disabled={!trabaja} onClick={() => m.current.ritmo(1)}>Más rápido</button></>}</div>
    </div>}
  </div>, document.body);
}
