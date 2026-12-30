import { useEffect, useMemo, useRef, useState } from "react";
import { site, waLink } from "../../Data/Content.js";
import { existingPlans } from "../../Data/Programs.js";
import { PARTES, SIEMPRE, SITIOS, lugarElegido, notaReserva, planDe, queReserva, siSigue, porSemana } from "../../Data/Reserva.js";
import { paso as contar } from "../../Data/visita.js";
import { cargar, claveDia, cuando, DIA, diaTexto, MADRID, mediodia, mesTexto, porDia, unaPorHora } from "./horas.js";
import "./Calendly.css";

const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const EVENTO = `${site.calendlyBase}/entrenamiento-1-1`;
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const lunesDe = (fecha) => { const d = new Date(fecha); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const hoyEnMadrid = () => new Date(new Date().toLocaleString("en-US", { timeZone: MADRID }));
const primeroDeMes = (fecha, delta = 0) => new Date(fecha.getFullYear(), fecha.getMonth() + delta, 1, 12);
const precioDe = (id) => existingPlans.find((plan) => plan.id === id).precio;
const PRECIO = { 1: precioDe("1-1"), 2: precioDe("duo") * 2 }; // en pareja, 20 € cada persona

// La misma hora en la página de Calendly, con los datos ya puestos.
const enCalendly = ({ start, name, email, nota }) => {
  const q = new URLSearchParams();
  if (name) q.set("name", name);
  if (email) q.set("email", email);
  if (nota) q.set("a1", nota);
  return `${EVENTO}${start ? `/${start}` : ""}${q.size ? `?${q}` : ""}`;
};

// El calendario depende de qué día es hoy: en el HTML del build va este aviso y, en cuanto la página está lista, el calendario.
// `personas` (1 o 2) y `plan` los guarda la página: los botones de «En pareja» y de cada plan mensual traen aquí la reserva ya marcada.
// `hora`: la que ha tocado en «¿No encuentras un horario que te encaje?» (OtraHora.jsx), como { iso }. El calendario se abre en ella.
// `barrio`: el que ha elegido en el buscador de grupos. Queda puesto como sitio (un parque de ese barrio) y se puede cambiar.
// `alumno`: reserva desde Mi SML, con { nombre, email, conClases }. Ya se sabe quién es: solo elige día, hora y sitio.
// `conResumen`: la página ya enseña encima qué se reserva y deja cambiarlo (ResumenReserva.jsx). Aquí no se vuelve a preguntar; se repite, en una línea, antes de confirmar.
// `prueba`: no se envía nada; al terminar se lee esa frase.
export default function Calendly({ personas, onPersonas, ...resto }) {
  const [lista, setLista] = useState(false);
  const [propias, setPropias] = useState(1);
  useEffect(() => setLista(true), []);
  if (lista) return <Calendario elegidas={personas ?? propias} onPersonas={onPersonas ?? setPropias} {...resto} />;
  return <section className="sml-booking sml-booking--espera" aria-label="Calendario de reserva">
    <p className="sml-booking__muted">Cargando el calendario… <a href={EVENTO} target="_blank" rel="noopener noreferrer">Si no aparece, reserva en Calendly ↗︎</a></p>
  </section>;
}

function Calendario({ elegidas, onPersonas, plan, onPlan, barrio = "", hora, alumno, prueba, conResumen }) {
  const [month, setMonth] = useState(() => primeroDeMes(hoyEnMadrid()));
  const [slots, setSlots] = useState([]);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [todas, setTodas] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sinCalendario, setSinCalendario] = useState(false);
  const [intento, setIntento] = useState(0);
  const [booking, setBooking] = useState(false);
  const [fallo, setFallo] = useState(null);
  const [reservado, setReservado] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [donde, setDonde] = useState(alumno?.conClases ? SIEMPRE.id : "");
  const [sitio, setSitio] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const saltos = useRef(2); // al entrar, si este mes ya no tiene horas se pasa solo al siguiente
  const pedida = useRef(null); // la hora que trae puesta, hasta que se abre su mes
  const deLejos = useRef(false); // viene de más abajo de la página: hay que subir hasta el principio del formulario
  const panel = useRef(null);
  const lugar = SITIOS.find((s) => s.id === donde);
  const elPlan = planDe(plan);
  const personas = elPlan || alumno ? 1 : elegidas; // los planes son individuales
  const datos = { alumno: Boolean(alumno), plan: elPlan?.id, personas, donde, sitio: lugar ? sitio.trim() : "", name: (alumno?.nombre || name).trim(), email: (alumno?.email || email).trim(), telefono: telefono.trim() };
  const nota = notaReserva(datos);
  const esteMes = month <= primeroDeMes(hoyEnMadrid());
  useEffect(() => { if (barrio) { setDonde("parque"); setSitio(barrio); } }, [barrio]);
  const elegirSitio = (id) => { setDonde(id); if (sitio === barrio) setSitio(id === "parque" ? barrio : ""); }; // el barrio solo vale como parque

  const monthDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const start = lunesDe(first);
    const count = Math.ceil((Math.round((last - start) / DIA) + 1) / 7) * 7;
    const dias = Array.from({ length: count }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12));
    // Las semanas que ya han pasado no se pintan: a fin de mes el calendario empieza en la semana de hoy.
    const semana = lunesDe(hoyEnMadrid()); semana.setHours(0, 0, 0, 0);
    const quedan = dias.filter((d) => lunesDe(d) >= semana);
    return quedan.length ? quedan : dias.slice(-7);
  }, [month]);

  useEffect(() => {
    const controller = new AbortController();
    const [a, b] = [monthDays[0], monthDays[monthDays.length - 1]];
    setLoading(true); setSinCalendario(false); setSlots([]); setSelectedDay(""); setSelectedSlot(""); setFallo(null);
    cargar(new Date(a.getFullYear(), a.getMonth(), a.getDate()), new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1), controller.signal)
      .then((libres) => {
        const delMes = libres.filter((x) => Number(claveDia(new Date(x.start_time)).slice(5, 7)) === month.getMonth() + 1);
        const suya = delMes.find((x) => x.start_time === pedida.current);
        pedida.current = null;
        if (!delMes.length && saltos.current > 0) { saltos.current -= 1; setMonth((m) => primeroDeMes(m, 1)); return; }
        saltos.current = 0;
        setSlots(libres);
        if (delMes.length) setSelectedDay(claveDia(new Date((suya || delMes[0]).start_time))); // primer hueco ya abierto
        if (suya) setSelectedSlot(suya.start_time);
        setLoading(false);
      })
      .catch((e) => { if (e.name !== "AbortError") { setSinCalendario(true); setLoading(false); } });
    return () => controller.abort();
  }, [monthDays, intento]);

  // Trae una hora ya elegida: se abre su mes y queda puesta, con el formulario debajo.
  useEffect(() => { if (!hora) return; setReservado(null); pedida.current = hora.iso; deLejos.current = true; setMonth(primeroDeMes(mediodia(claveDia(new Date(hora.iso))))); setIntento((n) => n + 1); }, [hora]);

  const slotsByDay = useMemo(() => porDia(slots), [slots]);
  // De entrada se enseña la primera libre de cada hora; el resto, si se pide.
  const horas = useMemo(() => {
    const delDia = slotsByDay.get(selectedDay) || [];
    const cortas = unaPorHora(delDia);
    const lista = todas || delDia.length <= 12 ? delDia : cortas;
    return { hayMas: delDia.length > 12 && cortas.length < delDia.length, partes: PARTES.map(({ nombre, de, a }) => [nombre, lista.filter((s) => s.hora >= de && s.hora < a)]).filter(([, l]) => l.length) };
  }, [slotsByDay, selectedDay, todas]);

  // Al elegir hora (y al confirmar) el siguiente paso sale en el mismo sitio y queda a la vista.
  const paso = reservado ? "hecho" : selectedSlot ? "datos" : "";
  useEffect(() => { if (selectedSlot) contar("hora"); }, [selectedSlot]);
  useEffect(() => {
    if (!paso) return;
    const lejos = deLejos.current; deLejos.current = false;
    panel.current?.scrollIntoView({ behavior: "smooth", block: lejos ? "start" : "nearest" });
    if (lejos || paso === "hecho") panel.current?.focus({ preventScroll: true });
  }, [paso]);

  const elegirDia = (key) => { setSelectedDay(key); setSelectedSlot(""); setFallo(null); setReservado(null); };
  const quitar = (iso) => setSlots((actual) => actual.filter((s) => s.start_time !== iso));
  const book = async (event) => {
    event.preventDefault();
    if (!selectedSlot || booking) return;
    const website = new FormData(event.currentTarget).get("website") || "";
    setBooking(true); setFallo(null);
    try {
      const response = prueba ? new Response("{}") : await fetch("/api/calendly/book", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...datos, start_time: selectedSlot, privacyAccepted, website }),
      });
      const payload = await response.json().catch(() => ({}));
      if (response.ok) { contar("reserva"); quitar(selectedSlot); setReservado({ ...datos, start: selectedSlot, lugar: lugarElegido(donde, datos.sitio), nota, sinNota: payload.sinNota, cambiar: payload.cambiar }); setSelectedSlot(""); return; }
      setFallo({ codigo: payload.codigo || "calendly", texto: payload.error || "No se ha podido confirmar la reserva desde aquí." });
      if (payload.codigo === "ocupada") { quitar(selectedSlot); setSelectedSlot(""); } else contar("fallo");
    } catch { contar("fallo"); setFallo({ codigo: "calendly", texto: "No se ha podido enviar. Comprueba tu conexión y vuelve a intentarlo." }); }
    finally { setBooking(false); }
  };

  return (
    <section className="sml-booking" aria-label="Calendario de reserva">
      {!conResumen && personas === 2 && !reservado && <p className="sml-booking__dos">Reserva para dos personas · {PRECIO[2]} € en total</p>}
      {!conResumen && elPlan && !reservado && <div className="sml-booking__dos"><div className="sml-booking__chosen"><strong>Plan {elPlan.nombre} · {elPlan.precio}{"\u00a0"}€/mes</strong><button type="button" aria-label={`Quitar el plan ${elPlan.nombre} y reservar solo la sesión`} onClick={() => onPlan(null)}>Quitar</button></div><p>{porSemana(elPlan)}. Empiezas con esta primera: {PRECIO[1]}{"\u00a0"}€. Si sigues, ya cuenta como una de tus {siSigue(elPlan).total} sesiones y pagas la diferencia.</p></div>}
      <div className="sml-booking__layout">
        <div className="sml-booking__calendar">
          <div className="sml-booking__month">
            <button type="button" aria-label="Mes anterior" onClick={() => { setReservado(null); setMonth((m) => primeroDeMes(m, -1)); }} disabled={esteMes}>‹</button>
            <h3 aria-live="polite">{mayuscula(mesTexto(month))}</h3>
            <button type="button" aria-label="Mes siguiente" onClick={() => { setReservado(null); setMonth((m) => primeroDeMes(m, 1)); }}>›</button>
          </div>
          <div className="sml-booking__grid" role="group" aria-label={mayuscula(mesTexto(month))}>
            {WEEKDAYS.map((day) => <span className="sml-booking__weekday" aria-hidden="true" key={day}>{day}</span>)}
            {monthDays.map((day) => {
              const key = claveDia(day), inMonth = day.getMonth() === month.getMonth();
              const available = slotsByDay.has(key);
              const selected = key === selectedDay;
              return <button key={key} type="button" className={`sml-booking__day ${inMonth ? "" : "is-outside"} ${available ? "is-available" : ""} ${selected ? "is-selected" : ""}`} disabled={!available} aria-pressed={selected} aria-label={`${diaTexto(day)}${available ? ", con horas libres" : ", sin horas libres"}`} onClick={() => elegirDia(key)}>
                {day.getDate()}{available && <i aria-hidden="true" />}
              </button>;
            })}
          </div>
          <div className="sml-booking__legend"><i /> Días con horas libres</div>
        </div>
        <div className="sml-booking__times" ref={panel} tabIndex={-1}>
          {loading && <p className="sml-booking__muted" role="status">Cargando las horas libres…</p>}
          {sinCalendario && <div role="alert">
            <p className="sml-booking__muted">No se ha podido cargar el calendario.</p>
            <div className="sml-booking__salidas"><button className="sml-booking__submit" type="button" onClick={() => setIntento((n) => n + 1)}>Volver a intentarlo</button><a href={EVENTO} target="_blank" rel="noopener noreferrer" onClick={() => contar("calendly")}>Abrir en Calendly ↗︎</a></div>
          </div>}
          {!loading && !sinCalendario && slots.length === 0 && <p className="sml-booking__muted">No hay horas libres este mes. Prueba con el siguiente{alumno ? " o escríbeme y buscamos una" : " o dime aquí debajo cuándo puedes"}.</p>}

          {!loading && selectedDay && !selectedSlot && !reservado && <>
            <h3>{mayuscula(diaTexto(mediodia(selectedDay)))}</h3>
            {fallo?.codigo === "ocupada" && <p className="sml-booking__error" role="alert">{fallo.texto}</p>}
            {horas.partes.length === 0 && <p className="sml-booking__muted">No quedan horas para este día. Elige otro en el calendario.</p>}
            {horas.partes.map(([nombre, lista]) => <div className="sml-booking__parte" key={nombre} role="group" aria-label={nombre}>
              <span>{nombre}</span>
              <div className="sml-booking__time-list">{lista.map((s) => <button key={s.iso} type="button" onClick={() => { setSelectedSlot(s.iso); setFallo(null); }}>{s.texto}</button>)}</div>
            </div>)}
            {horas.hayMas && <button className="sml-booking__mas" type="button" aria-expanded={todas} onClick={() => setTodas((v) => !v)}>{todas ? "Ver menos horas" : "Ver también y cuarto, y media y menos cuarto"}</button>}
          </>}

          {selectedSlot && <form className="sml-booking__form" onSubmit={book}>
            <div className="sml-booking__honeypot" aria-hidden="true"><label htmlFor="booking-website">No rellenes este campo</label><input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
            <div className="sml-booking__chosen"><h3>{mayuscula(cuando(selectedSlot))}</h3><button type="button" onClick={() => { setSelectedSlot(""); setFallo(null); }}>Cambiar hora</button></div>
            {!conResumen && !elPlan && !alumno && <fieldset className="sml-booking__opciones"><legend>¿Cuántos sois?</legend>
              {[1, 2].map((n) => <label key={n}><input type="radio" name="personas" value={n} checked={personas === n} onChange={() => onPersonas(n)} /><span>{n === 1 ? "1 persona" : "2 personas"} · {PRECIO[n]}{"\u00a0"}€</span></label>)}
            </fieldset>}
            <fieldset className="sml-booking__opciones"><legend>¿Dónde entrenamos? Voy yo, en todo Madrid</legend>
              {(alumno?.conClases ? [SIEMPRE, ...SITIOS] : SITIOS).map((s) => <label key={s.id}><input type="radio" name="donde" required value={s.id} checked={donde === s.id} onChange={() => elegirSitio(s.id)} /><span>{s.nombre}</span></label>)}
            </fieldset>
            {lugar && <label>{lugar.pregunta}<input key={lugar.id} name="sitio" required minLength={3} maxLength={160} autoComplete={lugar.autocompletar} value={sitio} onChange={(e) => setSitio(e.target.value)} placeholder={lugar.ejemplo} />{lugar.ayuda && <small>{lugar.ayuda}</small>}</label>}
            {!alumno?.nombre && <label>Nombre<input name="name" autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" /></label>}
            {!alumno?.email && <label>Correo electrónico<input name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" /></label>}
            {!alumno && <label>Teléfono<input name="telefono" type="tel" inputMode="tel" autoComplete="tel" required pattern="[+]?[0-9 .\(\)\-]{9,24}" title="Al menos 9 números" maxLength={24} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="600 000 000" /><small>Solo lo uso para esta sesión.</small></label>}
            {alumno?.nombre && alumno.email && <p className="sml-booking__foot">Va a tu nombre, {alumno.nombre}. La confirmación te llega a {alumno.email}.</p>}
            <label className="sml-booking__privacy"><input type="checkbox" required checked={privacyAccepted} onChange={(e) => setPrivacyAccepted(e.target.checked)} /><span>He leído y acepto la <a href="/privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</a>.</span></label>
            {fallo && <div className="sml-booking__error" role="alert"><p>{fallo.texto}</p>{fallo.codigo === "calendly" && <a href={enCalendly({ start: selectedSlot, name: datos.name, email: datos.email, nota })} target="_blank" rel="noopener noreferrer" onClick={() => contar("calendly")}>Terminar en Calendly, con tu hora ya puesta ↗︎</a>}</div>}
            {conResumen && <p className="sml-booking__repaso"><strong>{queReserva({ plan, personas })} · {PRECIO[personas]}{"\u00a0"}€</strong>{mayuscula(cuando(selectedSlot))}{datos.sitio && <><br />{lugarElegido(donde, datos.sitio)}</>}</p>}
            <button className="sml-booking__submit" type="submit" disabled={booking}>{booking ? "Confirmando…" : `Confirmar reserva${alumno ? "" : ` · ${PRECIO[personas]} €`}`}</button>
            <p className="sml-booking__foot">{!alumno && "Ahora no pagas nada: el pago es aparte, no online. "}Puedes cambiar la hora avisando con 24{"\u00a0"}h.</p>
          </form>}

          {reservado && <div className="sml-booking__success" role="status">
            <h3>Reserva hecha{reservado.name ? `, ${reservado.name.split(" ")[0]}` : ""}.</h3>
            <p><strong>{mayuscula(cuando(reservado.start))}</strong>{reservado.lugar}{reservado.personas === 2 && <><br />Para dos personas · {PRECIO[2]}{"\u00a0"}€ en total</>}{reservado.plan && <><br />Plan {planDe(reservado.plan).nombre} apuntado: esta ya cuenta como la primera. Si sigues, pagas {siSigue(planDe(reservado.plan)).resto}{"\u00a0"}€ más y te quedan {siSigue(planDe(reservado.plan)).quedan} sesiones.</>}</p>
            <ul>
              <li>Voy yo, con todo el material. Tú, ropa cómoda y agua.</li>
              <li>{prueba || `Te llega la confirmación a ${reservado.email}.`}</li>
              <li>{reservado.cambiar ? <>¿Te surge algo? <a href={reservado.cambiar} target="_blank" rel="noopener noreferrer">Cambia la hora aquí{"\u00a0"}↗︎</a>, con 24{"\u00a0"}h de antelación.</> : <>Si no puedes, avísame con 24{"\u00a0"}h y la cambiamos.</>}</li>
            </ul>
            {reservado.sinNota && <><p>Una cosa más: el sitio no se ha guardado. Mándamelo por aquí, ya está escrito.</p><a className="sml-booking__submit" href={waLink(`Hola, soy ${reservado.name}. He reservado la sesión del ${cuando(reservado.start)}. ${reservado.nota}`)} target="_blank" rel="noopener noreferrer">Enviar el sitio ↗︎</a></>}
          </div>}
        </div>
      </div>
    </section>
  );
}
