# revela.py : del negativo (EXR) a la imagen: niebla con fondo, resplandor de las luces, óptica, color y grano
import sys, numpy as np, OpenEXR
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image


def capas(ruta):
    f = OpenEXR.File(ruta, separate_channels=True)
    c = f.channels()
    k = {n.split('.')[-2] + '.' + n.split('.')[-1] if '.' in n else n: n for n in c}
    g = lambda n: np.asarray(c[k[n]].pixels, np.float32)
    im = np.stack([g('Combined.' + x) for x in 'RGB'], -1)
    import os
    n = ruta + '_Mist.exr'
    return im, (np.asarray(OpenEXR.File(n, separate_channels=True).channels()['R'].pixels, np.float32) if os.path.exists(n) else np.zeros(im.shape[:2], np.float32))


def fbm(h, w, escala, semilla, oct=5, mueve=0.0):
    r = np.random.default_rng(semilla)
    o = np.zeros((h, w), np.float32)
    amp = 1.0
    for i in range(oct):
        n = max(2, int(escala * 2**i))
        g = r.random((n + 3, n + 3)).astype(np.float32)
        yy = np.linspace(0, n, h) * 1.0
        xx = (np.linspace(0, n * w / h, w) + mueve * (1 + i * 0.35)) % n
        Y, X = np.meshgrid(yy, xx, indexing='ij')
        o += amp * map_coordinates(g, [Y, X], order=3, mode='wrap')
        amp *= 0.5
    o -= o.min()
    return o / o.max()


def agx_ish(x):
    """Curva de cine: hombro suave en las luces y negros con cuerpo."""
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)


def une_aire(ruta, im, mi, cuanto=1.0, densidad=0.014):
    """Suma la niebla (pequeña) respetando los bordes: se agranda guiada por la distancia."""
    c = OpenEXR.File(ruta + '_Aire.exr', separate_channels=True).channels()
    k = {n.split('.')[-1]: n for n in c}
    a = np.stack([np.asarray(c[k[x]].pixels, np.float32) for x in 'RGB'], -1)
    h, w = im.shape[:2]
    yy, xx = np.meshgrid(np.linspace(0, a.shape[0] - 1, h), np.linspace(0, a.shape[1] - 1, w), indexing='ij')
    a = np.stack([map_coordinates(gaussian_filter(a[..., i], 0.7), [yy, xx], order=1, mode='nearest') for i in range(3)], -1)
    d = 3 + np.clip(mi, 0, 1) * 42
    return im * np.exp(-densidad * d)[..., None] + a * cuanto


def revela(im, niebla, expo=1.0, humo=0.055, color_humo=(0.62, 0.78, 1.0), halo=0.10, grano=0.012, semilla=3, mueve=0.0, vin=0.35, sat=1.0, contraste=1.0, naranja=0.075):
    h, w = im.shape[:2]
    x = np.maximum(im, 0) * expo
    x[..., 1] += naranja * np.maximum(x[..., 0] - x[..., 1], 0)  # los rojos, hacia el naranja S/ML
    k = np.clip(niebla, 0, 1)[..., None]
    nube = 0.45 + 1.1 * fbm(h, w, 2.2, semilla, 5, mueve)[..., None]
    x = x * (1 - 0.35 * k) + k * nube * humo * np.array(color_humo, np.float32)
    # resplandor: las luces se derraman en la niebla
    luz_ = np.maximum(x - 0.55, 0)
    luz_ = luz_ / (1 + luz_ * 0.25)
    b = sum(p * np.stack([gaussian_filter(luz_[..., c], h * s_) for c in range(3)], -1) for s_, p in ((0.004, 0.30), (0.014, 0.28), (0.045, 0.28), (0.12, 0.34)))
    x = x + halo * b * 4
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.hypot((xx / w - 0.5) * 1.0, (yy / h - 0.5) * 1.15)
    x *= (1 - vin * np.clip((r - 0.25) / 0.5, 0, 1) ** 1.6)[..., None]
    g = x.mean(-1, keepdims=True)
    x = np.maximum(g + (x - g) * sat, 0)
    x = agx_ish(x * 0.9)
    x = np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-8) ** (1 / 2.4) - 0.055)
    if contraste != 1:
        x = np.clip((x - 0.35) * contraste + 0.35, 0, 1)
    rr = np.random.default_rng(semilla + 99)
    gr = gaussian_filter(rr.normal(0, 1, (h, w)).astype(np.float32), 0.6 * h / 1560 + 0.25)
    x = x + (gr * grano * (0.5 + 1.2 * (1 - x.mean(-1))))[..., None]
    return np.clip(x, 0, 1)


if __name__ == '__main__':
    import ast
    k = {a.split('=')[0]: ast.literal_eval(a.split('=')[1]) for a in sys.argv[3:]}
    im, mi = capas(sys.argv[1])
    print('luz media', im.mean().round(4), 'max', im.max().round(1), 'niebla', mi.min().round(2), mi.max().round(2))
    im = une_aire(sys.argv[1], im, mi, k.pop('aire', 1.0))
    Image.fromarray((revela(im, mi, **k) * 255 + 0.5).astype(np.uint8)).save(sys.argv[2], quality=94)
