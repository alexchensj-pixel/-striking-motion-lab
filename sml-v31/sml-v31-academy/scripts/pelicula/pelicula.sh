#!/bin/bash
# La película de la portada. Ver LEEME.md.
#   ./pelicula.sh viste                 baja el cuerpo de MB-Lab y viste al luchador: cuerpo, cara, pelo, guantes y tela (una vez; antes, ../muneco/muneco.sh prepara y figura)
#   ./pelicula.sh ensaya golpe          mueve al luchador y simula el pantalón (golpe, patada o saludo)
#   ./pelicula.sh rueda alta            rueda las tomas del teléfono; «ancha», las del ordenador. Se puede cortar y seguir: lo ya rodado no se repite
#   ./pelicula.sh saca alta             revela lo rodado y lo deja en public/pelicula/v2
#   ./pelicula.sh fotos                 da a las fotos reales la luz y el color de la película (public/images/cine)
# TRABAJO: carpeta de trabajo, la misma que la del muñeco.
set -euo pipefail
AQUI=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
RAIZ=$(cd "$AQUI/../.." && pwd)
SALE=$RAIZ/public/pelicula/v2   # si se vuelve a rodar, v3 aquí y en src/Spatial/proyector.js: los teléfonos guardan la anterior
TRABAJO=${TRABAJO:-$HOME/.cache/sml-muneco}
MBLAB_VERSION=063bff04e60f3e7c651fda628c30f5d83f3f3078
export PYTHONDONTWRITEBYTECODE=1
mkdir -p "$TRABAJO/rollo" "$SALE" && cd "$TRABAJO"
py() { venv/bin/python "$AQUI/$1" "${@:2}" 2>&1 | { grep -vE '^([0-9:.]+ +(blend|cycles|render) |Info|Fra:|Saved:|Read )|^$' || true; }; }
orden=${1:-}; shift || true
case $orden in
  viste) venv/bin/pip install -q OpenEXR
    # Lo de MB-Lab (AGPL) se queda en la carpeta de trabajo: aquí solo llegan las imágenes que salen de él
    for x in humanoid_library.blend vertices/m_la01_verts.json morphs/{human_male,m_la01}_morphs.json expressions_morphs/m_la01_exprs.json joints/human_male_joints.json vgroups/human_male_vgroups_base.json \
      textures/{human_male_{albedo,bump,displacement,eyelash,roughness},hum_m_{afro,latino}_albedo,iris_color}.png; do
      [ -s "mblab/$x" ] || curl -fsSL --create-dirs -o "mblab/$x" "https://raw.githubusercontent.com/animate1978/MB-Lab/$MBLAB_VERSION/data/$x"
    done
    py vestuario.py
    for x in hombros guantes cuerpo_mb tobilleras mascaras costuras pliegues; do py $x.py; done ;;
  ensaya) for n in "$@"; do py ensaya.py "$n"; done ;;
  rueda)
    if [ "${1:-alta}" = ancha ]; then f=ancha- P=Ancha g="1600 900" p="2400 1350 16" b="960 540 12"; else f= P= g="864 1728" p="1350 2700 16" b="540 1080 12"; fi   # la portada, más grande de lo que se ve: al reducirla gana detalle
    mkdir -p "rollo/${f}golpe" && echo 28 > "rollo/${f}golpe/desde.txt"   # lo anterior al fotograma 28 no se llega a ver
    OBTURADOR=0 py rueda.py golpe "rollo/${f}bruma" $b 0/1 "${P}Bruma" ub48
    OBTURADOR=0 py rueda.py golpe "rollo/${f}portada" $p 0/1 "${P}Portada" u13
    for k in 0 2 1 3; do  # de lo grueso a lo fino: se puede enseñar antes de acabar
      OBTURADOR=0.5 py rueda.py golpe "rollo/${f}golpe" $g 10 $k/4 "${P}Golpe" u145
      OBTURADOR=0.5 py rueda.py patada "rollo/${f}ocho" $g 10 $k/4 "${P}Ocho" u81
      OBTURADOR=0.5 py rueda.py saludo "rollo/${f}saludo" $g 12 $k/4 "${P}Saludo" u73
    done ;;
  saca)
    if [ "${1:-alta}" = ancha ]; then f=ancha- g="1600 900" p="1920 1080" b="960 540"; else f= g="864 1728" p="1080 2160" b="540 1080"; fi
    a=${f:-alta-}
    py empaqueta.py "rollo/${f}portada" "$SALE/${a}portada.sml" $p 76 expo=0.9 niebla=0.45 n=13 afila=60 cartel=84
    py empaqueta.py "rollo/${f}bruma" "$SALE/${a}bruma.sml" $b 58 expo=0.95 calma=0.5 charco=0.525 n=48 afila=0
    py empaqueta.py "rollo/${f}golpe" "$SALE/${a}golpe.sml" $g 64 medios=50 expo=0.9 niebla=0.45 n=145
    py empaqueta.py "rollo/${f}ocho" "$SALE/${a}ocho.sml" $g 64 medios=50 expo=0.85 niebla=0.45 n=81
    py empaqueta.py "rollo/${f}saludo" "$SALE/${a}saludo.sml" $g 64 medios=50 expo=0.85 niebla=0.45 n=65 ;;
  fotos) cd "$RAIZ" && "$TRABAJO/venv/bin/python" "$AQUI/fotos.py" ;;
  *) sed -n '2,8p' "$AQUI/pelicula.sh"; exit 1 ;;
esac
