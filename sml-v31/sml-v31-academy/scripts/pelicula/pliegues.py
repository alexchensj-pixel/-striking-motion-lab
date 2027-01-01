# pliegues.py : el relieve de la tela del pantalón (frunces de la goma, caída, dobladillo, cintas y bordado) y de la cinturilla elástica
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, distance_transform_edt, map_coordinates
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import dibujos as D

r = np.random.default_rng(11)
sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
guarda = lambda n, a, tope: Image.fromarray((np.clip(a / (2 * tope) + 0.5, 0, 1) * 65535).astype('uint16')).save(n)


def vueltas(n, sigma):
    """Ruido en una vuelta, sin costura al cerrar."""
    a = gaussian_filter1d(r.normal(0, 1, n), sigma, mode='wrap')
    return a / a.std()


# ------------------------------------------------------------ pantalón: dos piernas, una al lado de la otra; arriba la goma, abajo el borde. En milímetros
W, H = 4096, 1118
mmx, mmy = W / 1320, H / 360  # píxeles por milímetro
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
baja = yy / mmy  # milímetros desde la goma
sube = 360 - baja  # desde el borde
alto = np.zeros((H, W), np.float32)
cae = np.zeros((H, W), np.float32)  # la tela que cuelga: esta mueve el pantalón de verdad, no solo el brillo
for p in range(2):
    a, b = p * W // 2, (p + 1) * W // 2
    n = b - a
    X = np.arange(n)
    vaiven = gaussian_filter(r.normal(0, 1, (H, n)), (60 * mmy, 14 * mmx), mode=('nearest', 'wrap'))
    vaiven = vaiven / vaiven.std() * 2.6 * mmx * np.clip(baja[:, a:b] / 90, 0, 1.4)
    cx = (X[None] + vaiven) % n
    lee = lambda f: f[np.clip(cx.astype(int), 0, n - 1)]
    largo = 62 + 34 * np.clip(vueltas(n, 7 * mmx), -1.4, 1.8)  # cada frunce muere a su altura
    frunce = lee(vueltas(n, 2.3 * mmx)) * 0.95 + lee(vueltas(n, 4.6 * mmx)) * 0.75
    alto[:, a:b] += frunce * np.exp(-(baja[:, a:b] / np.maximum(lee(largo), 16)) ** 1.5) * sm(baja[:, a:b], -4, 6)
    caida = lee(vueltas(n, 11 * mmx)) * 0.55 + lee(vueltas(n, 20 * mmx)) * 0.9
    cae[:, a:b] = np.clip(caida + 1.1, 0, 3.4) * sm(baja[:, a:b], 30, 300) * 3.0
# arrugas sueltas, en diagonal, como de llevarlo puesto
for ang, amp in ((0.5, 0.34), (-0.6, 0.34), (0.1, 0.22)):
    c, s = np.cos(ang), np.sin(ang)
    g = gaussian_filter(r.normal(0, 1, (H // 3 + 1, W // 3 + 1)), (2.0 * mmy / 3, 8.0 * mmx / 3), mode=('nearest', 'wrap'))
    g = g / g.std()
    k = map_coordinates(g, [((-xx * s + yy * c) / 3) % (H // 3), ((xx * c + yy * s) / 3) % (W // 3)], order=1)
    zona = gaussian_filter(r.normal(0, 1, (H // 8 + 1, W // 8 + 1)), 3.5 * mmy, mode='wrap')
    zona = sm(np.kron(zona / zona.std(), np.ones((8, 8)))[:H, :W], 0.1, 1.3)
    alto += amp * (1 - np.abs(k)) * zona
Image.fromarray((np.clip(gaussian_filter(cae, 2, mode=('nearest', 'wrap')) / 12, 0, 1) * 65535).astype('uint16')).save('caida-pantalon.png')
alto = gaussian_filter(alto, 1.0, mode=('nearest', 'wrap'))
# dobladillo: la tela doblada y su pespunte
puntada = lambda x, paso=2.6, hueco=0.28: ((x / mmx / paso) % 1 > hueco)
alto += 0.55 * sm(-sube, -13.6, -12.8)
alto -= 0.55 * np.exp(-((sube - 11.4) / 0.55) ** 2) * (0.45 + 0.55 * puntada(xx))
fr = gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), (9 * mmy, 1.5 * mmx), mode=('nearest', 'wrap'))
alto += 0.34 * fr / fr.std() * np.exp(-((sube - 9) / 9) ** 2)  # fruncido del pespunte
# las cintas del lado y el bordado van encima
im = np.asarray(Image.fromarray(np.asarray(D.pantalon(2048))).resize((W, H), Image.LANCZOS)).astype(np.float32)
nar = np.array(D.NARANJA, np.float32)
encima = gaussian_filter((np.abs(im - nar).sum(2) > 120).astype(np.float32), 1.3) * (sube > 15)
borde = distance_transform_edt(encima < 0.5) + distance_transform_edt(encima > 0.5)
alto += 0.55 * sm(encima, 0.3, 0.7) - 0.45 * np.exp(-((borde / mmx - 1.3) / 0.45) ** 2) * (encima > 0.5) * (0.4 + 0.6 * puntada(yy * mmx / mmy))
logo = (sube > 30) * (sube < 130) * encima  # hilo de bordar, en franjas finas
alto += 0.10 * np.sin((xx * 0.8 + yy * 0.6) / mmx * 2 * np.pi / 0.9) * logo
guarda('pliegue-pantalon.png', alto, 6.0)

# ------------------------------------------------------------ cinturilla: goma ancha con sus carreras de costura
W, H = 4096, 400
mmx, mmy = W / 900, H / 76
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
fila = yy / H * 6
canal = np.abs(fila - np.round(fila)) * H / 6 / mmy  # milímetros a la costura más cercana
banda = np.zeros((H, W), np.float32)
for k in range(6):
    f = vueltas(W, 1.5 * mmx) * 0.55 + vueltas(W, 3.2 * mmx) * 0.45
    banda[(fila >= k) & (fila < k + 1)] = np.tile(f, (H, 1))[(fila >= k) & (fila < k + 1)]
banda = gaussian_filter(banda, (1.6 * mmy, 0.3 * mmx), mode=('nearest', 'wrap'))
alto = 0.55 * banda * (0.35 + 0.65 * sm(canal, 0.2, 3.5)) + 0.75 * sm(canal, 0, 3.2)
alto -= 0.35 * np.exp(-(canal / 0.5) ** 2) * ((xx / mmx / 2.4) % 1 > 0.3)
im = np.asarray(D.cinta(2048).resize((W, H), Image.LANCZOS)).astype(np.float32).max(2)
parche = np.zeros(W)
for c in (0.25, 0.75):  # el parche del logo, liso
    x = np.nonzero(im[H // 2 - 60 : H // 2 + 60, int((c - 0.12) * W) : int((c + 0.12) * W)].max(0) > 120)[0] + int((c - 0.12) * W)
    parche[max(0, x.min() - int(5 * mmx)) : x.max() + int(5 * mmx)] = 1
parche = gaussian_filter1d(parche, 0.5 * mmx)[None]
alto = alto * (1 - parche) + parche * (0.75 + 0.5 * sm(gaussian_filter(im, 1.2), 60, 170))
alto -= 0.5 * np.exp(-((gaussian_filter1d(parche[0], 1.0) - 0.5) / 0.16) ** 2)[None]
guarda('pliegue-cinta.png', alto, 3.0)
print('pliegues', alto.min().round(2), alto.max().round(2))
