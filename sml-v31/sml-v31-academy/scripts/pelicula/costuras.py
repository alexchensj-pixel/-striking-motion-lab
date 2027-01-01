# costuras.py : el relieve de las costuras del guante: un valle blando con el hilo dentro y el cuero fruncido a los lados
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
W, H = 4096, 2048  # el ancho da la vuelta al guante (unos 28 cm); el alto, del puño a los nudillos (21 cm)
MM = W / 280
r = np.random.default_rng(7)
t = np.linspace(0, 1, 500)


def ondula(n, amp, semilla):
    """Una línea a mano: no va recta del todo."""
    q = np.random.default_rng(semilla).normal(0, 1, n)
    q = gaussian_filter(q, n / 14)
    return q / max(abs(q).max(), 1e-6) * amp


L = []
for k, (u0, s) in enumerate(((0.5 - 0.205, 1), (0.5 + 0.205, -1))):  # una a cada canto, del puño a los nudillos, donde se pierde en el acolchado
    L.append(np.stack([(u0 + s * 0.030 * np.sin(t * 3.1) + ondula(500, 0.0035, k)) * W, H * (1 - (0.165 + 0.80 * t))], 1))
L.append(np.stack([W * t, H * (1 - 0.165) + ondula(500, 5, 9)], 1))  # la del puño, alrededor
linea = Image.new('L', (W, H), 255)
d = ImageDraw.Draw(linea)
for p in L:
    d.line([tuple(x) for x in p], fill=0, width=3, joint='curve')
dist = distance_transform_edt(np.asarray(linea) > 127).astype(np.float32) / MM  # milímetros a la costura
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
fin = np.clip((yy / H - 0.13) / 0.16, 0, 1)  # arriba, las de los cantos se apagan
valle = np.exp(-(dist / 2.1) ** 2) * 0.62 + np.exp(-(dist / 0.55) ** 2) * 0.38
# fruncido: arruguitas que salen de la costura y se pierden a los 9 mm
n = gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), (1.1 * MM, 5 * MM))
n2 = gaussian_filter(r.normal(0, 1, (H, W)).astype(np.float32), (4 * MM, 1.1 * MM))
n, n2 = n / n.std(), n2 / n2.std()
puno = np.abs(yy / H - (1 - 0.165)) * 210 < 14  # junto al puño salen hacia arriba; en los cantos, hacia los lados
fr = np.where(puno, n2, n) * np.exp(-np.maximum(dist - 1.2, 0) / 4.5) * np.clip(dist / 1.5, 0, 1)
alto = (-1.0 * valle + 0.20 * fr) * fin
alto = gaussian_filter(alto, 1.2)
Image.fromarray(((np.clip(alto / 2.6 + 0.5, 0, 1)) * 65535).astype('uint16')).save('costura-alto.png')
# hilo: puntadas cortas a un lado del surco, hundidas
hilo = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(hilo)
for p in L:
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    tg = np.gradient(p, axis=0)
    tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-6)
    q = p + np.stack([-tg[:, 1], tg[:, 0]], 1) * 2.0 * MM
    for k in np.arange(0, s[-1], 3.3 * MM):
        a, b = [tuple(np.interp(k + z, s, q[:, c]) for c in (0, 1)) for z in (0, 2.3 * MM)]
        d.line([a, b], fill=255, width=round(0.55 * MM))
h = gaussian_filter(np.asarray(hilo, np.float32) * fin, 1.0)
Image.fromarray(np.clip(h, 0, 255).astype('uint8')).save('costura-hilo2.png')
print('costuras', alto.min().round(2), alto.max().round(2))
