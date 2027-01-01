# cine.py : el plató de la película. Mismo pasillo (pórticos, líneas de luz, raíles naranjas) y mismo luchador, con materiales y luz de cine.
import bpy, math, os, random
import numpy as np
from mathutils import Vector
import luz, mat



class _O:  # siempre los objetos del archivo abierto
    def __getitem__(s, n):
        return bpy.data.objects[n]


O = _O()
NAR = (1.0, 0.27, 0.06)
FRIO = (0.72, 0.86, 1.0)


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


def piel(tono='#7d4f35'):
    m = mat.bsdf('Piel', tono, 0.46, Subsurface_Weight=0.12, Subsurface_Scale=0.012, Specular_IOR_Level=0.5, Coat_Weight=0.0, Coat_Roughness=0.16, Coat_IOR=1.33)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Subsurface Radius'].default_value = (1, 0.28, 0.14)
    c = reposo(nt)
    # tono: manchas suaves
    mz = nt.nodes.new('ShaderNodeMix')
    mz.data_type = 'RGBA'
    mz.inputs['A'].default_value = mat.hexa('#8a5a3f')
    mz.inputs['B'].default_value = mat.hexa('#a97450')
    nt.links.new(rango(nt, ruido(nt, c, 14, 6, 0.6), 0.3, 0.7, 0, 1), mz.inputs['Factor'])
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'rapado'
    m2 = nt.nodes.new('ShaderNodeMix')
    m2.data_type = 'RGBA'
    nt.links.new(rango(nt, at.outputs['Fac'], 0.0, 1.0, 0, 0.9), m2.inputs['Factor'])
    nt.links.new(mz.outputs['Result'], m2.inputs['A'])
    m2.inputs['B'].default_value = mat.hexa('#17110e')
    ca = nt.nodes.new('ShaderNodeAttribute')
    ca.attribute_name = 'cara'
    luzcara = rango(nt, ca.outputs['Fac'], 0, 1, 1, 0.0, False)
    mate = nodo(nt, 'Math', operation='MULTIPLY')  # ni la cara ni el pelo brillan como el cuerpo
    nt.links.new(luzcara, mate.inputs[0])
    nt.links.new(rango(nt, at.outputs['Fac'], 0.0, 0.8, 1, 0.12), mate.inputs[1])
    m3 = nt.nodes.new('ShaderNodeMix')
    m3.data_type = 'RGBA'
    nt.links.new(luzcara, m3.inputs['Factor'])
    m3.inputs['A'].default_value = (0.004, 0.0035, 0.0035, 1)
    nt.links.new(m2.outputs['Result'], m3.inputs['B'])
    nt.links.new(m3.outputs['Result'], b.inputs['Base Color'])
    mb = nodo(nt, 'Math', operation='MULTIPLY')
    nt.links.new(mate.outputs[0], mb.inputs[0])
    mb.inputs[1].default_value = 0.5
    nt.links.new(mb.outputs[0], b.inputs['Specular IOR Level'])
    # sudor: capa brillante a zonas y gotas
    sudor = rango(nt, ruido(nt, c, 7, 5, 0.6), 0.42, 0.62, 0.15, 0.9)
    ms = nodo(nt, 'Math', operation='MULTIPLY')
    nt.links.new(sudor, ms.inputs[0])
    nt.links.new(mate.outputs[0], ms.inputs[1])
    nt.links.new(ms.outputs[0], b.inputs['Coat Weight'])
    nt.links.new(rango(nt, ruido(nt, c, 38, 5, 0.65), 0.3, 0.7, 0.34, 0.58), b.inputs['Roughness'])
    gotas = rango(nt, celdas(nt, c, 150), 0.0, 0.30, 1, 0)
    escoge = rango(nt, ruido(nt, c, 60, 2), 0.56, 0.62, 0, 1)
    g = nodo(nt, 'Math', operation='MULTIPLY')
    nt.links.new(gotas, g.inputs[0])
    nt.links.new(escoge, g.inputs[1])
    poros = celdas(nt, c, 900)
    arruga = ruido(nt, c, 220, 6, 0.7)
    n = relieve(nt, [(ruido(nt, c, 26, 5, 0.55), 0.20, 0.006), (arruga, 0.22, 0.0016), (poros, 0.20, 0.0007)])
    nt.links.new(n, b.inputs['Normal'])
    nt.links.new(relieve(nt, [(g.outputs[0], 0.55, 0.0016)], n), b.inputs['Coat Normal'])
    return m


def cuero(n, dibujo, rug=0.36, capa=0.45):
    m = mat.pintado(n, dibujo, rug, Coat_Weight=capa, Coat_Roughness=0.14, Specular_IOR_Level=0.5)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    if dibujo == 'guante':
        im0 = b.inputs['Base Color'].links[0].from_socket
        ga = nt.nodes.new('ShaderNodeMix')  # el naranja S/ML, un punto más hondo
        ga.data_type, ga.blend_type = 'RGBA', 'MULTIPLY'
        ga.inputs['Factor'].default_value = 1
        ga.inputs['B'].default_value = (0.95, 1.10, 0.95, 1)
        nt.links.new(im0, ga.inputs['A'])
        nt.links.new(ga.outputs['Result'], b.inputs['Base Color'])
    c = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    grano = celdas(nt, c, 1150, 'DISTANCE_TO_EDGE')
    g = rango(nt, grano, 0.0, 0.22, 0, 1)
    pliegue = ruido(nt, c, 24, 5, 0.6)
    golpe = ruido(nt, c, 9, 3, 0.5)
    piel_ = rango(nt, celdas(nt, c, 330, 'DISTANCE_TO_EDGE'), 0.0, 0.16, 0, 1)  # el grano que se ve de cerca
    grieta = rango(nt, ruido(nt, c, 62, 7, 0.68), 0.44, 0.52, 0, 1)  # arrugas finas de uso
    nn = relieve(nt, [(golpe, 0.35, 0.010), (pliegue, 0.35, 0.005), (grieta, 0.085, 0.0016), (piel_, 0.19, 0.0009), (g, 0.24, 0.0005)])
    nt.links.new(nn, b.inputs['Normal'])
    nt.links.new(relieve(nt, [(golpe, 0.35, 0.010), (pliegue, 0.30, 0.005), (grieta, 0.07, 0.0016), (piel_, 0.15, 0.0009)]), b.inputs['Coat Normal'])
    nt.links.new(rango(nt, ruido(nt, c, 30, 6, 0.65), 0.3, 0.75, rug - 0.08, rug + 0.16), b.inputs['Roughness'])
    if dibujo == 'guante':  # costuras: el surco hunde el cuero y el hilo se ve
        im = {}
        for k in ('surco', 'hilo'):
            im[k] = nt.nodes.new('ShaderNodeTexImage')
            im[k].image = bpy.data.images.load(os.path.abspath(f'costura-{k}.png'), check_existing=True)
            im[k].image.colorspace_settings.name = 'Non-Color'
        inv = nodo(nt, 'Math', operation='MULTIPLY')
        inv.inputs[1].default_value = -1
        nt.links.new(im['surco'].outputs[0], inv.inputs[0])
        nn = relieve(nt, [(inv.outputs[0], 0.8, 0.0042), (im['hilo'].outputs[0], 0.8, 0.0012)], nn)
        nt.links.new(nn, b.inputs['Normal'])
        nt.links.new(nn, b.inputs['Coat Normal'])
        mz = nt.nodes.new('ShaderNodeMix')
        mz.data_type = 'RGBA'
        orig = b.inputs['Base Color'].links[0].from_socket
        nt.links.new(im['hilo'].outputs[0], mz.inputs['Factor'])
        nt.links.new(orig, mz.inputs['A'])
        mz.inputs['B'].default_value = mat.hexa('#c9481c')
        nt.links.new(mz.outputs['Result'], b.inputs['Base Color'])
    return m


def raso():
    m = mat.pintado('Tela', 'pantalon', 0.34, Sheen_Weight=0.35, Sheen_Roughness=0.35, Specular_IOR_Level=0.55, Anisotropic=0.55)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    c = reposo(nt)
    nt.links.new(relieve(nt, [(ruido(nt, c, 55, 3, 0.5), 0.12, 0.003), (ruido(nt, c, 900, 2, 0.5), 0.10, 0.0004)]), b.inputs['Normal'])
    return m


def pon_cara():
    """Cambia el cuerpo de las lecciones, que no tiene cara, por el mismo con facciones (muneco/figura.py con CARA=1)."""
    if 'Ojos' in bpy.data.objects:
        return
    esq, viejo = O['Esqueleto'], O['Cuerpo']
    viejo.name = 'Liso'
    with bpy.data.libraries.load(os.path.abspath('cuerpo.blend')) as (_, a):
        a.objects = ['Cuerpo', 'Ojos', 'Pestanas']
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
    # pelo rapado: la línea baja de la frente a la nuca y deja libres las orejas
    linea = 1.753 - np.clip((y + 0.145) / 0.185, 0, 1) ** 0.8 * 0.160 + 0.010 * sm(lado, 0.018, 0.045) * sm(-y, 0.085, 0.115) - 0.004 * sm(-lado, -0.016, 0)
    d = sm(z, linea - 0.007, linea + 0.019)
    d[(lado > 0.060) & (z < 1.705) & (y < 0.0)] = 0
    d[z < 1.555] = 0
    # cejas: un arco sobre cada ojo, más fino hacia la sien
    k = np.clip((lado - 0.011) / 0.046, 0, 1)
    arco = 1.7068 + 0.0068 * np.sin(np.pi * np.clip(k * 0.80, 0, 1)) - 0.0005 * k
    ceja = sm(-np.abs(z - arco), -0.0066 + 0.0026 * k, -0.0012) * sm(lado, 0.007, 0.015) * sm(-lado, -0.060, -0.050) * (y < -0.08)
    # barba de tres días: mandíbula, barbilla y bigote, sin tocar los labios
    boca = ((x / 0.027) ** 2 + ((z - 1.6175) / 0.0105) ** 2) < 1
    barba = sm(-z, -(1.625 + 0.035 * np.clip((lado - 0.03) / 0.045, 0, 1)), -1.606) * sm(z, 1.535, 1.565) * (y < -0.01) * ~boca * 0.55
    bigote = sm(-np.abs(z - 1.632), -0.0085, -0.003) * sm(-lado, -0.030, -0.018) * (y < -0.12) * 0.5
    g = cu.vertex_groups.new(name='pelo')
    pelo_ = np.maximum(d, ceja)
    for i in np.nonzero(pelo_ > 0.01)[0]:
        g.add([int(i)], float(pelo_[i]), 'REPLACE')
    cu.data.attributes.new('rapado', 'FLOAT', 'POINT').data.foreach_set('value', np.maximum.reduce([d, ceja, barba, bigote]).astype('f'))
    # ojos: blancos apagados, iris oscuro y brillo
    m = bpy.data.materials.new('Ojo')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'frente'
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[0].color = 0.0, (0.34, 0.29, 0.26, 1)
    cr.color_ramp.elements[1].position, cr.color_ramp.elements[1].color = 0.965, (0.004, 0.003, 0.003, 1)
    for p_, c_ in ((0.84, (0.34, 0.29, 0.26, 1)), (0.875, (0.010, 0.005, 0.003, 1)), (0.955, (0.018, 0.009, 0.005, 1))):
        cr.color_ramp.elements.new(p_).color = c_
    nt.links.new(at.outputs['Fac'], cr.inputs[0])
    nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = 0.6, 0.1
    b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = 0.3, 0.04  # poco barniz: con más, el iris refleja el guante y parece rojo
    O['Ojos'].data.materials.append(m)
    O['Pestanas'].data.materials.append(mat.bsdf('Pestana', '#0a0706', 0.7))


def musculo(gana=0.8, tinte=0.2):
    """Marca el músculo: exagera lo que sobresale y lo que se hunde, y oscurece un poco los huecos. Ni la cabeza ni lo que tapa el pantalón."""
    me = O['Cuerpo'].data
    v, n = np.empty(len(me.vertices) * 3, 'f'), np.empty(len(me.vertices) * 3, 'f')
    me.vertices.foreach_get('co', v)
    me.vertices.foreach_get('normal', n)
    v, n = v.reshape(-1, 3).astype('d'), n.reshape(-1, 3)
    e = np.empty(len(me.edges) * 2, 'i')
    me.edges.foreach_get('vertices', e)
    e = e.reshape(-1, 2)
    vecinos = np.bincount(e.ravel(), minlength=len(v)).clip(1)

    def alisa(p, veces):
        for _ in range(veces):
            s = np.zeros_like(p)
            np.add.at(s, e[:, 0], p[e[:, 1]])
            np.add.at(s, e[:, 1], p[e[:, 0]])
            p = s / (vecinos[:, None] if p.ndim == 2 else vecinos)
        return p
    d = ((v - alisa(v, 9)) * n).sum(1)  # cuánto sobresale cada punto de su alrededor
    d = np.clip(d - alisa(d, 40), -0.006, 0.006)
    sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    m = sm(-v[:, 2], -1.47, -1.40) * np.where(np.abs(v[:, 0]) < 0.24, sm(v[:, 2], 1.00, 1.06), 1.0)
    me.vertices.foreach_set('co', (v + (gana * d * m)[:, None] * n).astype('f').ravel())
    me.update()
    me.attributes.new('hueco', 'FLOAT', 'POINT').data.foreach_set('value', (np.clip(-d * 1000 / 1.6, -1, 1) * m).astype('f'))
    nt = me.materials[0].node_tree
    base = nt.nodes['Principled BSDF'].inputs['Base Color']
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type, mx.blend_type = 'RGBA', 'MULTIPLY'
    mx.inputs['Factor'].default_value = 1
    gris = nt.nodes.new('ShaderNodeCombineColor')
    luz = rango(nt, nodo(nt, 'Attribute', attribute_name='hueco').outputs['Fac'], -1, 1, 1 + tinte * 0.45, 1 - tinte, False)
    for i in range(3):
        nt.links.new(luz, gris.inputs[i])
    nt.links.new(base.links[0].from_socket, mx.inputs['A'])
    nt.links.new(gris.outputs[0], mx.inputs['B'])
    nt.links.new(mx.outputs['Result'], base)


def viste(cara=True, sombra=0.62):
    if cara and os.path.exists('cuerpo.blend'):
        pon_cara()
    tela = mat.pintado('Cinta', 'cinta', 0.62, Sheen_Weight=0.25)
    gu, ti = cuero('Guante', 'guante'), cuero('Tira', 'tira', 0.5, 0.1)
    for n, m in (('Cuerpo', piel()), ('Guante_l', gu), ('Guante_r', gu), ('Tira_l', ti), ('Tira_r', ti), ('Pantalon', raso()), ('Cinturilla', tela)):
        O[n].data.materials.clear()
        O[n].data.materials.append(m)
    musculo()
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


def pelo(largo=0.0034, cuantos=120000):
    cu = O['Cuerpo']
    m = bpy.data.materials.new('Pelo')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    h = nt.nodes.new('ShaderNodeBsdfHairPrincipled')
    h.parametrization = 'COLOR'
    h.inputs['Color'].default_value = (0.012, 0.009, 0.007, 1)
    h.inputs['Roughness'].default_value, h.inputs['Radial Roughness'].default_value = 0.85, 0.9
    s = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(h.outputs[0], s.inputs[0])
    cu.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT')
    cu.select_set(True)
    bpy.context.view_layer.objects.active = cu
    cu.modifiers.new('Pelo', 'PARTICLE_SYSTEM')
    ps = cu.particle_systems[-1]
    x = ps.settings
    x.type, x.count, x.hair_length, x.hair_step = 'HAIR', cuantos, largo, 2
    x.use_modifier_stack = False
    x.distribution, x.use_even_distribution = 'RAND', True
    x.object_align_factor = (0, -0.0004, -0.0004)  # peinado hacia delante y hacia abajo
    x.length_random, x.brownian_factor = 0.25, 0.0001
    x.root_radius, x.tip_radius, x.radius_scale, x.shape = 1.0, 0.3, 0.00006, 0.2
    x.material_slot = 'Pelo'
    x.render_step = 2
    x.display_step = 2
    ps.vertex_group_density = ps.vertex_group_length = 'pelo'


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
    s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces = 5, 2, 4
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
    ng, s.compositing_node_group = s.compositing_node_group, None
    s.render.filepath = os.path.abspath(sal) + '_Aire.exr'
    bpy.ops.render.render(write_still=True)
    nt.links.remove(enlace)
    v.material_override = None
    s.compositing_node_group = ng
    s.camera.data.dof.use_dof = dof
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
    for n in ('Esqueleto', 'Cuerpo', 'Ojos', 'Pestanas', 'Pantalon', 'Cinturilla', 'Tobillera'):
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
