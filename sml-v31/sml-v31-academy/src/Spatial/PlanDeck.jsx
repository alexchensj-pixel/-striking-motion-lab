import React, { useCallback, useEffect, useRef, useState } from 'react';

const QUERY = '(max-width: 760px)';
const THRESHOLD = 80;

// En móvil los planes se apilan como una baraja: se arrastra la tarjeta de arriba
// y pasa al fondo. En pantallas grandes se mantiene la rejilla de siempre.
export default function PlanDeck({ className = '', children, label = 'Planes mensuales', activePlanId }) {
  const items = React.Children.toArray(children);
  const count = items.length;
  const [isDeck, setIsDeck] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches);
  const [top, setTop] = useState(0);
  const [drag, setDrag] = useState({ dx: 0, active: false, leaving: 0 });
  const start = useRef(null);

  useEffect(() => {
    if (!activePlanId) return;
    const index = items.findIndex((child) => child.props['data-plan-id'] === activePlanId);
    if (index >= 0) setTop(index);
  }, [activePlanId, count]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(QUERY);
    const on = () => setIsDeck(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  const go = useCallback((dir) => {
    if (count < 2) return;
    setDrag({ dx: 0, active: false, leaving: dir });
    window.setTimeout(() => {
      setTop((t) => (t + (dir > 0 ? 1 : count - 1)) % count);
      setDrag({ dx: 0, active: false, leaving: 0 });
    }, 220);
  }, [count]);

  if (!isDeck || count < 2) return <div className={className}>{items}</div>;

  const onDown = (e) => {
    if (drag.leaving) return;
    if (e.target.closest?.('a, button')) { start.current = null; return; }
    start.current = { x: e.clientX, y: e.clientY, t: performance.now(), lock: false };
  };
  const onMove = (e) => {
    const s = start.current; if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.lock) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { start.current = null; setDrag({ dx: 0, active: false, leaving: 0 }); return; }
      s.lock = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    setDrag({ dx, active: true, leaving: 0 });
  };
  const onUp = (e) => {
    const s = start.current; start.current = null;
    if (!s || !s.lock) return;
    const dx = e.clientX - s.x;
    const speed = Math.abs(dx) / Math.max(1, performance.now() - s.t);
    if (Math.abs(dx) > THRESHOLD || speed > 0.6) go(dx < 0 ? 1 : -1);
    else setDrag({ dx: 0, active: false, leaving: 0 });
  };

  const cards = items.map((child, index) => {
    const pos = (index - top + count) % count;
    const isTop = pos === 0;
    let style = { '--pos': Math.min(pos, 3) };
    if (isTop) {
      const dx = drag.leaving ? drag.leaving * -window.innerWidth * 1.1 : drag.dx;
      style = { ...style, transform: `translateX(${dx}px) rotate(${dx * 0.04}deg)`, transition: drag.active ? 'none' : 'transform .22s ease, opacity .22s ease', opacity: drag.leaving ? 0 : 1 };
    }
    const extra = isTop ? { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp } : { 'aria-hidden': true, inert: '' };
    return React.cloneElement(child, { className: `${child.props.className || ''} deck-card${isTop ? ' is-top' : ''}`, style, ...extra });
  });

  return <div className="plan-deck-wrap" role="group" aria-roledescription="carrusel" aria-label={label}
    onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
    <div className="plan-deck">{cards}</div>
    <div className="plan-deck-controls">
      <button type="button" onClick={() => go(-1)} aria-label="Plan anterior">‹</button>
      <div className="plan-deck-dots" aria-hidden="true">{items.map((c, i) => <i key={c.key ?? i} className={i === top ? 'on' : ''} />)}</div>
      <span className="plan-deck-count" aria-live="polite">{top + 1} / {count}</span>
      <button type="button" onClick={() => go(1)} aria-label="Plan siguiente">›</button>
    </div>
    <p className="plan-deck-hint">Desliza la tarjeta para ver el siguiente plan</p>
  </div>;
}
