# sdf.py : modelar por volúmenes que se funden (los guantes)
import numpy as np
from scipy.interpolate import CubicSpline
from skimage import measure


def elip(P, c, r, R=None):
    q = P - np.array(c)
    if R is not None:
        q = q @ np.array(R)
    r = np.array(r)
    k0 = np.linalg.norm(q / r, axis=-1)
    k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)


def capsula(P, a, b, ra, rb=None):
    a = np.array(a)
    b = np.array(b)
    rb = ra if rb is None else rb
    d = b - a
    h = np.clip(((P - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(P - a - h[..., None] * d, axis=-1) - (ra + (rb - ra) * h)


def cilindro(P, z0, z1, r0, r1, red=0.006, ex=1.0, cy=0.0):
    z = P[..., 2]
    h = np.clip((z - z0) / (z1 - z0), 0, 1)
    r = r0 + (r1 - r0) * h
    q = np.sqrt((P[..., 0] * ex) ** 2 + (P[..., 1] - cy) ** 2)
    dx = q - (r - red)
    dz = np.abs(z - (z0 + z1) / 2) - (abs(z1 - z0) / 2 - red)
    return np.minimum(np.maximum(dx, dz), 0) + np.sqrt(np.maximum(dx, 0) ** 2 + np.maximum(dz, 0) ** 2) - red


def une(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def quita(a, b, k):  # a menos b, con borde suave
    h = np.clip(0.5 - 0.5 * (a + b) / k, 0, 1)
    return a * (1 - h) - b * h + k * h * (1 - h)


def rot(ax, g):
    g = np.radians(g)
    c, s = np.cos(g), np.sin(g)
    return {
        'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]),
        'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]),
        'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]),
    }[ax]


def saca(f, lo, hi, paso):
    ej = [np.arange(l, h + paso, paso) for l, h in zip(lo, hi)]
    P = np.stack(np.meshgrid(*ej, indexing='ij'), -1)
    v = f(P)
    p, c, _, _ = measure.marching_cubes(v, 0, spacing=(paso,) * 3)
    return p + np.array(lo), c[:, ::-1]


def curva(puntos, n=60):
    """Los mismos puntos, unidos por una curva suave."""
    p = np.array(puntos, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p[:, :-1], axis=0), axis=1))]
    return CubicSpline(t, p)(np.linspace(0, t[-1], n))


def losa(P, puntos, cx=0.0):
    """Un acolchado que se enrolla: `puntos` = (y, z, medio ancho, grosor) a lo largo de su curva."""
    x, y, z = np.abs(P[..., 0] - cx), P[..., 1], P[..., 2]
    c = curva(puntos)
    d = np.full(P.shape[:-1], np.inf)
    for (y0, z0, w0, r0), (y1, z1, w1, r1) in zip(c, c[1:]):
        dy, dz = y1 - y0, z1 - z0
        h = np.clip(((y - y0) * dy + (z - z0) * dz) / (dy * dy + dz * dz), 0, 1)
        plano = np.hypot(y - y0 - h * dy, z - z0 - h * dz)
        d = np.minimum(d, np.hypot(np.maximum(x - (w0 + (w1 - w0) * h), 0), plano) - (r0 + (r1 - r0) * h))
    return d


def tubo(P, puntos):
    """`puntos` = (x, y, z, radio)."""
    c = curva(puntos, 40)
    return np.min([capsula(P, a[:3], b[:3], a[3], b[3]) for a, b in zip(c, c[1:])], axis=0)


def guante(P):  # x: pulgar, y: dorso(+)/palma(-), z: nudillos
    d = losa(P, [(0.006, 0.004, 0.012, 0.034), (0.010, 0.050, 0.015, 0.0375), (0.011, 0.092, 0.019, 0.0425), (-0.004, 0.1215, 0.0195, 0.0435), (-0.030, 0.1175, 0.019, 0.037), (-0.042, 0.090, 0.018, 0.0295), (-0.036, 0.064, 0.017, 0.0235)])
    d = une(d, elip(P, (0.000, -0.018, 0.034), (0.0410, 0.0270, 0.0400)), 0.016)  # base de la palma
    d = une(d, elip(P, (-0.030, -0.014, 0.048), (0.0200, 0.0270, 0.0420)), 0.014)  # canto de la mano
    d = une(d, tubo(P, [(0.032, -0.006, 0.020, 0.0185), (0.0555, -0.009, 0.056, 0.0205), (0.0640, -0.021, 0.090, 0.0215), (0.0580, -0.039, 0.117, 0.0190)]), 0.0045)  # pulgar
    return une(d, cilindro(P, -0.016, 0.026, 0.0415, 0.0420, 0.004, cy=0.002), 0.016)


def puno(P):
    d = cilindro(P, -0.086, 0.002, 0.0500, 0.0445, 0.005, ex=0.97, cy=0.002)
    return np.minimum(d, cilindro(P, -0.064, -0.018, 0.0523, 0.0492, 0.0022, ex=0.97, cy=0.002))  # la tira que cierra
