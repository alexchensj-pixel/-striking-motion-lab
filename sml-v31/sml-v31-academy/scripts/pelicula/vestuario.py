# vestuario.py : de figura.blend a cine.blend, con un pantalón de tela más fina para simularlo.
import bpy
bpy.ops.wm.open_mainfile(filepath='figura.blend')
O = bpy.data.objects

# --- pantalón: más puntos, y la tela la mueve el simulador
pt = O['Pantalon']
for m in list(pt.modifiers):
    pt.modifiers.remove(m)
bpy.ops.object.select_all(action='DESELECT'); pt.select_set(True); bpy.context.view_layer.objects.active = pt
m = pt.modifiers.new('mas', 'SUBSURF'); m.levels = 1; m.subdivision_type = 'CATMULL_CLARK'
bpy.ops.object.modifier_apply(modifier=m.name)
print('pantalón', len(pt.data.vertices), 'puntos', [g.name for g in pt.vertex_groups if g.name in ('sujeto', 'por_fuera')])

bpy.ops.wm.save_as_mainfile(filepath='cine.blend')
