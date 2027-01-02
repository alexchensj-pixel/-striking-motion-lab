# figura.py : construye el muñeco (cuerpo CC0 de MakeHuman sin cara, esqueleto, guantes y pantalón) y lo guarda en figura.blend
import bpy, bmesh, gzip, json, math, os
import numpy as np
from mathutils import Matrix, Vector, kdtree
from mathutils.bvhtree import BVHTree
import dibujos, sdf
from mallas import laplace, normales, suaviza, tapa

D = 'mpfb2/src/mpfb/data/'
NC = 13380  # los primeros vértices son el cuerpo; el resto, ayudas para el esqueleto y la ropa
CARA = os.environ.get('CARA') == '1'  # el de las lecciones no tiene cara; el de la película sí (cuerpo.blend)
ALTO = 1.78


# ---------------------------------------------------------------- lectura
def lee_obj():
    V, G, g = [], {}, None
    for l in open(D + '3dobjs/base.obj'):
        if l[:2] == 'v ':
            V.append([float(x) for x in l.split()[1:4]])
        elif l[0] == 'g':
            g = l.split()[1]
            G.setdefault(g, [])
        elif l[0] == 'f':
            G[g].append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
    return np.array(V), G


def forma(p, n):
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
mezcla = {  # un peleador: fibrado, sin ser un culturista
    M + 'universal-male-young-maxmuscle-averageweight': 0.4,
    M + 'universal-male-young-maxmuscle-minweight': 0.7,
    M + 'caucasian-male-young': 1,
    M + 'proportions/male-young-maxmuscle-averageweight-idealproportions': 0.7,
    'torso/torso-muscle-dorsi-incr': 0.5,
    'torso/torso-muscle-pectoral-incr': 0.5,
    'torso/torso-vshape-incr': 0.35,
    'stomach/stomach-tone-incr': 1,
}
for s in 'lr':
    for k, w in (
        ('arms/%s-lowerarm-muscle-incr', 0.5),
        ('arms/%s-upperarm-muscle-incr', 0.5),
        ('arms/%s-upperarm-shoulder-muscle-incr', 0.5),
        ('legs/%s-upperleg-muscle-incr', 0.4),
        ('legs/%s-lowerleg-muscle-incr', 0.5),
    ):
        mezcla[k % s] = w
for k, w in mezcla.items():
    V = V + forma(k, N) * w
P0 = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * 0.1  # metros, z arriba, mira hacia -y
P0[:, 2] -= P0[:NC, 2].min()
ESCALA = ALTO / np.ptp(P0[:NC, 2])
P0 *= ESCALA
cubo = {k[6:]: P0[np.unique([i for q in f for i in q])].mean(0) for k, f in G.items() if k.startswith('joint-')}
R = json.load(open(D + 'rigs/standard/rig.game_engine.json'))
W_ = json.load(open(D + 'rigs/standard/weights.game_engine.json'))['weights']
huesos = list(R)
hi = {b: j for j, b in enumerate(huesos)}
PESO = np.zeros((N, len(huesos)))
for j, b in enumerate(huesos):
    for v, w in W_[b]:
        PESO[v, j] = w
PESO /= np.maximum(PESO.sum(1, keepdims=True), 1e-9)
if CARA:  # facciones de peleador. Solo la cabeza: el cuerpo, los guantes y el pantalón son los mismos
    cara = {'head/head-square': 0.15, 'chin/chin-width-incr': 0.45, 'chin/chin-bones-incr': 0.5, 'chin/chin-prominent-incr': 0.2, 'cheek/l-cheek-bones-incr': 0.5, 'cheek/r-cheek-bones-incr': 0.5,
            'cheek/l-cheek-volume-decr': 0.35, 'cheek/r-cheek-volume-decr': 0.35, 'eyebrows/eyebrows-trans-down': 0.45, 'eyebrows/eyebrows-trans-forward': 0.5, 'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.25,
            'mouth/mouth-lowerlip-volume-incr': 0.25, 'mouth/mouth-scale-horiz-incr': 0.2, M + 'african-male-young': 0.35, M + 'caucasian-male-young': -0.35}
    gesto = {'eye-%s-slit': 0.22, 'eyebrows-%s-down': 0.6}
    for k, w in gesto.items():
        cara |= {'expression/units/caucasian/' + k % l: w for l in ('left', 'right')}
    cara['expression/units/caucasian/mouth-compression'] = 0.25
    d = sum(forma(k, N) * w for k, w in cara.items())
    d = np.stack([d[:, 0], -d[:, 2], d[:, 1]], 1) * 0.1 * ESCALA
    P0 = P0 + d * (np.clip((P0[:, 2] - 1.505) / 0.045, 0, 1) ** 2)[:, None]
MANO = [j for b, j in hi.items() if any(b.startswith(x) for x in ('index', 'middle', 'ring', 'pinky', 'thumb'))]

# ---------------------------------------------------------------- escena y esqueleto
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


def poner_pesos(o, M, minimo=0.01):
    for j, b in enumerate(huesos):
        idx = np.nonzero(M[:, j] > minimo)[0]
        if not len(idx):
            continue
        g = o.vertex_groups.new(name=b)
        for i in idx:
            g.add([int(i)], float(M[i, j]), 'REPLACE')


def con_esqueleto(o):
    m = o.modifiers.new('Esqueleto', 'ARMATURE')
    m.object = eo
    return m


# ---------------------------------------------------------------- cuerpo: la malla original, con la cara lisa y sin dedos en las manos
F = [list(f) for f in G['body']]
Q, W = P0[:NC].copy(), PESO[:NC].copy()
A, _ = laplace(NC, F)
arbol = BVHTree.FromPolygons([tuple(x) for x in Q], [tuple(f) for f in F])
bola = lambda c, r: (((Q - np.array(c)) / np.array(r)) ** 2).sum(1) < 1
dentro = np.zeros(NC, bool)  # lo que queda por detrás de la cara: el hueco de los ojos, de la boca y de la nariz
for i in np.nonzero((Q[:, 2] > 1.55) & (Q[:, 1] < -0.05) & (abs(Q[:, 0]) < 0.06))[0]:
    h = arbol.ray_cast(Vector((Q[i, 0], -1, Q[i, 2])), Vector((0, 1, 0)))[0]
    dentro[i] = h is not None and Q[i, 1] > h.y + 0.004


def zona(centro, radios, semilla):
    z = bola(centro, radios)
    reg = np.zeros(NC, bool)
    reg[np.argmin(((Q - np.array(semilla)) ** 2).sum(1) + 10 * ~z)] = True
    while True:
        mas = ((A @ reg.astype(float)) > 0) & (z | dentro) | reg
        if mas.sum() == reg.sum():
            return reg
        reg = mas


quita = np.zeros(NC, bool) if CARA else zona((0, -0.16, 1.603), (0.034, 0.03, 0.0165), (0, -0.17, 1.605))
for s, l in () if CARA else ((1, 'l'), (-1, 'r')):
    c = cubo[l + '-eye']
    quita |= zona((0, -0.163, 1.619), (0.0165, 0.02, 0.0075), (s * 0.008, -0.165, 1.62))
    quita |= zona((c[0], c[1] - 0.005, c[2]), (0.027, 0.036, 0.0175), (c[0], c[1] - 0.035, c[2]))
quita |= W[:, MANO].sum(1) > 0.35
Q, F, W = tapa(Q, F, W, quita)
Q = Q if CARA else suaviza(Q, F, 6, peso=np.clip(1.25 - np.sqrt((((Q - np.array((0, -0.15, 1.63))) / np.array((0.055, 0.06, 0.075))) ** 2).sum(1)), 0, 1) ** 0.7)
# el músculo, más marcado: se exagera lo que sobresale de la misma forma suavizada
n_ = normales(Q, F)
sale = np.clip(((Q - suaviza(Q, F, 30)) * n_).sum(1), -0.012, 0.012)
sale *= np.clip((1.50 - Q[:, 2]) / 0.06, 0, 1) * np.clip((Q[:, 2] - 0.10) / 0.06, 0, 1) * np.clip((0.62 - abs(Q[:, 0])) / 0.08, 0, 1)
sale *= 1 - 0.5 * np.clip((Q[:, 2] - 0.66) / 0.06, 0, 1) * np.clip((1.06 - Q[:, 2]) / 0.05, 0, 1)  # lo que va dentro del pantalón, menos
Q = Q + n_ * (float(os.environ.get('MUSCULO', 1.3)) * sale)[:, None]


def cuerpo(nombre):
    o = malla(nombre, Q, F)
    poner_pesos(o, W, 0.004)
    return o


def se_dobla(o):
    con_esqueleto(o)
    c = o.modifiers.new('Corrige', 'CORRECTIVE_SMOOTH')  # los pliegues salen redondos
    c.factor, c.iterations, c.use_only_smooth = 0.5, 12, False


cu = cuerpo('Cuerpo')
se_dobla(cu)
cab = Q[(Q[:, 2] > 1.66) & (abs(Q[:, 0]) < 0.074)]
cen = np.array([0, (cab[:, 1].min() + cab[:, 1].max()) / 2, ALTO - 0.115])
print('cabeza', cab.min(0).round(3), cab.max(0).round(3), 'centro', cen.round(3))
# a qué distancia de la cabeza está cada punto de su alrededor (negativo, por dentro): con esto los guantes se apoyan en la cara y no entran
arbol = BVHTree.FromPolygons([tuple(x) for x in Q], [tuple(f) for f in F])
paso, lado_ = 0.01, np.array([15, 18, 19])
rej = np.stack(np.meshgrid(*[np.arange(-k, k + 1) * paso for k in lado_], indexing='ij'), -1) + cen
hueco = np.empty(rej.shape[:3])
for i in np.ndindex(hueco.shape):
    p, n__, _, dd = arbol.find_nearest(Vector(rej[i]))
    hueco[i] = math.copysign(dd, (Vector(rej[i]) - p).dot(n__))
if not CARA:
    np.savez_compressed('cabeza.npz', d=hueco, origen=rej[0, 0, 0], paso=paso)

# ---------------------------------------------------------------- pantalón de Muay Thai: corto, ancho y abierto a los lados
T = G['helper-tights']
zt, zb = 1.050, 0.725
CADERA = {l: cubo[l + '-upper-leg'] for l in 'lr'}
RODILLA = {l: cubo[l + '-knee'] for l in 'lr'}


def alrededor(p):
    """Ángulo de cada punto alrededor de su muslo: 0 hacia fuera, 90 delante, -90 detrás."""
    a = np.zeros(len(p))
    for l, s_ in (('l', 1), ('r', -1)):
        z = p[:, 0] * s_ >= 0
        k = np.clip((CADERA[l][2] - p[z, 2]) / (CADERA[l][2] - RODILLA[l][2]), 0, 1)[:, None]
        eje = CADERA[l] + (RODILLA[l] - CADERA[l]) * k
        a[z] = np.degrees(np.arctan2(-(p[z, 1] - eje[:, 1]), s_ * (p[z, 0] - eje[:, 0])))
    return a


def dibuja(o, u, v, vuelta=1.0):
    """Dónde cae cada punto en su dibujo. `vuelta`: cuánto mide en `u` una vuelta entera, para que ninguna cara cruce el dibujo de lado a lado."""
    c = o.data.uv_layers.new(name='Dibujo').data
    for p in o.data.polygons:
        q = [u[i] for i in p.vertices]
        alto_ = max(q)
        for k, i in zip(p.loop_indices, p.vertices):
            c[k].uv = (u[i] + (vuelta if alto_ - u[i] > vuelta / 2 else 0), v[i])


def pantalon(za, zc):
    pan = [c for c in T if all(0.55 < P0[i, 2] < 1.15 and abs(P0[i, 0]) < 0.33 for i in c)]
    us = np.unique([i for c in pan for i in c])
    inv = {i: n for n, i in enumerate(us)}
    o = malla('Pantalon', P0[us], [[inv[i] for i in c] for c in pan])
    nor = np.empty(len(us) * 3, 'f')
    o.data.vertices.foreach_get('normal', nor)
    p = P0[us].copy()
    t = np.clip((zt - p[:, 2]) / (zt - zc), 0, 1.3)
    hor = nor.reshape(-1, 3).astype(float)
    hor[:, 2] *= 0.15
    hor /= np.maximum(np.linalg.norm(hor, axis=1, keepdims=True), 1e-6)
    lado = np.clip(np.sign(p[:, 0]) * hor[:, 0], -1, 1)
    p += hor * (0.008 + 0.034 * t**1.3 + 0.030 * t**1.2 * np.clip(lado, 0, 1))[:, None]
    x0 = P0[us][:, 0]
    dentro_ = (abs(x0) > 0.004) & (p[:, 2] < 0.86)
    p[dentro_, 0] = np.sign(x0[dentro_]) * np.maximum(np.sign(x0[dentro_]) * p[dentro_, 0], 0.009)  # cada pernera, en su lado
    pon(o, p)
    poner_pesos(o, PESO[us])
    aplica(o, 'SUBSURF', levels=2)
    bm = bmesh.new()
    bm.from_mesh(o.data)

    def corta(co, no, cond=lambda f: True):
        fs = [f for f in bm.faces if cond(f)]
        g = set(fs) | {e for f in fs for e in f.edges} | {v for f in fs for v in f.verts}
        bmesh.ops.bisect_plane(bm, geom=list(g), plane_co=co, plane_no=no, clear_outer=True)

    bajo = lambda x: zc + 0.38 * (abs(x) - 0.165)
    corta((0, 0, za), (0, -0.10, 1))
    for s_ in (1, -1):
        corta((s_ * 0.165, 0, zc), (s_ * 0.38, 0, -1), lambda f, s_=s_: s_ * f.calc_center_median().x > 0 and f.calc_center_median().z < 0.86)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bor = {v for e in bm.edges if e.is_boundary for v in e.verts}
    bor |= {e.other_vert(v) for v in bor for e in v.link_edges}
    for s_ in (1, -1):
        bmesh.ops.remove_doubles(bm, verts=[v for v in bor if v.is_valid and (v.co.x * s_ > 0 or v.co.z > 0.95) and (s_ > 0 or v.co.x < 0)], dist=0.0055)
    for v in {v for e in bm.edges if e.is_boundary for v in e.verts}:  # los bordes, justo en el corte
        v.co.z = za + 0.10 * v.co.y if v.co.z > (za + zc) / 2 else bajo(v.co.x)
    bm.to_mesh(o.data)
    bm.free()
    p = verts(o)
    an = alrededor(p)
    sube = 0.055 * np.exp(-((an / 30) ** 2))  # la abertura del lado
    alto_ = p[:, 2] - bajo(p[:, 0])
    p[:, 2] += sube * np.clip(1 - alto_ / 0.13, 0, 1) ** 1.5
    pon(o, p)
    dibuja(o, np.where(p[:, 0] > 0, (180 - an) / 720, 0.5 + (180 + an) / 720), (p[:, 2] - bajo(p[:, 0]) - sube) / 0.36, 0.5)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


def pesos_de(o):
    M = np.zeros((len(o.data.vertices), len(huesos)))
    nom = {g.index: hi[g.name] for g in o.vertex_groups if g.name in hi}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in nom:
                M[v.index, nom[g.group]] = g.weight
    return M / np.maximum(M.sum(1, keepdims=True), 1e-9)


def de_tela(o, choca, sujeto, tiempo=1.0):
    """La tela cae sobre el cuerpo; `sujeto` (0 a 1 por punto) es lo que agarra la goma de la cintura."""
    g = o.vertex_groups.new(name='sujeto')
    for i in np.nonzero(sujeto > 0)[0]:
        g.add([int(i)], float(sujeto[i]), 'REPLACE')
    c = choca.modifiers.new('Choque', 'COLLISION')
    q = choca.collision
    q.thickness_outer, q.thickness_inner, q.cloth_friction, q.damping = 0.006, 0.03, 8, 0.4
    m = o.modifiers.new('Tela', 'CLOTH')
    x = m.settings
    x.quality, x.mass, x.air_damping, x.time_scale = 10, 0.12, 1.5, tiempo
    x.tension_stiffness = x.compression_stiffness = 25
    x.shear_stiffness, x.bending_stiffness = 6, 0.08
    x.tension_damping = x.compression_damping = x.shear_damping = 6
    x.bending_damping = 0.4
    x.vertex_group_mass = 'sujeto'
    x.pin_stiffness = 1
    k = m.collision_settings
    k.distance_min, k.collision_quality, k.use_self_collision = 0.004, 4, False
    return m


def evalua(o):
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    a = np.empty(len(e.data.vertices) * 3, 'f')
    e.data.vertices.foreach_get('co', a)
    return a.reshape(-1, 3).astype(float)


pt = pantalon(zt - 0.037, zb)
corte = verts(pt)
np.savez('pantalon.npz', corte=corte)
sujeto = np.clip((corte[:, 2] - 0.10 * corte[:, 1] - (zt - 0.085)) / 0.03, 0, 1)
choque = cuerpo('Choque')  # el mismo cuerpo, sin dibujar: la ropa se apoya en él y nunca lo atraviesa
de_tela(pt, choque, sujeto)
for f in range(1, int(os.environ.get('CAE', 45)) + 1):
    esc.frame_set(f)
caida = evalua(pt)
print('la tela baja', (corte - caida)[:, 2].max().round(3), 'm')
esc.frame_set(1)
for m in list(pt.modifiers):
    pt.modifiers.remove(m)
choque.modifiers.clear()
se_dobla(choque)
choque.hide_render = True


def por_fuera(o, puntos, aire):
    g = o.vertex_groups.new(name='por_fuera')
    g.add([int(i) for i in np.nonzero(puntos)[0]], 1, 'REPLACE')
    m = o.modifiers.new('Fuera', 'SHRINKWRAP')
    m.target, m.wrap_method, m.wrap_mode, m.offset, m.vertex_group = choque, 'NEAREST_SURFACEPOINT', 'OUTSIDE', aire, 'por_fuera'


pon(pt, caida)
con_esqueleto(pt)
por_fuera(pt, corte[:, 2] < zt - 0.06, 0.005)
m = pt.modifiers.new('Grosor', 'SOLIDIFY')
m.thickness, m.offset = 0.0018, 1
m = pt.modifiers.new('Fino', 'SUBSURF')
m.levels, m.render_levels = 0, 1


# --- cinturilla: un aro que sigue la cintura, con los dos bordes metidos hacia dentro para que no quede hueco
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
    al = np.r_[0, np.cumsum([math.hypot(*(np.array([b_[0], b_[1].mean()]) - np.array([a_[0], a_[1].mean()]))) for a_, b_ in zip(filas, filas[1:])])]
    a0, a1 = al[1], al[-3]
    dibuja(o, np.tile((0.25 + (an / (2 * np.pi) + 0.25)) % 1, len(filas)), np.repeat((al - a0) / (a1 - a0), n))  # el logo, delante y detrás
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
    fila = np.repeat(np.arange(len(filas)), n)
    por_fuera(o, (fila > 1) & (fila < len(filas) - 3), 0.004)
    return o


cinta = cinturilla(zt + 0.006, zt - 0.050)
# lo que tapan el pantalón y los guantes no hace falta dibujarlo (así nunca asoma)
v = verts(cu)
g = cu.vertex_groups.new(name='visible')
ta = (v[:, 2] < zt - 0.03) & (v[:, 2] > zb + 0.075) & (np.abs(v[:, 0]) < 0.29)
ta |= W[:, MANO + [hi['hand_l'], hi['hand_r']]].sum(1) > 0.6
g.add([int(i) for i in np.nonzero(~ta)[0]], 1, 'REPLACE')
m = cu.modifiers.new('Mascara', 'MASK')
m.vertex_group = 'visible'
m = cu.modifiers.new('Fino', 'SUBSURF')
m.levels, m.render_levels = 1, 2

if CARA:
    def suelta(nombre, grupos):
        fs = [f for k in grupos for f in G[k]]
        us = np.unique([i for f in fs for i in f])
        o = malla(nombre, P0[us], [[int(np.searchsorted(us, i)) for i in f] for f in fs])
        o.vertex_groups.new(name='head').add(list(range(len(us))), 1, 'REPLACE')
        con_esqueleto(o)
        return o, P0[us]
    o, p = suelta('Ojos', ['helper-l-eye', 'helper-r-eye'])
    frente = np.zeros(len(p))
    for z in (p[:, 0] > 0, p[:, 0] < 0):
        r = p[z] - (p[z].min(0) + p[z].max(0)) / 2
        frente[z] = -r[:, 1] / np.linalg.norm(r, axis=1)
    o.data.attributes.new('frente', 'FLOAT', 'POINT').data.foreach_set('value', frente.astype('f'))
    o.modifiers.new('Fino', 'SUBSURF').render_levels = 2
    alto = {k: P0[np.unique([i for f in G[k] for i in f])][:, 2].mean() for k in G if 'eyelashes' in k}
    print('pestañas', {k: round(float(z), 4) for k, z in alto.items()})
    suelta('Pestanas', [k for k in alto if alto[k] > np.mean(list(alto.values()))])  # solo las de arriba: las de abajo parecen maquillaje
    print('ojos', p.min(0).round(4), p.max(0).round(4), 'nariz', Q[np.argmin(np.where(Q[:, 2] > 1.5, Q[:, 1], 9))].round(4))
    bpy.ops.wm.save_as_mainfile(filepath='cuerpo.blend')
    raise SystemExit


# ---------------------------------------------------------------- guantes: elipsoides fundidos. Ejes: u hacia los nudillos, t hacia el pulgar, p hacia la palma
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
    aplica(o, 'SMOOTH', factor=0.5, iterations=8)
    aplica(ti, 'SMOOTH', factor=0.5, iterations=3)
    for x, z0, z1 in ((o, -0.030, 0.180), (ti, -0.084, 0.006)):
        x.data.polygons.foreach_set('use_smooth', [True] * len(x.data.polygons))
        p = verts(x)
        dibuja(x, 0.5 + np.arctan2(-p[:, 0], p[:, 1]) / (2 * np.pi), (p[:, 2] - z0) / (z1 - z0))  # el centro del dibujo, en el dorso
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
    m = np.eye(4)
    m[:3, 0] = tt * s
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
    toca = verts(o)[:: len(o.data.vertices) // 500] @ m[:3, :3].T + mu
    return dict(u=u.tolist(), t=tt.tolist(), dorso=dorso.tolist(), muneca=mu.tolist(), toca=toca.round(4).tolist())


dibujos.guarda()
info = {'l': guante('l'), 'r': guante('r'), 'cubo': {k: v.tolist() for k, v in cubo.items()}, 'cen': cen.tolist()}
json.dump(info, open('figura.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath='figura.blend')
print({k: len(o.data.vertices) for k, o in bpy.data.objects.items() if o.type == 'MESH'})
