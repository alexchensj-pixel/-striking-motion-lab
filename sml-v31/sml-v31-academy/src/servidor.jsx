import React from 'react';
import { renderToString } from 'react-dom/server';
import SpatialApp from './Spatial/SpatialApp.jsx';
import MethodPage from './Spatial/MethodPage.jsx';

// Solo se usa en el build: escribe en el HTML las páginas que main.jsx tiene en YA_ESCRITAS.
const PAGINAS = { '/': SpatialApp, '/metodo': MethodPage };
export const escribir = (ruta) => {
  const Pagina = PAGINAS[ruta];
  return renderToString(<React.StrictMode><Pagina /></React.StrictMode>);
};
