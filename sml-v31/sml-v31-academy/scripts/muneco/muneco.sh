#!/bin/bash
# El muñeco de «Fallos típicos». Ver LEEME.md.
#   ./muneco.sh prepara              descarga Blender y el cuerpo (una vez)
#   ./muneco.sh figura               construye el muñeco (una vez, o al cambiar figura.py)
#   ./muneco.sh prueba jab cross     hoja rápida de cada técnica, para corregir posturas
#   ./muneco.sh revisa jab cross     avisa si hay saltos, si algo se atraviesa o si un codo se abre
#   ./muneco.sh final jab cross      dibuja el vídeo y su portada y los deja en la web (unos 5 minutos cada una)
#   ./muneco.sh web                  saca el muñeco que se gira en el navegador, con todas las técnicas
# TRABAJO: carpeta de trabajo. CALIDAD: «ancho alto muestras fps» de cada mitad; por defecto, 540 676 8 30.
set -euo pipefail
AQUI=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ASSETS=$AQUI/../../src/Assets
TRABAJO=${TRABAJO:-$HOME/.cache/sml-muneco}
export PYTHONDONTWRITEBYTECODE=1
mkdir -p "$TRABAJO" && cd "$TRABAJO"
py() { venv/bin/python "$AQUI/$1" "${@:2}" 2>&1 | { grep -vE '^([0-9:.]+ +(blend|cycles|render) |Info|Fra:|Saved:|Read )|^$' || true; }; }
orden=${1:-}; shift || true
case $orden in
  prepara)
    python3.13 -m venv venv && venv/bin/pip install -q bpy==5.3.1 numpy scipy scikit-image pillow
    git clone -q --filter=blob:none --no-checkout https://github.com/makehumancommunity/mpfb2.git
    cd mpfb2/ && D=/src/mpfb/data
    git sparse-checkout set --no-cone $D/3dobjs/base.obj $D/rigs/standard/ "$D/targets/macrodetails/*male-young*" "$D/targets/macrodetails/**/*male-young-maxmuscle*" "$D/targets/arms/?-*arm*muscle-incr*" \
      "$D/targets/legs/?-*leg-muscle-incr*" "$D/targets/torso/torso-muscle-*-incr*" "$D/targets/torso/torso-vshape-incr*" "$D/targets/stomach/stomach-tone-incr*" "$D/targets/pelvis/*tone-incr*"
    git checkout -q 30c159e4632ce72a6c0c6ec9650987cf432608cc && cd ..
    curl -fsSL -o letra.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/BarlowCondensed-Black.ttf ;;  # la letra del S/ML
  figura) py figura.py ;;
  revisa) py revisa.py "$@" ;;
  prueba) for n in "$@"; do py prueba.py "$n" "$TRABAJO/prueba-$n.jpg"; done ;;
  final)
    for n in "$@"; do rm -rf "final/$n"; done
    for n in "$@"; do for l in mal bien; do for p in 0 1; do echo "$n $l $p"; done; done; done |
      AQUI=$AQUI CALIDAD=${CALIDAD:-540 676 8 30} xargs -P 4 -L 1 bash -c 'venv/bin/python "$AQUI/anima.py" $0 $1 final/$0/$1 $CALIDAD $2/2 | grep dibujados'
    for n in "$@"; do py une.py "$n" final "final/$n" && cp "final/$n.mp4" "$ASSETS/Video/academy/error-$n.mp4" && cp "final/$n.webp" "$ASSETS/Images/academy/error-$n.webp"
      for f in final/"$n"-[0-9].webp; do [ ! -e "$f" ] || cp "$f" "$ASSETS/Images/academy/"; done; done ;;
  web) rm -rf web && py web.py web && cp web/* "$ASSETS/Muneco/" ;;
  *) sed -n '2,9p' "$AQUI/muneco.sh"; exit 1 ;;
esac
