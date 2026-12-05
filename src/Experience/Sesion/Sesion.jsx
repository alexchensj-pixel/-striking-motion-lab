import { useEffect, useRef, useState, useCallback } from 'react';
import { sesion } from '../../Data/Sesion.js';
import { prefersReducedMotion } from '../../Scene/Transitions/scrollState.js';
import { goToSection } from '../../Scene/Transitions/navigation.js';

// UNA SESIÓN POR DENTRO — overlay propio sobre el canvas 3D, igual que Estudio (no toca capítulos, cámara ni scroll de fondo).
// Reutiliza el CSS de Estudio (#es / .es__*), así que no añade estilos. Estado LOCAL: se abre con el evento 'sml:open-sesion'
// (botón en Método) o con #sesion en la URL. El texto sale íntegro de Data/Sesion.js.

function Bloque({ b }) {
  const [tipo, v] = b;
  if (tipo === 'h') return <h2 className="es__h">{v.map((t) => <span key={t}>{t}</span>)}</h2>;
  if (tipo === 'q') return <p className="es__q">{v.map((t) => <span key={t}>{t}</span>)}</p>;
  if (tipo === 'l') return <ul className="es__l">{v.map((t) => <li key={t}>{t}</li>)}</ul>;
  return <p className="es__p">{v}</p>;
}

export default function Sesion() {
  const [open, setOpen] = useState(false);
  const stage = useRef(null);
  const from = useRef(null);
  const [cap, setCap] = useState(sesion.capitulos[0].id);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (window.location.hash === '#sesion') setOpen(true);
    const onOpen = () => setOpen(true);
    window.addEventListener('sml:open-sesion', onOpen);
    return () => window.removeEventListener('sml:open-sesion', onOpen);
  }, []);

  const goTo = useCallback((id) => {
    const el = stage.current?.querySelector(`[data-cap="${id}"]`);
    if (el) stage.current.scrollTo({ top: el.offsetTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, []);

  const salirA = useCallback((section) => {
    setOpen(false);
    setTimeout(() => goToSection(section), 60); // primero se libera el scroll de la página, luego se navega
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    from.current = document.activeElement;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    history.replaceState(null, '', '#sesion');
    stage.current?.focus({ preventScroll: true });
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = prev;
      history.replaceState(null, '', window.location.pathname + window.location.search);
      from.current?.focus?.();
    };
  }, [open, close]);

  useEffect(() => {
    if (!open || typeof IntersectionObserver === 'undefined') return undefined;
    const root = stage.current;
    if (!root) return undefined;
    const secs = [...root.querySelectorAll('[data-cap]')];
    if (prefersReducedMotion) secs.forEach((el) => el.setAttribute('data-in', ''));
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (en.isIntersecting) { en.target.setAttribute('data-in', ''); setCap(en.target.dataset.cap); }
      });
    }, { root, rootMargin: '-35% 0px -45% 0px' });
    secs.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [open]);

  if (!open) return null;
  const caps = sesion.capitulos;
  const actual = caps.find((c) => c.id === cap) ?? caps[0];
  return (
    <section id="es" role="region" aria-label={sesion.marca}>
      <header className="es__top">
        <span className="es__brand">SML</span>
        <span className="es__where">{sesion.marca}</span>
        <button type="button" className="es__close" onClick={close}>{sesion.volver} ×</button>
      </header>

      <div className="es__body">
        <nav className="es__idx" aria-label={sesion.indice}>
          <ol>
            {caps.map((c) => (
              <li key={c.id} data-on={c.id === cap || undefined}>
                <button type="button" aria-current={c.id === cap ? 'true' : undefined} onClick={() => goTo(c.id)}>
                  <span className="es__idxN">{c.n}</span><span className="es__idxK">{c.k}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <main className="es__stage" ref={stage} tabIndex={0} aria-label={`${sesion.marca}: recorrido vertical`}>
          {caps.map((c, i) => (
            <article key={c.id} className="es__cap" data-cap={c.id} aria-label={c.k}>
              <p className="es__capK"><b>{c.n}</b> — {c.k}</p>
              <div className="es__capB">{c.bloques.map((b, j) => <Bloque key={j} b={b} />)}</div>
              {i === caps.length - 1 && (
                <div className="es__acts">
                  <button type="button" className="es__cta" onClick={() => salirA('training')}>{sesion.cierre.planes}</button>
                  <button type="button" className="es__cta es__cta--red" onClick={() => salirA('book')}>{sesion.cierre.reservar}</button>
                </div>
              )}
            </article>
          ))}
        </main>
      </div>

      <div className="es__bar" aria-hidden="true"><span>{actual.n} / {caps[caps.length - 1].n}</span><span>{actual.k}</span></div>
    </section>
  );
}
