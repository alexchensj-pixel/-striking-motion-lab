# mat.py : materiales (cuerpo claro, guantes y pantalón naranja SML, detalles negros)
import bpy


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


def viste():
    o = bpy.data.objects
    piel = bsdf('Piel', '#cfcac3', 0.44)
    piel.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.45
    gu = bsdf('Guante', '#ff5f22', 0.30)
    gu.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 0.35
    gu.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value = 0.18
    ti = bsdf('Tira', '#141416', 0.45)
    pa = bsdf('Tela', '#ff6428', 0.62)
    pa.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = 0.25
    ne = bsdf('TelaNegra', '#121214', 0.6)
    for n, ms in (
        ('Cuerpo', [piel]),
        ('Guante_l', [gu, ti]),
        ('Guante_r', [gu, ti]),
        ('Tira_l', [ti]),
        ('Tira_r', [ti]),
        ('Pantalon', [pa]),
        ('Cinturilla', [ne]),
        ('Tobillera_l', [ne]),
        ('Tobillera_r', [ne]),
    ):
        o[n].data.materials.clear()
        for m_ in ms:
            o[n].data.materials.append(m_)
    return dict(piel=piel, guante=gu, tira=ti, tela=pa, negra=ne)
