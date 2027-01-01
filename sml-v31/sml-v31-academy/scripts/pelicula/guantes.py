# guantes.py : vuelve a modelar los guantes (sdf.py) y los cambia en cine.blend, en la misma mano y el mismo sitio
import bpy, sys, os
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import sdf


def losa(P, puntos, cx=0.0, corona=0.0):
    """Un acolchado que se enrolla: `puntos` = (y, z, medio ancho, grosor) a lo largo de su curva. `corona`: cuánto abulta el centro más que los cantos."""
    x, y, z = np.abs(P[..., 0] - cx), P[..., 1], P[..., 2]
    c = sdf.curva(puntos)
    d = np.full(P.shape[:-1], np.inf)
    for (y0, z0, w0, r0), (y1, z1, w1, r1) in zip(c, c[1:]):
        dy, dz = y1 - y0, z1 - z0
        h = np.clip(((y - y0) * dy + (z - z0) * dz) / (dy * dy + dz * dz), 0, 1)
        plano = np.hypot(y - y0 - h * dy, z - z0 - h * dz)
        w, r = w0 + (w1 - w0) * h, r0 + (r1 - r0) * h
        d = np.minimum(d, np.hypot(np.maximum(x - w, 0), plano) - r - corona * (1 - np.clip(x / (w + r), 0, 1) ** 2))
    return d


def guante(P):  # x: pulgar, y: dorso(+)/palma(-), z: nudillos
    d = losa(P, [(0.006, 0.004, 0.011, 0.033), (0.010, 0.050, 0.014, 0.0360), (0.010, 0.092, 0.018, 0.0405), (-0.005, 0.1210, 0.0190, 0.0420), (-0.031, 0.1165, 0.0185, 0.0365), (-0.043, 0.089, 0.017, 0.0300), (-0.036, 0.064, 0.016, 0.0240)], corona=0.0062)
    d = sdf.une(d, sdf.elip(P, (0.000, -0.018, 0.034), (0.0410, 0.0280, 0.0400)), 0.016)  # base de la palma
    d = sdf.une(d, sdf.elip(P, (-0.030, -0.014, 0.048), (0.0200, 0.0280, 0.0420)), 0.014)  # canto de la mano
    d = sdf.une(d, sdf.tubo(P, [(0.030, -0.004, 0.018, 0.0190), (0.0475, -0.010, 0.052, 0.0225), (0.0555, -0.026, 0.084, 0.0240), (0.0480, -0.047, 0.108, 0.0215)]), 0.0060)  # el pulgar, recogido contra el puño
    return sdf.une(d, sdf.cilindro(P, -0.016, 0.026, 0.0415, 0.0420, 0.004, cy=0.002), 0.016)


bpy.ops.wm.open_mainfile(filepath='cine.blend')
g, gc = sdf.saca(guante, (-0.09, -0.10, -0.03), (0.11, 0.08, 0.19), 0.0022)
for lado, s in (('r', 1), ('l', -1)):
    o = bpy.data.objects['Guante_' + lado]
    v, c = g * (s, 1, 1), gc[:, ::-s]
    me = bpy.data.meshes.new('Guante_' + lado)
    me.from_pydata(v.tolist(), [], c.tolist())
    viejo, o.data = o.data, me
    for m in viejo.materials:
        me.materials.append(m)
    n = o.modifiers.new('Alisa', 'SMOOTH')
    n.factor, n.iterations = 0.5, 8
    o.modifiers.move(len(o.modifiers) - 1, 0)
    with bpy.context.temp_override(object=o, active_object=o):
        bpy.ops.object.modifier_apply(modifier='Alisa')
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    p = np.empty(len(me.vertices) * 3, 'f')
    me.vertices.foreach_get('co', p)
    p = p.reshape(-1, 3)
    u, h = 0.5 + np.arctan2(-p[:, 0], p[:, 1]) / (2 * np.pi), (p[:, 2] + 0.030) / 0.210
    vi = np.empty(len(me.loops), 'i')
    me.loops.foreach_get('vertex_index', vi)
    U = u[vi].reshape(-1, 3)
    U = U + (U.max(1, keepdims=True) - U > 0.5)  # ninguna cara cruza el dibujo de lado a lado
    me.uv_layers.new(name='Dibujo').data.foreach_set('uv', np.stack([U.ravel(), h[vi]], 1).astype('f').ravel())
    print('guante', lado, len(p), p.min(0).round(4), p.max(0).round(4))
bpy.ops.wm.save_as_mainfile(filepath='cine.blend')
