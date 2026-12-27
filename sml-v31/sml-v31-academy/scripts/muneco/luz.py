# luz.py : cámara, luces y ajustes de render comunes
import bpy, math
from mathutils import Vector


def mira(o, hacia):
    o.rotation_euler = (Vector(hacia) - o.location).to_track_quat('-Z', 'Y').to_euler()


def area(n, loc, hacia, tam, w, color=(1, 1, 1), alto=None):
    l = bpy.data.lights.new(n, 'AREA')
    l.energy = w
    l.color = color
    l.size = tam
    if alto:
        l.shape = 'RECTANGLE'
        l.size_y = alto
    o = bpy.data.objects.new(n, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    mira(o, hacia)
    return o


def escena(w=360, h=480, muestras=24, cam=(-0.9, -4.6, 1.25), hacia=(0, 0, 0.92), lente=62):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = muestras
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.denoising_prefilter = 'FAST'
    s.cycles.denoising_quality = 'FAST'
    s.cycles.use_light_tree = False  # con cinco luces va más rápido sin él, y se ve igual
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.07
    s.cycles.max_bounces = 4
    s.cycles.diffuse_bounces = 2
    s.cycles.glossy_bounces = 3
    s.cycles.transmission_bounces = 0
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.render.use_persistent_data = True
    s.render.image_settings.file_format = 'PNG'
    c = bpy.data.cameras.new('Cam')
    c.lens = lente
    c.sensor_fit = 'VERTICAL'
    c.sensor_height = 36
    o = bpy.data.objects.new('Cam', c)
    s.collection.objects.link(o)
    o.location = cam
    mira(o, hacia)
    s.camera = o
    m = bpy.data.worlds.new('Mundo')
    s.world = m
    m.use_nodes = True
    m.node_tree.nodes['Background'].inputs[0].default_value = (0.012, 0.013, 0.017, 1)
    m.node_tree.nodes['Background'].inputs[1].default_value = 1
    return s
