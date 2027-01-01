#!/bin/bash
# La película de la portada. Ver LEEME.md.
#   ./pelicula.sh viste                 la cara, el pelo rapado, las costuras y la tela fina del luchador (una vez; antes, ../muneco/muneco.sh prepara y figura)
#   ./pelicula.sh ensaya golpe          mueve al luchador y simula el pantalón (golpe, patada o saludo)
#   ./pelicula.sh rueda alta            rueda las tomas del teléfono; «ancha», las del ordenador. Se puede cortar y seguir: lo ya rodado no se repite
#   ./pelicula.sh saca alta             revela lo rodado y lo deja en public/pelicula/v1
#   ./pelicula.sh fotos                 da a las fotos reales la luz y el color de la película (public/images/cine)
# TRABAJO: carpeta de trabajo, la misma que la del muñeco.
set -euo pipefail
AQUI=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
RAIZ=$(cd "$AQUI/../.." && pwd)
SALE=$RAIZ/public/pelicula/v1   # si se vuelve a rodar, v2 aquí y en src/Spatial/proyector.js: los teléfonos guardan la anterior
TRABAJO=${TRABAJO:-$HOME/.cache/sml-muneco}
export PYTHONDONTWRITEBYTECODE=1
mkdir -p "$TRABAJO/rollo" "$SALE" && cd "$TRABAJO"
py() { venv/bin/python "$AQUI/$1" "${@:2}" 2>&1 | { grep -vE '^([0-9:.]+ +(blend|cycles|render) |Info|Fra:|Saved:|Read )|^$' || true; }; }
orden=${1:-}; shift || true
case $orden in
  viste) venv/bin/pip install -q OpenEXR
    (cd mpfb2 && D=/src/mpfb/data/targets && git sparse-checkout add "$D/head/head-square*" "$D/chin/chin-*-incr*" "$D/cheek/?-cheek-*" "$D/eyebrows/eyebrows-trans-*" \
      "$D/nose/nose-*-incr*" "$D/mouth/mouth-*-incr*" "$D/expression/units/caucasian/*")
    CARA=1 py ../muneco/figura.py   # el mismo cuerpo que en las lecciones, pero con facciones
    py vestuario.py ;;
  ensaya) for n in "$@"; do py ensaya.py "$n"; done ;;
  rueda)
    if [ "${1:-alta}" = ancha ]; then f=ancha- P=Ancha g="1600 900 8" p="1920 1080 10" b="960 540 12"; else f= P= g="864 1728 8" p="1080 2160 10" b="540 1080 12"; fi
    mkdir -p "rollo/${f}golpe" && echo 28 > "rollo/${f}golpe/desde.txt"   # lo anterior al fotograma 28 no se llega a ver
    OBTURADOR=0 py rueda.py golpe "rollo/${f}bruma" $b 0/1 "${P}Bruma" ub48
    OBTURADOR=0 py rueda.py golpe "rollo/${f}portada" $p 0/1 "${P}Portada" u13
    for k in 0 2 1 3; do  # de lo grueso a lo fino: se puede enseñar antes de acabar
      OBTURADOR=0.5 py rueda.py golpe "rollo/${f}golpe" $g $k/4 "${P}Golpe" u145
      OBTURADOR=0.5 py rueda.py patada "rollo/${f}ocho" $g $k/4 "${P}Ocho" u81
      OBTURADOR=0.5 py rueda.py saludo "rollo/${f}saludo" $g $k/4 "${P}Saludo" u73
    done ;;
  saca)
    if [ "${1:-alta}" = ancha ]; then f=ancha- g="1600 900" p="1920 1080" b="960 540"; else f= g="864 1728" p="1080 2160" b="540 1080"; fi
    a=${f:-alta-}
    py empaqueta.py "rollo/${f}portada" "$SALE/${a}portada.sml" $p 76 expo=0.9 n=13 afila=60 cartel=84
    py empaqueta.py "rollo/${f}bruma" "$SALE/${a}bruma.sml" $b 58 expo=0.95 calma=0.5 charco=0.525 n=48 afila=0
    py empaqueta.py "rollo/${f}golpe" "$SALE/${a}golpe.sml" $g 64 medios=50 expo=0.9 n=145 costura=1
    py empaqueta.py "rollo/${f}ocho" "$SALE/${a}ocho.sml" $g 64 medios=50 expo=0.85 n=81
    py empaqueta.py "rollo/${f}saludo" "$SALE/${a}saludo.sml" $g 64 medios=50 expo=0.85 n=65 ;;
  fotos) cd "$RAIZ" && "$TRABAJO/venv/bin/python" "$AQUI/fotos.py" ;;
  *) sed -n '2,8p' "$AQUI/pelicula.sh"; exit 1 ;;
esac
