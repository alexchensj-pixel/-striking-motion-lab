# El muñeco de «Fallos típicos»

En cada lección se ve el fallo al lado de cómo se hace. Lo hace un muñeco 3D propio, con los colores de SML. El mismo muñeco está en el laboratorio 3D, que se abre desde la lección y desde Mi SML. Aquí está todo lo necesario para corregir una postura o añadir una técnica.

## Corregir una postura

1. Cambia los números de esa técnica en `tecnicas.py`. Cada función devuelve las dos versiones, `mal` y bien: posición de la cadera, el pecho, las manos y los pies en cada momento.
2. `./muneco.sh prueba jab` dibuja en segundos una hoja con los momentos clave (arriba mal, abajo bien).
3. `./muneco.sh revisa jab` avisa si hay saltos o si algo se atraviesa.
4. `./muneco.sh final jab` dibuja el vídeo y la portada y los deja en `src/Assets`, como `error-jab.mp4` y `error-jab.webp`.
5. `./muneco.sh web` pasa el cambio al muñeco que se gira (`src/Assets/Muneco`).

La primera vez hay que preparar el equipo: `./muneco.sh prepara` y `./muneco.sh figura`. Hacen falta Python 3.13, git y ffmpeg. Trabaja en `~/.cache/sml-muneco` (se cambia con `TRABAJO=…`).

Los textos de debajo de cada mitad no están aquí: son los `commonErrors` con `clip` de `server/academyContent.mjs`.

## El muñeco que se gira

Es el laboratorio 3D (`guardia-3d.html`). Su pantalla y sus botones están en `src/guardia3d.jsx`; `src/Muneco/escena.js` dibuja el muñeco y `src/combat/render.js`, lo que va encima: trayectoria, objetivo, etiquetas y equilibrio. En `src/combat/moves.js` están las fases de cada técnica: en qué segundo empieza cada una, qué se explica y qué parte se señala. En las defensas, también el golpe del rival (`incoming`). Si cambias una animación, revísalo. `npm run test:combat` avisa si algo no cuadra.

## Los que llevan una pared

`codo-jab` y `codo-cross` enseñan el fallo «Abres el codo». `pared` pone una pared a ese lado, en metros desde el centro: en el fallo, el codo la toca; bien hecho, queda un palmo. `revisa` avisa si algo la atraviesa. Solo son para el vídeo de su lección: `web` se los salta. `fotos` saca además las de los pasos del ejercicio (`codo-jab-1.webp`…): segundo, centro y ancho en % de la mitad de la derecha.

## De dónde salen las posturas

Las de guardia, desplazamientos, jab, cross, crochet, las cuatro de esquivas, teep, low kick, middle kick y rodillas están medidas en los vídeos del entrenador: inclinación del tronco, ángulo de las rodillas, separación de los pies y altura de las manos. Las demás son una propuesta. El fallo de cada pareja también.

La mano que no pega toca siempre la oreja: es la regla del entrenador, y todas las técnicas salen de esa guardia y vuelven a ella. Con la mano ahí el brazo va muy doblado; por eso `pose.py` calcula antes los codos de toda la técnica, los saca del cuerpo y los suaviza (`Tecnica(guardia, pistas, M)`). Si un brazo da un tirón, `revisa` lo avisa: casi siempre es que la muñeca pasa pegada a su hombro, y se arregla con un punto de paso por delante.

Todos los jabs y los cross salen de `recto`: el puño va en línea recta de la oreja al objetivo y el codo, por debajo, hasta que el brazo se estira. Si cambias uno, cambia ahí y vuelve a dibujar todos los que lo usan: `jab`, `cross`, `juego-de-pies`, `combinaciones` y `pegar-y-esquivar`. `revisa` avisa si a mitad de camino el codo se abre más de 8 cm.

## Qué hay en cada archivo

- `figura.py`: construye el muñeco: cuerpo de atleta, cabeza sin cara, pantalón con caída de tela, cinturilla y guantes.
- `mallas.py`, `sdf.py`: lo que usa para alisar la cara y para dar forma a los guantes.
- `dibujos.py`: los colores y el S/ML del pantalón, la cinturilla y los guantes.
- `mat.py`, `luz.py`, `estudio.py`: colores, luces, cámara y encuadre.
- `pose.py`: coloca el cuerpo a partir de cadera, pecho, manos y pies.
- `tecnicas.py`: la guardia y cada técnica, mal y bien.
- `prueba.py`, `revisa.py`, `anima.py`, `une.py`: hoja rápida, comprobaciones, fotogramas y vídeo final.
- `web.py`: el muñeco ligero que se gira en el navegador.

## De dónde sale el cuerpo

De la malla base de [MakeHuman](https://github.com/makehumancommunity/mpfb2), que es CC0: se puede usar sin pedir permiso ni citar. De ese proyecto no se usa el código, solo la malla, el esqueleto y las formas del cuerpo. La letra del S/ML es Barlow Condensed, la misma de la web (licencia OFL).
