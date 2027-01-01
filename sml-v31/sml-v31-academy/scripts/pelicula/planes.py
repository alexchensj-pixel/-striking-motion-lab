# planes.py : decorado, luces y cámara de cada plano
import bpy, math
import numpy as np
from mathutils import Vector
import cine, luz, pose
from cine import NAR, FRIO, O, brilla, caja


def camino(claves, t):
    """claves = (t, loc, hacia, lente, f, foco)"""
    ts = [k[0] for k in claves]
    g = lambda i: pose.pchip(ts, [np.atleast_1d(k[i]) for k in claves], t)
    return tuple(g(1)), tuple(g(2)), float(g(3)[0]), float(g(4)[0]), tuple(g(5))


def aro(y, r, z, grosor=0.03, fuerza=14, color=(1, 0.95, 0.9)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=grosor, major_segments=128, minor_segments=16, location=(0, y, z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.name = 'Aro'
    o.data.materials.append(brilla('Aro', color, fuerza))
    o.visible_diffuse = False
    return o


def medios(*tramos, hasta=999):
    """Los fotogramas pares se ruedan todos; los impares, solo donde el cuerpo va deprisa: si no, al fundir un fotograma con otro se vería doble."""
    return staticmethod(lambda i: i <= hasta and (i % 2 == 0 or any(a <= i <= b for a, b in tramos)))


class Golpe:
    SE_RUEDA = medios((105, 143))  # el guante viene de frente
    ANCLA = ('Guante_r', 0.06)  # lo que se acerca: un objeto y cuánto queda su silueta por delante del centro, o un punto (x, y, z) del cuerpo. La web iguala con él el tamaño de dos fotogramas antes de fundirlos
    RITMO = ([x / 72 for x in (0, 12, 26, 35, 40, 52, 58, 72)], [0, 0.62, 1.90, 2.30, 2.52, 2.74, 2.90, 3.25])  # cuánto ha bajado el dedo -> en qué segundo va la toma
    niebla = 0.014
    SOMBRA, MIRADA = 0.62, 0.38  # cuánta penumbra en la cara y cuánta luz en los ojos
    claves = [
        (0.00, (0.00, -1.95, 1.50), (0.0, 0, 1.13), 50, 2.2, (0, -0.28, 1.55)),
        (0.55, (0.00, -2.10, 1.46), (0.0, 0, 1.12), 50, 2.2, (0, -0.28, 1.55)),
        (1.90, (0.0, -4.70, 0.80), (0.0, 0, 1.02), 44, 2.8, (0, 0, 1.3)),
        (2.35, (0.0, -4.55, 0.90), (0.0, 0, 1.08), 42, 2.8, (0, 0, 1.3)),
        (2.80, (-0.03, -1.95, 1.42), (-0.03, 0, 1.45), 30, 2.8, (-0.03, -0.88, 1.46)),
        (2.95, (-0.03, -1.36, 1.45), (-0.03, 0, 1.46), 30, 4.0, (-0.03, -0.90, 1.46)),
        (3.10, (-0.03, -1.10, 1.46), (-0.03, 0, 1.46), 30, 8.0, (-0.03, -0.90, 1.46)),
        (3.25, (-0.030, -0.972, 1.452), (-0.030, 0, 1.452), 30, 16.0, (-0.03, -0.91, 1.46)),
    ]

    @classmethod
    def decorado(c, s):
        k = 0.35
        L = cine.pasillo(tira=5.0, tubos={-2: 0.5, -1: 0, 0: 0.9, 1: 0.25, 2: 1.2, 3: 0, 4: 1.0, 5: 0.7, 6: 0, 7: 1.0})
        for o in L:  # solo los tubos del techo
            if o.name.startswith('LedV'):
                o.hide_render = True
        luz.area('ContraAlta', (0.2, 2.4, 3.3), (0, 0, 1.35), 1.5, 420 * k, FRIO, 0.5)
        luz.area('TiraN', (-1.55, 1.15, 1.35), (0, 0.0, 1.15), 0.16, 190 * k, NAR, 2.1)
        luz.area('TiraF', (1.55, 1.25, 1.5), (0, 0.0, 1.2), 0.16, 130 * k, FRIO, 2.1)
        luz.area('Techo', (0.35, -0.75, 3.5), (0, -0.1, 1.3), 1.1, 62 * k, (1, 0.95, 0.9), 0.5)  # modela hombros y guantes desde arriba
        luz.area('Roce', (1.5, -2.9, 2.0), (0, 0, 1.3), 0.9, 9 * k, (0.9, 0.95, 1))
        cine.solo(luz.area('Guantes', (-0.55, -2.3, 2.5), (-0.03, -0.5, 1.45), 0.7, 26 * k, (1, 0.93, 0.86)), ('Guante_l', 'Guante_r', 'Tira_l', 'Tira_r'), 'Guantes')
        luz.area('Fondo', (0, 34, 2.4), (0, 0, 1.8), 4.3, 1300 * k, FRIO, 3.6)
        mirada(fuerza=c.MIRADA)
        cine.aire(c.niebla)
        c.giro = cine.cuelga()

    @classmethod
    def en(c, s, t, prop):
        loc, hacia, lente, f, foco = camino(c.claves, t)
        cine.camara(loc, hacia, lente, foco, f)
        c.giro.rotation_euler = (0, 0, math.radians(c.angulo(t)))

    GIROS = [(0, 20), (2.15, 20), (2.62, 0), (3.4, 0)]

    @classmethod
    def angulo(c, t):
        return float(pose.pchip([g[0] for g in c.GIROS], [g[1] for g in c.GIROS], t)[0])


def mirada(y=-0.10, fuerza=0.38):
    """Un hilo de luz a la altura de los ojos: se adivinan en la sombra. Sin él parecen unas gafas."""
    a = luz.area('Mirada', (0.35, y - 1.9, 1.75), (0, y, 1.62), 0.5, fuerza, (1, 0.93, 0.86), 1.2)
    a.visible_camera = a.visible_glossy = False
    a.data.spread = 0.35
    if 'Ojos' in bpy.data.objects:  # y una chispa en cada ojo
        for n, tam, w in (('Blanco', 0.3, 12), ('Chispa', 0.5, 90)):
            b = luz.area(n, (0.42, y - 1.5, 1.90), (0, y, 1.69), tam, w, (1, 0.97, 0.94), tam * 0.7)
            b.visible_camera, b.visible_diffuse, b.visible_glossy = False, n == 'Blanco', n == 'Chispa'
            cine.solo(b, ('Ojos',), 'SoloOjos')
    return a


def luces_base(k, contra=1.0, naranja=1.0, techo=1.0, roce=1.0, fondo=1.0):
    luz.area('ContraAlta', (0.2, 2.4, 3.3), (0, 0, 1.35), 1.5, 420 * k * contra, FRIO, 0.5)
    luz.area('TiraN', (-1.55, 1.15, 1.35), (0, 0.0, 1.15), 0.16, 190 * k * naranja, NAR, 2.1)
    luz.area('TiraF', (1.55, 1.25, 1.5), (0, 0.0, 1.2), 0.16, 130 * k * contra, FRIO, 2.1)
    luz.area('Techo', (0.35, -0.75, 3.5), (0, -0.1, 1.3), 1.1, 62 * k * techo, (1, 0.95, 0.9), 0.5)
    luz.area('Roce', (1.5, -2.9, 2.0), (0, 0, 1.3), 0.9, 9 * k * roce, (0.9, 0.95, 1))
    luz.area('Fondo', (0, 34, 2.4), (0, 0, 1.8), 4.3, 1300 * k * fondo, FRIO, 3.6)


class Ocho(Golpe):
    """La patada delante del 8 de luz."""
    SE_RUEDA = medios((9, 19), (59, 77))  # sube la rodilla y recoge la pierna
    RITMO = ([0, 0.20, 0.60, 0.72, 1], [0.25, 0.62, 1.10, 1.34, 2.05])
    GIROS = [(0, 60), (3, 60)]
    sitio = (-0.57, 0.0, 0)
    claves = [
        (0.20, (-0.55, -6.60, 0.70), (0.0, 0, 1.38), 50, 4.0, (-0.3, 0, 1.2)),
        (1.15, (0.00, -5.95, 0.95), (0.0, 0, 1.30), 50, 4.0, (-0.4, 0, 1.2)),
        (2.30, (0.45, -5.70, 1.10), (0.02, 0, 1.25), 50, 4.0, (-0.4, 0, 1.2)),
    ]

    @classmethod
    def decorado(c, s):
        cine.pasillo(tira=3.2, tubos={-2: 0, -1: 0.5, 0: 0, 1: 0.5, 2: 0, 3: 0.8, 4: 0, 5: 0.8})
        cine.ocho()
        k = 0.35
        luces_base(k, contra=0.35, naranja=0.9, techo=0.9, roce=1.2, fondo=0.5)
        a = luz.area('Luz8', (0, 1.25, 1.45), (0, -2, 1.2), 1.5, 190 * k, (0.94, 0.97, 1), 2.5)
        a.visible_camera = a.visible_glossy = False
        b = luz.area('NarP', (1.9, -0.9, 1.3), (-0.2, 0, 1.1), 0.3, 42 * k, NAR, 1.8)
        cine.aire(0.016)
        c.giro = cine.cuelga()
        c.giro.location = c.sitio


class Saludo(Golpe):
    """Espera en la puerta y te ofrece el guante."""
    SE_RUEDA = medios((27, 43), hasta=64)  # baja un brazo; después del 64 la cabeza ya se sale por arriba
    ANCLA = (0.0, 0.0, 1.25)
    RITMO = ([0, 0.35, 0.75, 1], [0.0, 0.70, 1.55, 2.50])
    GIROS = [(0, 20), (0.6, 20), (1.5, 2), (3, 2)]
    SOMBRA, MIRADA = 0.24, 0.78  # acaba muy cerca y te ofrece el guante: se le tiene que ver la cara. Con más penumbra parecen gafas
    claves = [
        (0.00, (0.0, -8.20, 0.95), (0.0, 0, 1.18), 50, 2.8, (0, 0, 1.3)),
        (0.70, (0.0, -4.60, 1.05), (0.0, 0, 1.12), 46, 2.4, (0, -0.2, 1.3)),
        (1.55, (0.03, -2.15, 1.30), (0.0, 0, 1.13), 46, 1.6, (0.02, -0.66, 1.28)),
        (2.60, (0.03, -1.80, 1.30), (0.0, 0, 1.10), 46, 1.6, (0.02, -0.66, 1.28)),
    ]

    @classmethod
    def decorado(c, s):
        cine.pasillo(tira=3.0, tubos={-2: 0, -1: 0, 0: 0, 1: 0.4, 2: 0, 3: 0.7, 4: 0.5, 5: 0.7})
        aro(2.7, 1.12, 1.42, 0.02, 7)
        k = 0.35
        luces_base(k, contra=1.2, naranja=1.35, techo=1.1, roce=0.25, fondo=0.8)  # casi nada de frente: el músculo lo dibujan las luces de lado
        mirada(fuerza=c.MIRADA)
        cine.solo(luz.area('Guantes', (-0.45, -2.3, 2.35), (0.0, -0.66, 1.28), 0.55, 30 * k, (1, 0.94, 0.88), 0.30), ('Guante_l', 'Guante_r', 'Tira_l', 'Tira_r'), 'Guantes')  # un foco para el guante que ofrece
        cine.aire(0.016)
        c.giro = cine.cuelga()


class Pasillo:
    """El túnel vacío: un tramo que empieza donde acaba, para recorrer toda la página."""
    LARGO = 6.4
    RITMO = ([0, 1], [0, 1])
    LENTE, FOCO, F = 30, 6.0, 5.6
    PASO = 0  # metros de un fotograma al siguiente
    TECHO, FONDO = 1.0, 1.0  # luz de los tubos del techo y claridad del final

    @classmethod
    def decorado(c, s):
        for o in bpy.data.objects:
            if o.type == 'MESH':
                o.hide_render = True
        cine.pasillo(desde=-4, hasta=18, tira=5.0, periodo=c.LARGO, tubos=lambda i: c.TECHO * (1.0, 0.45)[i % 2])
        k = 0.35
        c.fondo = luz.area('Fondo', (0, 34, 2.4), (0, 0, 1.8), 4.3, 1300 * k * c.FONDO, FRIO, 3.6)
        cine.aire(0.014)
        c.giro = None

    @classmethod
    def en(c, s, t, prop):
        y = t * c.LARGO
        cine.camara((0, y - 2, 1.30), (0, y + 8, 1.36), c.LENTE, (0, y - 2 + c.FOCO, 1.3), c.F)
        c.fondo.location.y = y + 34
        if c.PASO:  # cada fotograma llega movido hasta el siguiente: al fundir uno con otro, las luces avanzan y no se ven dobles
            bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
            s.frame_set(10)
            s.camera.animation_data_clear()
            for f, d in ((10, -0.5), (11, 0.5)):
                s.camera.location.y = y - 2 + d * c.PASO
                s.camera.keyframe_insert('location', frame=f)
            s.render.use_motion_blur, s.render.motion_blur_shutter, s.render.motion_blur_position = True, 1.0, 'START'


class Bruma(Pasillo):
    """El mismo túnel, a oscuras y un punto fuera de foco: va detrás de los textos y no compite con ellos.
    Los tubos del techo casi apagados: son horizontales y, encendidos, tachan los renglones. Mandan los raíles."""
    FOCO, F, PASO = 1.6, 1.4, Pasillo.LARGO / 48
    TECHO, FONDO = 0.08, 0.035


class Portada(Golpe):
    """El primer plano de la guardia, a más resolución: es lo primero que se ve."""
    SE_RUEDA = staticmethod(lambda i: True)
    ANCLA = (0.0, -0.28, 1.50)
    RITMO = ([0, 1], [0, 0.62])


def sin_suelo():
    """En apaisado se ve el suelo a los lados: la luz naranja no lo toca, o lo deja amarillo."""
    l = bpy.data.objects['TiraN']
    c = bpy.data.collections.new('SinSuelo')
    c.objects.link(bpy.data.objects['Suelo'])
    l.light_linking.receiver_collection = c
    c.collection_objects[0].light_linking.link_state = 'EXCLUDE'


class AnchaPortada(Portada):
    """Apaisada: el luchador entre el titular y el panel."""
    claves = [
        (0.00, (0.00, -2.25, 1.47), (0.0, 0, 1.30), 56, 2.0, (0, -0.28, 1.55)),
        (0.62, (0.00, -2.36, 1.45), (0.0, 0, 1.29), 56, 2.0, (0, -0.28, 1.55)),
    ]
    CORRE = -0.115

    @classmethod
    def decorado(c, s):
        super().decorado(s)
        sin_suelo()

    @classmethod
    def en(c, s, t, prop):
        super().en(s, t, prop)
        s.camera.data.shift_x = c.CORRE


class AnchaGolpe(Golpe):
    claves = [
        (0.55, (0.00, -3.10, 1.30), (0.0, 0, 1.12), 60, 2.2, (0, -0.28, 1.55)),
        (1.90, (0.0, -4.60, 0.80), (0.0, 0, 1.00), 54, 2.8, (0, 0, 1.3)),
        (2.35, (0.0, -4.35, 0.95), (0.0, 0, 1.08), 50, 2.8, (0, 0, 1.3)),
        (2.80, (-0.03, -1.95, 1.42), (-0.03, 0, 1.45), 33, 2.8, (-0.03, -0.88, 1.46)),
        (2.95, (-0.03, -1.36, 1.45), (-0.03, 0, 1.46), 34, 4.0, (-0.03, -0.90, 1.46)),
        (3.10, (-0.03, -1.10, 1.46), (-0.03, 0, 1.46), 38, 8.0, (-0.03, -0.90, 1.46)),
        (3.25, (-0.030, -0.972, 1.452), (-0.030, 0, 1.452), 50, 16.0, (-0.03, -0.91, 1.46)),
    ]

    @classmethod
    def decorado(c, s):
        super().decorado(s)
        sin_suelo()


class AnchaOcho(Ocho):
    claves = [
        (0.20, (-0.75, -6.90, 0.70), (0.0, 0, 1.36), 72, 4.0, (-0.3, 0, 1.2)),
        (1.15, (0.00, -6.10, 0.95), (0.0, 0, 1.33), 72, 4.0, (-0.4, 0, 1.2)),
        (2.30, (0.65, -5.80, 1.10), (0.02, 0, 1.30), 72, 4.0, (-0.4, 0, 1.2)),
    ]

    @classmethod
    def decorado(c, s):
        super().decorado(s)
        sin_suelo()


class AnchaSaludo(Saludo):
    claves = [
        (0.00, (0.0, -8.20, 0.95), (0.0, 0, 1.18), 54, 2.8, (0, 0, 1.3)),
        (0.70, (0.0, -4.60, 1.05), (0.0, 0, 1.12), 52, 2.4, (0, -0.2, 1.3)),
        (1.55, (0.03, -2.25, 1.32), (0.0, 0, 1.16), 50, 1.6, (0.02, -0.66, 1.28)),
        (2.60, (0.03, -1.92, 1.32), (0.0, 0, 1.14), 50, 1.6, (0.02, -0.66, 1.28)),
    ]

    @classmethod
    def decorado(c, s):
        super().decorado(s)
        sin_suelo()


class AnchaBruma(Bruma):
    LENTE = 40
