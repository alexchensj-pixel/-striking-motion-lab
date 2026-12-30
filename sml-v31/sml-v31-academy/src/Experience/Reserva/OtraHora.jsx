import { useEffect, useState } from 'react';
import { DIAS, diaDe, enLista, enPlural, mayuscula } from '../../Data/Grupos.js';
import { enviarSolicitud } from '../../Data/gruposApi.js';
import { PARTES } from '../../Data/Reserva.js';
import { paso } from '../../Data/visita.js';
import { aTuContacto, Hecho, nombrePila, Persona, persona } from '../Slot/Apuntarse.jsx';
import { cargar, DIA, diaTexto, mediodia, porDia, unaPorHora } from './horas.js';
import '../Slot/grupos.css';

// ¿NO ENCUENTRAS UN HORARIO QUE TE ENCAJE? Dice qué días puede y ve las horas libres de esos días, de las próximas cuatro semanas. Al tocar una, el calendario se abre en ella.
// Si no le sirve ninguna, deja su contacto y le llega al entrenador (server/demand.js): nadie tiene que escribir para buscar hora.
const SEMANAS = 4;
const DE_ENTRADA = 3; // días a la vista antes de «Ver más días»
const alternar = (lista, x) => (lista.includes(x) ? lista.filter((y) => y !== x) : [...lista, x]);

const Chips = ({ titulo, opciones, puestas, onTocar }) => <div className="gf__f"><span>{titulo}</span><div className={`gf__chips ${opciones.length === 3 ? 'gf__chips--tres' : ''}`} role="group" aria-label={titulo}>{opciones.map(([id, nombre, corto = nombre]) => <button key={id} type="button" aria-pressed={puestas.includes(id)} aria-label={nombre} onClick={() => onTocar(id)}>{corto}</button>)}</div></div>;

export default function OtraHora({ onElegir }) {
  const [dias, setDias] = useState([]);
  const [partes, setPartes] = useState([]);
  const [libres, setLibres] = useState(null); // null: cargando · false: no se han podido cargar · Map de día a horas
  const [intento, setIntento] = useState(0);
  const [vistos, setVistos] = useState(DE_ENTRADA);
  const [ninguna, setNinguna] = useState(false);
  const [f, setF] = useState({ ...persona, nota: '' });
  const [err, setErr] = useState(null);
  const [envio, setEnvio] = useState(false);
  const [hecho, setHecho] = useState(false);
  const set = (k, v) => { setErr(null); setF((x) => ({ ...x, [k]: v })); };

  useEffect(() => {
    const control = new AbortController();
    setLibres(null);
    cargar(new Date(), new Date(Date.now() + SEMANAS * 7 * DIA), control.signal).then((x) => setLibres(porDia(x))).catch((e) => { if (e.name !== 'AbortError') setLibres(false); });
    paso('otrahora');
    return () => control.abort();
  }, [intento]);

  const elegido = dias.length > 0 && partes.length > 0;
  const suyas = !elegido || !libres ? [] : [...libres].filter(([dia]) => dias.includes(diaDe(dia)))
    .map(([dia, horas]) => [dia, unaPorHora(horas).filter(({ hora }) => PARTES.some((p) => partes.includes(p.id) && hora >= p.de && hora < p.a))]).filter(([, horas]) => horas.length);
  const cambiar = (fijar) => (x) => { fijar((l) => alternar(l, x)); setVistos(DE_ENTRADA); setNinguna(false); };

  const enviar = async (e) => {
    e.preventDefault();
    if (!f.consent) { setErr('Marca la casilla para que pueda avisarte.'); return; }
    setEnvio(true); setErr(null);
    const r = await enviarSolicitud({ nombre: f.nombre, contacto: f.contacto, web: f.web, consentimiento: f.consent, dias, partes, nota: f.nota });
    setEnvio(false);
    if (r.ok) setHecho(true); else setErr(r.error);
  };

  if (hecho) return <div className="gf"><Hecho titulo={`Hecho, ${nombrePila(f.nombre)}.`}><p>Te busco una hora {enLista(PARTES.filter((p) => partes.includes(p.id)).map((p) => p.nota))} y te aviso yo {aTuContacto(f.contacto)}. No tienes que escribirme.</p></Hecho></div>;

  return <div className="gf">
    <Chips titulo="¿Qué días puedes?" opciones={DIAS} puestas={dias} onTocar={cambiar(setDias)} />
    <Chips titulo="¿En qué momento?" opciones={PARTES.map((p) => [p.id, p.nombre])} puestas={partes} onTocar={cambiar(setPartes)} />
    <div className="gf" aria-live="polite">
      {elegido && libres === null && <p className="gf__nota">Buscando horas libres…</p>}
      {elegido && libres === false && <p className="gf__err">No se han podido cargar las horas. <button type="button" className="gf__link" onClick={() => setIntento((n) => n + 1)}>Reintentar</button></p>}
      {elegido && libres && !ninguna && (suyas.length > 0 ? <>
        <p className="gf__nota">Libres en las próximas cuatro semanas. Toca una y te la dejo puesta en el calendario.</p>
        {suyas.slice(0, vistos).map(([dia, horas]) => <div className="gf__f" key={dia}><span>{mayuscula(diaTexto(mediodia(dia)).replace(',', ''))}</span><div className="gf__chips gf__chips--horas">{horas.map((h) => <button key={h.iso} type="button" aria-label={`${diaTexto(mediodia(dia))}, ${h.texto}`} onClick={() => onElegir(h.iso)}>{h.texto}</button>)}</div></div>)}
        <div className="gf__btns">
          {suyas.length > vistos && <button type="button" className="gf__link" onClick={() => setVistos((n) => n + DE_ENTRADA)}>Ver más días</button>}
          <button type="button" className="gf__link" onClick={() => setNinguna(true)}>Ninguna me va bien</button>
        </div>
      </> : <p className="gf__nota">No tengo ninguna libre los {enLista(DIAS.map(([id]) => id).filter((d) => dias.includes(d)).map(enPlural))} en ese momento. Déjame tu contacto y te busco una.</p>)}
    </div>
    {elegido && libres !== null && (ninguna || !suyas.length) && <form className="gf__form" onSubmit={enviar} noValidate>
      <label className="gf__f gf__f--ancho"><span>¿A qué hora te vendría bien? (opcional)</span><input value={f.nota} onChange={(e) => set('nota', e.target.value)} autoComplete="off" maxLength={200} placeholder="A partir de las 21:30, por ejemplo" /></label>
      <Persona f={f} set={set} para="Acepto que SML use mis datos para buscarme una hora. Más información en la" privado="Tus datos son privados: solo los usa SML para avisarte." />
      {err && <p className="gf__err" role="alert">{err}</p>}
      <div className="gf__btns"><button type="submit" className="sx__cta sx__cta--lleno" disabled={envio}>{envio ? 'ENVIANDO…' : 'BÚSCAME UNA HORA'}</button>{suyas.length > 0 && <button type="button" className="gf__link" onClick={() => setNinguna(false)}>Volver a ver las horas</button>}</div>
    </form>}
  </div>;
}
