import { useCallback, useEffect, useMemo, useState } from "react";
import "./Calendly.css";
import { existingPlans } from "../../Data/Programs.js";

const MADRID = "Europe/Madrid";
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const monthLabel = (date) => new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: MADRID }).format(date);
const dateKey = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: MADRID, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
// Midday UTC avoids Madrid daylight-saving offsets shifting the selected day.
const localDate = (key) => new Date(`${key}T12:00:00Z`);
const timeLabel = (iso) => new Intl.DateTimeFormat("es-ES", { timeZone: MADRID, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
const startOfWeek = (date) => { const d = new Date(date); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(12, 0, 0, 0); return d; };
const friendlyBookingError = (message) => /scope|permission|unauthori[sz]ed|forbidden/i.test(message || "")
  ? "La conexión automática de reservas necesita actualizar sus permisos. Puedes reservar directamente en Calendly mientras se completa esa actualización."
  : (message || "No se pudo completar la operación. Prueba de nuevo o reserva directamente.");

async function loadRange(start, end, signal) {
  const response = await fetch(`/api/calendly/availability?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`, { signal, headers: { Accept: "application/json" } });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "No se pudo cargar la disponibilidad.");
  return payload.collection || [];
}

export default function Calendly({ fallbackHref = "https://calendly.com/alexchensj", selectedMonthlyPlan = null } = {}) {
  const [month, setMonth] = useState(() => new Date(new Date().toLocaleString("en-US", { timeZone: MADRID })));
  const [slots, setSlots] = useState([]);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [kitChoice, setKitChoice] = useState("no");
  const [kitColor, setKitColor] = useState("black");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const monthDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0, 12);
    const start = startOfWeek(first);
    const count = Math.ceil(((last - start) / 86400000 + 1) / 7) * 7;
    return Array.from({ length: count }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [month]);
  const rangeStart = monthDays[0];
  const rangeEnd = new Date(monthDays[monthDays.length - 1]); rangeEnd.setDate(rangeEnd.getDate() + 1);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true); setError(""); setSlots([]); setSelectedDay(""); setSelectedSlot(""); setSuccess("");
    (async () => {
      try {
        const all = [];
        // Saltar semanas históricas y comenzar siempre en un instante futuro.
        for (let cursor = new Date(Math.max(rangeStart.getTime(), Date.now() + 60_000)); cursor < rangeEnd;) {
          const next = new Date(cursor); next.setDate(next.getDate() + 7);
          const end = next < rangeEnd ? next : rangeEnd;
          all.push(...await loadRange(cursor, end, controller.signal));
          cursor = end;
        }
        if (active) setSlots(all.filter(x => x.status === "available" && new Date(x.start_time) > new Date()).sort((a,b) => new Date(a.start_time)-new Date(b.start_time)));
      } catch (e) { if (active && e.name !== "AbortError") setError(friendlyBookingError(e.message || "No se pudo cargar el calendario.")); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; controller.abort(); };
  }, [rangeStart.getTime(), rangeEnd.getTime()]);

  const slotsByDay = useMemo(() => {
    const map = new Map();
    slots.forEach(slot => { const key = dateKey(new Date(slot.start_time)); map.set(key, [...(map.get(key) || []), slot]); });
    return map;
  }, [slots]);
  const daySlots = slotsByDay.get(selectedDay) || [];
  const monthlyPlan = existingPlans.find(plan => plan.id === selectedMonthlyPlan) || null;

  const changeMonth = (delta) => {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + delta, 1, 12));
    setSelectedDay(""); setSelectedSlot("");
  };
  const book = useCallback(async (event) => {
    event.preventDefault();
    if (!selectedSlot || booking) return;
    setBooking(true); setError("");
    try {
      const response = await fetch("/api/calendly/book", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, phone, start_time: selectedSlot, privacyAccepted, selectedMonthlyPlan, kit: selectedMonthlyPlan && kitChoice === "yes" ? { add: true, color: kitColor } : null, website: new FormData(event.currentTarget).get("website") || "" })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(friendlyBookingError(payload.error || "No se pudo completar la reserva."));
      setSuccess(payload.message || "Reserva confirmada. Revisa tu correo.");
      setSelectedSlot(""); setSlots(current => current.filter(slot => slot.start_time !== selectedSlot));
    } catch (e) { setError(friendlyBookingError(e.message || "No se pudo completar la reserva.")); }
    finally { setBooking(false); }
  }, [selectedSlot, booking, name, email, phone, privacyAccepted, selectedMonthlyPlan, kitChoice, kitColor]);

  return (
    <section className="sml-booking" aria-label="Calendario de reserva">
      <div className="sml-booking__intro">
        <span className="sml-booking__eyebrow">SESIÓN PRIVADA · 60 MIN</span>
        <p>Elige el día y la hora que mejor te encajen.</p>
      </div>
      {success && <div className="sml-booking__success" role="status">{success}</div>}
      <div className="sml-booking__layout">
        <div className="sml-booking__calendar">
          <div className="sml-booking__month">
            <button type="button" aria-label="Mes anterior" onClick={() => changeMonth(-1)} disabled={loading && slots.length === 0}>‹</button>
            <h3>{monthLabel(month)}</h3>
            <button type="button" aria-label="Mes siguiente" onClick={() => changeMonth(1)}>›</button>
          </div>
          <div className="sml-booking__grid" role="grid" aria-label={monthLabel(month)}>
            {WEEKDAYS.map(day => <span className="sml-booking__weekday" key={day}>{day}</span>)}
            {monthDays.map(day => {
              const key = dateKey(day), inMonth = day.getMonth() === month.getMonth();
              const available = (slotsByDay.get(key) || []).length > 0;
              const selected = key === selectedDay;
              return <button key={key} type="button" role="gridcell" className={`sml-booking__day ${inMonth ? "" : "is-outside"} ${available ? "is-available" : ""} ${selected ? "is-selected" : ""}`} disabled={!available || loading} aria-pressed={selected} onClick={() => { setSelectedDay(key); setSelectedSlot(""); setSuccess(""); }}>
                {day.getDate()}{available && <i aria-hidden="true" />}
              </button>;
            })}
          </div>
          <div className="sml-booking__legend"><i /> Días con horas disponibles</div>
          {loading && <p className="sml-booking__muted">Consultando disponibilidad real…</p>}
          {!loading && !error && slots.length === 0 && <p className="sml-booking__muted">No hay horas libres este mes. Prueba el siguiente.</p>}
        </div>
        <div className="sml-booking__times">
          <h3>{selectedDay ? new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: MADRID }).format(localDate(selectedDay)) : "Selecciona un día"}</h3>
          {!selectedDay && <p className="sml-booking__muted">Elige un día disponible para consultar sus horas.</p>}
          {selectedDay && daySlots.length === 0 && <p className="sml-booking__muted">No quedan horas para este día.</p>}
          <div className="sml-booking__time-list">
            {daySlots.map(slot => <button key={slot.start_time} type="button" className={selectedSlot === slot.start_time ? "is-picked" : ""} onClick={() => { setSelectedSlot(slot.start_time); setSuccess(""); }}>{timeLabel(slot.start_time)}</button>)}
          </div>
          {selectedSlot && <form className="sml-booking__form" onSubmit={book}>
            <div className="sml-booking__honeypot" aria-hidden="true"><label htmlFor="booking-website">No rellenes este campo</label><input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
            <div className="sml-booking__summary" aria-live="polite">
              <span className="sml-booking__eyebrow">RESUMEN DE TU RESERVA</span>
              <strong>{monthlyPlan ? `Plan ${monthlyPlan.nombre}` : "Sesión privada individual"}</strong>
              <p className="sml-booking__chosen">{new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: MADRID }).format(new Date(selectedSlot))} · {timeLabel(selectedSlot)} · 60 min</p>
              {monthlyPlan ? <><p>{monthlyPlan.precio} €/mes · {monthlyPlan.sesionesSemana} {monthlyPlan.sesionesSemana === 1 ? "sesión semanal" : "sesiones semanales"}.</p><p>La primera sesión cuesta 35 €. Si después contratas este plan, descontaré esos 35 € del primer mes.</p></> : <p>35 € por sesión. Si después contratas un plan mensual, descontaré estos 35 € del primer mes.</p>}
              <p className="sml-booking__summary-note">No se realiza ningún pago online. La reserva confirma el día y la hora.</p>
            </div>
            <label>Nombre<input autoComplete="name" required maxLength="120" value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" /></label>
            <label>Correo electrónico<input type="email" autoComplete="email" required maxLength="254" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" /></label>
            {selectedMonthlyPlan && <section className="sml-kit" aria-label="Kit opcional Venum"><span className="sml-booking__eyebrow">COMPLETA TU EQUIPO DE ENTRENAMIENTO</span><p>Añade tu kit Venum por solo 55 € al contratar tu plan.</p><p className="sml-kit__detail">Si lo añades, se suman 55 € al importe de tu plan. Si continúas sin kit, no se añade ningún importe.</p><p className="sml-kit__detail">Guantes Venum nuevos, vendas, protector bucal y bolsa.</p><div className="sml-kit__choices"><button type="button" aria-pressed={kitChoice === "yes"} data-selected={kitChoice === "yes"} onClick={() => setKitChoice("yes")}>Añadir kit · +55 €</button><button type="button" aria-pressed={kitChoice === "no"} data-selected={kitChoice === "no"} onClick={() => setKitChoice("no")}>Continuar sin kit</button></div>{kitChoice === "yes" && <><div className="sml-kit__colors"><label><input type="radio" name="kit-color" checked={kitColor === "black"} onChange={() => setKitColor("black")} /> Negro</label><label><input type="radio" name="kit-color" checked={kitColor === "blue"} onChange={() => setKitColor("blue")} /> Azul</label></div><label>Teléfono<input type="tel" autoComplete="tel" required maxLength="30" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Tu teléfono" /></label></>}</section>}
            <label className="sml-booking__privacy"><input type="checkbox" required checked={privacyAccepted} onChange={e => setPrivacyAccepted(e.target.checked)} /><span>He leído y acepto la <a href="/privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</a>.</span></label>
            <button className="sml-booking__submit" type="submit" disabled={booking}>{booking ? "Confirmando…" : "Confirmar reserva"}</button>
          </form>}
        </div>
      </div>
      {error && <div className="sml-booking__error" role="alert"><p>{error}</p><a className="sml-booking__submit" href={fallbackHref} target="_blank" rel="noopener noreferrer">Reservar directamente ↗</a></div>}
      <p className="sml-booking__foot">Horario de Madrid · La reserva queda confirmada al finalizar el proceso.</p>
    </section>
  );
}
