# sdf.py : modelar por volúmenes que se funden (cabeza y guantes)
import numpy as np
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


def cabeza(P):
    d = elip(P, (0, 0.014, 0.036), (0.0775, 0.0985, 0.093))
    d = une(d, elip(P, (0, -0.012, -0.022), (0.0665, 0.083, 0.088)), 0.05)
    d = une(d, elip(P, (0, -0.030, -0.066), (0.050, 0.060, 0.056)), 0.045)
    d = une(d, elip(P, (0, -0.070, -0.098), (0.024, 0.018, 0.018)), 0.040)  # barbilla
    d = une(d, capsula(P, (0, -0.088, 0.016), (0, -0.0945, -0.026), 0.0060, 0.0095), 0.036)  # nariz insinuada
    for s in (1, -1):
        d = quita(d, elip(P, (s * 0.034, -0.112, 0.010), (0.024, 0.015, 0.014)), 0.034)  # cuencas insinuadas
    return d


def guante(P):  # x: pulgar, y: dorso(+)/palma(-), z: nudillos
    d = elip(P, (0, 0.006, 0.104), (0.0605, 0.0470, 0.0600))
    d = une(d, elip(P, (0, -0.006, 0.128), (0.0575, 0.0500, 0.0430), rot('x', -14)), 0.03)
    d = une(d, elip(P, (0, -0.036, 0.104), (0.0530, 0.0310, 0.0440)), 0.022)
    d = une(d, elip(P, (-0.002, 0.006, 0.052), (0.0480, 0.0390, 0.0520)), 0.035)
    d = une(d, elip(P, (0.004, -0.012, 0.040), (0.0440, 0.0360, 0.0400)), 0.03)
    pul = capsula(P, (0.046, -0.006, 0.040), (0.0665, -0.014, 0.078), 0.0175, 0.0205)
    pul = une(pul, capsula(P, (0.0665, -0.014, 0.078), (0.0600, -0.034, 0.112), 0.0205, 0.0195), 0.012)
    d = une(d, pul, 0.0065)
    d = une(d, cilindro(P, -0.012, 0.036, 0.0425, 0.0430, 0.004), 0.02)
    return d


def puno(P):
    return cilindro(P, -0.082, 0.004, 0.0500, 0.0440, 0.005)
