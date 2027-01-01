# mascaras.py : de las texturas de MB-Lab, dónde hay pelo (cabeza rapada) y cejas, el color de la piel y el relieve del músculo
import numpy as np, os, sys
from PIL import Image
from scipy.ndimage import gaussian_filter, label
import forma
T = forma.D + 'textures/'
lee = lambda n: np.asarray(Image.open(T + n + '.png').convert('RGB'), np.float32) / 255
lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
srgb = lambda x: np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - 0.055)
sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
a, l, f = lee('human_male_albedo'), lee('hum_m_latino_albedo'), lee('hum_m_afro_albedo')
H, W = a.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
# pelo: la base lo lleva pintado en gris azulado; la piel de alrededor es mucho más roja
rb = gaussian_filter(a[..., 0] - a[..., 2], 5)
pelo = sm(-rb, -0.375, -0.315)
X, Y = xx / W, yy / H
nuca = ((X < 0.19) | (X > 0.81)) & (Y > 0.02) & (Y < 0.315)
frente = (abs(X - 0.5) < 0.20) & (Y > 0.700) & (Y < 0.835)
pelo = np.where((nuca | frente) & ~((abs(X - 0.5) < 0.118) & (Y > 0.752)), pelo, 0)
for cx in (0.2955, 0.7045):  # los ojos del atlas no son pelo
    pelo[np.hypot(X - cx, Y - 0.8035) < 0.045] = 0
# el borde, degradado y sin regla: se abre en las sienes y la nuca, y el azar lo rompe
suave_ = gaussian_filter(pelo, 15)
rnd = np.random.default_rng(3)
roto = sum(gaussian_filter(rnd.normal(0, 1, (H, W)).astype(np.float32), e) * e * p for e, p in ((3, 1.0), (7, 0.8), (16, 0.6)))
pelo = np.clip(sm(suave_ + 0.10 * roto / roto.std() * (4 * suave_ * (1 - suave_)), 0.30, 0.95), 0, 1)
isla = nuca  # las dos mitades de atrás se tocan con la frente en el borde de la plantilla: ahí no hay degradado
pelo = np.where(isla & (Y < 0.20) & (abs(X - 0.5) < 0.325), np.maximum(pelo, suave_ > 0.05), pelo)
Image.fromarray((pelo * 255).astype('uint8')).save('mascara-pelo.png')
# cejas: los trazos oscuros sobre la piel de alrededor
g = l.mean(-1)
ceja = np.clip((gaussian_filter(g, 26) - gaussian_filter(g, 1.2)) * 9, 0, 1)
zona = (Y - 0.795 < 0.020 - 0.0 * X) & (Y > 0.790) & (abs(abs(xx / W - 0.5) - 0.066) < 0.048)
ceja = gaussian_filter(np.where(zona, ceja, 0), 1.6)
trozo, _ = label(gaussian_filter(ceja, 5) > 0.10)  # solo los dos trazos grandes: fuera las pecas del entrecejo y la frente
tam = np.bincount(trozo.ravel())
tam[0] = 0
ceja = np.where(np.isin(trozo, np.argsort(tam)[-2:]), ceja, 0)
Image.fromarray((np.clip(ceja * 1.3, 0, 1) * 255).astype('uint8')).save('mascara-ceja.png')
# piel: morena, entre la latina y la afro, sin el rojo de plástico
k = float(os.environ.get('TONO', 0.42))
p = lin(l) * (1 - k) + lin(f) * k
m = p.mean(-1, keepdims=True)
p = m + (p - m) * 0.86
Image.fromarray((np.clip(srgb(p), 0, 1) * 255 + 0.5).astype('uint8')).save('piel.png')
print('piel media', (srgb(p)[700:900, 700:1300].mean((0, 1)) * 255).round(), 'pelo', pelo.mean().round(4), 'ceja', ceja.mean().round(5))
# relieve del músculo: el detalle fijo más el del tono (los canales de MB-Lab: detalle, edad, tono, grasa)
r = np.asarray(Image.open(T + 'human_male_displacement.png'), np.float32) / 255
t = float(os.environ.get('FIBRA', 0.9))
h = r[..., 0] + t * (r[..., 2] - 0.5)
h = np.clip(h, 0, 1)
Image.fromarray((h * 65535).astype('uint16')).save('relieve.png')
print('relieve', h.min().round(3), h.max().round(3), np.median(h).round(3))
