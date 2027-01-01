# empaqueta.py <carpeta de negativos> <salida.sml> <ancho> <alto> <calidad> [expo=.9 ...]
# Revela cada negativo, lo comprime en WebP y junta la toma en un solo archivo, de lo grueso a lo fino:
# 4 bytes (largo del índice) + índice JSON {w,h,n,i:[fotograma…],b:[bytes…],a:[ancla de cada fotograma: rueda.py]} + los WebP seguidos. Así la web puede empezar a moverse con los primeros.
import sys, os, io, json, ast, struct, hashlib
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, zoom
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../muneco']
import revela as R


def reduce(a, k):
    h, w = a.shape[0] // k * k, a.shape[1] // k * k
    return a[:h, :w].reshape(h // k, k, w // k, k, -1).mean((1, 3))


def resplandor(x, h):
    """El mismo de revela.py, pero los halos grandes se calculan en pequeño."""
    luz = np.maximum(x - 0.55, 0)
    luz = luz / (1 + luz * 0.25)
    b = np.zeros_like(x)
    for s, p, k in ((0.004, 0.30, 1), (0.014, 0.28, 2), (0.045, 0.28, 8), (0.12, 0.34, 16)):
        m = reduce(luz, k) if k > 1 else luz
        g = np.stack([gaussian_filter(m[..., c], h * s / k) for c in range(3)], -1)
        if k > 1:
            g = np.asarray(Image.fromarray((g[..., 0]).astype(np.float32)).resize((x.shape[1], x.shape[0]), Image.BICUBIC))[..., None] if g.shape[-1] == 1 else np.stack([np.asarray(Image.fromarray(g[..., c].astype(np.float32)).resize((x.shape[1], x.shape[0]), Image.BICUBIC)) for c in range(3)], -1)
        b += p * g
    return b


def funde_charco(x, desde, cuanto=0.8, alto=0.05, ancho=0.03):
    """El reflejo del techo en el suelo mojado, fundido de arriba abajo: a rayas, detrás de un texto, parece un código de barras. desde: a qué altura empieza el suelo."""
    h, w = x.shape[:2]
    y = np.arange(h)[:, None] / h
    suave = lambda v, a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
    g = x * (suave(x[..., 2] / np.maximum(x[..., 0], 1e-5), 0.35, 0.8) * suave(y, desde, desde + 0.012))[..., None]  # lo que no es naranja
    b = np.stack([gaussian_filter(g[..., c], (h * alto, w * ancho)) for c in range(3)], -1)
    return x - g + b * cuanto * suave(y, desde, desde + 0.055)[..., None]


def revela(im, expo=0.9, halo=0.10, vin=0.35, sat=1.0, contraste=1.0, naranja=0.075, calma=0.0, charco=0):
    h, w = im.shape[:2]
    x = np.maximum(im, 0) * expo
    if charco:
        x = funde_charco(x, charco)
    x[..., 1] += naranja * np.maximum(x[..., 0] - x[..., 1], 0)
    x = x + halo * 4 * resplandor(x, h)
    if calma:  # las luces, más bajas que el resto: para leer encima
        l = x.max(-1, keepdims=True)
        x = x / (1 + calma * l)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.hypot((xx / w - 0.5), (yy / h - 0.5) * 1.15)
    x *= (1 - vin * np.clip((r - 0.25) / 0.5, 0, 1) ** 1.6)[..., None]
    g = x.mean(-1, keepdims=True)
    x = np.maximum(g + (x - g) * sat, 0)
    x = R.agx_ish(x * 0.9)
    x = np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-8) ** (1 / 2.4) - 0.055)
    if contraste != 1:
        x = np.clip((x - 0.35) * contraste + 0.35, 0, 1)
    return np.clip(x, 0, 1)


def orden(indices):
    """Primero uno de cada ocho, luego se rellenan los huecos."""
    fuera, puestos = [], set()
    for paso in (8, 4, 2, 1):
        for i in indices:
            if i % paso == 0 and i not in puestos:
                puestos.add(i)
                fuera.append(i)
    return fuera


if __name__ == '__main__':
    carpeta, salida, w, h, q = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    k = {a.split('=')[0]: ast.literal_eval(a.split('=')[1]) for a in sys.argv[6:]}
    n = k.pop('n', None)
    afila = k.pop('afila', 45)
    medios = k.pop('medios', None)  # calidad de los fotogramas impares, si va aparte: nunca se ven quietos
    niebla = k.pop('niebla', 1.0)  # cuánta se suma: con toda, los negros se vuelven grises
    cartel = k.pop('cartel', None)  # calidad de la foto fija, que es el primer fotograma: va en el HTML y es lo primero que se ve
    marca = hashlib.md5(json.dumps([w, h, q, afila, k] + ([medios] if medios else []) + ([niebla] if niebla != 1 else []), sort_keys=True).encode()).hexdigest()[:8]
    temp = f'{carpeta}/webp-{marca}'
    os.makedirs(temp, exist_ok=True)
    hay = sorted(int(f[:4]) for f in os.listdir(carpeta) if f.endswith('.exr_Aire.exr'))
    hay = [i for i in hay if i < (n or 9999)]
    anclas = json.load(open(f'{carpeta}/ancla.json'))[:n] if os.path.exists(f'{carpeta}/ancla.json') else None
    for i in hay:
        d = f'{temp}/{i:04d}.webp'
        o = f'{os.path.abspath(carpeta)}/{i:04d}.exr'
        if os.path.exists(d) and os.path.getmtime(d) > os.path.getmtime(o + '_Aire.exr') and not (cartel and i == hay[0]):
            continue
        im, mi = R.capas(o)
        x = R.une_aire(o, im, mi, cuanto=niebla)
        p = Image.fromarray((revela(x, **k) * 255 + 0.5).astype(np.uint8))
        if p.size != (w, h):
            p = p.resize((w, h), Image.LANCZOS)
        if afila:
            p = p.filter(ImageFilter.UnsharpMask(1.1, afila, 2))
        p.save(d, 'WEBP', quality=medios if medios and i % 2 else q, method=6)
        if cartel and i == hay[0]:
            p.save(salida.rsplit('-', 1)[0] + '-cartel.webp', 'WEBP', quality=cartel, method=6)
    lista = orden(hay)
    b = [open(f'{temp}/{i:04d}.webp', 'rb').read() for i in lista]
    ancla = {'a': anclas} if anclas else {}
    ind = json.dumps({'w': w, 'h': h, 'n': n or (max(hay) + 1), 'i': lista, 'b': [len(x) for x in b], **ancla}, separators=(',', ':')).encode()
    os.makedirs(os.path.dirname(salida) or '.', exist_ok=True)
    with open(salida, 'wb') as f:
        f.write(struct.pack('<I', len(ind)) + ind + b''.join(b))
    print(salida, len(hay), 'fotogramas', round(os.path.getsize(salida) / 1024), 'KB, media', round(sum(map(len, b)) / len(b) / 1024, 1), 'KB')
