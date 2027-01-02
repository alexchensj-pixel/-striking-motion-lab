# La película del fondo

El fondo de la página principal es el pasillo vacío, a oscuras y sin lámparas (nada cruza las letras), que avanza con el dedo. No sale nadie: el peleador de la primera pantalla son los dibujos de `public/images/portada`.

Hasta el commit `8d3899f` había además cuatro escenas con otro peleador dibujado (en guardia, el golpe, la patada ante el 8 y el guante antes de reservar), con un tramo libre de texto para cada una. Se quitaron porque no era el personaje de la primera pantalla. Siguen en el historial de git; `originales/`, `anime.py` y `recorta.py` son con lo que se montaron.

- **Los dibujos:** `public/pelicula/v5`, uno de pie para el teléfono (`alta-*`) y otro apaisado para el ordenador (`ancha-*`): `*-bruma.sml` son los 48 fotogramas y `*-cartel.webp` el primero, fijo.
- **A qué ritmo avanza y cuánta luz tiene:** `src/Spatial/guionPelicula.js`. `server/pelicula.test.mjs` avisa si se rompe algo.
- **La imagen fija de «El método» y «San Blas»:** `python scripts/pelicula/paradas.py`.
- **Si se vuelve a montar, cambia el número de la carpeta** (`v5` → `v6`) en `src/Spatial/proyector.js`, en la imagen fija de `SpatialApp.jsx` y en `paradas.py`: los teléfonos guardan la anterior para siempre.

## Las fotos reales

`fotos.py` les da una misma luz y un mismo color, de cine, y las deja en `public/images/cine`. Solo toca luz y color: no retoca a nadie ni quita nada. Los originales siguen en su sitio.

## Cuándo no hay película

Con «reducir movimiento», ahorro de datos o un navegador sin lo necesario, queda la imagen fija del pasillo y la página se lee igual.
