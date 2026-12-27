import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import MiSMLAuth from './MiSMLAuth.jsx';
import MiSMLDashboard from './MiSMLDashboard.jsx';
import Marco from './Marco.jsx';
import { getSession, watchSession } from './clientApi.js';

// En las vistas previas (nunca en strikingmotionlab.com), /mi-sml?ejemplo enseña la zona con datos inventados, sin entrar. ?ejemplo=nuevo: la de quien acaba de llegar.
const EJEMPLO = !/(^|\.)strikingmotionlab\.com$/.test(window.location.hostname) && new URLSearchParams(window.location.search).get('ejemplo');
const Ejemplo = lazy(() => import('./Ejemplo.jsx'));

// MI SML · zona privada del cliente (/mi-sml). Aplicación independiente de la experiencia pública: sin canvas 3D, sin scroll-scrub.
//
// Estado de autenticación — siempre uno de cuatro, y NADA de cliente se renderiza fuera de 'authenticated':
//   'loading'          → comprobando la sesión (no se muestra nada de cliente ni formulario)
//   'unauthenticated'  → no hay sesión: solo la entrada privada (MiSMLAuth)
//   'authenticated'    → sesión válida: MiSMLDashboard (el panel del entrenador o, si es un alumno, su espacio: Alumno.jsx)
//   'error'            → el proveedor de autenticación falló: MiSMLAuth con reintento (sin detalles técnicos)
// La identidad sale SIEMPRE de la sesión: esta ruta no admite /mi-sml/<cliente> ni ?id=… (cualquier subruta o parámetro se ignora).
export default function MiSML() {
  const [auth, setAuth] = useState({ status: 'loading' });

  const comprobar = useCallback(() => {
    let vivo = true;
    setAuth({ status: 'loading' });
    getSession()
      .then((s) => { if (vivo) setAuth({ status: s.authenticated ? 'authenticated' : 'unauthenticated' }); })
      .catch(() => { if (vivo) setAuth({ status: 'error' }); });
    return () => { vivo = false; };
  }, []);

  const caducar = useCallback(() => setAuth({ status: 'unauthenticated' }), []);

  useEffect(() => comprobar(), [comprobar]);

  // Con sesión abierta, si termina (caduca o se cierra en otra pestaña) se vuelve a la entrada privada.
  useEffect(() => {
    if (auth.status !== 'authenticated') return undefined;
    return watchSession(caducar);
  }, [auth.status, caducar]);

  // Zona privada: fuera de buscadores y con título propio. Al salir se restaura lo anterior.
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Mi SML | Striking Motion Lab';
    let meta = document.querySelector('meta[name="robots"]');
    const prevRobots = meta ? meta.getAttribute('content') : null;
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.setAttribute('content', 'noindex, nofollow');
    window.scrollTo(0, 0);
    return () => {
      document.title = prevTitle;
      if (prevRobots === null) meta.remove(); else meta.setAttribute('content', prevRobots);
    };
  }, []);

  if (EJEMPLO !== null && EJEMPLO !== false) return <Suspense fallback={null}><Ejemplo nuevo={EJEMPLO === 'nuevo'} /></Suspense>;
  if (auth.status === 'authenticated') return <MiSMLDashboard onSessionEnded={caducar} />;
  return <Marco>{auth.status === 'loading' ? <main className="ms-puerta"><p role="status">Abriendo tu espacio…</p></main> : <MiSMLAuth status={auth.status} onRetry={comprobar} />}</Marco>;
}
