# cine.py : el plató de la película. Mismo pasillo (pórticos, líneas de luz, raíles naranjas) y mismo luchador, con materiales y luz de cine.
import bpy, math, os, random
import numpy as np
from mathutils import Vector
import luz, mat, forma



class _O:  # siempre los objetos del archivo abierto
    def __getitem__(s, n):
        return bpy.data.objects[n]


O = _O()
NAR = (1.0, 0.27, 0.06)
FRIO = (0.72, 0.86, 1.0)
BOCA = 1.6045
DEGRADADO = (1.655, 1.722)  # altura a la que el rapado empieza y a la que ya va lleno  # a qué altura está la boca
D_MB = forma.D + 'textures/'


def nodo(nt, tipo, **k):
    n = nt.nodes.new('ShaderNode' + tipo)
    for a, v in k.items():
        if a in n.inputs:
            n.inputs[a].default_value = v
        else:
            setattr(n, a, v)
    return n


def ruido(nt, coord, escala, detalle=4, rug=0.55, tipo='NoiseTexture'):
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value = escala, detalle, rug
    nt.links.new(coord, n.inputs['Vector'])
    return n.outputs['Fac']


def rango(nt, x, a, b, c, d, suave=True):
    r = nt.nodes.new('ShaderNodeMapRange')
    r.interpolation_type = 'SMOOTHSTEP' if suave else 'LINEAR'
    for i, v in zip(('From Min', 'From Max', 'To Min', 'To Max'), (a, b, c, d)):
        r.inputs[i].default_value = v
    nt.links.new(x, r.inputs['Value'])
    return r.outputs[0]


def relieve(nt, alturas, normal=None):
    """Encadena relieves: [(altura, fuerza, distancia)]"""
    for h, f, d in alturas:
        b = nt.nodes.new('ShaderNodeBump')
        b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = f, d
        nt.links.new(h, b.inputs['Height'])
        if normal is not None:
            nt.links.new(normal, b.inputs['Normal'])
        normal = b.outputs[0]
    return normal


def reposo(nt):
    """Las coordenadas del cuerpo en reposo: la textura va pegada a la piel aunque se mueva."""
    a = nt.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'rest_position'
    return a.outputs['Vector']


def celdas(nt, coord, escala, rasgo='F1', azar=1.0):
    v = nt.nodes.new('ShaderNodeTexVoronoi')
    v.feature = rasgo
    v.inputs['Scale'].default_value = escala
    v.inputs['Randomness'].default_value = azar
    nt.links.new(coord, v.inputs['Vector'])
    return v.outputs['Distance']


def imagen(nt, ruta, datos=False, capa='UVMap'):
    """Una textura pegada al cuerpo por su plantilla."""
    i = nt.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(os.path.abspath(ruta), check_existing=True)
    if datos:
        i.image.colorspace_settings.name = 'Non-Color'
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = capa
    nt.links.new(uv.outputs[0], i.inputs['Vector'])
    return i.outputs['Color']


def por(nt, a, b, op='MULTIPLY'):
    n = nodo(nt, 'Math', operation=op)
    for k, x in enumerate((a, b)):
        if isinstance(x, (int, float)):
            n.inputs[k].default_value = x
        else:
            nt.links.new(x, n.inputs[k])
    return n.outputs[0]


def une(nt, factor, a, b, modo='MIX'):
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type, m.blend_type = 'RGBA', modo
    for k, x in (('Factor', factor), ('A', a), ('B', b)):
        if isinstance(x, (int, float, tuple)):
            m.inputs[k].default_value = x
        else:
            nt.links.new(x, m.inputs[k])
    return m.outputs['Result']


def piel():
    """Piel con poros, sudor a zonas y la sombra del pelo rapado y de la barba. El músculo va aparte, en relieve()."""
    m = mat.bsdf('Piel', '#7d4f35', 0.46, Subsurface_Weight=0.05, Subsurface_Scale=0.006, Specular_IOR_Level=0.5, Coat_Weight=0.0, Coat_Roughness=0.20, Coat_IOR=1.33)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Subsurface Radius'].default_value = (1, 0.30, 0.16)
    c = reposo(nt)
    color = imagen(nt, 'piel.png')
    manchas = rango(nt, ruido(nt, c, 11, 6, 0.62), 0.3, 0.7, 0.86, 1.10)
    gris = nt.nodes.new('ShaderNodeCombineColor')
    for i in range(3):
        nt.links.new(manchas, gris.inputs[i])
    color = une(nt, 1.0, color, gris.outputs[0], 'MULTIPLY')
    # el pelo que asoma: cuero cabelludo, cejas y barba de tres días (punteada)
    rap = imagen(nt, 'mascara-pelo.png', True)
    ceja = imagen(nt, 'mascara-ceja.png', True)
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'barba'
    puntos = rango(nt, celdas(nt, c, 760), 0.10, 0.42, 1, 0.25)
    raiz = rango(nt, celdas(nt, c, 1050), 0.08, 0.45, 1, 0.55)  # el punto de cada pelo
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(c, sep.inputs[0])
    nuca = rango(nt, sep.outputs[1], -0.115, -0.085, 0, 1)  # de la sien hacia atrás, degradado de abajo arriba
    grad = por(nt, rango(nt, sep.outputs[2], *DEGRADADO, 0.10, 1.0), rango(nt, nuca, 0, 1, 1, 0), 'MAXIMUM')
    rap = por(nt, rap, grad)
    sombra = por(nt, por(nt, por(nt, por(nt, rap, raiz), 0.86), por(nt, ceja, 0.55), 'MAXIMUM'), por(nt, por(nt, at.outputs['Fac'], puntos), 0.80), 'MAXIMUM')
    color = une(nt, sombra, color, mat.hexa('#15100e'))
    ca = nt.nodes.new('ShaderNodeAttribute')
    ca.attribute_name = 'cara'
    color = une(nt, ca.outputs['Fac'], color, (0.004, 0.0035, 0.0035, 1))
    nt.links.new(color, b.inputs['Base Color'])
    mate = por(nt, rango(nt, ca.outputs['Fac'], 0, 1, 1, 0.0, False), rango(nt, rap, 0.0, 0.8, 1, 0.25))
    nt.links.new(por(nt, mate, 0.5), b.inputs['Specular IOR Level'])
    nt.links.new(por(nt, rango(nt, imagen(nt, D_MB + 'human_male_roughness.png', True), 0.45, 0.90, 0.52, 0.34), rango(nt, ruido(nt, c, 42, 6, 0.68), 0.3, 0.7, 0.86, 1.22)), b.inputs['Roughness'])
    # sudor: película a zonas, gotas finas y alguna que corre
    sudor = rango(nt, ruido(nt, c, 6, 6, 0.62), 0.44, 0.64, 0.05, 0.75)
    nt.links.new(por(nt, sudor, mate), b.inputs['Coat Weight'])
    gotas = por(nt, rango(nt, celdas(nt, c, 190), 0.0, 0.28, 1, 0), rango(nt, ruido(nt, c, 34, 3), 0.55, 0.63, 0, 1))
    grueso = por(nt, imagen(nt, D_MB + 'human_male_bump.png', True), rango(nt, sep.outputs[2], 1.530, 1.575, 1.0, 0.30))  # en la cara, casi nada: saldrían surcos
    poros = rango(nt, celdas(nt, c, 980), 0.0, 0.45, 0, 1)
    poro2 = rango(nt, celdas(nt, c, 520), 0.0, 0.30, 0, 1)
    arruga = ruido(nt, c, 260, 7, 0.72)
    n = relieve(nt, [(grueso, 0.35, 0.006), (ruido(nt, c, 60, 6, 0.6), 0.10, 0.003), (arruga, 0.24, 0.0013), (poro2, 0.16, 0.0008), (poros, 0.26, 0.0006)])
    nt.links.new(n, b.inputs['Normal'])
    nt.links.new(relieve(nt, [(gotas, 0.6, 0.0014)], n), b.inputs['Coat Normal'])
    return m


def cuero(n, dibujo, rug=0.44, capa=0.16):
    """Cuero de verdad: color con vida, grano que rompe el brillo, dobleces y costuras fruncidas."""
    m = mat.pintado(n, dibujo, rug, Coat_Weight=capa, Coat_Roughness=0.24, Specular_IOR_Level=0.45)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    c = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    color = b.inputs['Base Color'].links[0].from_socket
    uso = rango(nt, ruido(nt, c, 16, 7, 0.66), 0.28, 0.72, 0.74, 1.06)  # más oscuro donde se dobla, más claro donde roza
    gris = nt.nodes.new('ShaderNodeCombineColor')
    for i in range(3):
        nt.links.new(uso, gris.inputs[i])
    color = une(nt, 1.0, color, gris.outputs[0], 'MULTIPLY')
    if dibujo == 'guante':
        color = une(nt, 1.0, color, (0.86, 0.90, 0.80, 1), 'MULTIPLY')  # el naranja S/ML, más hondo
    golpe = ruido(nt, c, 9, 3, 0.5)
    pliegue = ruido(nt, c, 24, 5, 0.6)
    doblez = rango(nt, ruido(nt, c, 46, 5, 0.62), 0.47, 0.53, 0, 1)  # dobleces cortas
    piel_ = rango(nt, celdas(nt, c, 330, 'DISTANCE_TO_EDGE'), 0.0, 0.16, 0, 1)
    gordo = rango(nt, celdas(nt, c, 150, 'DISTANCE_TO_EDGE'), 0.0, 0.20, 0, 1)  # el grano que se ve a dos metros
    grano = rango(nt, celdas(nt, c, 1150, 'DISTANCE_TO_EDGE'), 0.0, 0.22, 0, 1)
    nn = relieve(nt, [(golpe, 0.40, 0.012), (pliegue, 0.42, 0.006), (doblez, 0.10, 0.0022), (gordo, 0.16, 0.0012), (piel_, 0.20, 0.0009), (grano, 0.22, 0.0005)])
    nc = relieve(nt, [(golpe, 0.40, 0.012), (pliegue, 0.38, 0.006), (doblez, 0.09, 0.0022), (gordo, 0.14, 0.0012), (piel_, 0.16, 0.0009)])
    nt.links.new(rango(nt, ruido(nt, c, 30, 6, 0.65), 0.3, 0.75, rug - 0.10, rug + 0.18), b.inputs['Roughness'])
    if dibujo == 'guante':
        im = {}
        for k in ('alto', 'hilo2'):
            im[k] = nt.nodes.new('ShaderNodeTexImage')
            im[k].image = bpy.data.images.load(os.path.abspath(f'costura-{k}.png'), check_existing=True)
            im[k].image.colorspace_settings.name = 'Non-Color'
        cos = [(im['alto'].outputs[0], 1.0, 0.0062), (im['hilo2'].outputs[0], 0.6, 0.0009)]
        nn, nc = relieve(nt, cos, nn), relieve(nt, cos, nc)
        hondo = rango(nt, im['alto'].outputs[0], 0.16, 0.46, 0.42, 1.0)  # el fondo del surco, en sombra
        gr = nt.nodes.new('ShaderNodeCombineColor')
        for i in range(3):
            nt.links.new(hondo, gr.inputs[i])
        color = une(nt, 1.0, color, gr.outputs[0], 'MULTIPLY')
        color = une(nt, por(nt, im['hilo2'].outputs[0], 0.7), color, mat.hexa('#8f3413'))
    if dibujo == 'guante':  # lo que el guante refleja en la cara y el pecho, más apagado: si no, tiñe los ojos de rojo
        ray = nt.nodes.new('ShaderNodeLightPath')
        color = une(nt, por(nt, ray.outputs['Is Diffuse Ray'], 0.82), color, (0.20, 0.125, 0.085, 1))
    nt.links.new(color, b.inputs['Base Color'])
    nt.links.new(nn, b.inputs['Normal'])
    nt.links.new(nc, b.inputs['Coat Normal'])
    return m


def tejido(n, dibujo, relieve_, hondo, rug, **k):
    """Una prenda con su dibujo y su relieve (pliegues.py)."""
    m = mat.pintado(n, dibujo, rug, **k)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    i = nt.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(os.path.abspath(relieve_), check_existing=True)
    i.image.colorspace_settings.name = 'Non-Color'
    i.interpolation = 'Cubic'
    return m, nt, b, reposo(nt), (i.outputs[0], 1.0, hondo)


def raso():
    """Satén: brilla en los dobleces y se apaga en lo hondo; arrugado como una tela que se usa."""
    m, nt, b, c, pliegue = tejido('Tela', 'pantalon', 'pliegue-pantalon.png', 0.012, 0.40, Sheen_Weight=0.25, Sheen_Roughness=0.4, Specular_IOR_Level=0.45, Anisotropic=0.35)
    color = b.inputs['Base Color'].links[0].from_socket
    fondo = rango(nt, pliegue[0], 0.36, 0.60, 0.70, 1.04)
    gris = nt.nodes.new('ShaderNodeCombineColor')
    for i in range(3):
        nt.links.new(fondo, gris.inputs[i])
    color = une(nt, 1.0, color, gris.outputs[0], 'MULTIPLY')
    color = une(nt, 1.0, color, (0.84, 0.86, 0.80, 1), 'MULTIPLY')
    nt.links.new(color, b.inputs['Base Color'])
    nt.links.new(rango(nt, ruido(nt, c, 26, 6, 0.66), 0.3, 0.7, 0.32, 0.50), b.inputs['Roughness'])
    arruga = ruido(nt, c, 70, 6, 0.62)
    nt.links.new(relieve(nt, [(ruido(nt, c, 900, 2, 0.5), 0.14, 0.0004), (arruga, 0.22, 0.0030), pliegue]), b.inputs['Normal'])
    return m


def goma():
    m, nt, b, c, pliegue = tejido('Cinta', 'cinta', 'pliegue-cinta.png', 0.006, 0.56, Sheen_Weight=0.2, Specular_IOR_Level=0.35)
    nt.links.new(relieve(nt, [(ruido(nt, c, 800, 2, 0.5), 0.2, 0.0005), pliegue]), b.inputs['Normal'])
    return m


def pon_cara():
    """Cambia el cuerpo de las lecciones por el de la película (cuerpo_mb.py), con su cara, sus ojos y su barba."""
    if 'Ojos' in bpy.data.objects:
        return
    esq, viejo = O['Esqueleto'], O['Cuerpo']
    viejo.name = 'Liso'
    with bpy.data.libraries.load(os.path.abspath('cuerpo.blend')) as (_, a):
        a.objects = ['Cuerpo', 'Ojos', 'Cornea', 'Pestanas']
    for o in a.objects:
        bpy.context.scene.collection.objects.link(o)
        for m in o.modifiers:
            if m.type == 'ARMATURE':
                m.object = esq
    bpy.data.objects.remove(viejo)
    cu = O['Cuerpo']
    v = np.empty(len(cu.data.vertices) * 3, 'f')
    cu.data.vertices.foreach_get('co', v)
    x, y, z = v.reshape(-1, 3).T
    sm = lambda t, a, b: np.clip((t - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((t - a) / (b - a), 0, 1))
    lado = np.abs(x)
    # barba de tres días: mandíbula, barbilla y bigote, sin tocar los labios
    boca = ((x / 0.030) ** 2 + ((z - BOCA) / 0.0125) ** 2) < 1
    barba = sm(-z, -(BOCA + 0.006 + 0.050 * np.clip((lado - 0.030) / 0.045, 0, 1)), -(BOCA - 0.016)) * sm(z, BOCA - 0.095, BOCA - 0.055) * sm(-y, -0.015, 0.02) * ~boca
    bigote = sm(-np.abs(z - BOCA - 0.0165), -0.0095, -0.003) * sm(-lado, -0.034, -0.022) * (y < -0.11) * 0.85 * ~boca
    cu.data.attributes.new('barba', 'FLOAT', 'POINT').data.foreach_set('value', np.maximum(barba, bigote).astype('f'))
    ojos_de_verdad()
    pe = mat.bsdf('Pestana', '#0a0706', 0.7)
    O['Pestanas'].data.materials.append(pe)
    nt = pe.node_tree
    al = imagen(nt, D_MB + 'human_male_eyelash.png', True)
    nt.links.new(rango(nt, al, 0.35, 0.75, 1, 0), nt.nodes['Principled BSDF'].inputs['Alpha'])


def ojos_de_verdad():
    """Blanco apagado, iris castaño con sus fibras, pupila negra y una córnea que refleja la luz."""
    o = O['Ojos'].data
    bl = mat.bsdf('Blanco', '#ffffff', 0.45, Specular_IOR_Level=0.3, Subsurface_Weight=0.15, Subsurface_Scale=0.003)
    nt = bl.node_tree
    c = reposo(nt)
    vena = rango(nt, celdas(nt, c, 420, 'DISTANCE_TO_EDGE'), 0.0, 0.05, 0.35, 0)
    nt.links.new(une(nt, vena, (0.30, 0.32, 0.36, 1), (0.30, 0.13, 0.11, 1)), nt.nodes['Principled BSDF'].inputs['Base Color'])  # un punto azulado: los guantes lo tiñen de naranja
    ir = mat.bsdf('Iris', '#ffffff', 0.5, Specular_IOR_Level=0.2)
    nt = ir.node_tree
    nt.links.new(une(nt, 1.0, imagen(nt, D_MB + 'iris_color.png', capa='Eyes_iris'), (0.62, 0.52, 0.50, 1), 'MULTIPLY'), nt.nodes['Principled BSDF'].inputs['Base Color'])
    pu = mat.bsdf('Pupila', '#000000', 0.5, Specular_IOR_Level=0.0)
    for m in (bl, ir, pu):
        o.materials.append(m)
    p = np.empty(len(o.polygons), 'i')
    o.attributes['parte'].data.foreach_get('value', p)
    o.polygons.foreach_set('material_index', p)
    O['Ojos'].add_rest_position_attribute = True
    O['Ojos'].modifiers.new('Fino', 'SUBSURF').render_levels = 1
    co = bpy.data.materials.new('Cornea')
    co.use_nodes = True
    nt = co.node_tree
    nt.nodes.clear()
    tr, gl, fr, mx, sa = (nt.nodes.new('ShaderNode' + n) for n in ('BsdfTransparent', 'BsdfAnisotropic', 'Fresnel', 'MixShader', 'OutputMaterial'))
    gl.inputs['Roughness'].default_value = 0.03
    fr.inputs['IOR'].default_value = 1.376
    nt.links.new(fr.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(gl.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], sa.inputs[0])
    O['Cornea'].data.materials.append(co)
    O['Cornea'].modifiers.new('Fino', 'SUBSURF').render_levels = 2
    O['Cornea'].visible_shadow = False


def gesto(**cuanto):
    """La cara: gesto(Fiereza=1) en guardia, gesto(Sonrisa=1) al saludar."""
    for n in ('Cuerpo', 'Pestanas'):
        c = O[n].data.shape_keys if n in bpy.data.objects else None
        for b in c.key_blocks[1:] if c else ():
            b.value = cuanto.get(b.name, 0)


def musculo(fuerza=0.020):
    """El músculo marcado: el relieve de MB-Lab, encima de la malla ya doblada."""
    cu = O['Cuerpo']
    im = bpy.data.images.load(os.path.abspath('relieve.png'), check_existing=True)
    im.colorspace_settings.name = 'Non-Color'
    t = bpy.data.textures.new('Relieve', 'IMAGE')
    t.image, t.extension = im, 'EXTEND'
    m = cu.modifiers.new('Relieve', 'DISPLACE')
    m.texture, m.texture_coords, m.uv_layer, m.strength, m.mid_level = t, 'UV', 'UVMap', fuerza, 0.508
    v = np.empty(len(cu.data.vertices) * 3, 'f')
    cu.data.vertices.foreach_get('co', v)
    z = v.reshape(-1, 3)[:, 2]
    g = cu.vertex_groups.new(name='musculo')  # la cara, sin fibras: le saldrían arrugas
    for i, k in enumerate(np.clip((1.560 - z) / 0.035, 0, 1)):
        if k > 0:
            g.add([i], float(k), 'REPLACE')
    m.vertex_group = 'musculo'


def ajusta_ropa():
    """La goma y lo alto del pantalón, ceñidos a la cintura del cuerpo nuevo; y la tela, con su caída."""
    mo = O['Cuerpo'].copy()  # el mismo cuerpo, entero, solo para tomarle la medida
    mo.name = 'Molde'
    bpy.context.scene.collection.objects.link(mo)
    mo.hide_render = True
    mo.modifiers.remove(mo.modifiers['Mascara'])
    sube = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))

    def cine(o, nombre, peso, aire, sitio):
        g = o.vertex_groups.new(name=nombre)
        for i, k in enumerate(peso):
            if k > 0:
                g.add([i], float(k), 'REPLACE')
        m = o.modifiers.new(nombre, 'SHRINKWRAP')
        m.target, m.wrap_method, m.wrap_mode, m.offset, m.vertex_group = mo, 'NEAREST_SURFACEPOINT', 'ABOVE_SURFACE', aire, nombre
        o.modifiers.move(len(o.modifiers) - 1, sitio)

    ci, pt = O['Cinturilla'], O['Pantalon']
    f = np.arange(len(ci.data.vertices)) // 200  # catorce vueltas: por fuera, de abajo arriba; las dos últimas, por dentro
    cine(ci, 'cine', np.where(f < 12, 0.60 + 0.40 * sube(f, 2, 7), 0), 0.0034, len(ci.modifiers))
    cine(ci, 'dentro', np.where(f >= 12, 1.0, 0), -0.0020, len(ci.modifiers))
    v = np.empty(len(pt.data.vertices) * 3, 'f')
    pt.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    cine(pt, 'cine', 0.60 * sube(v[:, 2] - 0.10 * v[:, 1], 0.950, 1.000), 0.0012, 1)
    t = bpy.data.textures.new('Caida', 'IMAGE')
    t.image, t.extension = bpy.data.images.load(os.path.abspath('caida-pantalon.png'), check_existing=True), 'REPEAT'
    t.image.colorspace_settings.name = 'Non-Color'
    m = pt.modifiers.new('Caida', 'DISPLACE')
    m.texture, m.texture_coords, m.uv_layer, m.strength, m.mid_level = t, 'UV', 'Dibujo', 0.012, 0.0
    pt.modifiers.move(len(pt.modifiers) - 1, 2)
    ci.modifiers.new('Fino', 'SUBSURF').render_levels = 1


def viste(cara=True, sombra=0.62):
    if cara and os.path.exists('cuerpo.blend'):
        pon_cara()
    tela = goma()
    gu, ti = cuero('Guante', 'guante'), cuero('Tira', 'tira', 0.52, 0.06)
    for n, m in (('Cuerpo', piel()), ('Guante_l', gu), ('Guante_r', gu), ('Tira_l', ti), ('Tira_r', ti), ('Pantalon', raso()), ('Cinturilla', tela)):
        O[n].data.materials.clear()
        O[n].data.materials.append(m)
    musculo()
    ajusta_ropa()
    for n in ('Cuerpo', 'Pantalon', 'Tobillera'):
        O[n].add_rest_position_attribute = True
    O['Tobillera'].data.materials.append(punto_elastico())
    # la cara, siempre en penumbra
    me = cu_ = O['Cuerpo'].data
    v = np.empty(len(me.vertices) * 3, 'f')
    me.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    if 'cara' not in me.attributes:
        me.attributes.new('cara', 'FLOAT', 'POINT')
    sombra = 1.0 if 'Ojos' not in bpy.data.objects else sombra  # sin facciones, en negro; con ellas, en penumbra
    me.attributes['cara'].data.foreach_set('value', (sombra * sm(v[:, 2], 1.525, 1.575) * sm(-v[:, 1], 0.02, 0.085)).astype('f'))
    # bajo el pantalón solo se esconde la cadera: si la tela se sube en una patada, el muslo está
    cu = O['Cuerpo']
    g = cu.vertex_groups['visible']
    g.add([v.index for v in cu.data.vertices if v.co.z < 0.90], 1, 'REPLACE')
    pelo()


def punto_elastico():
    m = mat.bsdf('Elastico', '#101012', 0.8, Sheen_Weight=0.5, Sheen_Roughness=0.4)
    nt = m.node_tree
    c = reposo(nt)
    on = nt.nodes.new('ShaderNodeTexWave')
    on.wave_type, on.bands_direction = 'BANDS', 'Z'
    on.inputs['Scale'].default_value = 120
    nt.links.new(c, on.inputs['Vector'])
    nt.links.new(relieve(nt, [(on.outputs['Fac'], 0.5, 0.0012), (ruido(nt, c, 700, 2), 0.3, 0.0005)]), nt.nodes['Principled BSDF'].inputs['Normal'])
    return m


def pelo(largo=0.0036, cuantos=170000):
    """Pelo rapado al uno, de verdad: hebras cortas donde la plantilla dice. Las cejas, igual."""
    cu = O['Cuerpo']
    m = bpy.data.materials.new('Pelo')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    h = nt.nodes.new('ShaderNodeBsdfPrincipled')  # mate: el pelo negro corto casi no brilla
    h.inputs['Base Color'].default_value = (0.0075, 0.0058, 0.0050, 1)
    h.inputs['Roughness'].default_value, h.inputs['Specular IOR Level'].default_value = 0.72, 0.18
    s = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(h.outputs[0], s.inputs[0])
    cu.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT')
    cu.select_set(True)
    bpy.context.view_layer.objects.active = cu
    uv = np.empty(len(cu.data.loops) * 2, 'f')
    cu.data.uv_layers['UVMap'].data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2)
    vi = np.empty(len(cu.data.loops), 'i')
    cu.data.loops.foreach_get('vertex_index', vi)
    vz = np.empty(len(cu.data.vertices) * 3, 'f')
    cu.data.vertices.foreach_get('co', vz)
    vz = vz.reshape(-1, 3)
    sube = lambda t, a, b: np.clip((t - a) / (b - a), 0, 1)
    grad = np.maximum(0.10 + 0.90 * sube(vz[:, 2], *DEGRADADO), 1 - sube(vz[:, 1], -0.115, -0.085))
    alto = 0.42 + 0.58 * sube(vz[:, 2], DEGRADADO[1] - 0.02, DEGRADADO[1] + 0.030)
    for nombre, mapa, n, la, grosor in (('Pelo', 'mascara-pelo.png', cuantos, largo, 0.00007), ('Ceja', 'mascara-ceja.png', 2200, 0.0056, 0.00007)):
        im = bpy.data.images.load(os.path.abspath(mapa), check_existing=True)
        im.colorspace_settings.name = 'Non-Color'
        w, hh = im.size
        px = np.empty(w * hh * 4, 'f')
        im.pixels.foreach_get(px)
        px = px.reshape(hh, w, 4)[..., 0]
        d = px[np.clip((uv[:, 1] * hh).astype(int), 0, hh - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
        peso = np.zeros(len(cu.data.vertices))
        np.maximum.at(peso, vi, d)
        g = cu.vertex_groups.new(name=nombre.lower())
        if nombre == 'Pelo':
            gl = cu.vertex_groups.new(name='largo')
            for i in np.nonzero(peso > 0.02)[0]:
                gl.add([int(i)], float(min(1, peso[i]) * alto[i]), 'REPLACE')
            peso = peso * grad
        for i in np.nonzero(peso > 0.02)[0]:
            g.add([int(i)], float(min(1, peso[i])), 'REPLACE')
        cu.modifiers.new(nombre, 'PARTICLE_SYSTEM')
        ps = cu.particle_systems[-1]
        x = ps.settings
        x.type, x.count, x.hair_length, x.hair_step = 'HAIR', n, la, 3
        x.use_modifier_stack = False
        x.distribution, x.use_even_distribution = 'RAND', True
        x.object_align_factor = (0, -0.0004, -0.0004) if nombre == 'Pelo' else (0, -0.0002, 0.0002)
        x.length_random, x.brownian_factor = 0.25, 0.0001
        x.root_radius, x.tip_radius, x.radius_scale, x.shape = 1.0, 0.25, grosor, 0.2
        x.material_slot = 'Pelo'
        x.render_step = x.display_step = 3
        ps.vertex_group_density = nombre.lower()
        if nombre == 'Pelo':
            ps.vertex_group_length = 'largo'


def caja(n, loc, tam, m, bisel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = n
    o.scale = tam
    o.data.materials.append(m)
    if bisel:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        x = o.modifiers.new('b', 'BEVEL')
        x.width, x.segments = bisel, 2
    return o


def brilla(n, color, fuerza):
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*color, 1)
    e.inputs[1].default_value = fuerza
    s = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(e.outputs[0], s.inputs[0])
    m.cycles.emission_sampling = 'NONE'  # se ve y se refleja; iluminar, iluminan los focos
    return m


def suelo_mojado(periodo=None):
    m = mat.bsdf('SueloMojado', '#16181c', 0.4, Specular_IOR_Level=0.5)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    c = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    if periodo:  # el suelo se repite cada `periodo` metros sin que se note: el largo del pasillo, enrollado en un círculo
        k = periodo / (2 * math.pi)
        sep, com = nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeCombineXYZ')
        nt.links.new(c, sep.inputs[0])
        nt.links.new(sep.outputs['X'], com.inputs['X'])
        for eje_, op in (('Y', 'COSINE'), ('Z', 'SINE')):
            d, f, m_ = nodo(nt, 'Math', operation='DIVIDE'), nodo(nt, 'Math', operation=op), nodo(nt, 'Math', operation='MULTIPLY')
            nt.links.new(sep.outputs['Y'], d.inputs[0])
            d.inputs[1].default_value = k
            nt.links.new(d.outputs[0], f.inputs[0])
            nt.links.new(f.outputs[0], m_.inputs[0])
            m_.inputs[1].default_value = k
            nt.links.new(m_.outputs[0], com.inputs[eje_])
        c = com.outputs[0]
    charco = rango(nt, ruido(nt, c, 0.55, 6, 0.55), 0.44, 0.56, 1, 0)  # 1: seco, 0: agua
    fino = ruido(nt, c, 18, 8, 0.7)
    mz = nt.nodes.new('ShaderNodeMix')
    mz.data_type = 'RGBA'
    mz.inputs['A'].default_value = mat.hexa('#0b0c0f')
    mz.inputs['B'].default_value = mat.hexa('#24272c')
    nt.links.new(charco, mz.inputs['Factor'])
    nt.links.new(mz.outputs['Result'], b.inputs['Base Color'])
    r = nodo(nt, 'Math', operation='MULTIPLY_ADD')
    nt.links.new(charco, r.inputs[0])
    nt.links.new(rango(nt, fino, 0.3, 0.7, 0.20, 0.46), r.inputs[1])
    r.inputs[2].default_value = 0.035
    nt.links.new(r.outputs[0], b.inputs['Roughness'])
    h = nodo(nt, 'Math', operation='MULTIPLY')
    nt.links.new(charco, h.inputs[0])
    nt.links.new(fino, h.inputs[1])
    nt.links.new(relieve(nt, [(h.outputs[0], 0.5, 0.01), (ruido(nt, c, 3.2, 3), 0.05, 0.02)]), b.inputs['Normal'])
    return m


def pasillo(desde=-3, hasta=13, paso=3.2, medio=2.35, alto=3.9, tira=9.0, tubos={}, ancho_tubo=0.62, periodo=None, vert=False):
    """Pórticos de acero con su línea de luz, raíles naranjas a los lados y el suelo mojado."""
    acero = mat.bsdf('Acero', '#2a3038', 0.34, Metallic=0.85)
    nt = acero.node_tree
    c = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    nt.links.new(rango(nt, ruido(nt, c, 6, 7, 0.7), 0.3, 0.7, 0.22, 0.55), nt.nodes['Principled BSDF'].inputs['Roughness'])
    oscuro = mat.bsdf('Pared', '#0d0f13', 0.6)
    led, rail = brilla('Led', FRIO, tira), brilla('Rail', NAR, 2.2)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 18, 0))
    su = bpy.context.object
    su.name = 'Suelo'
    su.scale = (30, 90, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    su.data.materials.append(suelo_mojado(periodo))
    luces = []
    for i in range(desde, hasta):
        y = i * paso
        for s in (-1, 1):
            caja('Poste', (s * medio, y, alto / 2), (0.20, 0.30, alto), acero, 0.012)
            if vert:
                luces.append(caja('LedV', (s * (medio - 0.112), y - 0.06, alto / 2 + 0.05), (0.018, 0.03, alto - 0.5), led))
            caja('Muro', (s * (medio + 0.55), y + paso / 2, alto / 2), (0.08, paso - 0.5, alto), oscuro)
        caja('Viga', (0, y, alto), (medio * 2 + 0.3, 0.30, 0.22), acero, 0.012)
        f = tubos(i) if callable(tubos) else tubos.get(i, 1.0)
        if f:
            luces.append(caja('LedH', (0, y - 0.06, alto - 0.125), (medio * 2 * ancho_tubo, 0.05, 0.018), brilla('Led%d' % i, FRIO, tira * f)))
    for s in (-1, 1):
        luces.append(caja('Rail', (s * (medio - 0.24), (desde + hasta) * paso / 2, 0.035), (0.035, (hasta - desde) * paso, 0.03), rail))
    for o in luces:  # se ven y se reflejan, pero no dan grano: la luz de verdad la ponen los focos
        o.visible_diffuse = False
    return luces


def grupo(nombre, objetos):
    c = bpy.data.collections.get(nombre) or bpy.data.collections.new(nombre)
    if nombre not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(c)
    for o in objetos:
        if o.name not in c.objects:
            c.objects.link(o)
    return c


FIGURA = ('Cuerpo', 'Guante_l', 'Guante_r', 'Tira_l', 'Tira_r', 'Pantalon', 'Cinturilla')


def solo(l, objetos, nombre):
    """Esa luz solo toca esos objetos."""
    l.light_linking.receiver_collection = grupo(nombre, [O[n] for n in objetos])
    return l


def camara(loc, hacia, lente, foco=None, f=2.2):
    c = bpy.context.scene.camera
    c.location = loc
    luz.mira(c, hacia)
    c.data.lens = lente
    c.data.clip_start = 0.004
    c.data.dof.use_dof = f is not None
    if f is not None:
        c.data.dof.aperture_fstop = f
        c.data.dof.focus_distance = (Vector(foco or hacia) - Vector(loc)).length
        c.data.dof.aperture_blades = 0
    return c


def rueda(w, h, muestras, umbral=0.03):
    s = luz.escena(w, h, muestras)
    s.cycles.use_light_tree = True
    s.cycles.adaptive_threshold = umbral
    s.cycles.denoising_prefilter = 'ACCURATE'
    s.cycles.denoising_quality = 'HIGH'
    s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces, s.cycles.transparent_max_bounces = 3, 1, 2, 4
    s.cycles.sample_clamp_indirect = 6
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (0.006, 0.008, 0.012, 1)
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - High Contrast'
    v = s.view_layers[0]
    v.use_pass_mist = True
    s.world.mist_settings.start, s.world.mist_settings.depth, s.world.mist_settings.falloff = 3, 42, 'LINEAR'
    s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
    s.render.image_settings.color_depth = '16'
    return s



def aire(densidad=0.014, aniso=0.5, color=(0.80, 0.90, 1.0)):
    """La niebla, como capa aparte: todo negro menos la luz que se ve en el aire. Es suave, así que se rueda pequeña y barata."""
    s = bpy.context.scene
    nt = s.world.node_tree
    v = nt.nodes.new('ShaderNodeVolumeScatter')
    v.name = 'Niebla'
    v.inputs['Color'].default_value = (*color, 1)
    v.inputs['Density'].default_value, v.inputs['Anisotropy'].default_value = densidad, aniso
    s.cycles.volume_bounces = 0
    negro = bpy.data.materials.new('Negro')
    negro.use_nodes = True
    b = negro.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Specular IOR Level'].default_value = 0


def rueda_aire(sal, escala=0.34, muestras=20):
    """El mismo fotograma, solo el aire."""
    s = bpy.context.scene
    nt, v = s.world.node_tree, s.view_layers[0]
    fo = [n for n in nt.nodes if n.type == 'OUTPUT_WORLD'][0]
    antes = (s.render.resolution_x, s.render.resolution_y, s.cycles.samples, tuple(nt.nodes['Background'].inputs[0].default_value))
    s.render.resolution_x, s.render.resolution_y = [round(x * escala / 2) * 2 for x in antes[:2]]
    s.cycles.samples = muestras
    nt.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    v.material_override = bpy.data.materials['Negro']
    enlace = nt.links.new(nt.nodes['Niebla'].outputs[0], fo.inputs['Volume'])
    dof, s.camera.data.dof.use_dof = s.camera.data.dof.use_dof, False
    movido, s.render.use_motion_blur = s.render.use_motion_blur, False
    ng, s.compositing_node_group = s.compositing_node_group, None
    s.render.filepath = os.path.abspath(sal) + '_Aire.exr'
    suave = bpy.data.objects.get('ContraSuave')
    if suave:
        suave.hide_render = False
    bpy.ops.render.render(write_still=True)
    if suave:
        suave.hide_render = True
    nt.links.remove(enlace)
    v.material_override = None
    s.compositing_node_group = ng
    s.camera.data.dof.use_dof = dof
    s.render.use_motion_blur = movido
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples = antes[:3]
    nt.nodes['Background'].inputs[0].default_value = antes[3]


def niebla_en(ruta):
    """Guarda aparte a qué distancia está cada punto (para la niebla y el humo)."""
    s = bpy.context.scene
    s.render.compositor_device = 'CPU'
    g = bpy.data.node_groups.new('Comp', 'CompositorNodeTree')
    s.compositing_node_group = g
    rl, fo = g.nodes.new('CompositorNodeRLayers'), g.nodes.new('CompositorNodeOutputFile')
    fo.directory, fo.file_name = os.path.dirname(os.path.abspath(ruta)) + '/', os.path.basename(ruta) + '_'
    fo.format.media_type, fo.format.file_format, fo.format.color_depth = 'IMAGE', 'OPEN_EXR', '16'
    fo.file_output_items.new('FLOAT', 'Mist')
    g.links.new(rl.outputs['Mist'], fo.inputs['Mist'])


def cuelga():
    """Todo el luchador, de un solo punto: así se gira sin volver a ensayar la tela."""
    g = bpy.data.objects.new('Giro', None)
    bpy.context.scene.collection.objects.link(g)
    for n in ('Esqueleto', 'Cuerpo', 'Ojos', 'Cornea', 'Pestanas', 'Pantalon', 'Cinturilla', 'Tobillera', 'Molde'):
        if n in bpy.data.objects:
            O[n].parent = g
    return g


def tubo(nombre, lineas, radio, fuerza, color=(0.94, 0.97, 1, 1)):
    """Un tubo de luz por cada línea cerrada de puntos."""
    c = bpy.data.curves.new(nombre, 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = '3D', radio, 5, 1
    for pts in lineas:
        sp = c.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        sp.points.foreach_set('co', [v for p in pts for v in (*p, 1)])
        sp.use_cyclic_u = True
    o = bpy.data.objects.new(nombre, c)
    bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.02, 0.02, 0.02, 1)
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = color, fuerza
    c.materials.append(m)
    return o


def ocho(y=1.35, alto=2.75, radio=0.030, fuerza=8, suelo=0.05):
    """El número de un solo trazo: dos anillos de luz que se tocan en la cintura."""
    a = np.linspace(0, 2 * math.pi, 160, endpoint=False)
    sup = lambda v, n: np.sign(v) * np.abs(v) ** (2 / n)
    ab, ar = alto * 0.268, alto * 0.232  # medio alto de cada anillo
    L = []
    for z, rx, rz in ((suelo + ab, alto * 0.300, ab), (suelo + 2 * ab + ar, alto * 0.248, ar)):
        L.append([(rx * sup(math.cos(t), 2.25), y, z + rz * sup(math.sin(t), 2.25)) for t in a])
    return tubo('Ocho', L, radio, fuerza)
