# cuerpo_mb.py : el cuerpo del luchador de la película. Anatomía y piel de MB-Lab (AGPL; sus renders son de quien los hace), puesta a la medida
# del esqueleto, el pantalón y los guantes que ya había. Guarda cuerpo.blend (Cuerpo, Ojos, Pestanas) y cabeza.npz.
import bpy, json, math, os, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import forma
from mallas import laplace

MEDIDAS = {
    'Abdomen_Mass': 0.30, 'Abdomen_Tone': 0.95, 'Torso_Mass': 0.42, 'Torso_Tone': 0.90, 'Torso_Dorsi': 0.66, 'Torso_Vshape': 0.60,
    'Arms_UpperarmMass': 0.44, 'Arms_UpperarmTone': 0.90, 'Arms_ForearmMass': 0.50, 'Arms_ForearmTone': 0.95, 'Shoulders_Mass': 0.42, 'Shoulders_Tone': 0.95,
    'Neck_Mass': 0.60, 'Neck_Tone': 0.90, 'Neck_TrapeziousSize': 0.84, 'Neck_Size': 0.64, 'Neck_Length': 0.38, 'Legs_UpperlegsMass': 0.42, 'Legs_UpperlegsTone': 0.90, 'Legs_LowerlegsMass': 0.45, 'Legs_LowerlegsTone': 0.90,
    'Stomach_Volume': 0.35, 'Waist_Size': 0.42,
    'Cheeks_Mass': 0.30, 'Cheeks_Tone': 0.70, 'Jaw_Angle': 0.60, 'Chin_SizeX': 0.60,
}
ALTO = 1.78
sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
u = lambda v: v / np.linalg.norm(v)

# ---------------------------------------------------------------- lo que había: esqueleto, cuerpo viejo y su reparto de huesos
bpy.ops.wm.open_mainfile(filepath='cine.blend')
for m in list(bpy.data.objects):
    if m.name not in ('Esqueleto', 'Choque'):
        bpy.data.objects.remove(m)
esq, viejo = bpy.data.objects['Esqueleto'], bpy.data.objects['Choque']
info = json.load(open('figura.json'))
cubo = {k: np.array(v) for k, v in info['cubo'].items()}
huesos = [b.name for b in esq.data.bones]
hi = {b: j for j, b in enumerate(huesos)}
Vo = np.empty(len(viejo.data.vertices) * 3, 'f')
viejo.data.vertices.foreach_get('co', Vo)
Vo = Vo.reshape(-1, 3).astype(float)
Fo = [tuple(p.vertices) for p in viejo.data.polygons]
Wo = np.zeros((len(Vo), len(huesos)))
nom = {g.index: hi[g.name] for g in viejo.vertex_groups if g.name in hi}
for v in viejo.data.vertices:
    for g in v.groups:
        if g.group in nom:
            Wo[v.index, nom[g.group]] = g.weight
Wo /= Wo.sum(1, keepdims=True)
Bo = BVHTree.FromPolygons([tuple(x) for x in Vo], Fo)

# ---------------------------------------------------------------- el nuevo, a la misma altura
with bpy.data.libraries.load(forma.D + 'humanoid_library.blend') as (_, b):
    b.objects = ['MBLab_human_male']
mb = b.objects[0].data
nv = len(mb.vertices)
V = forma.cuerpo('m_la01', ['m_la01_morphs'], MEDIDAS)
escala = ALTO / V[:, 2].max()
V *= escala
V[:, 2] -= max(0, V[:, 2].min())
J = {k: V[np.array(i)].mean(0) for k, i in json.load(open(forma.D + 'joints/human_male_joints.json')).items()}
G = json.load(open(forma.D + 'vgroups/human_male_vgroups_base.json'))
nombres = list(G)
Wm = np.zeros((nv, len(nombres)))
for j, n in enumerate(nombres):
    for i, w in G[n]:
        Wm[int(i), j] = w
Wm /= np.maximum(Wm.sum(1, keepdims=True), 1e-9)


def destino(n):
    l = '_' + n[-1].lower() if n[-2:] in ('_L', '_R') else ''
    r = n[:-2] if l else n
    r = r.replace('_twist', '')
    if r[:-2] in ('index', 'middle', 'ring', 'pinky', 'thumb'):
        return 'hand' + l
    return {'spine01': 'spine_01', 'spine02': 'spine_02', 'spine03': 'spine_03', 'neck': 'neck_01', 'toes': 'ball' + l}.get(r, r + l)


W = np.zeros((nv, len(huesos)))
for j, n in enumerate(nombres):
    W[:, hi[destino(n)]] += Wm[:, j]


# ---------------------------------------------------------------- brazos: de su postura de reposo a la del esqueleto
def gira(a, b):
    """El giro más corto de la dirección a a la b."""
    v, c = np.cross(a, b), a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


def tramo(a0, a1, b0, b1):
    """Lleva el hueso a0-a1 al b0-b1: gira y estira a lo largo."""
    d, e = u(a1 - a0), u(b1 - b0)
    R = gira(d, e)
    k = np.linalg.norm(b1 - b0) / np.linalg.norm(a1 - a0)
    S = np.eye(3) + (k - 1) * np.outer(d, d)
    return lambda p: (p - a0) @ (R @ S).T + b0


P = V.copy()
mano = np.zeros(nv)
for l, L in (('l', 'L'), ('r', 'R')):
    s0, c0, m0, f0 = J[f'upperarm_{L}_head'], J[f'lowerarm_{L}_head'], J[f'hand_{L}_head'], J[f'middle00_{L}_tail']
    s1, c1, m1 = (cubo[f'{l}-{k}'] for k in ('shoulder', 'elbow', 'hand'))
    T = {'upperarm_' + l: tramo(s0, c0, s1, c1), 'lowerarm_' + l: tramo(c0, m0, c1, m1)}
    f1 = m1 + u(cubo[f'{l}-finger-3-1'] - m1) * np.linalg.norm(f0 - m0)
    T['hand_' + l] = tramo(m0, f0, m1, f1)
    for h, t in T.items():
        w = W[:, [hi[h]]]
        P += w * (t(V) - V)
    mano = np.maximum(mano, W[:, hi['hand_' + l]])
    print(l, 'hombro', (s1 - s0).round(3), 'brazo', round(np.linalg.norm(c1 - s1) / np.linalg.norm(c0 - s0), 3), 'antebrazo', round(np.linalg.norm(m1 - c1) / np.linalg.norm(m0 - c0), 3))
V = P

# ---------------------------------------------------------------- caras: piel y uñas (lo demás de la boca no se ve); los ojos, aparte
mi = np.empty(len(mb.polygons), 'i')
mb.polygons.foreach_get('material_index', mi)
mats = [m.name for m in mb.materials]
caras = [tuple(p.vertices) for p in mb.polygons]
bucles = [tuple(p.loop_indices) for p in mb.polygons]
piel = [k for k in range(len(caras)) if mats[mi[k]] in ('MBLab_skin3', 'MBLab_nails')]
ps = np.unique([i for k in piel for i in caras[k]])
cuerpo = np.zeros(nv, bool)
cuerpo[ps] = True

# ---------------------------------------------------------------- piernas: se desplazan lo justo para caer donde las de antes
zs = np.arange(0.09, 0.74, 0.03)
for sg in (1, -1):
    d = []
    for z in zs:
        c = []
        for q, lim in ((Vo, 0), (V[ps], 0)):
            m = (abs(q[:, 2] - z) < 0.030) & (q[:, 0] * sg > 0.0) & (abs(q[:, 0]) < 0.32)
            e = q[m]
            c.append([(e[:, 0].min() + e[:, 0].max()) / 2, (e[:, 1].min() + e[:, 1].max()) / 2])
        d.append(np.array(c[0]) - c[1])
    d = np.array(d)
    d = np.array([np.convolve(np.pad(d[:, k], 2, 'edge'), np.ones(5) / 5, 'valid') for k in (0, 1)]).T
    print('pierna', sg, 'se corre', d[::5].round(3).tolist())
    lado = (V[:, 0] * sg > 0) & (V[:, 2] < 0.80)
    k = sm(-V[lado, 2], -0.74, -0.60)
    for e in (0, 1):
        V[lado, e] += k * np.interp(V[lado, 2], zs, d[:, e])

# ---------------------------------------------------------------- cadera y cintura: lo que sobresale del cuerpo de antes se mete, para que quepa en el pantalón
A, _ = laplace(nv, caras)
libre = (mano < 0.01) * (abs(V[:, 0]) < 0.30) * cuerpo
mete = sm(V[:, 2], 0.66, 0.75) * sm(-V[:, 2], -1.13, -1.05) * libre  # por dentro del pantalón
cinta = sm(V[:, 2], 0.90, 0.975) * sm(-V[:, 2], -1.15, -1.055) * libre  # a la altura de la cinturilla, justo la piel de antes: la goma ajusta
fuera = []
for i in np.nonzero(np.maximum(mete, cinta) > 0)[0]:
    q, n, _, dd = Bo.find_nearest(Vector(V[i]))
    s = (Vector(V[i]) - q).dot(n)
    if s > -0.003:
        fuera.append(s)
    k = max(mete[i] if s > -0.003 else 0, cinta[i])
    V[i] += k * (np.array(q - n * (0.003 - 0.002 * cinta[i])) - V[i])
print('cintura: sobresalían', len(fuera), 'puntos, hasta', round(max(fuera) * 1000, 1), 'mm')
k = np.maximum(mete, cinta) * (V[:, 2] < 1.14)
for _ in range(4):
    V += (0.5 * k)[:, None] * (A @ V / np.maximum(np.asarray(A.sum(1)).reshape(-1, 1), 1) - V)

# ---------------------------------------------------------------- reparto de huesos: cintura y piernas como las de antes (la ropa va con ellas); pecho, hombros, brazos y cabeza, los suyos
Wv = np.zeros_like(W)
for i in ps:
    q, n, f, dd = Bo.find_nearest(Vector(V[i]))
    c = list(Fo[f])
    d = 1 / (np.linalg.norm(Vo[c] - np.array(q), axis=1) + 1e-4)
    Wv[i] = (Wo[c] * d[:, None]).sum(0) / d.sum()
brazo = sum(W[:, hi[h + l]] for h in ('upperarm', 'lowerarm', 'hand', 'clavicle') for l in ('_l', '_r'))
k = np.maximum(sm(V[:, 2], 1.16, 1.30), np.clip(brazo * 20, 0, 1))[:, None]
W = np.where(cuerpo[:, None], k * W + (1 - k) * Wv, W)
for _ in range(2):  # el cambio de uno a otro, sin escalón
    z = (sm(V[:, 2], 1.06, 1.16) * sm(-V[:, 2], -1.40, -1.30) * cuerpo * (brazo < 0.02))[:, None]
    W += 0.5 * z * (A @ W / np.maximum(np.asarray(A.sum(1)).reshape(-1, 1), 1) - W)
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)


# ---------------------------------------------------------------- mallas
def malla(nombre, cuales, capas, rigido=None):
    us = np.unique([i for k in cuales for i in caras[k]])
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(x) for x in V[us]], [], [[int(np.searchsorted(us, i)) for i in caras[k]] for k in cuales])
    me.update()
    o = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(o)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    lo = np.concatenate([bucles[k] for k in cuales])
    for c in capas:
        uv = np.empty(len(mb.loops) * 2, 'f')
        mb.uv_layers[c].data.foreach_get('uv', uv)
        me.uv_layers.new(name=c).data.foreach_set('uv', uv.reshape(-1, 2)[lo].ravel())
    if rigido:
        o.vertex_groups.new(name=rigido).add(list(range(len(us))), 1, 'REPLACE')
    else:
        for j, b in enumerate(huesos):
            idx = np.nonzero(W[us][:, j] > 0.004)[0]
            if len(idx):
                g = o.vertex_groups.new(name=b)
                for i in idx:
                    g.add([int(i)], float(W[us][i, j]), 'REPLACE')
    m = o.modifiers.new('Esqueleto', 'ARMATURE')
    m.object = esq
    return o, us


cu, us = malla('Cuerpo', piel, ['UVMap'])
una = [mats[mi[k]] == 'MBLab_nails' for k in piel]
cu.data.attributes.new('una', 'FLOAT', 'FACE').data.foreach_set('value', np.array(una, 'f'))
c = cu.modifiers.new('Corrige', 'CORRECTIVE_SMOOTH')
c.factor, c.iterations, c.use_only_smooth = 0.5, 10, False
v = V[us]
ta = (v[:, 2] < 1.050 - 0.03) & (v[:, 2] > 0.90) & (np.abs(v[:, 0]) < 0.29)
ta |= mano[us] > 0.75
cu.vertex_groups.new(name='visible').add([int(i) for i in np.nonzero(~ta)[0]], 1, 'REPLACE')
m = cu.modifiers.new('Mascara', 'MASK')
m.vertex_group = 'visible'
m = cu.modifiers.new('Fino', 'SUBSURF')
m.levels, m.render_levels = 1, 2
ojos, uo = malla('Ojos', [k for k in range(len(caras)) if mats[mi[k]] in ('MBlab_human_eyes', 'MBLab_Iris_V4', 'MBlab_pupil')], [x.name for x in mb.uv_layers], 'head')
orden = {'MBlab_human_eyes': 0, 'MBLab_Iris_V4': 1, 'MBlab_pupil': 2}
ojos.data.attributes.new('parte', 'INT', 'FACE').data.foreach_set('value', [orden[mats[mi[k]]] for k in range(len(caras)) if mats[mi[k]] in orden])
cor, uc = malla('Cornea', [k for k in range(len(caras)) if mats[mi[k]] == 'MBlab_cornea'], ['UVMap'], 'head')
pes, up = malla('Pestanas', [k for k in range(len(caras)) if mats[mi[k]] == 'MBlab_eyelash'], ['UVMap'], 'head')
# dos gestos: el de la guardia y el de saludar
E = json.load(open(forma.D + 'expressions_morphs/m_la01_exprs.json'))
GESTOS = {
    'Fiereza': {'browSqueezeL_max': 0.55, 'browSqueezeR_max': 0.55, 'browsMidVert_min': 0.40, 'eyeSquintL_max': 0.30, 'eyeSquintR_max': 0.30},
    'Sonrisa': {'mouthSmile_max': 0.55, 'mouthSmileL_max': 0.12, 'eyeSquintL_max': 0.22, 'eyeSquintR_max': 0.22, 'browOutVertL_max': 0.10, 'browOutVertR_max': 0.16},
}
for o, u_ in ((cu, us), (pes, up)):
    o.shape_key_add(name='Basis')
    for n, partes in GESTOS.items():
        d = np.zeros_like(V)
        for k, w in partes.items():
            e = np.array(E['Expressions_' + k], float)
            d[e[:, 0].astype(int)] += w * e[:, 1:] * escala
        k = o.shape_key_add(name=n)
        k.data.foreach_set('co', (V + d)[u_].astype('f').ravel())
        k.value = 0
        if o is cu:
            print('gesto', n, 'mueve hasta', round(np.abs(d).max() * 1000, 1), 'mm')
print('ojos', V[uo].min(0).round(4), V[uo].max(0).round(4), 'nariz', v[np.argmin(np.where(v[:, 2] > 1.55, v[:, 1], 9))].round(4))

# ---------------------------------------------------------------- a qué distancia de la cabeza está cada punto de su alrededor: los guantes se apoyan en la cara y no entran
cen = np.array(info['cen'])
arbol = BVHTree.FromPolygons([tuple(x) for x in v], [tuple(int(np.searchsorted(us, i)) for i in caras[k]) for k in piel])
paso, lado_ = 0.01, np.array([15, 18, 19])
rej = np.stack(np.meshgrid(*[np.arange(-k, k + 1) * paso for k in lado_], indexing='ij'), -1) + cen
hueco = np.empty(rej.shape[:3])
for i in np.ndindex(hueco.shape):
    p, n, _, dd = arbol.find_nearest(Vector(rej[i]))
    hueco[i] = math.copysign(dd, (Vector(rej[i]) - p).dot(n))
np.savez_compressed('cabeza.npz', d=hueco, origen=rej[0, 0, 0], paso=paso)
bpy.data.objects.remove(viejo)
bpy.data.objects.remove(b.objects[0])
bpy.ops.wm.save_as_mainfile(filepath='cuerpo.blend')
print({o.name: len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH'})
