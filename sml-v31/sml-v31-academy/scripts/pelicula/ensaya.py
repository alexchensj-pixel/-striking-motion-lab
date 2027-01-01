# ensaya.py toma : mueve el esqueleto, simula el pantalón y guarda toma-<n>.blend, listo para rodar
import bpy, sys, time, math, struct, os
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import pose, tecnicas, tomas
n = sys.argv[1]
FPS, PRE = 30, 36  # PRE: fotogramas para ir del reposo a la primera postura y que la tela se asiente
bpy.ops.wm.open_mainfile(filepath='cine.blend')
s = bpy.context.scene
O = bpy.data.objects
s.render.fps = FPS
M = pose.Muneco()
pistas, dura = getattr(tomas, n)()
tec = pose.Tecnica(tecnicas.GUARDIA, pistas, M)
N = round(dura * FPS)
s.frame_start, s.frame_end = 1, PRE + N + 1
pb = M.e.pose.bones
for b in pb:
    b.rotation_mode = 'QUATERNION'
ant = {}


def clave(f):
    for b in pb:
        q = b.rotation_quaternion.copy()
        if b.name in ant and q.dot(ant[b.name]) < 0:
            q.negate(); b.rotation_quaternion = q
        ant[b.name] = q
        b.keyframe_insert('location', frame=f)
        b.keyframe_insert('rotation_quaternion', frame=f)


for b in pb:
    b.matrix_basis.identity()
clave(1)
M.aplica(M.resuelve(tec.en(0)))
clave(PRE - 14); clave(PRE)
for i in range(1, N + 2):
    M.aplica(M.resuelve(tec.en(i / FPS)))
    clave(PRE + i)
# --- tela
pt, ch = O['Pantalon'], O['Choque']
base = np.empty(len(pt.data.vertices) * 3, 'f'); pt.data.vertices.foreach_get('co', base)
if 'rest_position' not in pt.data.attributes:
    a = pt.data.attributes.new('rest_position', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', base)
m = pt.modifiers.new('Esqueleto', 'ARMATURE'); m.object = M.e
c = ch.modifiers.new('Choque', 'COLLISION'); q = ch.collision
q.thickness_outer, q.thickness_inner, q.cloth_friction, q.damping = 0.005, 0.02, 6, 0.3
ch.hide_set(False); ch.hide_viewport = False
m = pt.modifiers.new('Tela', 'CLOTH'); x = m.settings
x.quality, x.mass, x.air_damping = 7, 0.10, 0.8
x.tension_stiffness = x.compression_stiffness = 18
x.shear_stiffness, x.bending_stiffness = 5, 0.012  # raso: dobla con nada
x.tension_damping = x.compression_damping = x.shear_damping = 4
x.bending_damping = 0.2
x.vertex_group_mass, x.pin_stiffness = 'sujeto', 1
k = m.collision_settings
k.distance_min, k.collision_quality, k.use_self_collision = 0.004, 3, False
m.point_cache.frame_start, m.point_cache.frame_end = 1, PRE + N + 1
ocultos = [o for o in O if o.type == 'MESH' and o not in (pt, ch)]
for o in ocultos:
    o.hide_viewport = True
t = time.time()
puntos = []
ya = os.environ.get('SIN_TELA') == '1' and os.path.exists(f'tela-{n}.mdd')  # si solo cambian brazos o cabeza, vale la tela de antes
for f in range(1, PRE + N + 2) if not ya else ():
    s.frame_set(f)
    e = pt.evaluated_get(bpy.context.evaluated_depsgraph_get())
    a = np.empty(len(e.data.vertices) * 3, 'f'); e.data.vertices.foreach_get('co', a)
    puntos.append(a)
    if f % 20 == 0:
        print('tela', f, round(time.time() - t), 's', flush=True)
if not ya:
    print('tela', len(puntos), 'fotogramas en', round(time.time() - t), 's')
    P = np.array(puntos)
    print('punto que más se mueve por fotograma (cm):', (np.abs(np.diff(P[PRE:], axis=0)).max(1) * 100).round(1)[::6])
    with open(f'tela-{n}.mdd', 'wb') as g:
        g.write(struct.pack('>2i', len(P), P.shape[1] // 3))
        g.write(np.arange(len(P), dtype='>f4').tobytes())
        g.write(P.astype('>f4').tobytes())
for o in ocultos:
    o.hide_viewport = False
pt.modifiers.clear(); ch.modifiers.clear()
bpy.data.objects.remove(ch)
m = pt.modifiers.new('Tela', 'MESH_CACHE'); m.cache_format, m.filepath = 'MDD', os.path.abspath(f'tela-{n}.mdd')
m.frame_start, m.factor, m.interpolation, m.time_mode, m.play_mode, m.deform_mode = 1, 1, 'LINEAR', 'FRAME', 'SCENE', 'OVERWRITE'
m.forward_axis, m.up_axis = 'POS_Y', 'POS_Z'
m = pt.modifiers.new('Grosor', 'SOLIDIFY'); m.thickness, m.offset = 0.0016, 1
m = pt.modifiers.new('Fino', 'SUBSURF'); m.levels, m.render_levels = 0, 1
s['pre'], s['n'], s['fps'] = PRE, N, FPS
bpy.ops.wm.save_as_mainfile(filepath=f'toma-{n}.blend')
