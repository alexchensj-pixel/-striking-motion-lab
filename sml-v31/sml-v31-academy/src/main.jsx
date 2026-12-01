import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import AppOriginal from './App/App.jsx';
import LegalPage from './UI/Legal/LegalPage.jsx';
import { RUTAS } from './Data/Legal.js';
import './styles/global.css';
import './Spatial/mobile-composition.css';

// MI SML (/mi-sml): zona privada del cliente, independiente de la experiencia 3D pública (sin canvas, sin scroll-scrub).
// Se carga bajo demanda: la web pública no descarga nada de ella.
const MiSML = lazy(() => import('./Client/MiSML.jsx'));
const Academia = lazy(() => import('./Academy/Academia.jsx'));
const AcademiaNext = lazy(() => import('./Academy/AcademiaNext.jsx'));
const SpatialApp = lazy(() => import('./Spatial/SpatialApp.jsx'));

const ruta = window.location.pathname.replace(/\/$/, '') || '/';
const legalTipo = ruta === RUTAS.privacidad ? 'privacidad' : ruta === RUTAS.aviso ? 'aviso' : null;
const esMiSML = ruta === '/mi-sml' || ruta.startsWith('/mi-sml/');
const esAcademiaNext = ruta === '/academia-next' || ruta.startsWith('/academia-next/');
const esAcademia = ruta === '/academia' || ruta.startsWith('/academia/');

if (!legalTipo && !esMiSML && !esAcademia && !esAcademiaNext) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {esMiSML
      ? <Suspense fallback={null}><MiSML /></Suspense>
      : esAcademiaNext ? <Suspense fallback={null}><AcademiaNext /></Suspense>
      : esAcademia ? <Suspense fallback={null}><Academia /></Suspense>
      : legalTipo ? <LegalPage tipo={legalTipo} /> : ruta === '/' ? <Suspense fallback={null}><SpatialApp /></Suspense> : <AppOriginal />}
  </React.StrictMode>
);
