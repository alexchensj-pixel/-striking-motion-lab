# figura.py : construye el muñeco (cuerpo CC0 de MakeHuman, esqueleto, cabeza lisa, guantes y pantalón) y lo guarda en figura.blend
import bpy, bmesh, json, gzip, math, sys, numpy as np

import sdf
from mathutils import Matrix, Vector, Quaternion, kdtree

D = 'mpfb2/src/mpfb/data/'


def lee_obj():
    V = []
    G = {}
    g = None
    for l in open(D + '3dobjs/base.obj'):
        if l[:2] == 'v ':
            V.append([float(x) for x in l.split()[1:4]])
        elif l[0] == 'g':
            g = l.split()[1]
            G.setdefault(g, [])
        elif l[0] == 'f':
            G[g].append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
    return np.array(V), G


def obj(p, n):
    o = np.zeros((n, 3))
    for l in gzip.open(D + 'targets/' + p + '.target.gz', 'rt'):
        if l[0] == '#' or not l.strip():
            continue
        a = l.split()
        o[int(a[0])] = [float(x) for x in a[1:4]]
    return o


V, G = lee_obj()
N = len(V)
M = 'macrodetails/'
mezcla = {
    M + 'universal-male-young-maxmuscle-averageweight': 0.7,
    M + 'universal-male-young-maxmuscle-minweight': 0.42,
    M + 'caucasian-male-young': 1,
    M + 'proportions/male-young-maxmuscle-averageweight-idealproportions': 0.55,
    'torso/torso-muscle-dorsi-incr': 0.5,
    'torso/torso-muscle-pectoral-incr': 0.55,
    'torso/torso-vshape-incr': 0.35,
    'stomach/stomach-tone-incr': 0.9,
}
for s in 'lr':
    for k, w in (
        ('arms/%s-lowerarm-muscle-incr', 0.5),
        ('arms/%s-upperarm-muscle-incr', 0.6),
        ('arms/%s-upperarm-shoulder-muscle-incr', 0.6),
        ('legs/%s-upperleg-muscle-incr', 0.35),
        ('legs/%s-lowerleg-muscle-incr', 0.4),
    ):
        mezcla[k % s] = w
for k, w in mezcla.items():
    V = V + obj(k, N) * w
P = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * 0.1  # metros, z arriba, mira hacia -y
P[:, 2] -= P[:13380, 2].min()
P *= 1.78 / np.ptp(P[:13380, 2])
P0 = P.copy()
cubo = {k[6:]: P[np.unique([i for q in f for i in q])].mean(0) for k, f in G.items() if k.startswith('joint-')}
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene


def malla(nombre, verts, caras, liso=True):
    m = bpy.data.meshes.new(nombre)
    m.from_pydata([tuple(v) for v in verts], [], [tuple(int(i) for i in c) for c in caras])
    m.update()
    o = bpy.data.objects.new(nombre, m)
    esc.collection.objects.link(o)
    m.polygons.foreach_set('use_smooth', [liso] * len(m.polygons))
    return o


def verts(o):
    a = np.empty(len(o.data.vertices) * 3, 'f')
    o.data.vertices.foreach_get('co', a)
    return a.reshape(-1, 3).astype(float)


def pon(o, v):
    o.data.vertices.foreach_set('co', np.asarray(v, 'f').ravel())
    o.data.update()


def activa(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def aplica(o, tipo, **k):
    activa(o)
    m = o.modifiers.new('m', tipo)
    for a, b in k.items():
        setattr(m, a, b)
    bpy.ops.object.modifier_apply(modifier=m.name)


# --- esqueleto
R = json.load(open(D + 'rigs/standard/rig.game_engine.json'))
W = json.load(open(D + 'rigs/standard/weights.game_engine.json'))['weights']


def punto(h):
    if h['strategy'] == 'CUBE':
        return cubo[h['cube_name'].replace('joint-', '')]
    return P0[h['vertex_index']] if h['strategy'] == 'VERTEX' else P0[h['vertex_indices']].mean(0)


arm = bpy.data.armatures.new('Esqueleto')
eo = bpy.data.objects.new('Esqueleto', arm)
esc.collection.objects.link(eo)
activa(eo)
bpy.ops.object.mode_set(mode='EDIT')
for n, b in R.items():
    e = arm.edit_bones.new(n)
    e.head = Vector(punto(b['head']))
    e.tail = Vector(punto(b['tail']))
    e.roll = b['roll']
for n, b in R.items():
    if b['parent']:
        arm.edit_bones[n].parent = arm.edit_bones[b['parent']]
bpy.ops.object.mode_set(mode='OBJECT')
huesos = list(R)
PESO = np.zeros((N, len(huesos)))
for j, b in enumerate(huesos):
    for v, w in W[b]:
        PESO[v, j] = w
PESO /= np.maximum(PESO.sum(1, keepdims=True), 1e-9)
hi = {b: j for j, b in enumerate(huesos)}
MANO = [j for b, j in hi.items() if any(b.startswith(x) for x in ('index', 'middle', 'ring', 'pinky', 'thumb'))]


def poner_pesos(o, M, minimo=0.01):
    for j, b in enumerate(huesos):
        idx = np.nonzero(M[:, j] > minimo)[0]
        if not len(idx):
            continue
        g = o.vertex_groups.new(name=b)
        for i in idx:
            g.add([int(i)], float(M[i, j]), 'REPLACE')


def con_esqueleto(o, conservar=True):
    m = o.modifiers.new('Esqueleto', 'ARMATURE')
    m.object = eo
    m.use_deform_preserve_volume = conservar
    return m


# --- cuerpo sencillo, para que choque la tela
# --- cabeza lisa: un huevo suave; la cara de verdad se encoge y queda dentro
j = cubo['head']
alto = P0[:13380, 2].max()
cen = np.array([0, j[1] + 0.002, alto - 0.128])
hv, hc = sdf.saca(sdf.cabeza, (-0.1, -0.135, -0.15), (0.1, 0.135, 0.15), 0.003)
hv = hv + cen
Q = P0[:13380].copy()
cab = PESO[:13380, hi['head']]
d = Q - cen
ra = np.sqrt((d[:, 0] / 0.066) ** 2 + (d[:, 1] / 0.084) ** 2 + (d[:, 2] / 0.115) ** 2)
k = np.where((cab > 0.35) & (Q[:, 2] > cen[2] - 0.13), 1 / np.maximum(ra, 1.0), 1.0)
k = k * np.where((cab > 0.35) & (Q[:, 2] > cen[2] - 0.13), 0.93, 1)
Q = cen + d * k[:, None]
# --- sin dedos: la mano acaba dentro del guante
fuera = PESO[:13380][:, MANO].sum(1) > 0.35
caras = [c for c in G['body'] if not any(fuera[i] for i in c)]
us = np.unique([i for c in caras for i in c])
inv = -np.ones(13380, int)
inv[us] = range(len(us))
cu = malla('Cuerpo', np.vstack([Q[us], hv]), [[inv[i] for i in c] for c in caras] + [[i + len(us) for i in c] for c in hc])
bm = bmesh.new()
bm.from_mesh(cu.data)
bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(cu.data)
bm.free()
aplica(cu, 'SUBSURF', levels=1)
cu.data.remesh_voxel_size = 0.0042
cu.data.remesh_voxel_adaptivity = 0
activa(cu)
bpy.ops.object.voxel_remesh()
print('cuerpo', len(cu.data.vertices))
# suavizado: general muy ligero y fuerte en la unión de la cabeza con el cuello
v = verts(cu)
g = cu.vertex_groups.new(name='union')
zu = cen[2] - 0.105
u = np.clip(1 - np.abs(v[:, 2] - zu) / 0.06, 0, 1)
for i in np.nonzero(u > 0)[0]:
    g.add([int(i)], float(min(1, u[i] * 1.6)), 'REPLACE')
aplica(cu, 'SMOOTH', factor=0.5, iterations=60, vertex_group='union')
cu.vertex_groups.remove(cu.vertex_groups['union'])
aplica(cu, 'SMOOTH', factor=0.5, iterations=3)
v = verts(cu)
kd = kdtree.KDTree(13380)
for i, p in enumerate(P0[:13380]):
    kd.insert(p, i)
kd.balance()
MW = np.zeros((len(v), len(huesos)))
for i, p in enumerate(v):
    for _, q, dd in kd.find_n(p, 5):
        MW[i] += PESO[q] / (dd + 0.002) ** 2
MW /= MW.sum(1, keepdims=True)
z = np.clip((v[:, 2] - (cen[2] - 0.125)) / 0.05, 0, 1) * (np.abs(v[:, 0]) < 0.12)
MW = MW * (1 - z[:, None])
MW[:, hi['head']] += z
# pesos suavizados sobre la malla: los pliegues de hombro y pecho salen limpios
import scipy.sparse as sp

ed = np.empty(len(cu.data.edges) * 2, 'i')
cu.data.edges.foreach_get('vertices', ed)
ed = ed.reshape(-1, 2)
nv_ = len(v)
A = sp.coo_matrix((np.ones(len(ed) * 2), (np.r_[ed[:, 0], ed[:, 1]], np.r_[ed[:, 1], ed[:, 0]])), shape=(nv_, nv_)).tocsr()
A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
fijo = z.copy()
cabeza_ = MW.copy()
for _ in range(34):
    MW = 0.4 * MW + 0.6 * (A @ MW)
MW = MW * (1 - fijo[:, None]) + cabeza_ * fijo[:, None]
MW /= np.maximum(MW.sum(1, keepdims=True), 1e-9)
poner_pesos(cu, MW, 0.004)
con_esqueleto(cu)
c = cu.modifiers.new('Corrige', 'CORRECTIVE_SMOOTH')
c.factor = 0.6
c.iterations = 26
c.use_only_smooth = False
cu.data.polygons.foreach_set('use_smooth', [True] * len(cu.data.polygons))
# --- pantalón de Muay Thai: sale de la malla auxiliar, separada del cuerpo, más ancha abajo y con cortes limpios
T = G['helper-tights']
zt, zb = 1.050, 0.690


def tela(nombre, za, zc, extra, corte):
    idx = np.unique([i for c in T for i in c])
    pan = [c for c in T if all(0.55 < P0[i, 2] < 1.15 and abs(P0[i, 0]) < 0.33 for i in c)]
    us = np.unique([i for c in pan for i in c])
    inv = {i: n for n, i in enumerate(us)}
    o = malla(nombre, P0[us], [[inv[i] for i in c] for c in pan])
    PW = PESO[us].copy()
    nor = np.empty(len(us) * 3, 'f')
    o.data.vertices.foreach_get('normal', nor)
    nor = nor.reshape(-1, 3)
    p = P0[us].copy()
    t = np.clip((zt - p[:, 2]) / (zt - zb), 0, 1.3)
    hor = nor.copy()
    hor[:, 2] *= 0.15
    hor /= np.maximum(np.linalg.norm(hor, axis=1, keepdims=True), 1e-6)
    lado = np.clip(np.sign(p[:, 0]) * hor[:, 0], -1, 1)
    d = 0.004 + 0.004 * np.clip(t * 4, 0, 1) + extra + 0.026 * t**1.3 + 0.024 * t**1.2 * np.clip(lado, 0, 1)
    p += hor * d[:, None]
    pon(o, p)
    poner_pesos(o, PW)
    aplica(o, 'SUBSURF', levels=2)
    bm = bmesh.new()
    bm.from_mesh(o.data)

    def corta(co, no, cond=lambda f: True):
        fs = [f for f in bm.faces if cond(f)]
        g = set(fs) | {e for f in fs for e in f.edges} | {v for f in fs for v in f.verts}
        bmesh.ops.bisect_plane(bm, geom=list(g), plane_co=co, plane_no=no, clear_outer=True)

    corta((0, 0, za), (0, -0.10, 1))
    if corte:
        for s_ in (1, -1):
            corta((s_ * 0.165, 0, zc), (s_ * 0.38, 0, -1), lambda f, s_=s_: s_ * f.calc_center_median().x > 0 and f.calc_center_median().z < 0.86)
    else:
        corta((0, 0, zc), (0, 0.10, -1))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bor = {v for e in bm.edges if e.is_boundary for v in e.verts}
    cer = bor | {e.other_vert(v) for v in bor for e in v.link_edges}
    bmesh.ops.remove_doubles(bm, verts=list(cer), dist=0.0055)
    for v in {v for e in bm.edges if e.is_boundary for v in e.verts}:  # los bordes, justo en el corte
        if v.co.z > (za + zc) / 2:
            v.co.z = za + 0.10 * v.co.y
        elif corte:
            v.co.z = zc + 0.38 * (abs(v.co.x) - 0.165)
        else:
            v.co.z = zc + 0.10 * v.co.y
    bm.to_mesh(o.data)
    bm.free()
    con_esqueleto(o)
    m = o.modifiers.new('g', 'SOLIDIFY')
    m.thickness = 0.0035
    m.offset = 1
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


pt = tela('Pantalon', zt - 0.037, zb, 0, True)
# --- cinturilla: un aro que sigue la cintura, con los dos bordes metidos hacia dentro para que no quede hueco
from mathutils.bvhtree import BVHTree


def cinturilla(za, zc, n=200):
    arbol = lambda o: BVHTree.FromPolygons([tuple(x) for x in verts(o)], [tuple(p.vertices) for p in o.data.polygons])
    Bc, Bp = arbol(cu), arbol(pt)
    v = verts(cu)
    w = v[(np.abs(v[:, 2] - (za + zc) / 2) < 0.02) & (np.abs(v[:, 0]) < 0.10)]
    yc = (w[:, 1].min() + w[:, 1].max()) / 2
    an = np.arange(n) * 2 * np.pi / n

    def radio(B, z):  # distancia del eje a la superficie, en cada dirección
        r = np.full(n, np.nan)
        for i, x in enumerate(an):
            d = Vector((math.cos(x), math.sin(x), 0))
            y = yc
            for _ in range(3):
                h = B.ray_cast(Vector((0, yc, z + 0.10 * y)) + d * 0.5, -d)[0]
                if h is None:
                    break
                y = h.y
                r[i] = (h - Vector((0, yc, h.z))).length
        return r

    def suave(r, k):
        x = np.arange(-3 * k, 3 * k + 1)
        g = np.exp(-x * x / (2 * k * k))
        g /= g.sum()
        return np.convolve(np.r_[r[-3 * k :], r, r[: 3 * k]], g, 'valid')

    S = np.linspace(0, 1, 9)
    Z = zc + (za - zc) * S
    C = np.array([radio(Bc, z) for z in Z])
    Q = np.array([radio(Bp, z) for z in Z])
    Q = np.where(np.isnan(Q), 0, Q + 0.0078)
    L = np.maximum(C + 0.0042, Q)
    ab, ar = suave(L[0], 5), suave(L[-1], 5)
    R_ = ab + (ar - ab) * S[:, None]
    R_ = R_ + np.array([suave(x, 5) for x in np.maximum(L - R_, 0).max(0)[None] * np.sin(np.pi * np.clip(S * 1.1, 0, 1))[:, None]])
    R_ = np.maximum(R_, np.array([suave(x, 3) for x in L]))
    filas = (
        [(zc, Q[0] - 0.0078), (zc, R_[0] - 0.0014), (zc + 0.0014, R_[0])]
        + [(Z[j], R_[j]) for j in range(1, 8)]
        + [(za - 0.0014, R_[-1]), (za, R_[-1] - 0.0014), (za, C[-1] - 0.004), (za - 0.012, C[-2] - 0.005)]
    )
    V_ = [(r[i] * math.cos(an[i]), yc + r[i] * math.sin(an[i]), z + 0.10 * (yc + r[i] * math.sin(an[i]))) for z, r in filas for i in range(n)]
    F_ = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(filas) - 1) for i in range(n)]
    o = malla('Cinturilla', V_, F_)
    us = np.unique([i for c in T for i in c])
    k = kdtree.KDTree(len(us))
    for i, u in enumerate(us):
        k.insert(P0[u], i)
    k.balance()
    W_ = np.zeros((len(V_), len(huesos)))
    for i, p in enumerate(V_):
        for _, q, dd in k.find_n(p, 8):
            W_[i] += PESO[us[q]] / (dd + 0.004) ** 2
    W_ /= W_.sum(1, keepdims=True)
    W_ = W_.reshape(len(filas), n, -1)
    for _ in range(10):
        W_ = 0.5 * W_ + 0.25 * (np.roll(W_, 1, 1) + np.roll(W_, -1, 1))
    poner_pesos(o, W_.reshape(len(V_), -1))
    con_esqueleto(o)
    return o


cinta = cinturilla(zt + 0.006, zt - 0.050)


# --- tobilleras
def tobillera(lado):
    s_ = 1 if lado == 'l' else -1
    zc, za = 0.075, 0.185
    fs = [c for c in G['body'] if all(0.02 < P0[i, 2] < 0.25 and s_ * P0[i, 0] > 0 for i in c)]
    us = np.unique([i for c in fs for i in c])
    inv = {i: n for n, i in enumerate(us)}
    o = malla('Tobillera_' + lado, P0[us], [[inv[i] for i in c] for c in fs])
    poner_pesos(o, PESO[us])
    aplica(o, 'SUBSURF', levels=2)
    nor = np.empty(len(o.data.vertices) * 3, 'f')
    o.data.vertices.foreach_get('normal', nor)
    pon(o, verts(o) + nor.reshape(-1, 3) * 0.0022)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for co, no in (((0, 0, za), (0, 0, 1)), ((0, cubo[lado + '-ankle'][1], zc), (0, -0.55, -1))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.to_mesh(o.data)
    bm.free()
    con_esqueleto(o)
    m = o.modifiers.new('g', 'SOLIDIFY')
    m.thickness = 0.0025
    m.offset = 1
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))


for l_ in 'lr':
    tobillera(l_)
# lo que tapa el pantalón no hace falta dibujarlo (así nunca asoma)
v = verts(cu)
g = cu.vertex_groups.new(name='visible')
ta = (v[:, 2] < zt - 0.03) & (v[:, 2] > zb + 0.075) & (np.abs(v[:, 0]) < 0.29)
g.add([int(i) for i in np.nonzero(~ta)[0]], 1, 'REPLACE')
m = cu.modifiers.new('Mascara', 'MASK')
m.vertex_group = 'visible'


# --- guantes: elipsoides fundidos. Ejes: u hacia los nudillos, t hacia el pulgar, p hacia la palma
def guante(lado):
    s = 1 if lado == 'r' else -1
    g, gc = sdf.saca(sdf.guante, (-0.09, -0.09, -0.03), (0.11, 0.08, 0.19), 0.0022)
    q, qc = sdf.saca(sdf.puno, (-0.07, -0.07, -0.1), (0.07, 0.07, 0.02), 0.0025)
    g[:, 0] *= s
    q[:, 0] *= s
    if s < 0:
        gc = gc[:, ::-1]
        qc = qc[:, ::-1]
    o = malla('Guante_' + lado, g, gc)
    ti = malla('Tira_' + lado, q, qc)
    aplica(o, 'SMOOTH', factor=0.5, iterations=3)
    aplica(ti, 'SMOOTH', factor=0.5, iterations=3)
    for x in (o, ti):
        x.data.polygons.foreach_set('use_smooth', [True] * len(x.data.polygons))
    # colocación en la mano en reposo
    mu = cubo[lado + '-hand']
    med = cubo[lado + '-finger-3-1']
    pul = cubo[lado + '-finger-1-2']
    u = med - mu
    u /= np.linalg.norm(u)
    tt = pul - mu
    tt = tt - u * tt.dot(u)
    tt /= np.linalg.norm(tt)
    dorso = np.cross(u, tt) * (1 if lado == 'l' else -1)
    ind = cubo[lado + '-finger-3-3'] - med
    dorso = dorso if dorso.dot(ind) < 0 else -dorso  # los dedos se doblan hacia la palma
    # base: x=pulgar·s, y=dorso, z=u
    X = tt * s
    m = np.eye(4)
    m[:3, 0] = X
    m[:3, 1] = dorso
    m[:3, 2] = u
    m[:3, 3] = mu
    if np.linalg.det(m[:3, :3]) < 0:
        print('ojo: base zurda', lado)
    for q in (o, ti):
        q.matrix_world = Matrix(m.tolist())
        q.parent = eo
        q.parent_type = 'BONE'
        q.parent_bone = 'hand_' + lado
        b = eo.data.bones['hand_' + lado]
        q.matrix_parent_inverse = (eo.matrix_world @ b.matrix_local @ Matrix.Translation((0, b.length, 0))).inverted()
    return dict(u=u.tolist(), t=tt.tolist(), dorso=dorso.tolist(), muneca=mu.tolist())


info = {'l': guante('l'), 'r': guante('r'), 'cubo': {k: v.tolist() for k, v in cubo.items()}, 'cen': cen.tolist()}
json.dump(info, open('figura.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath='figura.blend')
print({k: len(o.data.vertices) for k, o in bpy.data.objects.items() if o.type == 'MESH'})
