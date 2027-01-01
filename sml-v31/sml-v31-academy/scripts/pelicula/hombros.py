# hombros.py : acerca los hombros del esqueleto al cuerpo (estaban 2,5 cm demasiado abiertos) y lleva con ellos brazos, manos y guantes.
import bpy, json
import numpy as np
from mathutils import Vector
HOMBRO = np.array([0.192, 0.010, 1.440])  # el centro del hombro izquierdo; el derecho, en espejo
bpy.ops.wm.open_mainfile(filepath='cine.blend')
info = json.load(open('figura.json'))
if 'hombro0' in info:
    raise SystemExit('ya está hecho')
e = bpy.data.objects['Esqueleto']
bpy.ops.object.select_all(action='DESELECT')
e.select_set(True)
bpy.context.view_layer.objects.active = e
antes = {n: np.array(bpy.data.objects[n].matrix_world.translation) for n in ('Guante_l', 'Guante_r')}
bpy.ops.object.mode_set(mode='EDIT')
mueve = {}
for l, sg in (('l', 1), ('r', -1)):
    s0 = np.array(info['cubo'][l + '-shoulder'])
    d = HOMBRO * [sg, 1, 1] - s0
    mueve[l] = d
    eb = e.data.edit_bones
    eb['clavicle_' + l].tail = Vector(s0 + d)

    def baja(b):
        h, t, r = b.head.copy(), b.tail.copy(), b.roll
        b.use_connect = False
        b.head, b.tail = h + Vector(d), t + Vector(d)
        b.roll = r
        for c in b.children:
            baja(c)
    baja(eb['upperarm_' + l])
bpy.ops.object.mode_set(mode='OBJECT')
bpy.context.view_layer.update()
for l, d in mueve.items():
    for k, v in info['cubo'].items():
        if k.startswith(l + '-') and any(x in k for x in ('shoulder', 'elbow', 'hand', 'finger')):
            info['cubo'][k] = (np.array(v) + d).tolist()
    info[l]['muneca'] = (np.array(info[l]['muneca']) + d).tolist()
    info[l]['toca'] = (np.array(info[l]['toca']) + d).round(5).tolist()
    print(l, 'se mueve', d.round(4), 'guante', (np.array(bpy.data.objects['Guante_' + l].matrix_world.translation) - antes['Guante_' + l]).round(4))
info['hombro0'] = True
json.dump(info, open('figura.json', 'w'))
print({k: np.round(v, 3).tolist() for k, v in info['cubo'].items() if any(x in k for x in ('shoulder', 'elbow', '-hand', 'clavicle'))})
bpy.ops.wm.save_as_mainfile(filepath='cine.blend')
