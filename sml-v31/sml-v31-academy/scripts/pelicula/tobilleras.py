# tobilleras.py : las tobilleras, cortadas de la piel del cuerpo nuevo (cine.blend)
import bpy, bmesh, os
bpy.ops.wm.open_mainfile(filepath='cine.blend')
O = bpy.data.objects
esq = O['Esqueleto']
with bpy.data.libraries.load(os.path.abspath('cuerpo.blend')) as (_, a):
    a.objects = ['Cuerpo']
nu = a.objects[0]
if 'Tobillera' in O:
    O.remove(O['Tobillera'])


def banda(nombre, z0, z1, aire, filtro):
    me = nu.data.copy()
    o = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(o)
    for a in nu.vertex_groups:
        o.vertex_groups.new(name=a.name)
    bm = bmesh.new()
    bm.from_mesh(me)
    fuera = [f for f in bm.faces if not all(filtro(x.co) for x in f.verts)]
    bmesh.ops.delete(bm, geom=fuera, context='FACES')
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True, smooth=0.6)
    for co, no in (((0, 0, z0), (0, 0, -1)), ((0, 0, z1), (0, 0, 1))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    for _ in range(6):  # el elástico no marca los huesos
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=False)
    bm.normal_update()
    for x in bm.verts:
        x.co += x.normal * aire
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    m = o.modifiers.new('Esqueleto', 'ARMATURE')
    m.object = esq
    m = o.modifiers.new('Grosor', 'SOLIDIFY')
    m.thickness, m.offset = 0.0022, 1
    m = o.modifiers.new('Canto', 'BEVEL')
    m.width, m.segments, m.limit_method = 0.0008, 2, 'ANGLE'
    m = o.modifiers.new('Fino', 'SUBSURF')
    m.levels, m.render_levels = 0, 1
    return o


b = banda('Tobillera', 0.068, 0.205, 0.0030, lambda c: 0.045 < c.z < 0.24 and abs(c.x) < 0.4 and c.y > -0.085)
print('tobillera', len(b.data.vertices), [round(x, 3) for x in b.dimensions])
bpy.data.objects.remove(nu)
bpy.ops.wm.save_as_mainfile(filepath='cine.blend')
