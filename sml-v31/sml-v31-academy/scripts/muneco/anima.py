# anima.py tecnica lado carpeta ancho alto muestras fps parte/partes : dibuja los fotogramas de un lado. Los que se repiten se dibujan una vez.
# La parte 0 guarda además datos.json: qué fotograma va en cada momento y dónde cae cada articulación en la imagen (para los aros).
import bpy, hashlib, json, os, sys, time
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
import estudio, pose, tecnicas

n, lado, carpeta = sys.argv[1:4]
ancho, alto, muestras, fps = [int(x) for x in sys.argv[4:8]]
parte, partes = [int(x) for x in sys.argv[8].split('/')]
X = tecnicas.TECNICAS[n]
bpy.ops.wm.open_mainfile(filepath='figura.blend')
s = estudio.monta(*X['cam'], ancho, alto, muestras * X.get('nitidez', 1), linea=X.get('linea'), pared=X.get('pared'))
M = pose.Muneco()
estudio.encuadra(s, M, X, lambda p: pose.Tecnica(tecnicas.GUARDIA, p, M), **X.get('encuadre', {}))
bpy.context.view_layer.update()
d = X[lado]()
tecnica = pose.Tecnica(tecnicas.GUARDIA, d['pistas'], M)
os.makedirs(carpeta, exist_ok=True)

inicio = time.time()
primera, rep, puntos, hechos = {}, [], [], 0
for i in range(round(d['T'] * fps)):
    T = M.resuelve(tecnica.en(i / fps))
    huella = hashlib.md5(np.round(np.concatenate([T[x].m().ravel() for x in sorted(T)]), 4).tobytes()).hexdigest()
    rep.append(primera.setdefault(huella, i))
    puntos.append({j: [round(float(c), 4) for c in world_to_camera_view(s, s.camera, Vector(v.tolist()))[:2]] for j, v in M.J.items() if isinstance(v, np.ndarray)})
    if rep[-1] == i and i % partes == parte:
        M.aplica(T)
        s.render.filepath = f'{carpeta}/{i:04d}.png'
        bpy.ops.render.render(write_still=True)
        hechos += 1
if not parte:
    json.dump(dict(rep=rep, puntos=puntos, clave=d['clave'], fps=fps), open(f'{carpeta}/datos.json', 'w'))
print(n, lado, len(rep), 'fotogramas,', hechos, 'dibujados en', round(time.time() - inicio), 's')
