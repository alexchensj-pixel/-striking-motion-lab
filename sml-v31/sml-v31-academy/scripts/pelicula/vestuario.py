# vestuario.py : de figura.blend a cine.blend. Añade pelo rapado, tobilleras, costuras y un pantalón con tela más fina para simularlo.
import bpy, sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import dibujos
bpy.ops.wm.open_mainfile(filepath='figura.blend')
O = bpy.data.objects
cu = O['Cuerpo']
n = len(cu.data.vertices)
v = np.empty(n * 3, 'f'); cu.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))

# --- pelo: la línea del pelo baja de la frente a la nuca y deja libres las orejas
linea = 1.742 - np.clip((v[:, 1] + 0.150) / 0.19, 0, 1) ** 0.8 * 0.150
d = sm(v[:, 2], linea - 0.004, linea + 0.016)
oreja = (np.abs(v[:, 0]) > 0.060) & (v[:, 2] < 1.690) & (v[:, 1] < 0.0)
d[oreja] = 0
d[v[:, 2] < 1.55] = 0
g = cu.vertex_groups.new(name='pelo')
for i in np.nonzero(d > 0.01)[0]:
    g.add([int(i)], float(d[i]), 'REPLACE')

a = cu.data.attributes.new('rapado', 'FLOAT', 'POINT'); a.data.foreach_set('value', d.astype('f'))

# --- tobilleras: la piel del tobillo, dos milímetros por fuera
def banda(nombre, z0, z1, aire, filtro):
    import bmesh
    me = cu.data.copy()
    o = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(o)
    for a in cu.vertex_groups:
        o.vertex_groups.new(name=a.name)
    bm = bmesh.new(); bm.from_mesh(me)
    fuera = [f for f in bm.faces if not all(filtro(x.co) for x in f.verts)]
    bmesh.ops.delete(bm, geom=fuera, context='FACES')
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True, smooth=0.6)
    for co, no in (((0, 0, z0), (0, 0, -1)), ((0, 0, z1), (0, 0, 1))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.normal_update()
    for x in bm.verts:
        x.co += x.normal * aire
    bm.to_mesh(me); bm.free()
    me.materials.clear()
    m = o.modifiers.new('Esqueleto', 'ARMATURE'); m.object = O['Esqueleto']
    m = o.modifiers.new('Grosor', 'SOLIDIFY'); m.thickness, m.offset = 0.0022, 1
    m = o.modifiers.new('Canto', 'BEVEL'); m.width, m.segments, m.limit_method = 0.0008, 2, 'ANGLE'
    m = o.modifiers.new('Fino', 'SUBSURF'); m.levels, m.render_levels = 0, 1
    return o
banda('Tobillera', 0.068, 0.205, 0.0012, lambda c: 0.045 < c.z < 0.24 and abs(c.x) < 0.4 and c.y > -0.075)

# --- pantalón: más puntos, y la tela la mueve el simulador
pt = O['Pantalon']
for m in list(pt.modifiers):
    pt.modifiers.remove(m)
bpy.ops.object.select_all(action='DESELECT'); pt.select_set(True); bpy.context.view_layer.objects.active = pt
m = pt.modifiers.new('mas', 'SUBSURF'); m.levels = 1; m.subdivision_type = 'CATMULL_CLARK'
bpy.ops.object.modifier_apply(modifier=m.name)
print('pantalón', len(pt.data.vertices), 'puntos', [g.name for g in pt.vertex_groups if g.name in ('sujeto', 'por_fuera')])

# --- costuras del guante: surcos en el relieve e hilo claro
def costura(px=4096):
    w, h = px, px // 2
    surco, hilo = Image.new('L', (w, h), 0), Image.new('L', (w, h), 0)
    a, b = ImageDraw.Draw(surco), ImageDraw.Draw(hilo)
    t = np.linspace(0, 1, 400)
    lineas = []
    for u0, s in ((0.5 - 0.205, 1), (0.5 + 0.205, -1)):  # una a cada canto, del puño a los nudillos
        lineas.append([((u0 + s * 0.030 * np.sin(x * 3.1)) * w, h * (1 - (0.17 + 0.68 * x))) for x in t])
    lineas.append([(w * x, h * (1 - 0.165)) for x in t])  # la del puño, alrededor
    lineas.append([(w * (0.5 + (x - 0.5) * 0.41), h * (1 - (0.70 + 0.055 * np.cos((x - 0.5) * 3.1)))) for x in t])  # la de los nudillos
    for L in lineas:
        a.line(L, fill=255, width=15, joint='curve')
        p = np.array(L); s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        tg = np.gradient(p, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-6); no = np.stack([-tg[:, 1], tg[:, 0]], 1)
        for lado in (-1, 1):
            q = p + no * lado * 22
            for k in np.arange(0, s_[-1], 27):
                e0, e1 = [np.array([np.interp(k + z, s_, q[:, c]) for c in (0, 1)]) for z in (0, 15)]
                b.line([tuple(e0), tuple(e1)], fill=255, width=5)
    surco.filter(ImageFilter.GaussianBlur(2.2)).save('costura-surco.png'); hilo.filter(ImageFilter.GaussianBlur(0.8)).save('costura-hilo.png')
costura()
bpy.ops.wm.save_as_mainfile(filepath='cine.blend')
