# La película de la portada

El fondo de la página principal es una película de anime que avanza con el dedo. El peleador es un personaje propio: inventado, no es nadie real ni el de ninguna serie. Se le reconoce por el pelo rapado a los lados, la tirita de la mejilla, los cordones de los brazos y el pantalón de Muay Thai rojo. Nada de naranja en el dibujo.

- `portada`: en guardia. Respira mientras no tocas nada.
- `golpe`: sale de la guardia y el guante llena la pantalla.
- `ocho`: la patada delante de un 8 de luz, en «8 semanas».
- `saludo`: te ofrece el guante antes de reservar.
- `bruma`: el pasillo vacío, a oscuras y sin lámparas (nada cruza las letras), que va detrás de los textos. Acaba donde empieza.

Cada una existe dos veces: de pie para el teléfono (`alta-*`) y apaisada para el ordenador (`ancha-*`).

## De dónde sale

Las ilustraciones y los dos clips (`originales/`) se hicieron con el generador de Canva, en la cuenta de Alex. Con ellos, `anime.py` monta las escenas: separa los dibujos de los clips (12 por segundo, como en la tele), anima la patada a partir de una sola ilustración (en sombra, la pierna se mueve por sus articulaciones: `pose`), dibuja el pasillo vacío, les da la forma de cada pantalla y los guarda en `public/pelicula/v4`.

    pip install numpy pillow opencv-python-headless     # y ffmpeg
    python anime.py alta
    python anime.py ancha golpe ocho                    # o solo unas escenas

## Dos reglas

1. Donde hay texto, pasillo casi a oscuras. Donde actúa el peleador, ningún texto encima.
2. De una escena a otra se pasa siempre por negro.

Qué sale en cada punto de la página está en `src/Spatial/guionPelicula.js`, y `server/pelicula.test.mjs` avisa si se rompe algo.

## Cambiar algo

- **Cuándo aparece o cuánto dura una escena:** `guionPelicula.js`. No hay que volver a montar nada.
- **Una ilustración o un clip:** se cambia en `originales/` (con la portada de referencia, para que siga siendo el mismo). Si es un clip, después `python recorta.py isnet-anime.onnx`. Si cambia el número de dibujos, ponlo también en `LARGO` (`guionPelicula.js`).
- **Las imágenes fijas de «El método» y «San Blas»:** salen de la película con `python scripts/pelicula/paradas.py`.
- **Encuadre en ordenador:** los números de `coloca` en cada escena de `anime.py`.
- **Al volver a montar, cambia el número de la carpeta** (`v4` → `v5`) en `anime.py`, en `src/Spatial/proyector.js` y en la imagen de portada de `SpatialApp.jsx`: los teléfonos guardan la anterior para siempre.

## Las fotos reales

`fotos.py` les da una misma luz y un mismo color, de cine, y las deja en `public/images/cine`. Solo toca luz y color: no retoca a nadie ni quita nada. Los originales siguen en su sitio.

## Cuándo no hay película

Con «reducir movimiento», ahorro de datos o un navegador sin lo necesario, queda la ilustración de la portada, desaparecen los tramos vacíos y la página se lee igual. Con mala cobertura sí la hay: se descarga primero lo que antes se ve, y si llegas a una escena que aún no está, ves el pasillo.
