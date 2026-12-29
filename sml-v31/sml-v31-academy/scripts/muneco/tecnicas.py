# tecnicas.py : la guardia y cada técnica (mal / bien). F=(izquierda, delante, arriba) en metros; ángulos en grados.
# Marcos de las manos: 'c' cabeza (x hacia fuera), 'm' mundo, 'p' pecho, 'k' cadera, 'h' hombro con el giro del pecho, 'w' hombro en ejes del mundo. Pies: 's' en el suelo (bola, giro, talón, lado, alto) / 'a' en el aire (marco, tobillo, {flex, polo}).
import math

GUARDIA = dict(
    pelvis=(-0.02, -0.17, 0.898),
    cadera=(-36, 3, -2),
    pecho=(-32, 10, -3),
    cabeza=(-6, 10, 0),
    mano_l=('c', (0.135, 0.110, -0.080)),  # cada guante toca su oreja, con el codo debajo
    mano_r=('c', (0.115, 0.070, -0.080)),
    codo_l=(0.15, -0.09, -1),
    codo_r=(0.00, 0.17, -1),
    pron_l=30,
    pron_r=25,
    muneca_l=(0, 0),
    muneca_r=(0, 0),
    pie_l=('s', (0.10, 0.27), -4, 0),
    pie_r=('s', (-0.15, -0.29), -48, 9),
)
G = GUARDIA
FIN = 2.6


def m(**k):
    return k


def pista(canal, *claves):
    """Empieza y acaba siempre en guardia; claves=(t,valor)"""
    return [(0, G[canal])] + list(claves) + [(FIN, G[canal])]


def pistas(**k):
    return {c.rstrip('_'): (pista(c.rstrip('_'), *v) if c.rstrip('_') in G else [(0, 0)] + list(v) + [(FIN, 0)]) for c, v in k.items()}


def quieto(v, a, b):
    return ((a, v), (b, v))


def s(x, y, yaw, talon=0, lado=0, alto=0):
    return ('s', (x, y), yaw, talon, lado, alto)


def a(x, y, z, marco='m', **k):
    return ('a', marco, (x, y, z), k)


PL = G['pie_l']
PR = G['pie_r']
ML = G['mano_l']
MR = G['mano_r']
# La mano que no pega no se separa de la oreja. Cuando el cuerpo gira, el hombro cambia de sitio y hay que recolocar la muñeca o el codo para que el guante siga tocándola.
GIRADO = ('c', (0.100, 0.050, -0.100))  # la izquierda, con el hombro izquierdo atrás: en el cross, en el uppercut y en las patadas de la pierna de atrás
AGACHADO = dict(mano_l=('c', (0.085, 0.110, -0.100)), codo_l=(0.30, 0.0, -1))  # la izquierda, con el tronco echado hacia la derecha: en las esquivas


# En la patada media y en la rodilla, la mano de atrás se estira hacia el rival a la altura del hombro; la otra no deja la oreja.
def MANO_FRENTE(a, b, z=0.0):
    return [(0.34, MR), (0.62, ('c', (0.06, 0.24, -0.06))), *quieto(('w', (0.07, 0.42, z)), a, b), (1.76, MR)]


def CODO_FRENTE(a, b):
    return [(0.34, G['codo_r']), (0.62, (0.7, 0.0, -0.8)), *quieto((0.55, 0.2, -0.8), a, b), (1.76, G['codo_r'])]


# Los golpes rectos: el puño va en línea recta de la oreja al objetivo y vuelve igual. El codo va por debajo y solo sube al final, cuando el brazo se estira.
# Por dónde pasa la muñeca a mitad de camino, visto desde el hombro, y a qué altura del gesto; `pasa`: no se para ahí.
MEDIO = dict(l=(('w', (-0.05, 0.30, 0.045), 'pasa'), 0.48), r=(('w', (-0.045, 0.31, 0.03), 'pasa'), 0.45))
ARRIBA = (0.95, 0, -0.55)


def recto(l, objetivo, sale, llega, espera, vuelve, donde=None):
    """Mano y codo de un golpe recto: sale, llega, espera estirado y vuelve a la guardia (o a `donde`)."""
    va = lambda k: sale + (llega - sale) * k
    de = lambda k: espera + (vuelve - espera) * k
    medio, k = MEDIO[l]
    ida = [(llega, objetivo)] if espera == llega else quieto(objetivo, llega, espera)
    alto = [(llega, ARRIBA)] if espera == llega else quieto(ARRIBA, llega, espera)
    return {
        'mano_' + l: [(sale, G['mano_' + l]), (va(k), medio), *ida, (de(1 - k), medio), (vuelve, donde or G['mano_' + l])],
        'codo_' + l: [(sale, G['codo_' + l]), (va(0.36), (0.10, 0, -1)), (va(0.67), (0.30, 0, -1)), *alto, (de(0.33), (0.30, 0, -1)), (de(0.64), (0.10, 0, -1)), (vuelve, G['codo_' + l])],
    }


# ---------------------------------------------------------------- guardia: se caen las manos / se quedan
def guardia(mal):
    p = dict(
        pelvis=[
            (0.35, (-0.02, -0.175, 0.888)),
            (0.75, (-0.02, -0.165, 0.900)),
            (1.15, (-0.02, -0.175, 0.889)),
            (1.55, (-0.02, -0.165, 0.900)),
            (1.95, (-0.02, -0.175, 0.889)),
        ]
    )
    if mal:
        p.update(
            mano_l=[(0.25, ML), (0.85, ('c', (0.13, 0.20, -0.40))), (1.45, ('c', (0.13, 0.20, -0.42))), (1.95, ML)],
            mano_r=[(0.25, MR), (0.90, ('c', (0.14, 0.13, -0.41))), (1.45, ('c', (0.14, 0.13, -0.43))), (1.95, MR)],
            codo_l=[(0.85, (0.45, -0.35, -1)), (1.45, (0.45, -0.35, -1)), (1.95, G['codo_l'])],
            codo_r=[(0.85, (0.45, -0.35, -1)), (1.45, (0.45, -0.35, -1)), (1.95, G['codo_r'])],
            pron_l=[(0.85, 40), (1.45, 40), (1.95, G['pron_l'])],
            pron_r=[(0.85, 40), (1.45, 40), (1.95, G['pron_r'])],
        )
    return m(T=FIN, clave=1.2, pistas=pistas(**p))


# ---------------------------------------------------------------- jab: te inclinas / das el pasito
def jab(mal):
    d = 0.23
    if mal:
        p = dict(
            pelvis=[(0.30, (-0.02, -0.185, 0.890)), *quieto((-0.01, -0.03, 0.880), 0.74, 1.30), (1.80, (-0.02, -0.17, 0.898))],
            cadera=[(0.30, (-38, 5, 0)), (0.74, (-42, 24, 0)), (1.30, (-42, 25, 0)), (1.76, G['cadera'])],
            pecho=[(0.34, (-39, 10, 0)), (0.78, (-55, 43, 4)), (1.30, (-55, 45, 4)), (1.76, G['pecho'])],
            cabeza=[(0.40, (-6, 10, 0)), (0.78, (-6, 14, 0)), (1.30, (-6, 15, 0)), (1.76, G['cabeza'])],
            **recto('l', ('m', (0.0, 1.04, 1.37)), 0.38, 0.78, 1.28, 1.70),
            encoge_l=[(0.4, 0), (0.76, 4), (1.28, 4), (1.6, 0)],
            pie_r=[
                (0.42, s(-0.15, -0.29, -46, 14)),
                (0.78, s(-0.15, -0.29, -38, 40)),
                (1.30, s(-0.15, -0.29, -38, 41)),
                (1.80, s(-0.15, -0.29, -47, 12)),
            ],
        )
    else:
        p = dict(
            pelvis=[
                (0.30, (-0.02, -0.185, 0.888)),
                *quieto((-0.01, 0.045, 0.872), 0.74, 1.30),
                (1.72, (-0.01, 0.0, 0.880)),
                (1.95, (-0.015, -0.05, 0.878)),
                (2.27, (-0.02, -0.16, 0.895)),
            ],
            cadera=[(0.30, (-39, 3, -1)), *quieto((-44, 5, -1), 0.68, 1.30), (1.70, G['cadera'])],
            pecho=[(0.30, (-38, 7, -2)), *quieto((-56, 10, 0), 0.68, 1.30), (1.68, G['pecho'])],
            cabeza=[*quieto((-8, 14, 0), 0.68, 1.30), (1.70, G['cabeza'])],
            **recto('l', ('m', (0.02, 0.885, 1.465)), 0.34, 0.67, 1.28, 1.62),
            encoge_l=[(0.36, 0), (0.67, 9), (1.28, 9), (1.6, 0)],
            pie_l=[
                (0.34, s(0.10, 0.27, -4, 2)),
                (0.54, s(0.10, 0.27 + d * 0.55, -4, -7, 0, 0.034)),
                (0.66, s(0.10, 0.27 + d * 0.95, -4, -8, 0, 0.016)),
                (0.74, s(0.10, 0.27 + d, -4)),
                (1.92, s(0.10, 0.27 + d, -4)),
                (2.08, s(0.10, 0.27 + d * 0.5, -4, 2, 0, 0.024)),
                (2.28, PL),
            ],
            pie_r=[(0.42, s(-0.15, -0.29, -46, 11)), *quieto(s(-0.15, -0.29, -42, 17), 0.76, 1.28), (1.75, s(-0.15, -0.29, -47, 12))],
        )
    a = 0.09 if mal else 0
    p.update(pron_l=[(0.52 + a, 16), (0.68 + a, 62), (1.28, 62), (1.55, 16)])
    return m(T=FIN, clave=1.0, pistas=pistas(**p))


# ---------------------------------------------------------------- cross: baja la otra mano / se queda en la oreja
def cross(mal):
    p = dict(
        pelvis=[(0.30, (-0.03, -0.185, 0.886)), *quieto((0.01, 0.01, 0.862), 0.74, 1.30), (1.75, G['pelvis'])],
        cadera=[(0.28, (-40, 3, -2)), *quieto((26, 0, 0), 0.68, 1.28), (1.68, G['cadera'])],
        pecho=[(0.34, (-46, 3, -3)), *quieto((50, 0, 2), 0.75, 1.30), (1.72, G['pecho'])],
        cabeza=[*quieto((2, 14, 0), 0.76, 1.30), (1.70, G['cabeza'])],
        **recto('r', ('m', (-0.03, 0.86, 1.455)), 0.38, 0.78, 1.28, 1.64),
        pron_r=[(0.54, 10), *quieto(62, 0.78, 1.28), (1.56, 10)],
        encoge_r=[(0.4, 0), (0.78, 8), (1.28, 8), (1.6, 0)],
        pie_r=[(0.30, s(-0.15, -0.29, -46, 12)), *quieto(s(-0.14, -0.27, 6, 62), 0.70, 1.30), (1.74, s(-0.15, -0.29, -47, 11))],
    )
    if mal:
        p.update(
            mano_l=[(0.36, ML), *quieto(('k', (0.24, 0.27, 0.20)), 0.76, 1.34), (1.78, ML)],
            codo_l=[(0.36, (0.30, 0.10, -1)), *quieto((0.35, -0.8, -0.7), 0.76, 1.34), (1.78, G['codo_l'])],
            pron_l=[(0.36, G['pron_l']), *quieto(35, 0.76, 1.34), (1.78, G['pron_l'])],
        )
    else:
        p.update(mano_l=[(0.30, ML), *quieto(GIRADO, 0.72, 1.30), (1.74, ML)])
    return m(T=FIN, clave=1.0, pistas=pistas(**p))


# ---------------------------------------------------------------- crochet: abre el brazo / codo doblado
def crochet(mal):
    p = dict(
        pelvis=[(0.34, (0.025, -0.09, 0.880)), *quieto((-0.035, -0.17, 0.893), 0.80, 1.34), (1.80, G['pelvis'])],
        cadera=[(0.34, (-26, 4, 0)), *quieto((-86, 2, -3), 0.76, 1.34), (1.76, G['cadera'])],
        pecho=[(0.38, (-22, 6, 2)), *quieto((-98, 4, -4), 0.80, 1.34), (1.78, G['pecho'])],
        cabeza=[*quieto((-10, 12, 0), 0.80, 1.34), (1.76, G['cabeza'])],
        pie_l=[(0.36, s(0.10, 0.27, -4, 4)), *quieto(s(0.10, 0.27, -76, 56), 0.78, 1.34), (1.76, s(0.10, 0.27, -6, 2))],
        pie_r=[(0.36, s(-0.15, -0.29, -46, 14)), *quieto(s(-0.15, -0.29, -58, 2), 0.80, 1.34), (1.80, PR)],
    )
    if mal:
        p.update(
            pecho=[(0.38, (-22, 6, 2)), *quieto((-46, 5, 1), 0.80, 1.34), (1.52, (-92, 4, -3)), (1.92, G['pecho'])],
            cadera=[(0.34, (-26, 4, 0)), *quieto((-44, 3, 0), 0.76, 1.34), (1.50, (-72, 2, -2)), (1.90, G['cadera'])],
            pie_l=[
                (0.36, s(0.10, 0.27, -4, 4)),
                *quieto(s(0.10, 0.27, -14, 8), 0.78, 1.34),
                (1.50, s(0.10, 0.27, -46, 26)),
                (1.88, s(0.10, 0.27, -6, 2)),
            ],
            mano_l=[
                (0.34, ('c', (0.120, 0.110, -0.115))),
                (0.58, ('m', (0.50, 0.13, 1.31))),
                *quieto(('m', (0.665, 0.40, 1.36)), 0.80, 1.34),
                (1.52, ('m', (0.10, 0.66, 1.43))),
                (1.94, ML),
            ],
            codo_l=[
                (0.34, (0.6, 0.0, -1)),
                (0.58, (0.5, -1, -0.35)),
                *quieto((0.1, -1, -0.45), 0.80, 1.34),
                (1.54, (0.05, -1, -0.2)),
                (1.92, G['codo_l']),
            ],
            pron_l=[(0.5, 20), *quieto(20, 0.80, 1.5), (1.9, G['pron_l'])],
        )
    else:
        p.update(
            mano_l=[
                (0.36, ('c', (0.110, 0.105, -0.110))),
                (0.60, ('m', (0.235, 0.27, 1.42))),
                *quieto(('m', (0.035, 0.425, 1.455)), 0.80, 1.34),
                (1.72, ML),
            ],
            codo_l=[(0.36, (0.6, 0.0, -1)), (0.58, (0.5, -1, -0.25)), *quieto((0.05, -1, 0.06), 0.78, 1.34), (1.72, G['codo_l'])],
            pron_l=[(0.5, 8), *quieto(4, 0.80, 1.34), (1.72, G['pron_l'])],
        )
    return m(T=FIN, clave=1.05, pistas=pistas(**p))


# ---------------------------------------------------------------- uppercut (mano de atrás): baja mucho la mano / hasta las costillas
def uppercut(mal):
    p = dict(
        pelvis=[*quieto((-0.05, -0.175, 0.838), 0.48, 0.98), (1.22, (0.0, -0.05, 0.905)), (1.42, (0.0, -0.05, 0.905)), (1.90, G['pelvis'])],
        cadera=[*quieto((-44, 5, -5), 0.46, 0.98), *quieto((20, -2, 0), 1.20, 1.42), (1.86, G['cadera'])],
        pecho=[*quieto((-52, 10, -11), 0.48, 1.00), *quieto((38, -3, 2), 1.24, 1.44), (1.90, G['pecho'])],
        cabeza=[*quieto((-6, 12, -3), 0.48, 1.0), *quieto((0, 8, 0), 1.24, 1.44), (1.9, G['cabeza'])],
        pie_r=[*quieto(s(-0.15, -0.29, -46, 6), 0.48, 0.98), *quieto(s(-0.14, -0.28, -8, 40), 1.20, 1.42), (1.86, PR)],
        pron_r=[*quieto(-50, 0.48, 0.98), *quieto(-78, 1.22, 1.44), (1.8, G['pron_r'])],
        mano_l=[*quieto(AGACHADO['mano_l'], 0.48, 0.98), *quieto(('c', (0.115, 0.080, -0.100)), 1.22, 1.50), (1.9, ML)],
        codo_l=[*quieto(AGACHADO['codo_l'], 0.48, 0.98), *quieto(G['codo_l'], 1.22, 1.50)],
    )
    alto = ('m', (-0.055, 0.335, 1.455))
    if mal:
        p.update(
            mano_r=[
                (0.10, MR),
                *quieto(('k', (0.30, -0.02, -0.14)), 0.52, 0.98),
                (1.10, ('k', (0.24, 0.24, 0.06))),
                *quieto(alto, 1.26, 1.44),
                (1.86, MR),
            ],
            codo_r=[*quieto((0.30, -1, -0.4), 0.50, 1.02), *quieto((0.12, 0.35, -1), 1.24, 1.44), (1.86, G['codo_r'])],
        )
    else:
        p.update(
            mano_r=[(0.12, MR), *quieto(('p', (0.150, 0.285, 0.035)), 0.50, 0.98), *quieto(alto, 1.26, 1.44), (1.84, MR)],
            codo_r=[*quieto((0.30, -0.7, -1), 0.50, 1.0), *quieto((0.12, 0.35, -1), 1.24, 1.44), (1.86, G['codo_r'])],
        )
    return m(T=FIN, clave=0.80, pistas=pistas(**p))


# ---------------------------------------------------------------- teep (pierna de delante): estira sin subir la rodilla / rodilla a la cintura
def teep(mal):
    p = dict(
        pelvis=[
            (0.32, (-0.08, -0.265, 0.915)),
            *quieto((-0.095, -0.30, 0.942), 0.66, 1.02),
            *quieto((-0.075, -0.075, 0.938), 1.26, 1.46),
            (1.74, (-0.09, -0.27, 0.938)),
            (2.12, G['pelvis']),
        ],
        cadera=[*quieto((-28, -6, -2), 0.62, 1.02), *quieto((-10, -34, -2), 1.26, 1.46), (1.74, (-28, -8, -2)), (2.12, G['cadera'])],
        pecho=[*quieto((-34, -8, -3), 0.62, 1.02), *quieto((-26, -50, -3), 1.26, 1.46), (1.74, (-34, -12, -3)), (2.12, G['pecho'])],
        cabeza=[*quieto((-4, 8, 0), 0.62, 1.02), *quieto((-4, 4, 0), 1.26, 1.46), (2.1, G['cabeza'])],
        pie_r=[(0.4, s(-0.15, -0.29, -50, 3)), *quieto(s(-0.15, -0.29, -56, 10), 1.26, 1.46), (1.9, s(-0.15, -0.29, -50, 5))],
        mano_l=[(0.98, ML), (1.13, ('c', (0.20, 0.27, -0.17), 'pasa')), *quieto(('m', (0.215, 0.11, 1.13)), 1.28, 1.45), (1.64, ('c', (0.17, 0.30, -0.16), 'pasa')), (1.80, ML)],  # por delante del hombro
        codo_l=[(1.04, G['codo_l']), *quieto((0.7, -0.8, -0.4), 1.25, 1.46), (1.76, G['codo_l'])],
        pron_l=[(1.04, G['pron_l']), *quieto(45, 1.25, 1.46), (1.76, G['pron_l'])],
        mano_r=[(1.02, MR), *quieto(('c', (0.115, 0.080, -0.100)), 1.26, 1.46), (1.74, MR)],
        codo_r=[(1.02, G['codo_r']), *quieto((0.30, -0.30, -1), 1.26, 1.46), (1.74, G['codo_r'])],
    )
    if mal:
        p.update(
            pie_l=[
                (0.30, s(0.10, 0.27, -4, 6)),
                *quieto(a(0.06, 0.365, 0.36, flex=38, polo=(0.1, 1, 0.3)), 0.66, 1.02),
                *quieto(a(0.02, 0.735, 0.62, flex=42, polo=(0.1, 1, 0.3)), 1.24, 1.44),
                (1.74, a(0.07, 0.35, 0.26, flex=20, polo=(0.1, 1, 0.2))),
                (2.0, PL),
            ]
        )
    else:
        p.update(
            pie_l=[
                (0.28, s(0.10, 0.27, -4, 16)),
                *quieto(a(0.055, 0.135, 0.525, flex=26, polo=(0.05, 1, 0.5)), 0.66, 1.02),
                *quieto(a(0.0, 0.83, 1.0, flex=10, dedos=-24, polo=(0.05, 1, 0.6)), 1.26, 1.46),
                (1.74, a(0.055, 0.150, 0.560, flex=22, polo=(0.05, 1, 0.5))),
                (2.06, PL),
            ]
        )
    return m(T=FIN, clave=0.86, pistas=pistas(**p))


# ---------------------------------------------------------------- low kick (pierna de atrás): desde el sitio / sale en diagonal
def lowkick(mal):
    if mal:
        p = dict(
            pelvis=[(0.40, (-0.01, -0.12, 0.895)), *quieto((0.045, 0.015, 0.888), 0.98, 1.34), (1.72, (0.0, -0.10, 0.898)), (2.05, G['pelvis'])],
            cadera=[(0.42, (-34, 2, -2)), *quieto((22, -8, 4), 0.98, 1.34), (1.80, (-20, 0, 0)), (2.10, G['cadera'])],
            pecho=[(0.42, (-42, 5, -3)), *quieto((6, -9, 6), 1.0, 1.34), (1.84, (-34, 3, -2)), (2.12, G['pecho'])],
            pie_l=[(0.42, PL), *quieto(s(0.10, 0.27, 6, 0), 0.96, 1.34), (1.8, PL)],
            pie_r=[
                (0.56, s(-0.15, -0.27, -40, 36)),
                (0.76, a(-0.30, -0.02, 0.30, flex=30, polo=(0.5, 1, 0.1))),
                *quieto(a(0.0, 0.76, 0.40, flex=44, polo=(0.25, 1, 0.25)), 1.0, 1.32),
                (1.62, a(-0.24, 0.10, 0.26, flex=26, polo=(0.4, 1, 0.1))),
                (1.96, PR),
            ],
        )
    else:
        p = dict(
            pelvis=[
                (0.22, (-0.03, -0.18, 0.892)),
                (0.58, (0.20, 0.13, 0.868)),
                *quieto((0.30, 0.27, 0.838), 0.98, 1.34),
                (1.66, (0.23, 0.17, 0.875)),
                (2.12, (-0.0, -0.13, 0.895)),
            ],
            cadera=[(0.30, (-38, 3, -2)), (0.58, (-18, 3, 2)), *quieto((74, -4, 9), 0.98, 1.34), (1.70, (4, 0, 2)), (2.10, G['cadera'])],
            pecho=[(0.30, (-44, 6, -3)), (0.62, (-20, 6, 2)), *quieto((46, -2, 13), 1.0, 1.34), (1.74, (-10, 4, 2)), (2.12, G['pecho'])],
            pie_l=[
                (0.20, PL),
                (0.38, s(0.27, 0.40, 22, -4, 0, 0.035)),
                (0.54, s(0.42, 0.51, 50, 0)),
                (0.68, s(0.42, 0.51, 58, 4)),
                *quieto(s(0.42, 0.51, 82, 10), 0.98, 1.34),
                (1.62, s(0.42, 0.51, 46, 4)),
                (1.84, s(0.42, 0.51, 34, 2)),
                (2.03, s(0.26, 0.39, 10, 0, 0, 0.035)),
                (2.22, PL),
            ],
            pie_r=[
                (0.56, s(-0.13, -0.24, -34, 38)),
                (0.76, a(-0.22, 0.04, 0.34, flex=30, polo=(0.6, 1, 0.1))),
                *quieto(a(0.20, 1.10, 0.47, flex=46, polo=(0.2, 1, 0.25)), 1.0, 1.32),
                (1.60, a(-0.14, 0.22, 0.30, flex=26, polo=(0.4, 1, 0.1))),
                (1.86, s(-0.10, -0.16, -38, 14)),
                (2.08, s(-0.13, -0.23, -44, 12, 0, 0.02)),
                (2.26, PR),
            ],
        )
    p.update(
        mano_r=[(0.30, MR), (0.62, ('c', (-0.06, 0.26, -0.10))), *quieto(('p', (0.62, 0.16, -0.02)), 1.0, 1.34), (1.72, MR)],
        codo_r=[(0.30, G['codo_r']), (0.62, (0.8, 0.2, -0.6)), *quieto((0.4, -0.7, -0.7), 1.0, 1.34), (1.72, G['codo_r'])],
        cabeza=[*quieto((-2, 10, 0), 0.98, 1.34), (1.9, G['cabeza'])],
    )
    if not mal:
        p.update(mano_l=[(0.40, ML), *quieto(GIRADO, 0.9, 1.4), (1.8, ML)], codo_l=[(0.40, G['codo_l']), *quieto((0.30, 0.0, -1), 0.9, 1.4), (1.8, G['codo_l'])])
    return m(T=FIN, clave=1.16, pistas=pistas(**p))


# ---------------------------------------------------------------- middle kick (pierna de atrás): pie de apoyo plano / de puntillas y gira
def middle(mal, brazos='bien'):
    if mal:
        p = dict(
            pelvis=[
                (0.40, (0.02, -0.02, 0.892)),
                (0.66, (0.06, 0.07, 0.900)),
                *quieto((0.09, 0.20, 0.898), 1.0, 1.38),
                (1.72, (0.04, 0.0, 0.898)),
                (2.10, G['pelvis']),
            ],
            cadera=[(0.46, (-34, 2, -1)), *quieto((38, -13, 9), 1.0, 1.38), (1.74, (-14, -2, 2)), (2.10, G['cadera'])],
            pecho=[(0.50, (-44, 5, -2)), *quieto((12, -20, 13), 1.02, 1.38), (1.78, (-28, 2, 0)), (2.12, G['pecho'])],
            pie_l=[
                (0.16, PL),
                (0.30, s(0.115, 0.33, -2, -4, 0, 0.02)),
                (0.44, s(0.13, 0.38, 0)),
                *quieto(s(0.13, 0.38, 8, 0), 1.0, 1.38),
                (1.74, s(0.13, 0.38, 0)),
                (1.98, s(0.115, 0.32, -2, 0, 0, 0.02)),
                (2.18, PL),
            ],
            pie_r=[
                (0.52, s(-0.15, -0.27, -42, 34)),
                (0.76, a(-0.30, 0.04, 0.50, flex=34, polo=(0.55, 1, 0.3))),
                *quieto(a(-0.03, 0.92, 0.86, flex=46, polo=(0.8, 0.5, 0.5)), 1.02, 1.36),
                (1.64, a(-0.24, 0.14, 0.40, flex=28, polo=(0.4, 1, 0.2))),
                (1.98, PR),
            ],
        )
    else:
        p = dict(
            pelvis=[
                (0.40, (0.02, -0.02, 0.895)),
                (0.64, (0.075, 0.16, 0.945)),
                *quieto((0.10, 0.34, 0.985), 1.0, 1.38),
                (1.70, (0.06, 0.13, 0.930)),
                (2.10, G['pelvis']),
            ],
            cadera=[(0.46, (-32, 2, -1)), *quieto((90, -22, 14), 1.0, 1.38), (1.74, (8, -4, 2)), (2.10, G['cadera'])],
            pecho=[(0.50, (-42, 4, -2)), *quieto((72, -36, 14), 1.02, 1.38), (1.78, (-14, -2, 0)), (2.12, G['pecho'])],
            pie_l=[
                (0.16, PL),
                (0.30, s(0.115, 0.33, 2, -4, 0, 0.02)),
                (0.44, s(0.13, 0.38, 8, 0)),
                (0.62, s(0.13, 0.38, 24, 34)),
                *quieto(s(0.13, 0.38, 136, 32), 1.0, 1.38),
                (1.68, s(0.13, 0.38, 24, 16)),
                (1.86, s(0.13, 0.38, 4)),
                (2.02, s(0.115, 0.32, -2, 0, 0, 0.02)),
                (2.18, PL),
            ],
            pie_r=[
                (0.48, s(-0.15, -0.27, -40, 38)),
                (0.64, a(-0.22, 0.12, 0.37, flex=34, polo=(0.4, 1, 0.2))),
                (0.79, a(-0.12, 0.44, 0.66, flex=38, polo=(0.6, 1, 0.35))),
                *quieto(a(0.25, 1.30, 1.195, flex=46, polo=(0.7, 0.3, 0.75)), 1.06, 1.36),
                (1.56, a(0.06, 0.92, 0.66, flex=34, polo=(0.5, 0.8, 0.5))),
                (1.76, a(-0.16, 0.20, 0.30, flex=26, polo=(0.4, 1, 0.2))),
                (2.0, PR),
            ],
        )
    if brazos == 'bien':
        p.update(
            mano_r=MANO_FRENTE(1.02, 1.38, -0.05),
            codo_r=CODO_FRENTE(1.02, 1.38),
            mano_l=[(0.40, ML), *quieto(('c', (0.085, 0.110, -0.100)) if mal else ('c', (0.115, 0.050, -0.100)), 0.9, 1.4), (1.8, ML)],
            codo_l=[(0.40, G['codo_l']), *quieto(G['codo_l'] if mal else (0.60, 0.0, -1), 0.9, 1.4), (1.8, G['codo_l'])],
        )
    else:
        p.update(
            mano_r=MANO_FRENTE(1.02, 1.38, -0.05),
            codo_r=CODO_FRENTE(1.02, 1.38),
            mano_l=[(0.56, ML), *quieto(('w', (0.22, 0.10, -0.38)), 1.0, 1.38), (1.80, ML)],
            codo_l=[(0.56, G['codo_l']), *quieto((0.9, -0.5, -0.4), 1.0, 1.38), (1.8, G['codo_l'])],
        )
    p.update(cabeza=[*quieto((2, 8, 4), 0.98, 1.38), (1.9, G['cabeza'])])
    return m(T=FIN, clave=1.18, pistas=pistas(**p))


# ---------------------------------------------------------------- rodilla (pierna de atrás): la cadera se queda atrás / entra hacia delante
def rodilla(mal):
    pasos = [(0.16, PL), (0.32, s(0.10, 0.35, -2, -4, 0, 0.025)), (0.48, s(0.10, 0.43, 0, 2))]
    if mal:
        p = dict(
            pelvis=[(0.46, (-0.02, -0.02, 0.885)), *quieto((0.03, 0.07, 0.892), 0.98, 1.36), (1.70, (0.0, 0.0, 0.892)), (2.10, G['pelvis'])],
            cadera=[(0.48, (-34, 6, -1)), *quieto((-10, 22, 3), 0.98, 1.36), (1.74, (-28, 6, 0)), (2.10, G['cadera'])],
            pecho=[(0.48, (-40, 8, -2)), *quieto((-14, 30, 3), 1.0, 1.36), (1.78, (-34, 8, 0)), (2.12, G['pecho'])],
            cabeza=[*quieto((-4, 16, 0), 1.0, 1.36), (1.8, G['cabeza'])],
            pie_l=pasos + [*quieto(s(0.10, 0.43, 6, 0), 0.96, 1.36), (1.72, s(0.10, 0.43, 0)), (1.94, s(0.10, 0.35, -2, 0, 0, 0.02)), (2.14, PL)],
            pie_r=[
                (0.52, s(-0.15, -0.27, -40, 34)),
                (0.74, a(-0.10, 0.0, 0.42, flex=34, polo=(0.1, 1, 0.2))),
                *quieto(a(-0.05, 0.235, 0.50, flex=30, polo=(0.1, 1, 0.5)), 1.0, 1.34),
                (1.62, a(-0.12, 0.0, 0.34, flex=28, polo=(0.1, 1, 0.2))),
                (1.98, PR),
            ],
        )
    else:
        p = dict(
            pelvis=[(0.46, (-0.01, 0.02, 0.898)), *quieto((0.05, 0.52, 0.985), 0.98, 1.36), (1.70, (0.03, 0.22, 0.935)), (2.10, G['pelvis'])],
            cadera=[(0.48, (-32, 2, -1)), *quieto((20, -30, 3), 0.98, 1.36), (1.74, (-20, -4, 0)), (2.10, G['cadera'])],
            pecho=[(0.48, (-40, 4, -2)), *quieto((12, -38, 3), 1.0, 1.36), (1.78, (-30, -4, 0)), (2.12, G['pecho'])],
            cabeza=[*quieto((0, 5, 0), 1.0, 1.36), (1.8, G['cabeza'])],
            pie_l=pasos
            + [
                (0.66, s(0.10, 0.43, 10, 16)),
                *quieto(s(0.10, 0.43, 42, 26), 0.96, 1.36),
                (1.72, s(0.10, 0.43, 6, 6)),
                (1.94, s(0.10, 0.35, -2, 0, 0, 0.02)),
                (2.14, PL),
            ],
            pie_r=[
                (0.52, s(-0.15, -0.26, -38, 40)),
                (0.74, a(-0.10, 0.03, 0.52, flex=36, polo=(0.1, 1, 0.2))),
                *quieto(a(-0.05, 0.655, 0.745, flex=44, polo=(0.05, 1, 0.0)), 1.0, 1.34),
                (1.60, a(-0.10, 0.12, 0.50, flex=34, polo=(0.1, 1, 0.2))),
                (1.98, PR),
            ],
        )
    p.update(mano_r=MANO_FRENTE(1.0, 1.36), codo_r=CODO_FRENTE(1.0, 1.36))
    return m(T=FIN, clave=1.16, pistas=pistas(**p))


# ---------------------------------------------------------------- bloqueo (pierna de delante): baja la mano / sube la rodilla y las manos siguen arriba
def bloqueo(mal):
    p = dict(
        pelvis=[(0.30, (-0.08, -0.22, 0.900)), *quieto((-0.105, -0.245, 0.922), 0.70, 1.36), (1.72, (-0.06, -0.21, 0.905)), (2.05, G['pelvis'])],
        pie_r=[(0.3, s(-0.15, -0.29, -50, 4)), *quieto(s(-0.15, -0.29, -52, 8), 0.7, 1.36), (1.9, PR)],
    )
    if mal:
        p.update(
            cadera=[*quieto((-30, 6, 4), 0.70, 1.36), (1.8, G['cadera'])],
            pecho=[*quieto((-34, 14, 12), 0.72, 1.36), (1.8, G['pecho'])],
            cabeza=[*quieto((2, 16, 6), 0.72, 1.36), (1.8, G['cabeza'])],
            pie_l=[(0.36, s(0.10, 0.27, -4, 14)), *quieto(a(0.16, 0.13, 0.27, flex=22, polo=(0.35, 1, 0.2)), 0.72, 1.36), (1.86, PL)],
            mano_l=[(0.30, ML), *quieto(('k', (0.31, 0.24, 0.035)), 0.72, 1.38), (1.84, ML)],
            codo_l=[(0.30, G['codo_l']), *quieto((0.9, -0.5, -0.3), 0.72, 1.38), (1.84, G['codo_l'])],
            pron_l=[(0.3, G['pron_l']), *quieto(40, 0.72, 1.38), (1.84, G['pron_l'])],
        )
    else:
        p.update(
            cadera=[*quieto((-22, -3, -3), 0.70, 1.36), (1.8, G['cadera'])],
            pecho=[*quieto((-30, 5, -1), 0.72, 1.36), (1.8, G['pecho'])],
            pie_l=[(0.34, s(0.10, 0.27, -4, 16)), *quieto(a(0.235, 0.070, 0.715, flex=10, polo=(0.55, 1, 0.6)), 0.72, 1.36), (1.86, PL)],
            mano_l=[*quieto(('c', (0.130, 0.110, -0.100)), 0.72, 1.36), (1.8, ML)],
            codo_l=[*quieto((0.30, -0.60, -1), 0.72, 1.36), (1.8, G['codo_l'])],
        )
    return m(T=FIN, clave=1.05, pistas=pistas(**p))


# ---------------------------------------------------------------- desplazamiento a la izquierda: cruza los pies / primero el más cercano
def pasos(mal):
    d = 0.44
    L = lambda k, al=0, ta=0: s(0.10 + k, 0.27, -4, ta, 0, al)
    R = lambda k, al=0, f=0, ta=9: s(-0.15 + k, -0.29 + f, -48, ta, 0, al)
    pe = lambda k, z=0.898: (-0.02 + k, -0.17, z)
    if mal:
        p = dict(
            pelvis=[
                (0.30, pe(0.02, 0.890)),
                (0.62, (0.10, -0.10, 0.892)),
                *quieto((0.17, -0.02, 0.886), 0.78, 1.30),
                (1.62, (0.08, -0.12, 0.893)),
                (2.0, pe(0)),
            ],
            cadera=[*quieto((-30, 3, 2), 0.76, 1.30), (1.7, G['cadera'])],
            pecho=[*quieto((-34, 6, 5), 0.78, 1.30), (1.72, G['pecho'])],
            pie_r=[
                (0.28, PR),
                (0.52, s(0.10, -0.13, -38, 22, 0, 0.05)),
                *quieto(s(0.35, 0.035, -28, 20), 0.76, 1.30),
                (1.54, s(0.10, -0.13, -38, 22, 0, 0.05)),
                (1.78, PR),
            ],
            pie_l=[(0.4, PL), *quieto(s(0.10, 0.27, -8, 3), 0.80, 1.26), (1.7, PL)],
        )
    else:
        p = dict(
            pelvis=[(0.24, pe(0.0, 0.888)), (0.56, pe(d * 0.45, 0.868)), *quieto(pe(d), 0.98, 1.38), (1.68, pe(d * 0.5, 0.868)), (2.12, pe(0))],
            pie_l=[(0.22, PL), (0.39, L(d * 0.5, 0.035, -4)), *quieto(L(d), 0.56, 1.72), (1.88, L(d * 0.5, 0.035, -4)), (2.04, PL)],
            pie_r=[(0.60, PR), (0.77, R(d * 0.5, 0.030)), *quieto(R(d), 0.94, 1.38), (1.54, R(d * 0.5, 0.030)), (1.70, PR)],
        )
    return m(T=FIN, clave=1.16, pistas=pistas(**p))


# ---------------------------------------------------------------- juego de pies: primero el pie y luego la mano / a la vez
def pisa_y_pega(mal):
    if not mal:
        return m(**{**jab(False), 'clave': 0.86})
    p = jab(False)['pistas']  # el mismo paso, con el brazo y el hombro medio segundo tarde
    for c in ('mano_l', 'codo_l', 'pron_l', 'encoge_l', 'pecho', 'cadera'):
        p[c] = [p[c][0]] + [(t + 0.5, v) for t, v in p[c][1:-1]] + [p[c][-1]]
    return m(T=FIN, clave=0.86, pistas=p)


# ---------------------------------------------------------------- combinaciones: tras el 1-2-3 se caen las manos / vuelven a la guardia
def uno_dos_tres(mal):
    fin = 3.4
    uno = recto('l', ('m', (0.02, 0.74, 1.475)), 0.22, 0.52, 0.52, 0.86, GIRADO)
    p = dict(
        pelvis=[(0.20, (-0.02, -0.185, 0.888)), (0.52, (-0.02, -0.07, 0.888)), (0.97, (0.005, -0.03, 0.874)), (1.20, (0.02, -0.08, 0.878)), (1.46, (-0.03, -0.16, 0.886)), (1.90, G['pelvis'])],
        cadera=[(0.20, (-38, 3, -2)), (0.52, (-46, 4, -1)), (0.95, (22, 7, 0)), (1.42, (-80, 2, -3)), (1.86, G['cadera'])],
        pecho=[(0.22, (-38, 6, -2)), (0.54, (-58, 6, 0)), (0.97, (46, 10, 2)), (1.44, (-96, 4, -4)), (1.88, G['pecho'])],
        cabeza=[(0.54, (-8, 13, 0)), (0.97, (2, 13, 0)), (1.44, (-10, 12, 0)), (1.86, G['cabeza'])],
        mano_l=[*uno['mano_l'], (1.02, ('c', (0.110, 0.090, -0.110))), (1.22, ('m', (0.235, 0.27, 1.42))), *quieto(('m', (0.035, 0.425, 1.455)), 1.44, 1.52), (1.86, ML)],
        codo_l=[*uno['codo_l'], (1.02, (0.35, 0, -1)), (1.20, (0.5, -1, -0.25)), *quieto((0.05, -1, 0.06), 1.42, 1.52), (1.86, G['codo_l'])],
        pron_l=[(0.30, 14), (0.52, 62), (0.84, G['pron_l']), (1.20, 8), (1.44, 4), (1.86, G['pron_l'])],
        encoge_l=[(0.25, 0), (0.52, 8), (0.80, 0)],
        **recto('r', ('m', (-0.03, 0.85, 1.455)), 0.62, 0.97, 0.97, 1.34),
        pron_r=[(0.70, 10), (0.97, 62), (1.28, G['pron_r'])],
        encoge_r=[(0.65, 0), (0.97, 8), (1.26, 0)],
        pie_r=[(0.24, s(-0.15, -0.29, -46, 12)), (0.54, s(-0.15, -0.29, -42, 20)), (0.95, s(-0.14, -0.27, 6, 58)), (1.44, s(-0.15, -0.29, -58, 3)), (1.88, PR)],
        pie_l=[(1.00, s(0.10, 0.27, -4, 3)), (1.42, s(0.10, 0.27, -74, 52)), (1.88, PL)],
    )
    if mal:
        baja, sube = 1.98, 2.86
        p['mano_l'] = p['mano_l'][:-1] + [*quieto(('c', (0.13, 0.20, -0.42)), baja, sube), (3.24, ML)]
        p['mano_r'] = p['mano_r'][:-1] + [(1.34, MR), (1.62, MR), *quieto(('c', (0.14, 0.13, -0.43)), baja + 0.04, sube), (3.24, MR)]
        p['codo_l'] = p['codo_l'][:-1] + [*quieto((0.45, -0.35, -1), baja, sube), (3.24, G['codo_l'])]
        p['codo_r'] = p['codo_r'] + [(1.62, G['codo_r']), *quieto((0.45, -0.35, -1), baja, sube), (3.24, G['codo_r'])]
        p['pron_l'] = p['pron_l'][:-1] + [*quieto(40, baja, sube), (3.24, G['pron_l'])]
        p['pron_r'] = p['pron_r'] + [(1.62, G['pron_r']), *quieto(40, baja, sube), (3.24, G['pron_r'])]
    q = pistas(**p)
    return m(T=fin, clave=2.4, pistas={c: v[:-1] + [(fin, v[-1][1])] for c, v in q.items()})


# ---------------------------------------------------------------- salir por el lado: al girar se juntan los pies / el de atrás acaba separado
def pivota(mal):
    fin = 2.8
    ex, ey = PL[1]  # se gira sobre la bola del pie de delante

    def en(g, x, y):  # el punto (x, y) de la guardia después de girar g grados (negativo: a la derecha)
        c, k = math.cos(math.radians(g)), math.sin(math.radians(g))
        return ex + (x - ex) * c + (y - ey) * k, ey - (x - ex) * k + (y - ey) * c

    ida = ((0.32, 0), (0.48, -26), (0.64, -64), (0.82, -90))
    vuelta = ((1.72, -90), (1.90, -64), (2.06, -26), (2.24, 0))
    atras, centro = PR[1], G['pelvis']
    p = {c: [] for c in ('pelvis', 'cadera', 'pecho', 'cabeza', 'pie_l', 'pie_r')}
    for t, g in ida + vuelta:
        k = g / -90
        ax, ay, cx, cy, cz = *atras, *centro
        if mal:  # el pie de atrás se va acercando al de delante y el cuerpo se queda de pie, sin base
            ax, ay = ax + (0.01 - ax) * k, ay + (0.10 - ay) * k
            cx, cy, cz = cx + (0.05 - cx) * k, cy + (0.18 - cy) * k, cz + 0.045 * k
        medio = 1 - abs(2 * k - 1)
        p['pelvis'].append((t, (*en(g, cx, cy), cz - 0.012 * medio)))
        p['cadera'].append((t, (G['cadera'][0] + g, 3, -2 + (5 * k if mal else 0))))
        p['pecho'].append((t, (G['pecho'][0] + g, G['pecho'][1] - (7 * k if mal else 0), -3 + (9 * k if mal else 0))))
        p['cabeza'].append((t, (G['cabeza'][0] + g, 10, 3 * k if mal else 0)))
        p['pie_l'].append((t, s(ex, ey, -4 + g, 16 * medio + 2 * k)))
        p['pie_r'].append((t, s(*en(g, ax, ay), -48 + g, 9 + 14 * medio, 0, 0.018 * medio)))
    q = pistas(**p)
    return m(T=fin, clave=1.25, pistas={c: v[:-1] + [(fin, v[-1][1])] for c, v in q.items()})


# ---------------------------------------------------------------- defensa. Medido en el vídeo de las esquivas: la cabeza sale 16 cm de la línea y baja 24;
# la cadera baja 17 sin irse a un lado. En la media luna, la cabeza baja 40 y la cadera 25: el tronco se inclina hacia delante, sin ladearse.
ABAJO = dict(  # el punto más bajo de la esquiva a la derecha
    pelvis=(-0.030, -0.175, 0.742),
    cadera=(-45, 5, -6),
    pecho=(-52, 13, -22),
    cabeza=(-2, 12, -10),
    pie_r=s(-0.15, -0.29, -42, 24),
)


# esquiva a la derecha: te doblas y dejas de mirar / bajan las rodillas y sales de la línea
def esquiva(mal):
    if mal:
        p = dict(
            pelvis=[(0.34, (-0.02, -0.175, 0.896)), *quieto((-0.05, -0.27, 0.885), 0.76, 1.30), (1.85, G['pelvis'])],
            cadera=[(0.34, (-37, 5, -2)), *quieto((-40, 22, -8), 0.76, 1.30), (1.82, G['cadera'])],
            pecho=[(0.36, (-41, 8, -4)), *quieto((-46, 58, -16), 0.80, 1.30), (1.82, G['pecho'])],
            cabeza=[(0.40, (-6, 14, 0)), *quieto((-10, 62, -10), 0.80, 1.30), (1.82, G['cabeza'])],
            mano_l=[(0.36, ML), *quieto(('k', (0.22, 0.34, 0.16)), 0.80, 1.32), (1.86, ML)],
            mano_r=[(0.36, MR), *quieto(('k', (0.20, 0.32, 0.12)), 0.82, 1.32), (1.88, MR)],
            codo_l=[(0.36, G['codo_l']), *quieto((0.55, -0.4, -0.9), 0.80, 1.32), (1.86, G['codo_l'])],
            codo_r=[(0.36, G['codo_r']), *quieto((0.55, -0.4, -0.9), 0.82, 1.32), (1.88, G['codo_r'])],
            pron_l=[(0.36, G['pron_l']), *quieto(34, 0.80, 1.32), (1.86, G['pron_l'])],
            pron_r=[(0.36, G['pron_r']), *quieto(34, 0.82, 1.32), (1.88, G['pron_r'])],
        )
    else:
        p = {c: [(0.34, G[c]), *quieto(v, 0.76, 1.24), (1.78, G[c])] for c, v in {**ABAJO, **AGACHADO}.items()}
    return m(T=FIN, clave=1.0, pistas=pistas(**p))


# media luna: te agachas y subes en el mismo sitio / pasas por debajo y subes por el otro lado
def media_luna(mal):
    hondo = (-0.022, -0.215, 0.648)  # el centro de la media luna
    echa = dict(cadera=(-38, 18, -1), pecho=(-41, 37, -1), cabeza=(-5, 14, 0))
    if mal:
        p = dict(
            pelvis=[(0.34, G['pelvis']), (0.64, hondo), *quieto((-0.02, -0.17, 0.893), 0.96, 1.24), (1.54, hondo), (1.92, G['pelvis'])],
            cadera=[(0.34, G['cadera']), (0.64, echa['cadera']), *quieto(G['cadera'], 0.96, 1.24), (1.54, echa['cadera']), (1.92, G['cadera'])],
            pecho=[(0.34, G['pecho']), (0.64, echa['pecho']), *quieto(G['pecho'], 0.96, 1.24), (1.54, echa['pecho']), (1.92, G['pecho'])],
            cabeza=[(0.34, G['cabeza']), (0.64, echa['cabeza']), *quieto(G['cabeza'], 0.96, 1.24), (1.54, echa['cabeza']), (1.92, G['cabeza'])],
        )
    else:
        izq = dict(pelvis=(0.035, -0.165, 0.868), cadera=(-34, 4, 3), pecho=(-32, 7, 7), cabeza=(-6, 10, 3))
        der = dict(pelvis=(-0.075, -0.175, 0.852), cadera=(-42, 4, -5), pecho=(-50, 8, -14), cabeza=(-4, 11, -6))
        baja = dict(pelvis=hondo, **echa)
        p = {c: [(0.32, izq[c]), (0.64, baja[c]), *quieto(der[c], 0.96, 1.24), (1.54, baja[c]), (1.84, izq[c]), (2.18, G[c])] for c in izq}
    # al bajar, el guante izquierdo sigue en la oreja
    for c, v in AGACHADO.items():
        p[c] = [(0.34, G[c]), (0.60, v), (0.70, v), *(quieto(G[c], 0.96, 1.24) if mal else ()), (1.48, v), (1.60, v), (1.92, G[c])]
    # los pies no se mueven: solo se levanta un poco el talón de atrás al bajar
    p['pie_r'] = [(0.34, PR), (0.64, s(-0.15, -0.29, -44, 30)), *quieto(s(-0.15, -0.29, -46, 13), 0.96, 1.24), (1.54, s(-0.15, -0.29, -44, 30)), (1.92, PR)]
    return m(T=FIN, clave=1.08, pistas=pistas(**p))


# el 1-2 de «pegar y esquivar»: hasta que el cross llega
def uno_dos(vuelve):
    uno = recto('l', ('m', (0.02, 0.74, 1.475)), 0.22, 0.52, 0.52, 0.80, GIRADO)
    return dict(
        pelvis=[(0.20, (-0.02, -0.185, 0.888)), (0.52, (-0.02, -0.07, 0.888)), (0.97, (0.005, -0.03, 0.874))],
        cadera=[(0.20, (-38, 3, -2)), (0.52, (-46, 4, -1)), (0.95, (22, 7, 0))],
        pecho=[(0.22, (-38, 6, -2)), (0.54, (-58, 6, 0)), (0.97, (46, 10, 2))],
        cabeza=[(0.54, (-8, 13, 0)), (0.97, (2, 13, 0))],
        mano_l=[*uno['mano_l'], (1.02, GIRADO)],
        codo_l=uno['codo_l'],
        pron_l=[(0.30, 14), (0.52, 62), (0.84, G['pron_l'])],
        encoge_l=[(0.25, 0), (0.52, 8), (0.80, 0)],
        **recto('r', ('m', (-0.03, 0.85, 1.455)), 0.62, 0.97, vuelve - 0.36, vuelve),
        pron_r=[(0.70, 10), *quieto(62, 0.97, vuelve - 0.36), (vuelve, G['pron_r'])],
        encoge_r=[(0.65, 0), *quieto(8, 0.97, vuelve - 0.36), (vuelve, 0)],
        pie_r=[(0.24, s(-0.15, -0.29, -46, 12)), (0.54, s(-0.15, -0.29, -42, 20)), (0.95, s(-0.14, -0.27, 6, 58))],
    )


# pegar y esquivar: después del 1-2 te quedas delante, con la mano fuera / la mano vuelve y el cuerpo sale con ella
def pega_y_esquiva(mal):
    fin = 3.0
    p = uno_dos(2.24 if mal else 1.36)
    for c in ('pelvis', 'cadera', 'pecho', 'cabeza', 'pie_r'):
        aqui = p[c][-1][1]
        p[c] += [(1.88, aqui), (2.38, G[c])] if mal else [(1.04, aqui), *quieto(ABAJO[c], 1.50, 1.92), (2.46, G[c])]
    p['mano_l'] += [(1.88, GIRADO), (2.38, ML)] if mal else [*quieto(AGACHADO['mano_l'], 1.42, 1.98), (2.46, ML)]
    p['codo_l'] = p['codo_l'] + ([] if mal else [(1.04, G['codo_l']), *quieto(AGACHADO['codo_l'], 1.42, 1.98), (2.46, G['codo_l'])])
    q = pistas(**p)
    return m(T=fin, clave=1.68, pistas={c: v[:-1] + [(fin, v[-1][1])] for c, v in q.items()})


# esquivar y responder: te pones recto y entonces pegas / el uppercut sale mientras subes
def responde(mal):
    fin = 2.9
    alto = ('m', (-0.055, 0.335, 1.455))
    arriba = dict(pelvis=(0.0, -0.05, 0.905), cadera=(20, -2, 0), pecho=(38, -3, 2), cabeza=(0, 8, 0), pie_r=s(-0.14, -0.28, -8, 40))
    k = 1.02 if mal else 0  # lo que tarda de más en responder
    p = {c: [(0.30, G[c]), *quieto(ABAJO[c], 0.68, 0.80)] + ([(1.24, G[c]), (1.62, G[c])] if mal else []) + [*quieto(arriba[c], 1.10 + k, 1.32 + k), (1.78 + k * 0.72, G[c])] for c in arriba}
    p['mano_r'] = [(0.62, MR), *quieto(('p', (0.150, 0.285, 0.035)), 0.84 + k * 0.94, 0.88 + k * 0.94), *quieto(alto, 1.12 + k, 1.32 + k), (1.74 + k * 0.72, MR)]
    if mal:
        p['mano_r'].insert(1, (1.56, MR))
    sube = ('c', (0.115, 0.080, -0.100))
    for c, arr in (('mano_l', sube), ('codo_l', G['codo_l'])):
        p[c] = [(0.30, G[c]), *quieto(AGACHADO[c], 0.60, 0.84)] + ([(1.24, G[c]), (1.62, G[c])] if mal else []) + [*quieto(arr, 1.10 + k, 1.40 + k), (1.86 + k * 0.72, G[c])]
    p['codo_r'] = [(0.62 + k * 0.92, G['codo_r']), *quieto((0.30, -0.7, -1), 0.84 + k * 0.94, 0.88 + k * 0.94), *quieto((0.12, 0.35, -1), 1.10 + k, 1.32 + k), (1.74 + k * 0.72, G['codo_r'])]
    p['pron_r'] = [(0.62 + k * 0.92, G['pron_r']), *quieto(-50, 0.84 + k * 0.94, 0.88 + k * 0.94), *quieto(-78, 1.10 + k, 1.32 + k), (1.74 + k * 0.72, G['pron_r'])]
    q = pistas(**p)
    return m(T=fin, clave=1.2, pistas={c: v[:-1] + [(fin, v[-1][1])] for c, v in q.items()})


# ---------------------------------------------------------------- el codo en los golpes rectos: se abre y toca la pared / va por debajo del puño
# Es el ejercicio de la pared del entrenador: se pega a su lado, sin mover los pies de sitio. A mitad del golpe se para un momento, que es donde se nota.
def codo_recto(mano, mal):
    fin, medio, llega = 3.2, (0.80, 1.52), (1.80, 2.06)
    if mano == 'l':  # jab
        p = dict(
            pelvis=[(0.34, (-0.02, -0.185, 0.890)), *quieto((-0.02, -0.12, 0.888), *medio), *quieto((-0.015, -0.06, 0.886), *llega), (2.62, G['pelvis'])],
            cadera=[*quieto((-40, 3, -1), *medio), *quieto((-45, 4, -1), *llega), (2.60, G['cadera'])],
            pecho=[*quieto((-46, 6, -2), *medio), *quieto((-56, 8, 0), *llega), (2.60, G['pecho'])],
            cabeza=[*quieto((-8, 13, 0), medio[0], llega[1]), (2.60, G['cabeza'])],
            pie_r=[*quieto(s(-0.15, -0.29, -44, 14), medio[0], llega[1]), (2.60, PR)],
        )
        dentro, fuera, hasta = -0.055, (0.72, -0.69, -0.12), ('m', (0.03, 0.80, 1.47))
    else:  # cross
        p = dict(
            pelvis=[(0.34, (-0.03, -0.185, 0.886)), *quieto((-0.01, -0.10, 0.874), *medio), *quieto((0.01, 0.0, 0.864), *llega), (2.62, G['pelvis'])],
            cadera=[*quieto((-8, 2, -1), *medio), *quieto((26, 0, 0), *llega), (2.60, G['cadera'])],
            pecho=[*quieto((0, 3, 0), *medio), *quieto((50, 0, 2), *llega), (2.60, G['pecho'])],
            cabeza=[*quieto((-2, 13, 0), *medio), *quieto((2, 14, 0), *llega), (2.60, G['cabeza'])],
            pie_r=[*quieto(s(-0.145, -0.28, -20, 36), *medio), *quieto(s(-0.14, -0.27, 6, 60), *llega), (2.60, PR)],
        )
        p['mano_l'] = [*quieto(ML, 0.36, medio[1]), *quieto(GIRADO, *llega), (2.62, ML)]
        dentro, fuera, hasta = -0.090, (1, 0, -0.12), ('m', (-0.03, 0.84, 1.46))
    # el puño pasa por el mismo sitio en los dos: lo único que cambia es el codo (con el codo fuera, la muñeca queda más hacia fuera que el puño)
    if mal:
        dentro = -0.02
    codo = [(0.54, (0.50, -0.20, -0.95)), (0.68, (0.66, -0.40, -0.62)), *quieto(fuera, 0.84, medio[1]), (llega[0], (0.95, 0, -0.30))] if mal else [(0.56, (0.10, 0, -1)), *quieto((0.10, 0, -1), *medio), (llega[0], (0.95, 0, -0.55))]
    p.update({
        'mano_' + mano: [(0.36, G['mano_' + mano]), *quieto(('w', (dentro, 0.33, 0.055)), *medio), *quieto(hasta, *llega), (2.33, MEDIO[mano][0]), (2.56, G['mano_' + mano])],
        'codo_' + mano: [(0.36, G['codo_' + mano]), *codo, (llega[1], codo[-1][1]), (2.30, (0.20, 0, -1)), (2.56, G['codo_' + mano])],
        'pron_' + mano: [(0.36, G['pron_' + mano]), *quieto(48 if mal else 14, *medio), *quieto(62, *llega), (2.52, G['pron_' + mano])],
        'encoge_' + mano: [(0.36, 0), *quieto(7 if mal else 2, *medio), *quieto(8, *llega), (2.56, 0)],
    })
    q = pistas(**p)
    return m(T=fin, clave=1.2, pistas={c: v[:-1] + [(fin, v[-1][1])] for c, v in q.items()})


def par(f, **k):
    return dict(mal=lambda: f(True), bien=lambda: f(False), **k)


def patada_brazos(mal):
    return middle(False, 'mal' if mal else 'bien')


# Cada pareja: `cam` (dónde está la cámara, hacia dónde mira y objetivo), `foco` (cuándo se ve la marca), `aro` (qué parte señala y su radio),
# `linea` (línea naranja en el suelo), `pared` (una pared a ese lado, en metros), `traza` (dibuja el camino de una parte entre dos momentos) y `nitidez` (por cuánto se multiplican las muestras). El nombre es el `id` de la lección, con _ en vez de -.
TECNICAS = dict(
    guardia=par(
        guardia,
        cam=((-2.0, 3.7, 1.45), (-0.03, -0.06, 1.12), 84),
        encuadre=dict(partes=('cabeza', 'guante', 'codo', 'hombro', 'cadera'), margen=(0.10, 0.10, 0.11, 0.04)),
        foco=(0.85, 1.50),
        aro=dict(mal=[(('guante_l', 'guante_r'), 0.13)], bien=[(('guante_l', 'guante_r'), 0.13)]),
    ),
    desplazamientos=par(
        pasos,
        cam=((-0.9, 4.1, 2.1), (0.10, 0.0, 0.78), 62),
        foco=(0.96, 1.40),
        aro=dict(mal=[(('tobillo_l', 'tobillo_r'), 0.115)], bien=[('bola_l', 0.07), ('bola_r', 0.07)]),
    ),
    jab=par(
        jab, cam=((-4.1, 1.6, 1.2), (0, 0.235, 0.90), 64), linea=0.365, foco=(0.80, 1.42), aro=dict(mal=[('cabeza', 0.105)], bien=[('bola_l', 0.075)])
    ),
    cross=par(
        cross, cam=((2.7, 3.5, 1.45), (-0.02, 0.18, 1.0), 70), foco=(0.80, 1.42), aro=dict(mal=[('guante_l', 0.085)], bien=[('guante_l', 0.085)])
    ),
    crochet=par(
        crochet, cam=((0.9, 3.7, 2.35), (0.17, 0.05, 1.0), 70), foco=(0.85, 1.42), aro=dict(mal=[('codo_l', 0.075)], bien=[('codo_l', 0.075)])
    ),
    uppercut=par(
        uppercut,
        cam=((-2.5, 3.4, 1.35), (-0.05, -0.02, 0.98), 68),
        foco=(0.54, 1.02),
        aro=dict(mal=[('guante_r', 0.085)], bien=[('guante_r', 0.085)]),
    ),
    teep=par(
        teep,
        cam=((-3.9, 1.7, 1.15), (0, 0.12, 0.90), 62),
        foco=(0.66, 1.08),
        aro=dict(mal=[('rodilla_l', 0.08)], bien=[('rodilla_l', 0.08)]),
        nitidez=2,  # el doble de muestras: si no, el contraluz de la espinilla sale dentado
    ),
    low_kick=par(
        lowkick,
        cam=((-3.1, 2.9, 1.8), (0.10, 0.26, 0.84), 62),
        linea=('larga', 0.10, -0.05, 1.35),
        foco=(0.96, 1.42),
        aro=dict(mal=[('bola_l', 0.075)], bien=[('bola_l', 0.075)]),
    ),
    middle_kick=par(middle, cam=((3.0, 3.2, 1.0), (0.02, 0.25, 0.92), 60), foco=(0.98, 1.42), aro=dict(mal=[('bola_l', 0.075)], bien=[('bola_l', 0.075)])),
    rodillas=par(
        rodilla,
        cam=((-4.0, 1.0, 1.15), (0, 0.16, 0.92), 64),
        foco=(0.96, 1.42),
        aro=dict(mal=[(('cadera_l', 'cadera_r'), 0.09)], bien=[(('cadera_l', 'cadera_r'), 0.09)]),
    ),
    bloqueo=par(
        bloqueo, cam=((2.7, 3.2, 1.25), (-0.02, -0.08, 0.95), 66), foco=(0.78, 1.44), aro=dict(mal=[('guante_l', 0.085)], bien=[('guante_l', 0.085)])
    ),
    manos_y_piernas=par(
        patada_brazos,
        cam=((3.5, 2.5, 1.35), (0.05, 0.2, 0.95), 60),
        foco=(0.98, 1.42),
        aro=dict(mal=[('guante_l', 0.085)], bien=[('guante_l', 0.085)]),
    ),
    esquiva=par(
        esquiva, cam=((-1.7, 3.9, 1.4), (-0.06, -0.06, 0.98), 66), foco=(0.78, 1.36), aro=dict(mal=[('cabeza', 0.105)], bien=[('cabeza', 0.105)])
    ),
    media_luna=par(
        media_luna,
        cam=((-0.5, 4.2, 1.45), (-0.03, -0.06, 0.98), 66),
        foco=(0.96, 1.40),
        aro=dict(mal=[('cabeza', 0.105)], bien=[('cabeza', 0.105)]),
        traza=('cabeza', 0.30, 0.96),  # el camino de la cabeza: una línea recta / una media luna
    ),
    pegar_y_esquivar=par(
        pega_y_esquiva, cam=((-2.6, 3.4, 1.4), (-0.04, 0.10, 0.98), 66), foco=(1.46, 1.98), aro=dict(mal=[('cabeza', 0.105)], bien=[('cabeza', 0.105)])
    ),
    esquivar_y_responder=par(
        responde, cam=((-2.4, 3.5, 1.35), (-0.05, -0.02, 0.98), 68), foco=(1.04, 1.46), aro=dict(mal=[('guante_r', 0.085)], bien=[('guante_r', 0.085)])
    ),
    juego_de_pies=par(
        pisa_y_pega,
        cam=((-3.5, 2.9, 1.35), (0.02, 0.22, 0.92), 64),
        linea=0.365,
        foco=(0.66, 1.40),
        aro=dict(mal=[('guante_l', 0.085), ('bola_l', 0.075)], bien=[('guante_l', 0.085), ('bola_l', 0.075)]),
    ),
    combinaciones=par(
        uno_dos_tres,
        cam=((-2.3, 3.7, 1.4), (0, 0.15, 1.0), 68),
        foco=(2.0, 2.86),
        aro=dict(mal=[(('guante_l', 'guante_r'), 0.12)], bien=[(('guante_l', 'guante_r'), 0.12)]),
    ),
    salir=par(
        pivota,
        cam=((-2.7, -2.9, 2.1), (0.3, 0.05, 0.8), 62),
        foco=(0.86, 1.72),
        aro=dict(mal=[(('tobillo_l', 'tobillo_r'), 0.105)], bien=[('bola_l', 0.07), ('bola_r', 0.07)]),
    ),
    codo_jab=par(
        lambda mal: codo_recto('l', mal),
        cam=((-0.55, 4.3, 1.75), (0.16, 0.0, 1.16), 84),
        encuadre=dict(partes=('cabeza', 'guante', 'codo', 'hombro', 'cadera'), margen=(0.08, 0.08, 0.10, 0.04)),
        pared=0.346,
        foco=(0.84, 1.62),
        fotos=((0.0, 56, 42, 86), (1.2, 56, 42, 86), (1.95, 56, 42, 86), (2.36, 56, 42, 86)),
        aro=dict(mal=[('codo_l', 0.080)], bien=[('codo_l', 0.080)]),
    ),
    codo_cross=par(
        lambda mal: codo_recto('r', mal),
        cam=((0.55, 4.3, 1.75), (-0.16, 0.0, 1.16), 84),
        encuadre=dict(partes=('cabeza', 'guante', 'codo', 'hombro', 'cadera'), margen=(0.08, 0.08, 0.10, 0.04)),
        pared=-0.456,
        foco=(0.84, 1.62),
        aro=dict(mal=[('codo_r', 0.080)], bien=[('codo_r', 0.080)]),
    ),
)
TECNICAS = {n.replace('_', '-'): x for n, x in TECNICAS.items()}
