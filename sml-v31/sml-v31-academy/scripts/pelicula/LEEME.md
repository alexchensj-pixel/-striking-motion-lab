# La película de la portada

El fondo de la página principal es una película rodada en un pasillo 3D propio. El luchador se mueve como el de las lecciones (`../muneco`), pero aquí tiene otro cuerpo, con cara, piel y pelo: es inventado, no es nadie real. No es un vídeo: avanza con el dedo. Tiene cinco tomas:

- `portada`: la guardia de cerca. Respira mientras no tocas nada.
- `bruma`: el pasillo vacío y casi a oscuras que va detrás de los textos. Acaba donde empieza.
- `golpe`: abre la guardia y el guante llena la pantalla.
- `ocho`: la patada delante de un 8 dibujado con tubo de luz, en «8 semanas».
- `saludo`: te ofrece el guante antes de reservar.

Cada toma se rueda dos veces, de pie para el teléfono (`alta-*`) y apaisada para el ordenador (`ancha-*`).

## Dos reglas

1. Donde hay texto, pasillo vacío y casi a oscuras: los tubos del techo son horizontales y, encendidos, tachan los renglones. Donde actúa el luchador, ningún texto encima.
2. De una escena a otra se pasa siempre por negro.

Qué sale en cada punto de la página está en `src/Spatial/guionPelicula.js`, y `server/pelicula.test.mjs` avisa si se rompe alguna de las dos.

## Cambiar algo

- **Cuándo aparece o cuánto dura una escena:** `guionPelicula.js`. No hace falta volver a rodar.
- **Cámara, luces o decorado:** la clase de esa toma en `planes.py` y los materiales en `cine.py`. `mira.py` revela unos fotogramas sueltos para verlo antes.
- **La cara y el cuerpo:** las medidas (mandíbula, cuello, músculo, cintura), al principio de `cuerpo_mb.py`; cuánto se marca el músculo, en `musculo` (`cine.py`). Serio o con media sonrisa, `gesto` en cada toma de `planes.py`. Solo afecta a la película; las lecciones siguen igual.
- **El pelo y las cejas:** dónde hay, en `mascaras.py`; largo y cantidad, en `cine.py`.
- **Guantes:** la forma, en `guantes.py`; las costuras, en `costuras.py`; el cuero, en `cuero` (`cine.py`).
- **Tela del pantalón:** los pliegues, en `pliegues.py`.
- **Luz:** `luces_base` (`planes.py`): una lámpara pequeña desde arriba, como en un ring, y naranja y azul a los lados. Con luz de frente parece un videojuego. Una lámpara pequeña se ve como una mancha en la niebla: por eso la de detrás y la de arriba no la tocan.
- **Lo que hace el luchador:** `tomas.py`, y después `./pelicula.sh ensaya golpe`. Si solo cambian los brazos o la cabeza, `SIN_TELA=1` delante aprovecha el pantalón ya simulado.
- **Color y contraste:** `revela.py` y los ajustes de `./pelicula.sh saca`. Tampoco hay que volver a rodar.

- **Si al moverse se ve doble:** la web funde cada fotograma con el siguiente. Donde el cuerpo va deprisa hacen falta los de en medio (`SE_RUEDA` de cada toma en `planes.py`; los mismos números en `pelicula.test.mjs`); donde algo solo se acerca (la cámara, o el guante que viene de frente) está `ANCLA`, que le dice a la web cuánto igualar el tamaño antes de fundir.

Con lo nuevo listo: `./pelicula.sh rueda alta`, `./pelicula.sh saca alta`, y lo mismo con `ancha`. Cada fotograma tarda cerca de un minuto (la portada, casi tres) y cada juego tiene unos 240. Se puede parar y seguir otro día.

**Si se vuelve a rodar, cambia el número de la carpeta** (`v2` → `v3`) en `pelicula.sh`, en `src/Spatial/proyector.js` y en la imagen de portada de `SpatialApp.jsx`: los teléfonos guardan la anterior para siempre.

## De dónde sale el cuerpo

De [MB-Lab](https://github.com/animate1978/MB-Lab), un creador de personajes libre. Sus archivos (mallas, texturas, gestos) tienen licencia AGPL 3; las imágenes que se sacan con ellos son de quien las hace y se pueden usar en un negocio ([licencia](https://mb-lab-docs.readthedocs.io/en/latest/license.html)). Por eso **sus archivos no están aquí ni deben subirse**: `./pelicula.sh viste` los baja a la carpeta de trabajo, siempre de la misma versión, y a la web solo llegan los fotogramas.

Desde cero: `../muneco/muneco.sh prepara` y `figura`, `./pelicula.sh viste`, y `./pelicula.sh ensaya golpe patada saludo`.

## Las fotos reales

`fotos.py` les da la luz y el color de la película y las deja en `public/images/cine`. Solo toca luz y color: no retoca a nadie ni quita nada. Los originales siguen en su sitio.

## Cuándo no hay película

Con «reducir movimiento», ahorro de datos o un navegador sin lo necesario, queda la foto de la portada, desaparecen los tramos vacíos y la página se lee igual.

Con mala cobertura sí la hay. Las tomas se descargan de dos en dos, primero las que antes se ven, y las dos últimas solo si la persona empieza a bajar (`ORDEN`, en `proyector.js`). Si llega a una escena que aún no ha bajado, ve el pasillo; en la del 8, el número sale escrito.
