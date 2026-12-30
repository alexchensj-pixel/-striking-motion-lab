# pose.py : coloca el muñeco. Ejes del luchador F=(izquierda, delante, arriba); Blender=(x, -y, z). Ángulos en grados.
import bpy, json, math, numpy as np
from mathutils import Matrix, Quaternion, Vector

F = lambda v: np.array([v[0], -v[1], v[2]], float)


def Rx(g):
    a = math.radians(g)
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def Ry(g):
    a = math.radians(g)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def Rz(g):
    a = math.radians(g)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def giro(o):
    return (
        Rx(o[1]) @ Ry(o[2]) @ Rz(o[0])
    )  # (guiñada a la izquierda, inclinar hacia el rival, inclinar a la izquierda): la inclinación va en ejes del mundo


def girocab(o):
    return Rz(o[0]) @ Rx(o[1]) @ Ry(o[2])  # la cabeza: mirar a un lado, bajar la barbilla, ladearla


def eje(k, g):
    return np.array(Matrix.Rotation(math.radians(g), 3, Vector(k)))


def u(v):
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else v


def perp(v, e):
    return v - e * v.dot(e)


def base(a, b):
    b = u(perp(b, a))
    return np.stack([a, b, np.cross(a, b)], 1)


def mezcla(A, B, k):
    q = Matrix(A.tolist()).to_quaternion()
    r = Matrix(B.tolist()).to_quaternion()
    if q.dot(r) < 0:
        r.negate()
    return np.array(q.slerp(r, k).to_matrix())


class D:  # giro R alrededor del punto de reposo a, que acaba en p
    def __init__(s, R, a, p):
        s.R, s.a, s.p = R, np.array(a, float), np.array(p, float)

    def __call__(s, q):
        return s.R @ (np.array(q) - s.a) + s.p

    def m(s):
        M = np.eye(4)
        M[:3, :3] = s.R
        M[:3, 3] = s.p - s.R @ s.a
        return M


# ---------- pistas: cada canal tiene sus propios momentos ----------
def pchip(ts, vs, t):
    ts = np.array(ts, float)
    vs = np.array(vs, float)
    if vs.ndim == 1:
        vs = vs[:, None]
    if t <= ts[0]:
        return vs[0]
    if t >= ts[-1]:
        return vs[-1]
    h = np.diff(ts)[:, None]
    d = np.diff(vs, axis=0) / h
    m = np.zeros_like(vs)
    for i in range(1, len(ts) - 1):
        w1 = 2 * h[i] + h[i - 1]
        w2 = h[i] + 2 * h[i - 1]
        ok = d[i - 1] * d[i] > 0
        with np.errstate(all='ignore'):
            m[i] = np.where(ok, (w1 + w2) / (w1 / np.where(ok, d[i - 1], 1) + w2 / np.where(ok, d[i], 1)), 0)
    i = min(np.searchsorted(ts, t, 'right') - 1, len(ts) - 2)
    x = (t - ts[i]) / h[i][0]
    H = h[i][0]
    return (2 * x**3 - 3 * x**2 + 1) * vs[i] + (x**3 - 2 * x**2 + x) * H * m[i] + (-2 * x**3 + 3 * x**2) * vs[i + 1] + (x**3 - x**2) * H * m[i + 1]


class Muneco:
    def __init__(s, datos='figura.json', cabeza='cabeza.npz'):
        s.info = json.load(open(datos))
        s.c = {k: np.array(v) for k, v in s.info['cubo'].items()}
        s.e = bpy.data.objects['Esqueleto']
        b = s.e.data.bones
        s.rest = {x.name: np.array(x.matrix_local) for x in b}
        s.cab = {x.name: np.array(x.head_local) for x in b}
        s.padre = {x.name: (x.parent.name if x.parent else None) for x in b}
        s.orden = []

        def baja(x):
            s.orden.append(x.name)
            [baja(h) for h in x.children]

        [baja(x) for x in b if not x.parent]
        s.toca = {l: np.array(s.info[l]['toca']) for l in 'lr'}
        z = np.load(cabeza)
        s.hueco, s.origen, s.paso = z['d'], z['origen'], float(z['paso'])
        c = s.c
        s.cadera0 = (c['l-upper-leg'] + c['r-upper-leg']) / 2
        s.L = {}
        for l in 'lr':
            h, co, mu = c[l + '-shoulder'], c[l + '-elbow'], c[l + '-hand']
            i = s.info[l]
            d1, d2 = u(co - h), u(mu - co)
            n = u(np.cross(d1, d2))
            a0 = u(perp(-d1, d2))
            t = u(perp(np.array(i['t']), d2))
            pr = math.degrees(math.atan2(np.cross(a0, t).dot(d2), a0.dot(t)))
            ca, ro, to, bo = c[l + '-upper-leg'], c[l + '-knee'], c[l + '-ankle'], c[l + '-foot-1']
            s.L[l] = dict(
                hombro=h,
                codo=co,
                mano=mu,
                clav=c[l + '-clavicle'],
                a=np.linalg.norm(co - h),
                b=np.linalg.norm(mu - co),
                Bs=base(d1, n),
                Bi=base(d2, n),
                Bm=base(np.array(i['u']), np.array(i['t'])),
                pron0=pr,
                cad=ca,
                rod=ro,
                tob=to,
                bola=bo,
                m=np.linalg.norm(ro - ca),
                t=np.linalg.norm(to - ro),
            )
            p = np.array([0, -1.0, 0])
            n1 = u(np.cross(p, u(ro - ca)))
            s.L[l]['Bmu'] = base(u(ro - ca), n1)
            s.L[l]['Bpi'] = base(u(to - ro), n1)

    @staticmethod
    def dos(o, q, a, b, polo, tope=0.995):
        d = q - o
        n = np.linalg.norm(d)
        k = u(d)
        n2 = min(max(n, abs(a - b) + 1e-3), (a + b) * tope)
        x = (a * a - b * b + n2 * n2) / (2 * n2)
        h = math.sqrt(max(0, a * a - x * x))
        p = perp(polo, k)
        p = u(p) if np.linalg.norm(p) > 1e-6 else np.array([0, 0, -1.0])
        return o + k * x + p * h, o + k * n2, p, n / (a + b)

    def contra_la_cara(s, l, mano, cabeza, cede=0.006):
        """Cuánto entra el guante en la cabeza (el acolchado cede un poco)."""
        q = (s.toca[l] - mano.a) @ mano.R.T + mano.p  # el guante, en el mundo
        q = (q - cabeza.p) @ cabeza.R + cabeza.a  # y visto desde la cabeza en reposo
        g = (q - s.origen) / s.paso
        den = ((g >= 0) & (g <= np.array(s.hueco.shape) - 1.001)).all(1)
        if not den.any():
            return 0.0
        i = g[den].astype(int)
        f = g[den] - i
        d = np.zeros(len(i))
        for e in np.ndindex(2, 2, 2):
            d += np.prod(np.where(e, f, 1 - f), 1) * s.hueco[tuple((i + e).T)]
        return max(0.0, -cede - float(d.min()))

    def codo_fuera(s, hom, cod, mu, po, pe, ejes, tope):
        """Con la mano en la oreja, el codo baja por delante de las costillas: si se metía en el cuerpo, gira hacia delante lo justo para salir."""
        a, b = ejes
        k = u(mu - hom)
        c0 = hom + k * ((cod - hom) @ k)
        h = np.linalg.norm(cod - c0)

        def donde(g):  # el codo girado g grados alrededor de la línea hombro-muñeca, y a cuánto queda del tronco (1: tocándolo)
            q = c0 + eje(k, g) @ po * h
            w = (q - a) @ (b - a) / ((b - a) @ (b - a))
            e = pe.R.T @ (q - a - (b - a) * w)
            return q, float(np.hypot(e[0] / 0.205, e[1] / 0.16)), -e[1]

        if h < 1e-4 or donde(0)[1] >= tope:
            return cod, po
        lado = 1 if donde(8)[2] > donde(-8)[2] else -1
        ant = 0
        for g in range(4, 150, 4):
            if donde(lado * g)[1] >= tope:
                for _ in range(7):
                    medio = (ant + g) / 2
                    ant, g = (ant, medio) if donde(lado * medio)[1] >= tope else (medio, g)
                return donde(lado * g)[0], eje(k, lado * g) @ po
            ant = g
        return cod, po

    def resuelve(s, P):
        """P: pelvis (pos F), cadera/pecho/cabeza (guiñada, inclinar, lado), mano_l/r, codo_l/r (polo en el pecho), pron_l/r, muneca_l/r, pie_l/r, polo_l/r"""
        T = {}
        s.brazo = {}
        c = s.c
        Rp = giro(P['cadera'])
        Rt = giro(P['pecho'])
        Rh = girocab(P['cabeza'])
        dp = D(Rp, s.cadera0, F(P['pelvis']))
        T['Root'] = D(np.eye(3), (0, 0, 0), (0, 0, 0))
        T['pelvis'] = dp
        ant = dp
        for i, k in ((1, 0.30), (2, 0.68), (3, 1.0)):
            n = f'spine_0{i}'
            T[n] = ant = D(mezcla(Rp, Rt, k), s.cab[n], ant(s.cab[n]))
        pe = ant
        T['neck_01'] = nk = D(mezcla(Rt, Rh, 0.5), s.cab['neck_01'], pe(s.cab['neck_01']))
        T['head'] = ca = D(Rh, s.cab['head'], nk(s.cab['head']))
        s.ult = dict(cabeza=ca, pecho=pe, pelvis=dp)
        J = {}
        cen = np.array(s.info['cen'])
        J['cabeza'] = ca(cen)
        J['barbilla'] = ca(cen + [0, -0.075, -0.115])
        for l in 'lr':
            q = s.L[l]
            sg = 1 if l == 'l' else -1
            m = lambda v: np.array([v[0] * sg, v[1], v[2]], float)  # la x siempre hacia fuera

            def punto(marco, v, hom):
                if marco == 'c':
                    return ca(cen + F(m(v)))
                if marco == 'm':
                    return F(v)
                if marco == 'p':
                    return pe(s.cab['spine_03'] + F(m(v)))
                if marco == 'k':
                    return dp(s.cadera0 + F(m(v)))
                if marco == 'h':
                    return hom + Rt @ F(m(v))
                if marco == 'w':  # desde el hombro, en ejes del mundo: el brazo sigue apuntando al rival aunque el tronco se eche atrás
                    return hom + F(m(v))

            liso = 'liso_' + l in P  # la dirección ya viene calculada y suavizada (ver Tecnica)
            polo = Rt @ P['liso_' + l] if liso else u(Rt @ F(m(P['codo_' + l])))
            pi = P['mano_' + l]
            hom = pe(q['hombro'])
            Rc = Rt
            for vuelta in range(2):  # la clavícula acompaña al brazo
                obj = sum(w * punto(f, v, hom) for w, f, v in pi) if isinstance(pi, list) else punto(pi[0], pi[1], hom)
                cod, mu, po, al = s.dos(hom, obj, q['a'], q['b'], polo)
                d1 = Rt.T @ u(cod - hom)
                sube = max(0, min(26, (math.degrees(math.acos(max(-1, min(1, -d1[2])))) - 55) * 0.42)) + P.get('encoge_' + l, 0)
                ade = max(-12, min(24, -d1[1] * 26 - 6 + max(0, al - 0.9) * 60))
                if liso:
                    sube, ade = P['hombro_' + l]
                Rl = eje((0, 0, 1), -sg * ade) @ eje((0, 1, 0), -sg * sube)
                Rc = Rt @ Rl
                cl = D(Rc, q['clav'], pe(q['clav']))
                hom = cl(q['hombro'])
            obj = sum(w * punto(f, v, hom) for w, f, v in pi) if isinstance(pi, list) else punto(pi[0], pi[1], hom)
            cod, mu, po, al = s.dos(hom, obj, q['a'], q['b'], polo)
            ejes = (np.array(T['spine_01'].p), np.array(T['neck_01'].p))
            pron = P['pron_' + l]
            w = P.get('muneca_' + l, (0, 0))

            def coloca(k):  # la mano, apartada k metros de la cabeza: a su lado si está en la oreja, hacia delante si está ante la cara
                cod, mu, po, al = s.dos(hom, obj + sale * k, q['a'], q['b'], polo)
                cerca = (0.34 - np.linalg.norm(mu - ca(cen))) / 0.08  # 1: la mano está en la oreja
                if cerca > 0 and not liso:
                    cod, po = s.codo_fuera(hom, cod, mu, po, pe, ejes, 1.04 * min(cerca, 1))
                d2 = u(mu - cod)
                t = eje(d2, sg * pron) @ u(perp(-po, d2))
                um = eje(t, sg * w[1]) @ (eje(np.cross(d2, t), sg * w[0]) @ d2)
                return cod, mu, po, al, um, D(base(um, u(perp(t, um))) @ q['Bm'].T, q['mano'], mu)

            x, y = (ca.R.T @ (obj - ca(cen)))[:2]
            sale = ca.R @ u(np.array([x, y + 0.06, 0]))
            r = coloca(0.0)
            if s.contra_la_cara(l, r[5], ca) > 0:
                k0, k1 = 0.0, 0.12
                for _ in range(9):
                    k = (k0 + k1) / 2
                    r = coloca(k)
                    k0, k1 = (k, k1) if s.contra_la_cara(l, r[5], ca) > 0 else (k0, k)
                r = coloca(k1)
            cod, mu, po, al, um, T['hand_' + l] = r
            d1, d2 = u(cod - hom), u(mu - cod)
            n = u(np.cross(po, u(mu - hom)))
            T['clavicle_' + l] = cl
            T['upperarm_' + l] = D(base(d1, n) @ q['Bs'].T, q['hombro'], hom)
            R2 = base(d2, n) @ q['Bi'].T
            gira = (sg * pron - q['pron0'] + 180) % 360 - 180
            T['lowerarm_' + l] = D(eje(d2, gira * 0.22) @ R2, q['codo'], cod)
            J['hombro_' + l] = hom
            J['codo_' + l] = cod
            J['muneca_' + l] = mu
            J['guante_' + l] = mu + um * 0.10
            J['alcance_' + l] = al
            s.brazo[l] = (Rt.T @ u(mu - hom), Rt.T @ po, sube, ade)  # la línea hombro-muñeca y hacia dónde sale el codo, vistas desde el pecho, y lo que se mueve el hombro
            # pierna: cada clave del pie es ('s',(izq,del),giro,talón,lado,alto) en el suelo o ('a',marco,punto,{flex,rol,polo,dedos}) en el aire
            pf = P['pie_' + l]
            hi = dp(q['cad'])
            claves = pf[1] if pf[0] == 'mix' else [(1.0, pf)]
            ob = np.zeros(3)
            pk = np.zeros(3)
            G = []
            for w, f in claves:
                if f[0] == 's':
                    g = lambda i, d=0: f[i] if len(f) > i else d
                    Rf = Rz(f[2]) @ Rx(g(3)) @ Ry(g(4))
                    df = D(Rf, q['bola'], F((f[1][0], f[1][1], q['bola'][2] + g(5))))
                    o = df(q['tob'])
                    G.append((w, 's', Rf, Rz(f[2])))
                    pj = u(Rz(f[2]) @ np.array([0, -1.0, 0]) * 0.7 + Rp @ np.array([sg * 0.10, -1.0, 0]) * 0.3)
                else:
                    o = punto(f[1], f[2], None)
                    x = f[3]
                    pj = u(Rp @ F(m(x.get('polo', (0, 1, 0)))))
                    G.append((w, 'a', x.get('flex', 0), x.get('rol', 0), x.get('dedos', 0)))
                ob += w * o
                pk += w * pj
            ro, to2, pp, al = s.dos(hi, ob, q['m'], q['t'], u(pk), 0.9995 if pf[0] == 's' else 0.992)
            J['alcance_p' + l] = al
            d1, d2 = u(ro - hi), u(to2 - ro)
            n = u(np.cross(pp, u(to2 - hi)))
            T['thigh_' + l] = D(base(d1, n) @ q['Bmu'].T, q['cad'], hi)
            Rq = base(d2, n) @ q['Bpi'].T
            T['calf_' + l] = D(Rq, q['rod'], ro)

            def suma(Rs):
                acc = None
                for w, R in Rs:
                    k_ = np.array(Matrix(R.tolist()).to_quaternion())
                    k_ = k_ if acc is None or k_ @ acc >= 0 else -k_
                    acc = (acc if acc is not None else 0) + w * k_
                return np.array(Quaternion(acc / np.linalg.norm(acc)).to_matrix())

            pies = [(g[0], g[2] if g[1] == 's' else Rq @ Rz(g[3] * sg) @ Rx(g[2])) for g in G]
            ded = [(g[0], g[3] if g[1] == 's' else Rq @ Rz(g[3] * sg) @ Rx(g[2]) @ Rx(g[4])) for g in G]
            pies.sort(key=lambda x: -x[0])
            ded.sort(key=lambda x: -x[0])
            dfo = D(suma(pies), q['tob'], to2)
            Rb = suma(ded)
            T['foot_' + l] = dfo
            T['ball_' + l] = D(Rb, s.cab['ball_' + l], dfo(s.cab['ball_' + l]))
            J['cadera_' + l] = hi
            J['rodilla_' + l] = ro
            J['tobillo_' + l] = to2
            J['bola_' + l] = dfo(q['bola'])
        s.J = J
        return T

    def aplica(s, T):
        P = {}
        pb = s.e.pose.bones
        for n in s.orden:
            pa = s.padre[n]
            R = s.rest[n]
            if n in T:
                M = T[n].m() @ R
            else:
                M = P[pa] @ np.linalg.inv(s.rest[pa]) @ R if pa else R
            P[n] = M
            B = np.linalg.inv(P[pa] @ np.linalg.inv(s.rest[pa]) @ R) @ M if pa else np.linalg.inv(R) @ M
            pb[n].matrix_basis = Matrix(B.tolist())


def pesos(ts, pasa, t):
    """Cuánto pesa cada clave en el instante t. En cada clave la mano se para, menos en las que solo son un punto de paso: esas las cruza con la velocidad de un solo gesto."""
    n = len(ts)
    I = np.eye(n)
    V = np.zeros((n, n))
    for j in pasa:
        f = (ts[j] - ts[j - 1]) / (ts[j + 1] - ts[j - 1])
        V[j] = 6 * f * (1 - f) * (I[j + 1] - I[j - 1]) / (ts[j + 1] - ts[j - 1])
    i = max(0, min(int(np.searchsorted(ts, t, 'right')) - 1, n - 2))
    h = ts[i + 1] - ts[i]
    k = max(0.0, min(1.0, (t - ts[i]) / h))
    return (1 + 2 * k) * (1 - k) ** 2 * I[i] + k * (1 - k) ** 2 * h * V[i] + k * k * (3 - 2 * k) * I[i + 1] + k * k * (k - 1) * h * V[i + 1]


# ---------- una técnica: pistas por canal ----------
class Tecnica:
    """Con M (el muñeco), los codos se calculan antes para toda la técnica y se suavizan: con la mano en la oreja el brazo va muy doblado y, si no, el codo daba tirones."""

    FPS, SUAVE = 30, 3.0  # fotogramas por segundo y cuántos fotogramas pesa cada uno en sus vecinos

    def __init__(s, base, pistas, M=None):
        s.b = base
        s.p = pistas
        s.liso = {}
        fin = max((pi[-1][0] for pi in pistas.values()), default=0)
        if M is None or not fin:
            return
        N = round(fin * s.FPS)
        B = []
        for i in range(N + 1):
            M.resuelve(s.en(i / s.FPS))
            B.append(M.brazo)
        pesa = np.exp(-0.5 * (np.arange(-9, 10) / s.SUAVE) ** 2)
        pesa /= pesa.sum()
        liso, hombro = {}, {}
        for l in 'lr':
            r, R, g = B[0][l][1], [], []
            for b in B:  # el giro del codo alrededor de la línea hombro-muñeca, contado desde una referencia que la acompaña sin girar
                e, po = b[l][:2]
                r = u(perp(r, e))
                R.append((r, np.cross(e, r)))
                g.append(math.atan2(po @ R[-1][1], po @ r))
            suave = lambda v: np.convolve(np.pad(v, 9, mode='edge'), pesa, 'valid')
            liso[l] = np.array([x * math.cos(a) + y * math.sin(a) for (x, y), a in zip(R, suave(np.unwrap(g)))])
            hombro[l] = np.stack([suave([b[l][k] for b in B]) for k in (2, 3)], 1)
        s.liso, s.hombro = liso, hombro

    def en(s, t):
        P = dict(s.b)
        for l, v in s.liso.items():
            x = max(0.0, min(len(v) - 1.0, t * s.FPS))
            i = min(int(x), len(v) - 2)
            P['liso_' + l] = u(v[i] * (i + 1 - x) + v[i + 1] * (x - i))
            P['hombro_' + l] = s.hombro[l][i] * (i + 1 - x) + s.hombro[l][i + 1] * (x - i)
        for k, pi in s.p.items():
            ts = [x[0] for x in pi]
            if k.startswith('mano'):  # cada clave en su marco; se mezclan los puntos del mundo
                pasa = [j for j, x in enumerate(pi) if 'pasa' in x[1]]
                I = np.eye(len(ts))
                w = pesos(ts, pasa, t) if pasa else [float(pchip(ts, I[:, j], t)[0]) for j in range(len(ts))]
                P[k] = [(wj, x[1][0], x[1][1]) for wj, x in zip(w, pi) if abs(wj) > 1e-9]
            elif k.startswith('pie'):
                i = max(0, min(np.searchsorted(ts, t, 'right') - 1, len(ts) - 2)) if len(ts) > 1 else 0
                A = pi[i][1]
                B = pi[min(i + 1, len(pi) - 1)][1]
                if A[0] == 's' and B[0] == 's':
                    j0 = j1 = i
                    while j0 > 0 and pi[j0 - 1][1][0] == 's':
                        j0 -= 1
                    while j1 < len(pi) - 1 and pi[j1 + 1][1][0] == 's':
                        j1 += 1
                    comp = lambda x: [x[1][0], x[1][1], x[2]] + [x[n] if len(x) > n else 0 for n in (3, 4, 5)]
                    v = pchip(ts[j0 : j1 + 1], [comp(pi[j][1]) for j in range(j0, j1 + 1)], t)
                    P[k] = ('s', (v[0], v[1]), float(v[2]), float(v[3]), float(v[4]), float(v[5]))
                else:
                    I = np.eye(len(ts))
                    w = [float(pchip(ts, I[:, j], t)[0]) for j in range(len(ts))]
                    P[k] = ('mix', [(wj, x[1]) for wj, x in zip(w, pi) if abs(wj) > 1e-9])
            else:
                v = pchip(ts, [x[1] for x in pi], t)
                P[k] = v if len(v) > 1 else float(v[0])
        return P
