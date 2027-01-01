# rueda.py toma carpeta ancho alto muestras parte/partes [plan] t1,t2,... | desde:hasta:cuantos : rueda fotogramas de una toma ya ensayada
import bpy, sys, os, time, math, json
import numpy as np
from mathutils import Vector
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import cine, luz, pose, planes
from cine import O
n, carpeta, w, h, mu, parte, plan, tt = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], sys.argv[7], sys.argv[8]
p0, p1 = [int(x) for x in parte.split('/')]
P = getattr(planes, plan)
if tt[0] == 'u':  # u40: cuarenta fotogramas repartidos por el recorrido del dedo (ub32: en bucle, sin repetir el último)
    c = int(tt.strip('ub'))
    tt = np.interp(np.arange(c) / (c if 'b' in sys.argv[8] else c - 1), *P.RITMO)
elif ':' in tt:
    a, b, c = tt.split(':')
    tt = np.linspace(float(a), float(b), int(c))
else:
    tt = [float(x) for x in tt.split(',')]
os.makedirs(carpeta, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=f'toma-{n}.blend')
s = cine.rueda(w, h, mu)
cine.viste(sombra=getattr(P, 'SOMBRA', 0.62))
P.decorado(s)
pre, fps = s['pre'], s['fps']
obt = float(os.environ.get('OBTURADOR', 0))
if obt and plan not in ('Portada', 'Bruma'):
    s.render.motion_blur_shutter = obt
desde = int(open(f'{carpeta}/desde.txt').read()) if os.path.exists(f'{carpeta}/desde.txt') else 0
quien, hecha = getattr(P, 'ANCLA', None), f'{carpeta}/ancla.json'  # dónde cae el cuerpo en cada fotograma (de 0 a 1, desde arriba a la izquierda) y a qué tamaño
if quien and not (os.path.exists(hecha) and os.path.getmtime(hecha) > max(os.path.getmtime(x) for x in (planes.__file__, f'toma-{n}.blend'))):
    from bpy_extras.object_utils import world_to_camera_view as cae
    an, suelto = [], isinstance(quien[0], str)  # suelto: un objeto que se mueve, como el guante que viene de frente
    for t in tt:
        if suelto:
            s.frame_set(int(pre + t * fps), subframe=(pre + t * fps) % 1)
        P.en(s, t, w / h)
        bpy.context.view_layer.update()
        if suelto:
            o = bpy.data.objects[quien[0]].evaluated_get(bpy.context.evaluated_depsgraph_get())
            c = sum((o.matrix_world @ Vector(e) for e in o.bound_box), Vector()) / 8
            c += (s.camera.matrix_world.translation - c).normalized() * quien[1]
        else:
            c = Vector(quien)
        a, b = (cae(s, s.camera, c + Vector((0, 0, z))) for z in (0, 0.1))
        an.append([round(a.x, 5), round(1 - a.y, 5), round((b.y - a.y) * 10, 5)])
    json.dump(an, open(hecha, 'w'))
solo = [int(x) for x in os.environ['SOLO'].split(',')] if 'SOLO' in os.environ else None  # SOLO=44,56: solo esos fotogramas
for i, t in enumerate(tt):
    if solo is not None and i not in solo:
        continue
    if i < desde or not ('TODO' in os.environ or getattr(P, 'SE_RUEDA', lambda i: True)(i)):
        continue
    sal = f'{carpeta}/{i:04d}.exr'
    if i % p1 != p0 or os.path.exists(sal + '_Aire.exr'):
        continue
    t0 = time.time()
    f = pre + t * fps
    s.frame_set(int(f), subframe=f - int(f))
    a, b = getattr(P, 'MOVIDO', (0, 9999))
    s.render.use_motion_blur = bool(obt) and plan not in ('Portada', 'Bruma') and a <= i <= b
    P.en(s, t, w / h)
    cine.niebla_en(sal)
    s.render.filepath = os.path.abspath(sal)
    bpy.ops.render.render(write_still=True)
    t1 = time.time()
    cine.rueda_aire(sal)
    print('rodado', i, round(float(t), 3), round(t1 - t0, 1), '+', round(time.time() - t1, 1), 's', flush=True)
