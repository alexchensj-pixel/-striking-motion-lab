import { useEffect, useRef, useState } from 'react';
import Chapter from '../Chapter.jsx';
import Calendly from './Calendly.jsx';
import { useStore } from '../../App/store.js';
import { reserva, site } from '../../Data/Content.js';
import { goToSection } from '../../Scene/Transitions/navigation.js';
import { useStation } from '../useStation.js';
import LegalLinks from '../../UI/Legal/LegalLinks.jsx';
import { FaqContextual } from '../Faq/Faq.jsx';

const kitPlanNames = { arsenal: 'Arsenal', striker: 'Striker', 'fight-iq': 'Fight IQ' };
const inputStyle = { width: '100%', minWidth: 0, padding: '13px 14px', color: '#f5f2ee', background: '#171717', border: '1px solid #45413d', borderRadius: 8, font: 'inherit' };
const labelStyle = { display: 'grid', gap: 7, color: '#d8d2cb', fontSize: 13 };
const buttonStyle = { padding: '12px 16px', borderRadius: 7, border: '1px solid #E05A2B', background: '#E05A2B', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const secondaryStyle = { ...buttonStyle, background: 'transparent', color: '#f5f2ee', borderColor: '#55504a' };

export default function Reserva() {
  const status = useStore((s) => s.bookingState);
  const setStatus = useStore((s) => s.setBookingState);
  const openBooking = useStore((s) => s.openBooking);
  const bookingPlan = useStore((s) => s.bookingPlan);
  const reserving = status !== 'idle';
  const body = useRef(null);
  const [kitChoice, setKitChoice] = useState(null);
  const [kitColor, setKitColor] = useState('');
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [calendarReady, setCalendarReady] = useState(false);
  const [kitSaving, setKitSaving] = useState(false);
  const [kitSaved, setKitSaved] = useState(false);
  const [kitError, setKitError] = useState('');
  useStation(body, 'puerta', { d0: 5, min: 0.55, max: 1 });

  useEffect(() => {
    const onBooked = async (event) => {
      setStatus('confirmed');
      if (kitChoice !== 'add' || !bookingPlan || kitSaved || kitSaving) return;
      const eventUri = event.detail?.eventUri || '';
      const eventId = eventUri.split('/').filter(Boolean).pop();
      if (!eventId) { setKitError('La reserva está confirmada. No he podido registrar el kit automáticamente; avísame y lo dejamos anotado.'); return; }
      setKitSaving(true);
      try {
        const response = await fetch('/api/kit-reserva', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eventId, name: customer.name, email: customer.email, phone: customer.phone, plan: bookingPlan, color: kitColor }),
        });
        if (!response.ok) throw new Error('No se pudo registrar el kit');
        setKitSaved(true);
      } catch {
        setKitError('La reserva está confirmada, pero el kit necesita registro manual. Escríbeme y lo dejo preparado.');
      } finally { setKitSaving(false); }
    };
    window.addEventListener('sml:calendly-booked', onBooked);
    return () => window.removeEventListener('sml:calendly-booked', onBooked);
  }, [bookingPlan, customer, kitChoice, kitColor, kitSaved, kitSaving, setStatus]);

  const openCalendar = (withKit) => {
    if (withKit && (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim() || !kitColor)) return;
    setKitChoice(withKit ? 'add' : 'skip');
    setKitError('');
    setCalendarReady(true);
  };
  const calendarUrl = (() => {
    if (!calendarReady || kitChoice !== 'add') return site.calendly;
    const url = new URL(site.calendly);
    url.searchParams.set('name', customer.name.trim());
    url.searchParams.set('email', customer.email.trim());
    return url.toString();
  })();

  return (
    <Chapter id="reserva">
      <div ref={body} className="sp rs__body" data-on="true" data-reserving={reserving}>
        {reserving && (
          <div className="rs__panel">
            <p className="label">{reserva.subtitulo}</p>
            <h2 className="h2">{reserva.titulo}</h2>
            <p className="ph-text">{reserva.texto}</p>

            {bookingPlan && !calendarReady && status !== 'confirmed' && (
              <section aria-labelledby="kit-title" style={{ margin: '22px 0', padding: '22px', border: '1px solid #4b4038', borderRadius: 12, background: 'linear-gradient(145deg, #1d1b19, #111)' }}>
                <p style={{ margin: '0 0 7px', color: '#E05A2B', fontSize: 11, letterSpacing: '0.14em', fontWeight: 700 }}>EQUIPAMIENTO OPCIONAL</p>
                <h3 id="kit-title" style={{ margin: '0 0 8px', color: '#fff', fontSize: 'clamp(20px, 3vw, 26px)' }}>Completa tu equipo de entrenamiento.</h3>
                <p style={{ margin: '0 0 16px', color: '#d2cbc3', lineHeight: 1.55 }}>Añade tu kit Venum por solo <strong>55 €</strong> al contratar tu plan. Incluye guantes nuevos, vendas, protector bucal y bolsa.</p>
                <p style={{ margin: '0 0 16px', color: '#aaa198', fontSize: 12 }}>Material nuevo, sin estrenar.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button type="button" style={buttonStyle} onClick={() => setKitChoice('form')}>Añadir kit · 55 €</button>
                  <button type="button" style={secondaryStyle} onClick={() => openCalendar(false)}>Continuar sin kit</button>
                </div>
                {kitChoice === 'form' && (
                  <form onSubmit={(e) => { e.preventDefault(); openCalendar(true); }} style={{ display: 'grid', gap: 13, marginTop: 20 }}>
                    <p style={{ margin: 0, color: '#f4eee8', fontWeight: 600 }}>Tus datos para la reserva y el kit</p>
                    <label style={labelStyle}>Nombre y apellidos<input required autoComplete="name" value={customer.name} onChange={(e) => setCustomer((v) => ({ ...v, name: e.target.value }))} style={inputStyle} /></label>
                    <label style={labelStyle}>Email<input required type="email" autoComplete="email" value={customer.email} onChange={(e) => setCustomer((v) => ({ ...v, email: e.target.value }))} style={inputStyle} /></label>
                    <label style={labelStyle}>Teléfono<input required type="tel" autoComplete="tel" value={customer.phone} onChange={(e) => setCustomer((v) => ({ ...v, phone: e.target.value }))} style={inputStyle} /></label>
                    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                      <legend style={{ ...labelStyle, marginBottom: 8 }}>Color de guantes</legend>
                      <div style={{ display: 'flex', gap: 10 }}>
                        {['Negro', 'Azul'].map((color) => <button key={color} type="button" aria-pressed={kitColor === color} onClick={() => setKitColor(color)} style={{ ...secondaryStyle, borderColor: kitColor === color ? '#E05A2B' : '#55504a', background: kitColor === color ? '#342019' : 'transparent' }}>{color}</button>)}
                      </div>
                    </fieldset>
                    <button type="submit" style={buttonStyle}>Continuar a la reserva · 55 €</button>
                  </form>
                )}
              </section>
            )}

            {calendarReady && <Calendly url={calendarUrl} fallbackHref={calendarUrl} />}
            {kitSaving && <p className="ph-text" role="status">Registrando tu kit…</p>}
            {kitSaved && <p className="rs__ok" role="status">Reserva confirmada. Tu kit Venum queda anotado para recogerlo y abonarlo en persona.</p>}
            {kitError && <p className="ph-text" role="status">{kitError}</p>}
            {status === 'confirmed' && !kitSaved && kitChoice !== 'add' && <p className="rs__ok">Reserva confirmada.</p>}
            {!bookingPlan && <Calendly url={site.calendly} fallbackHref={site.calendlyBase} />}
            <p className="ph-text rs__legal"><LegalLinks /></p>
          </div>
        )}
        <div className="rs__paths">
          <button className="rs__path" data-route="directo" data-chosen={reserving || undefined} aria-expanded={reserving} onClick={status === 'open' ? () => setStatus('idle') : openBooking}>
            <span className="rs__route" aria-hidden="true" /><span className="rs__pathT">{reserva.caminos.directo.titulo}</span><span className="rs__pathA">{reserva.caminos.directo.accion}</span>
          </button>
          <button className="rs__path" data-route="dudas" data-dim={reserving || undefined} onClick={() => goToSection('explore')}>
            <span className="rs__route" aria-hidden="true" /><span className="rs__pathT">{reserva.caminos.dudas.titulo}</span><span className="rs__pathA">{reserva.caminos.dudas.accion}</span>
          </button>
        </div>
        <FaqContextual q="¿Cómo funciona la reserva?" />
        <details className="rs__after"><summary className="label">{reserva.despuesTitulo}</summary><ol>{reserva.despues.map((t) => <li key={t}>{t}</li>)}</ol></details>
      </div>
    </Chapter>
  );
}
