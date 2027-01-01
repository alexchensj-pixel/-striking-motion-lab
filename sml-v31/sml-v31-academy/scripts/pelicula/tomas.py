# tomas.py : lo que hace el luchador en cada toma. Cada toma devuelve (pistas, duración en segundos). Mismos canales que tecnicas.py.
import tecnicas as T
G = T.GUARDIA
CERRADA = dict(mano_l=('c', (0.066, 0.152, -0.142)), mano_r=('c', (0.062, 0.152, -0.160)),  # los ojos asoman por encima
               codo_l=(0.12, 0.10, -1), codo_r=(0.08, 0.15, -1), pron_l=18, pron_r=14,
               cabeza=(-4, 9, 0), pecho=(-22, 15, -2), cadera=(-28, 4, -2), pelvis=(-0.02, -0.17, 0.886))


def une(*trozos):
    """Une pistas, cada una a partir de su segundo."""
    p = {}
    for t0, d in trozos:
        for c, v in d.items():
            p.setdefault(c, []).extend((t0 + t, x) for t, *x in [(k[0], k[1]) for k in v])
    return {c: [(t, x[0]) for t, x in sorted(((a, b) for a, *b in v), key=lambda z: z[0])] for c, v in p.items()}


def golpe():
    """Respira con la guardia cerrada, la abre, se recoloca y lanza el directo a la cámara."""
    p = {}
    for c, v in CERRADA.items():
        p[c] = [(0.0, v), (0.95, v), (1.60, G[c])]
    b = lambda x, y, z: (x, y, z)
    p['pelvis'] = [(0.0, b(-0.02, -0.170, 0.886)), (0.45, b(-0.015, -0.165, 0.897)), (0.90, b(-0.02, -0.172, 0.885)), (1.35, b(-0.03, -0.165, 0.899)), (1.75, b(-0.02, -0.175, 0.888)), (2.05, b(-0.02, -0.165, 0.898))]
    d0 = 2.05  # el directo de la guía, a partir de aquí
    x = T.cross(False)['pistas']
    for c, v in x.items():
        claves = [(d0 + t, val) for t, val in v if 0 < t <= 1.30]
        if c not in p:
            p[c] = [(0.0, v[0][1]), (d0, v[0][1])]
        elif p[c][-1][0] < d0 and c != 'pelvis':
            p[c].append((d0, G[c]))
        p[c] += claves
    return p, 3.35


def patada():
    """La patada media de la guía, tal cual."""
    return T.middle(False)['pistas'], 2.3


def saludo():
    """Baja la guardia y te ofrece el guante: así se saluda en el gimnasio."""
    q = lambda v, a, b: [(a, v), (b, v)]
    F = 2.6
    return dict(
        pelvis=[(0, G['pelvis']), (0.35, (-0.02, -0.165, 0.899)), (0.7, (-0.02, -0.17, 0.890)), *q((0.00, -0.06, 0.925), 1.5, F)],
        cadera=[(0, G['cadera']), (0.6, G['cadera']), *q((-14, 2, -1), 1.45, F)],
        pecho=[(0, G['pecho']), (0.6, G['pecho']), *q((4, 4, 0), 1.5, F)],
        cabeza=[(0, G['cabeza']), (0.6, G['cabeza']), *q((2, 7, 3), 1.5, F)],
        mano_r=[(0, G['mano_r']), (0.6, G['mano_r']), (1.05, ('w', (-0.02, 0.33, -0.10), 'pasa')), *q(('w', (-0.12, 0.47, -0.13)), 1.55, F)],
        codo_r=[(0, G['codo_r']), (0.6, G['codo_r']), *q((0.35, 0, -1), 1.5, F)],
        pron_r=[(0, G['pron_r']), (0.7, G['pron_r']), *q(30, 1.5, F)],
        mano_l=[(0, G['mano_l']), (0.7, G['mano_l']), (1.15, ('p', (0.25, 0.24, -0.02))), *q(('k', (0.27, 0.17, 0.13)), 1.65, F)],
        codo_l=[(0, G['codo_l']), (0.7, G['codo_l']), *q((0.75, -0.5, -0.7), 1.6, F)],
        pron_l=[(0, G['pron_l']), (0.7, G['pron_l']), *q(35, 1.6, F)],
        pie_r=[(0, G['pie_r']), (0.7, G['pie_r']), *q(('s', (-0.15, -0.29), -34, 4), 1.5, F)],
    ), F
