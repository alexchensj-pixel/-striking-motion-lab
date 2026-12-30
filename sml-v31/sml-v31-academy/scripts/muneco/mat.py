# mat.py : materiales (cuerpo claro, guantes y pantalón naranja SML, detalles negros)
import bpy, os


def hexa(h):
    f = lambda c: (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(f(int(h[i : i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)


def bsdf(n, color, rug, **k):
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexa(color)
    b.inputs['Roughness'].default_value = rug
    for a, v in k.items():
        b.inputs[a.replace('_', ' ')].default_value = v
    return m


def pintado(n, dibujo, rug, **k):
    """Un material con su dibujo encima (dibujos.py)."""
    m = bsdf(n, '#ffffff', rug, **k)
    t = m.node_tree
    i = t.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(os.path.abspath(f'dibujo-{dibujo}.png'), check_existing=True)
    t.links.new(i.outputs['Color'], t.nodes['Principled BSDF'].inputs['Base Color'])
    return m


def viste():
    o = bpy.data.objects
    piel = bsdf('Piel', '#b9b2a9', 0.5, Specular_IOR_Level=0.4)
    guante = pintado('Guante', 'guante', 0.32, Coat_Weight=0.3, Coat_Roughness=0.2)
    tira = pintado('Tira', 'tira', 0.5)
    tela = pintado('Tela', 'pantalon', 0.5, Sheen_Weight=0.2)
    cinta = pintado('Cinta', 'cinta', 0.6)
    for n, m in (('Cuerpo', piel), ('Guante_l', guante), ('Guante_r', guante), ('Tira_l', tira), ('Tira_r', tira), ('Pantalon', tela), ('Cinturilla', cinta)):
        o[n].data.materials.clear()
        o[n].data.materials.append(m)
