# La película de la portada

El fondo de la página principal es una película rodada en un pasillo 3D propio con el mismo luchador de las lecciones (`../muneco`), aquí con cara: no es nadie real. No es un vídeo: avanza con el dedo. Tiene cinco tomas:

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
- **La cara:** las facciones, en `../muneco/figura.py` (`CARA`); pelo, cejas y barba, en `pon_cara` (`cine.py`). Cuánta sombra lleva y cuánto se le ven los ojos, `SOMBRA` y `MIRADA` de cada toma en `planes.py`. Siempre en penumbra: con luz de frente parece un videojuego.
- **El cuerpo:** cuánto se marca el músculo, en `musculo` (`cine.py`). Solo afecta a la película; las lecciones siguen igual.
- **Lo que hace el luchador:** `tomas.py`, y después `./pelicula.sh ensaya golpe`. Si solo cambian los brazos o la cabeza, `SIN_TELA=1` delante aprovecha el pantalón ya simulado.
- **Color y contraste:** `revela.py` y los ajustes de `./pelicula.sh saca`. Tampoco hay que volver a rodar.

- **Si al moverse se ve doble:** la web funde cada fotograma con el siguiente. Donde el cuerpo va deprisa hacen falta los de en medio (`SE_RUEDA` de cada toma en `planes.py`; los mismos números en `pelicula.test.mjs`); donde algo solo se acerca (la cámara, o el guante que viene de frente) está `ANCLA`, que le dice a la web cuánto igualar el tamaño antes de fundir.

Con lo nuevo listo: `./pelicula.sh rueda alta`, `./pelicula.sh saca alta`, y lo mismo con `ancha`. Cada fotograma tarda entre 15 y 60 segundos y cada juego tiene unos 240. Se puede parar y seguir otro día.

**Si se vuelve a rodar, cambia el número de la carpeta** (`v1` → `v2`) en `pelicula.sh`, en `src/Spatial/proyector.js` y en la imagen de portada de `SpatialApp.jsx`: los teléfonos guardan la anterior para siempre.

## Las fotos reales

`fotos.py` les da la luz y el color de la película y las deja en `public/images/cine`. Solo toca luz y color: no retoca a nadie ni quita nada. Los originales siguen en su sitio.

## Cuándo no hay película

Con «reducir movimiento», ahorro de datos o un navegador sin lo necesario, queda la foto de la portada, desaparecen los tramos vacíos y la página se lee igual.

Con mala cobertura sí la hay. Las tomas se descargan de dos en dos, primero las que antes se ven, y las dos últimas solo si la persona empieza a bajar (`ORDEN`, en `proyector.js`). Si llega a una escena que aún no ha bajado, ve el pasillo; en la del 8, el número sale escrito.
