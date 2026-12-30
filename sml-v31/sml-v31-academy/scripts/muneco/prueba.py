# prueba.py tecnica salida.jpg [momentos] : hoja rápida para corregir posturas. Arriba «mal», abajo «bien».
import bpy, os, sys
from PIL import Image
import estudio, pose, tecnicas

n, salida = sys.argv[1:3]
X = tecnicas.TECNICAS[n]
bpy.ops.wm.open_mainfile(filepath='figura.blend')
s = estudio.monta(*X['cam'], 280, 350, 6, linea=X.get('linea'), pared=X.get('pared'))
s.cycles.adaptive_threshold = 0.2
M = pose.Muneco()
estudio.encuadra(s, M, X, lambda p: pose.Tecnica(tecnicas.GUARDIA, p, M), **X.get('encuadre', {}))
lados = [X[l]() for l in ('mal', 'bien')]
momentos = [float(t) for t in sys.argv[3].split(',')] if len(sys.argv) > 3 else [0.3, 0.55, 0.8, lados[0]['clave'], 1.4, 1.7]
tmp = os.path.abspath(f'prueba-{n}.png')
hoja = Image.new('RGB', (284 * len(momentos), 708), (50, 50, 50))
for f, d in enumerate(lados):
    tecnica = pose.Tecnica(tecnicas.GUARDIA, d['pistas'], M)
    for c, t in enumerate(momentos):
        M.aplica(M.resuelve(tecnica.en(t)))
        s.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        hoja.paste(Image.open(tmp).convert('RGB'), (284 * c + 2, 354 * f + 2))
        for l in 'lr':
            if M.J['alcance_p' + l] > 1:
                print(f'{("mal", "bien")[f]} {t}: la pierna {l} no llega ({M.J["alcance_p" + l]:.2f})')
hoja.save(salida, quality=88)
os.remove(tmp)
print(salida)
