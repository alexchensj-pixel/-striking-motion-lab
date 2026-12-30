# web.py carpeta : el mismo muñeco, ligero, para girarlo en el navegador (src/Muneco).
# figura.bin + figura.json: mallas con su esqueleto. <tecnica>.bin: dónde está cada hueso en cada fotograma, mal y bien (los .bin, comprimidos con gzip).
# dibujo-*.webp: la ropa.
# En los vídeos la piel se corrige en cada fotograma y la tela se aparta del cuerpo. El navegador solo sabe seguir a los huesos, así que aquí se
# busca, para cada punto, la posición de partida que mejor lo imita en todos los movimientos a la vez y, para lo que aun así se separa (codos,
# rodillas, entrepierna), unas pocas correcciones que se mezclan más o menos en cada fotograma.
import gzip, json, os, sys, time
import bpy
import numpy as np
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components, dijkstra
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
import mallas, pose, tecnicas

carpeta = sys.argv[1]
os.makedirs(carpeta, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath='figura.blend')
O = bpy.data.objects
M = pose.Muneco()
FPS, HOLGURA, CADA, CORRIGE = 30, 0.009, 3, int(os.environ.get('CORRIGE', 10))
LISO = int(os.environ.get('LISO', 60))
T0 = M.resuelve(tecnicas.GUARDIA)
HUESOS = [h for h in M.orden if h in T0 and h != 'Root']
hi = {h: i for i, h in enumerate(HUESOS)}
SE_DOBLAN = {'piel': O['Cuerpo'], 'tela': O['Pantalon'], 'cinta': O['Cinturilla']}
hora = time.time()


def cuenta(que):
    global hora
    print(f'{time.time() - hora:5.1f} s', que, flush=True)
    hora = time.time()


def dueno(h):
    """Los huesos que no se mueven solos (los dedos) van con el que los lleva."""
    while h not in hi:
        h = M.padre[h]
    return hi[h]


def lee(o, que='co'):
    a = np.empty(len(o.vertices) * 3, 'f')
    o.vertices.foreach_get(que, a)
    return a.reshape(-1, 3).astype(float)


def pesos(o):
    """Los cuatro huesos que más tiran de cada punto y cuánto (de 0 a 255, como se guardan)."""
    W = np.zeros((len(o.data.vertices), len(HUESOS)))
    de = {g.index: dueno(g.name) for g in o.vertex_groups if g.name in M.padre}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in de:
                W[v.index, de[g.group]] += g.weight
    k = np.argsort(-W, 1)[:, :4]
    w = np.take_along_axis(W, k, 1)
    w = np.round(w / w.sum(1, keepdims=True) * 255).astype(int)
    w[:, 0] += 255 - w.sum(1)
    return k, w


# ---------------------------------------------------------------- los movimientos. Ejes de la web: y arriba, z hacia la cámara de frente. El luchador mira hacia +z
GIRO = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)
Q = Matrix(GIRO.tolist()).to_quaternion()
A_HUESO = dict(guante='hand', codo='lowerarm', hombro='upperarm', rodilla='calf', cadera='thigh', tobillo='foot', bola='ball')
de_hueso = lambda n: 'head' if n == 'cabeza' else A_HUESO[n[:-2]] + n[-2:]
datos = dict(huesos=HUESOS, fps=FPS, piezas={}, reposo=[np.round(GIRO @ T0[h].a, 5).tolist() for h in HUESOS], centro={}, tecnicas={})
posturas, movimiento = [], {}  # (técnica, mal o bien, fotograma, huesos, cuánto cuenta)
for n, X in tecnicas.TECNICAS.items():
    if 'pared' in X:  # las que llevan pared solo son para el vídeo de su lección
        continue
    b = b''
    for l in ('mal', 'bien'):
        d = X[l]()
        k = pose.Tecnica(tecnicas.GUARDIA, d['pistas'], M)
        N = round(d['T'] * FPS)
        A = np.empty((N, len(HUESOS), 7))
        for i in range(N):
            T = M.resuelve(k.en(i / FPS))
            for j, h in enumerate(HUESOS):
                q = Q @ Matrix(T[h].R.tolist()).to_quaternion() @ Q.inverted()
                q = np.array([q.x, q.y, q.z, q.w])
                A[i, j] = np.r_[GIRO @ T[h].p / 3, -q if i and q @ A[i - 1, j, 3:] < 0 else q]
            if i % CADA == 0 or i == N - 1:
                posturas.append((n, l, i, T, 3 if abs(i / FPS - d['clave']) < 0.3 else 1))
        assert abs(A).max() <= 1, abs(A).max()
        b += np.round(A * 32767).astype('<i2').tobytes()
    v = np.array(X['cam'][0], float) - np.array(X['cam'][1], float)
    datos['tecnicas'][n] = dict(
        cuadros=N,
        clave=round(d['clave'], 3),
        lado=round(float(np.degrees(np.arctan2(v[0], v[1])))),
        alto=round(float(np.degrees(np.arctan2(v[2], np.hypot(v[0], v[1]))))),
        foco=X['foco'],
        aro={l: [[[de_hueso(q) for q in (p if isinstance(p, tuple) else (p,))], r] for p, r in X['aro'][l]] for l in ('mal', 'bien')},
    )
    movimiento[n] = b
cuenta(f'{len(datos["tecnicas"])} técnicas, {len(posturas)} posturas para ajustar')

# ---------------------------------------------------------------- la posición de partida de cada punto
for o in SE_DOBLAN.values():
    for m in o.modifiers:
        if m.type in ('SOLIDIFY', 'MASK'):
            m.show_viewport = False
        if m.type == 'SUBSURF':  # la superficie lisa que sale en los vídeos; sus primeros puntos son los de la malla
            m.levels = 1
PE = {n: pesos(o) for n, o in SE_DOBLAN.items()}
def mezcla(n, T):
    k, w = PE[n]
    return np.einsum('vk,vkij->vij', w / 255, np.array([T[h].m() for h in HUESOS])[k])


base = {n: lee(o.data) for n, o in SE_DOBLAN.items()}
H, RP, RN = ({n: np.zeros((len(x), 3, *r)) for n, x in base.items()} for r in ((3,), (), ()))
aplasta = {n: np.ones(len(x)) for n, x in base.items()}
GUARDADO = 'visto.npz'  # lo lento: el cuerpo y la ropa en cada postura. Se repite solo si cambia el muñeco o un movimiento
fuentes = ['figura.blend'] + [m.__file__ for m in (pose, tecnicas)]
if os.path.exists(GUARDADO) and os.path.getmtime(GUARDADO) > max(map(os.path.getmtime, fuentes)):
    visto = dict(np.load(GUARDADO))
else:
    visto = {n + c: np.empty((len(posturas), len(x), 3), 'f') for n, x in base.items() for c in ('', ' normal')}
    for i, x in enumerate(posturas):
        M.aplica(x[3])
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        for n, o in SE_DOBLAN.items():
            e = o.evaluated_get(dg).data
            visto[n][i], visto[n + ' normal'][i] = lee(e)[: len(base[n])], lee(e, 'normal')[: len(base[n])]
    np.savez(GUARDADO, **visto)


def vecinos(o):
    A = mallas.laplace(len(o.data.vertices), [list(x.vertices) for x in o.data.polygons])[0]
    return sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A


# la entrepierna, lisa: con la pierna arriba, la tela de más hacía un pico que en los vídeos queda en sombra (debajo no hay piel: está tapada)
P, X = base['tela'], visto['tela']
me = O['Pantalon'].data
ar = np.array([e.vertices for e in me.edges])
largo = sp.csr_matrix((np.linalg.norm(P[ar[:, 0]] - P[ar[:, 1]], axis=1), ar.T), (len(P), len(P)))
borde = ar[np.bincount([me.loops[j].edge_index for c in me.polygons for j in c.loop_indices]) == 1]
trozo = connected_components(sp.csr_matrix((np.ones(len(borde)), borde.T), (len(P), len(P))), False)[1]
aros = [np.unique(borde[trozo[borde[:, 0]] == x]) for x in np.unique(trozo[borde[:, 0]])]
bajos = sorted(aros, key=lambda x: P[x, 2].mean())[:2]  # los dos bajos; el otro borde es la cintura
hasta = [dijkstra(largo, False, x, min_only=True) for x in bajos]
centro = np.argmin(sum(hasta) + 9 * (abs(hasta[0] - hasta[1]) > 0.01))  # el punto que está igual de cerca de los dos, siguiendo la tela
lejos = dijkstra(largo, False, centro)
lisa = np.maximum(np.clip((0.20 - lejos) / 0.10, 0, 1), np.clip((0.05 - abs(P[:, 0])) / 0.03, 0, 1) * (P[:, 2] < P[centro, 2]))
lisa = (lisa * np.clip((np.minimum(*hasta) - 0.012) / 0.04, 0, 1))[:, None]  # el dobladillo no se toca
print('entrepierna en', P[centro].round(3), 'a', hasta[0][centro].round(3), 'm de los bajos;', (lisa > 0.5).sum(), 'puntos')
A = sp.identity(len(P)) + sp.diags(lisa.ravel() * 0.7) @ (vecinos(O['Pantalon']) - sp.identity(len(P)))
X = X.transpose(1, 0, 2).reshape(len(P), -1)
for _ in range(LISO):
    X = A @ X
visto['tela'] = X = X.reshape(len(P), -1, 3).transpose(1, 0, 2).astype('f')
me.calc_loop_triangles()
t = np.array([x.vertices for x in me.loop_triangles])
cara = sp.csr_matrix((np.ones(t.size), (t.ravel(), np.repeat(np.arange(len(t)), 3))), (len(P), len(t)))
q = np.cross(X[:, t[:, 1]] - X[:, t[:, 0]], X[:, t[:, 2]] - X[:, t[:, 0]]).transpose(1, 0, 2).reshape(len(t), -1)
q = (cara @ q).reshape(len(P), -1, 3).transpose(1, 0, 2)
q /= np.linalg.norm(q, axis=2, keepdims=True) + 1e-12
visto['tela normal'] = visto['tela normal'] * (1 - lisa) + q * lisa
cuenta('entrepierna')

for i, (_, _, _, T, peso) in enumerate(posturas):
    for n in SE_DOBLAN:
        A, E, NE = mezcla(n, T), visto[n][i], visto[n + ' normal'][i]
        R = A[:, :3, :3]
        aplasta[n] = np.minimum(aplasta[n], np.linalg.det(R))
        H[n] += peso * np.einsum('vji,vjk->vik', R, R)
        RP[n] += peso * np.einsum('vji,vj->vi', R, E - A[:, :3, 3])
        RN[n] += peso * np.einsum('vji,vj->vi', R, NE)
cuenta('posturas de los vídeos')
for n, o in SE_DOBLAN.items():  # donde se dobla mucho (codos y rodillas) manda la forma de partida: si no, se rompe al estirar
    f = sum(x[4] for x in posturas) * (0.1 + (4 * np.clip((0.8 - aplasta[n]) / 0.35, 0, 1) if n == 'piel' else 0 * aplasta[n]))
    H[n] += np.eye(3) * f[:, None, None]
    RP[n] += base[n] * f[:, None]
    RN[n] += lee(o.data, 'normal') * f[:, None]
PB = {n: np.linalg.solve(H[n], RP[n][..., None])[..., 0] for n in SE_DOBLAN}
NB = {n: np.linalg.solve(H[n], RN[n][..., None])[..., 0] for n in SE_DOBLAN}
for n, veces in (('tela', 4), ('cinta', 1), ('piel', 1)):  # la tela de la entrepierna está plegada: su brillo, como el de una tela estirada
    A = vecinos(SE_DOBLAN[n])
    for _ in range(veces):
        NB[n] = NB[n] / np.linalg.norm(NB[n], axis=1, keepdims=True)
        NB[n] = 0.5 * NB[n] + 0.5 * (A @ NB[n])
NB = {n: x / np.linalg.norm(x, axis=1, keepdims=True) for n, x in NB.items()}
cu = O['Cuerpo']
visible = cu.vertex_groups['visible'].index
tapado = np.array([not any(g.group == visible for g in v.groups) for v in cu.data.vertices])

# lo que falta, contado antes de doblar, en todas las posturas a la vez: las pocas formas que mejor lo resumen y cuánto entra de cada una
corte = np.cumsum([0] + [len(x) for x in base.values()])
D = np.empty((len(posturas), corte[-1], 3), 'f')
for i, x in enumerate(posturas):
    for n, a in zip(base, corte):
        A = mezcla(n, x[3])
        D[i, a : a + len(base[n])] = np.linalg.solve(A[:, :3, :3], (visto[n][i] - A[:, :3, 3])[..., None])[..., 0] - PB[n]
D[:, : corte[1]][:, tapado] = 0
media = D.mean(0)
D -= media
D = D.reshape(len(posturas), -1)
for n, a in zip(base, corte):
    PB[n] += media[a : a + len(base[n])]
U = np.linalg.eigh(D @ D.T)[1][:, ::-1][:, :CORRIGE]
F = U.T @ D  # las formas
C = U.copy()  # cuánto de cada una en cada postura
e = np.abs(F).max(1) / 127  # se guardan en un byte: 127 es lo que más se mueve un punto
F, C = np.round(F / e[:, None]).reshape(CORRIGE, -1, 3), C * e
for n, a in zip(base, corte):
    z = ~tapado if n == 'piel' else slice(None)
    f = []
    for con in (0, 1):
        for i in range(0, len(posturas), 5):
            A = mezcla(n, posturas[i][3])
            q = PB[n] + con * np.tensordot(C[i], F[:, a : a + len(base[n])], 1)
            f.append(np.linalg.norm(np.einsum('vij,vj->vi', A[:, :3, :3], q) + A[:, :3, 3] - visto[n][i], axis=1)[z] * 1000)
    f = np.array(f).reshape(2, -1)
    print(f'{n}: se separa del de los vídeos {np.percentile(f[0], 99):.1f} -> {np.percentile(f[1], 99):.1f} mm (el 99 % de los puntos), {f[0].max():.0f} -> {f[1].max():.0f} mm (el peor)')
if os.environ.get('MIRA_NPZ'):  # para mirar de cerca una postura: la de los vídeos y la del navegador
    tec, cuadro = os.environ['MIRA_NPZ'].split()
    i = min((abs(x[2] - int(cuadro)), i) for i, x in enumerate(posturas) if x[0] == tec and x[1] == 'bien')[1]
    a = corte[1]
    A = mezcla('tela', posturas[i][3])
    q = PB['tela'] + np.tensordot(C[i], F[:, a : a + len(base['tela'])], 1)
    np.savez('mira.npz', video=visto['tela'][i], web=np.einsum('vij,vj->vi', A[:, :3, :3], q) + A[:, :3, 3], sin=np.einsum('vij,vj->vi', A[:, :3, :3], PB['tela']) + A[:, :3, 3], base=base['tela'], lisa=lisa, det=np.linalg.det(A[:, :3, :3]), t=t, k=PE['tela'][0], w=PE['tela'][1], pb=PB['tela'], centro=P[centro])
FORMAS = {n: F[:, a : a + len(base[n])].transpose(1, 0, 2) for n, a in zip(base, corte)}
datos['corrige'] = np.abs(C).max(0).round(8).tolist()
for n, b in movimiento.items():
    N = datos['tecnicas'][n]['cuadros']
    for l in ('mal', 'bien'):
        q = [(x[2], C[i]) for i, x in enumerate(posturas) if x[:2] == (n, l)]
        c = np.array([np.interp(np.arange(N), [x[0] for x in q], [x[1][j] for x in q]) for j in range(CORRIGE)]).T
        b += np.round(c / np.array(datos['corrige']) * 32767).astype('<i2').tobytes()
    open(f'{carpeta}/{n}.bin', 'wb').write(gzip.compress(b, 9, mtime=0))
cuenta('ajuste')


# ---------------------------------------------------------------- las piezas
def triangula(me, P, N, k, w, oculta=None, formas=None):
    """Un punto por cada pareja de punto y sitio en el dibujo; las caras, en triángulos."""
    me.calc_loop_triangles()
    T = np.array([(t.loops, t.vertices) for t in me.loop_triangles])
    L, V = T[:, 0], T[:, 1]
    if oculta is not None:
        q = ~oculta[V].all(1)
        L, V = L[q], V[q]
    uv = np.zeros(len(me.loops) * 2, 'f')
    if me.uv_layers:
        me.uv_layers[0].data.foreach_get('uv', uv)
    claves, inv = np.unique(np.c_[V.ravel(), np.round(uv.reshape(-1, 2)[L.ravel()] * 8192).astype(int)], axis=0, return_inverse=True)
    i = claves[:, 0]
    return dict(P=P[i], N=N[i], uv=claves[:, 1:] / 8192, k=k[i], w=w[i], T=inv.reshape(-1, 3), F=np.zeros((len(i), CORRIGE, 3)) if formas is None else formas[i])


def rigida(o, cuantos, hueso):
    """Una copia con menos caras, que va entera con un hueso."""
    c = o.copy()
    c.data = o.data.copy()
    bpy.context.scene.collection.objects.link(c)
    c.parent = None
    c.matrix_world = Matrix.Identity(4)
    c.modifiers.clear()
    c.modifiers.new('m', 'DECIMATE').ratio = min(1, cuantos / len(c.data.vertices))
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(c.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(c)
    m = REPOSO_MANO[o.name]
    k, w = np.zeros((len(me.vertices), 4), int), np.zeros((len(me.vertices), 4), int)
    k[:, 0], w[:, 0] = hi[hueso], 255
    p = triangula(me, lee(me) @ m[:3, :3].T + m[:3, 3], lee(me, 'normal') @ m[:3, :3].T, k, w)
    a, b, c = (p['P'][p['T'][:, i]] - p['P'].mean(0) for i in range(3))
    if (a * np.cross(b, c)).sum() < 0:  # el volumen sale negativo: todo miraba hacia dentro
        p['T'], p['N'] = p['T'][:, ::-1], -p['N']
    return p


def junta(*q):
    d = np.cumsum([0] + [len(x['P']) for x in q])
    return {x: np.concatenate([p[x] + (e if x == 'T' else 0) for p, e in zip(q, d)]) for x in q[0]}


for b in M.e.pose.bones:
    b.matrix_basis = Matrix.Identity(4)
bpy.context.view_layer.update()
REPOSO_MANO = {f'{n}_{l}': np.array(O[f'{n}_{l}'].matrix_world) for n in ('Guante', 'Tira') for l in 'lr'}
piezas = {n: triangula(o.data, PB[n], NB[n], *PE[n], tapado if n == 'piel' else None, FORMAS[n]) for n, o in SE_DOBLAN.items()}
piezas['guante'] = junta(*[rigida(O['Guante_' + l], 1700, 'hand_' + l) for l in 'lr'])
piezas['tira'] = junta(*[rigida(O['Tira_' + l], 500, 'hand_' + l) for l in 'lr'])

# la piel que queda debajo de la ropa, un poco más adentro: el navegador no puede apartarla al moverse
arbol = lambda p: BVHTree.FromPolygons(p['P'].tolist(), p['T'].tolist())
ropa, q = arbol(junta(piezas['tela'], piezas['cinta'])), piezas['piel']
mete = np.zeros(len(q['P']))
for i, (x, n) in enumerate(zip(q['P'], q['N'])):
    h, _, _, d = ropa.find_nearest(Vector(x), 0.05)
    if h is not None:
        v = np.array(h) - x
        if d < 0.004 or abs(v @ n) > 0.75 * d:  # la tela le pasa justo por encima (o la piel ya asoma)
            mete[i] = np.clip(HOLGURA - v @ n, 0, 0.02)
A = mallas.laplace(len(q['P']), q['T'].tolist())[0]
A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
x = mete
for _ in range(3):
    x = np.maximum(mete, A @ x)
q['P'] = q['P'] - q['N'] * x[:, None]
print('piel metida bajo la ropa:', (mete > 0).sum(), 'puntos, hasta', (mete.max() * 1000).round(1), 'mm')

# sombra de contacto: cuánto tapa a cada punto lo que tiene cerca (los surcos del músculo, el cuello, debajo del pantalón)
todo, azar = arbol(junta(*piezas.values())), np.random.default_rng(3)
RAYOS, CERCA = 90, 0.22
for p in piezas.values():
    p['ao'] = np.empty(len(p['P']))
    for i, (x, n) in enumerate(zip(p['P'], p['N'])):
        d = azar.normal(size=(RAYOS, 3))
        d = d / np.linalg.norm(d, axis=1, keepdims=True) + n * 1.001
        o = Vector(x + n * 0.0025)
        p['ao'][i] = np.mean([1 if y is None else (y / CERCA) ** 0.6 for y in (todo.ray_cast(o, Vector(v), CERCA)[3] for v in d)])
    A = mallas.laplace(len(p['P']), p['T'].tolist())[0]
    A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    for _ in range(2):
        p['ao'] = 0.4 * p['ao'] + 0.6 * (A @ p['ao'])
cuenta('piezas y sombra de contacto')

# el centro de cada guante y de la cabeza, contado desde su hueso en reposo
datos['centro']['head'] = GIRO @ (np.array(M.info['cen']) - T0['head'].a)
for l in 'lr':
    x = piezas['guante']['P'][piezas['guante']['k'][:, 0] == hi['hand_' + l]]
    datos['centro']['hand_' + l] = GIRO @ ((x.min(0) + x.max(0)) / 2 - T0['hand_' + l].a)
datos['centro'] = {n: np.round(v, 4).tolist() for n, v in datos['centro'].items()}

trozos, sitio = [], 0
for n, p in piezas.items():
    P = p['P'] @ GIRO.T
    lo, ta = P.min(0), np.ptp(P, 0).max()
    c = np.flatnonzero(np.abs(p['F']).max((1, 2)) >= 3)  # los que apenas se mueven, fuera
    b = b''.join([
        np.round((P - lo) / ta * 65535).astype('<u2').tobytes(),
        np.round(p['uv'] * 8192).astype('<u2').tobytes(),
        p['T'].astype('<u2').tobytes(),
        np.round(p['N'] @ GIRO.T * 127).astype('i1').tobytes(),
        p['k'].astype('u1').tobytes(),
        p['w'].astype('u1').tobytes(),
        np.round(p['ao'] * 255).astype('u1').tobytes(),
        c.astype('<u2').tobytes(),
        (p['F'][c].transpose(1, 0, 2) @ GIRO.T).round().astype('i1').tobytes(),
    ])
    b += b'\0' * (-len(b) % 4)
    datos['piezas'][n] = dict(sitio=sitio, puntos=len(P), caras=len(p['T']), corrige=len(c), origen=lo.round(5).tolist(), tam=round(float(ta), 5))
    trozos.append(b)
    sitio += len(b)
open(f'{carpeta}/figura.bin', 'wb').write(gzip.compress(b''.join(trozos), 9, mtime=0))
json.dump(datos, open(f'{carpeta}/figura.json', 'w'), separators=(',', ':'))
for n, px in (('pantalon', 1536), ('cinta', 1536), ('guante', 768), ('tira', 768)):
    im = Image.open(f'dibujo-{n}.png')
    im.resize((px, round(im.height * px / im.width)), Image.LANCZOS).save(f'{carpeta}/dibujo-{n}.webp', quality=86, method=6)
print({n: (len(p['P']), len(p['T'])) for n, p in piezas.items()}, sum(os.path.getsize(f'{carpeta}/{f}') for f in os.listdir(carpeta)) // 1024, 'KB en total')
