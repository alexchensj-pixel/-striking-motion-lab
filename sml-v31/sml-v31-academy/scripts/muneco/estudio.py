# estudio.py : el decorado (negro, foco arriba, contraluz naranja SML, suelo con brillo y línea de referencia)
import bpy, math
import luz, mat
from mathutils import Vector

Fv = lambda v: (v[0], -v[1], v[2])


def foco(n, loc, hacia, ang, w, mezcla=0.6, radio=0.12, color=(1, 1, 1)):
    l = bpy.data.lights.new(n, 'SPOT')
    l.energy = w
    l.spot_size = math.radians(ang)
    l.spot_blend = mezcla
    l.shadow_soft_size = radio
    l.color = color
    o = bpy.data.objects.new(n, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    luz.mira(o, hacia)
    return o


def monta(cam, hacia, lente, w=540, h=675, muestras=32, linea=None, pared=None):
    s = luz.escena(w, h, muestras, Fv(cam), Fv(hacia), lente)
    W = s.world.node_tree.nodes['Background']
    W.inputs[0].default_value = (0.0105, 0.0112, 0.0135, 1)
    M = mat.viste()
    c = Vector(Fv(cam))
    h_ = Vector(Fv(hacia))
    d = h_ - c
    d.z = 0
    d.normalize()
    lado = Vector((-d.y, d.x, 0))  # lado: a la izquierda de la cámara
    P = lambda a, b, z: tuple(h_ + d * a + lado * b + Vector((0, 0, z - h_.z)))
    fig = bpy.data.collections.new('Figura')
    s.collection.children.link(fig)
    for o in list(s.collection.objects):
        if o.type == 'MESH':
            fig.objects.link(o)

    def solo(o):
        o.light_linking.receiver_collection = fig
        return o  # el contraluz solo toca el muñeco, no el suelo

    solo(luz.area('Clave', P(-1.35, 2.7, 2.8), P(0, 0, 1.12), 0.7, 175, (1, 0.965, 0.925)))  # delante, muy a un lado y arriba: marca el músculo
    solo(luz.area('Relleno', P(-3.2, -2.0, 1.3), P(0, 0, 1.0), 2.2, 18, (0.78, 0.87, 1)))
    solo(luz.area('ContraN', P(1.6, -2.0, 1.9), P(0, 0, 1.1), 0.7, 260, (1, 0.30, 0.08)))
    solo(luz.area('ContraB', P(1.9, 1.6, 2.5), P(0, 0, 1.2), 0.8, 120, (0.82, 0.9, 1)))
    ce = foco('Cenital', P(-0.05, 0, 5.2), P(-0.05, 0, 0), 30, 1300, 1, 0.16, (1, 0.97, 0.93))
    bpy.ops.mesh.primitive_plane_add(size=14, location=tuple(Vector((h_.x, h_.y, 0))))
    su = bpy.context.object
    su.name = 'Suelo'
    ms = mat.bsdf('Suelo', '#26262a', 0.40)
    nt = ms.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = 0.4
    b.inputs['Emission Color'].default_value = (0.0105, 0.0112, 0.0135, 1)
    b.inputs['Emission Strength'].default_value = 1
    su.data.materials.append(ms)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.36, 0.36, 0.36)
    gr = nt.nodes.new('ShaderNodeTexGradient')
    gr.gradient_type = 'SPHERICAL'
    ra = nt.nodes.new('ShaderNodeMapRange')
    ra.interpolation_type = 'SMOOTHERSTEP'
    ra.inputs['From Min'].default_value = 0
    ra.inputs['From Max'].default_value = 0.62
    nt.links.new(tc.outputs['Object'], mp.inputs[0])
    nt.links.new(mp.outputs[0], gr.inputs[0])
    nt.links.new(gr.outputs['Fac'], ra.inputs['Value'])
    nt.links.new(ra.outputs[0], b.inputs['Alpha'])  # se funde con el fondo: sin horizonte
    so = bpy.data.collections.new('SoloSuelo')
    s.collection.children.link(so)
    so.objects.link(su)
    ce.light_linking.receiver_collection = so
    if linea is not None:  # línea en el suelo, delante del pie
        bpy.ops.mesh.primitive_plane_add(size=1)
        li = bpy.context.object
        li.name = 'Linea'
        li.scale = (1.25, 0.014, 1) if not isinstance(linea, tuple) else (0.014, linea[3] - linea[2], 1)
        li.location = (-0.02, -linea, 0.0015) if not isinstance(linea, tuple) else (linea[1], -(linea[2] + linea[3]) / 2, 0.0015)
        ml = mat.bsdf('Linea', '#f15a24', 0.5)
        b = ml.node_tree.nodes['Principled BSDF']
        b.inputs['Emission Color'].default_value = mat.hexa('#f15a24')
        b.inputs['Emission Strength'].default_value = 0.9
        li.data.materials.append(ml)
    if pared is not None:  # una pared al lado de la mano que pega, que se funde con el fondo por los bordes
        me = bpy.data.meshes.new('Pared')
        me.from_pydata([(pared, -1.75, 0), (pared, 3.05, 0), (pared, 3.05, 2.6), (pared, -1.75, 2.6)], [], [(0, 1, 2, 3)])
        pa = bpy.data.objects.new('Pared', me)
        pa.visible_shadow = False  # no tapa la luz del muñeco
        mp = mat.bsdf('Pared', '#6d6f76', 0.85, Specular_IOR_Level=0.2)
        me.materials.append(mp)
        nt = mp.node_tree
        co = nt.nodes.new('ShaderNodeTexCoord')
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(co.outputs['Generated'], sep.inputs[0])
        tapa = None
        for canal, a, b_ in (('Y', 0, 0.16), ('Y', 1, 0.36), ('Z', 1, 0.80)):  # delante, detrás y arriba
            r = nt.nodes.new('ShaderNodeMapRange')
            r.interpolation_type = 'SMOOTHERSTEP'
            r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = a, b_
            nt.links.new(sep.outputs[canal], r.inputs['Value'])
            if tapa is None:
                tapa = r.outputs[0]
            else:
                x = nt.nodes.new('ShaderNodeMath')
                x.operation = 'MULTIPLY'
                nt.links.new(tapa, x.inputs[0])
                nt.links.new(r.outputs[0], x.inputs[1])
                tapa = x.outputs[0]
        nt.links.new(tapa, nt.nodes['Principled BSDF'].inputs['Alpha'])
        on = nt.nodes.new('ShaderNodeMath')
        on.operation = 'FRACT'
        mu = nt.nodes.new('ShaderNodeMath')
        mu.operation = 'MULTIPLY'
        mu.inputs[1].default_value = 5.2  # una junta cada medio metro
        nt.links.new(sep.outputs['Z'], mu.inputs[0])
        nt.links.new(mu.outputs[0], on.inputs[0])
        ju = nt.nodes.new('ShaderNodeValToRGB')
        ju.color_ramp.interpolation = 'LINEAR'
        e = ju.color_ramp.elements
        e[0].position, e[0].color = 0.010, mat.hexa('#2c2d32')
        e[1].position, e[1].color = 0.028, mat.hexa('#70727a')
        nt.links.new(on.outputs[0], ju.inputs[0])
        nt.links.new(ju.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
        sp = bpy.data.collections.new('SoloPared')
        s.collection.children.link(sp)
        sp.objects.link(pa)
        g = 1 if pared > 0 else -1
        lu = luz.area('LuzPared', (pared - g * 2.3, -1.1, 2.7), (pared, 0.25, 1.25), 1.5, 150, (1, 0.96, 0.92))  # grande: la sombra del brazo en la pared es suave
        lu.light_linking.receiver_collection = sp
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    s.view_settings.exposure = -0.42
    return s


RADIO = dict(cabeza=0.135, guante=0.075, codo=0.05, hombro=0.09, rodilla=0.07, bola=0.09, tobillo=0.05, cadera=0.12)


def encuadra(s, M, X, k_, margen=(0.055, 0.055, 0.06, 0.05), partes=None):
    """Ajusta dirección y objetivo de la cámara para que quepa todo el movimiento de los dos lados, lo más grande posible. margen: izq, der, arriba, abajo"""
    import numpy as np

    W, H = s.render.resolution_x, s.render.resolution_y
    o = s.camera
    c = np.array(o.location)
    pts = []
    for l in ('mal', 'bien'):
        d = X[l]()
        k = k_(d['pistas'])
        for t in np.linspace(0, d['T'], 40):
            M.resuelve(k.en(float(t)))
            for j, v in M.J.items():
                b = j.split('_')[0]
                if b in RADIO and (not partes or b in partes):
                    pts.append((v, RADIO[b]))
    P = np.array([p for p, _ in pts])
    r = np.array([x for _, x in pts])
    f = np.array(luz_eje(o))
    for _ in range(6):
        de = np.cross(f, [0, 0, 1])
        de /= np.linalg.norm(de)
        ar = np.cross(de, f)
        q = P - c
        z = q @ f
        x = q @ de / z
        y = q @ ar / z
        e = r / z
        x0, x1, y0, y1 = (x - e).min(), (x + e).max(), (y - e).min(), (y + e).max()
        ax, ay = (x1 - x0) / (1 - margen[0] - margen[1]), (y1 - y0) / (1 - margen[2] - margen[3])
        alto = max(ay, ax * H / W)
        ancho = alto * W / H
        cx = x0 - margen[0] * ax + ax / 2
        cy = y0 - margen[3] * ay + ay / 2
        f = f + de * cx + ar * cy
        f /= np.linalg.norm(f)
    o.rotation_euler = Vector(f.tolist()).to_track_quat('-Z', 'Y').to_euler()
    o.data.lens = 18 / (alto / 2)
    return o.data.lens


def luz_eje(o):
    return tuple(o.rotation_euler.to_matrix() @ Vector((0, 0, -1)))
