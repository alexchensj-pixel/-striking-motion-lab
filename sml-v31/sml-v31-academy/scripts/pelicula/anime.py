# anime.py alta|ancha [portada golpe ocho saludo bruma] : monta la película con las ilustraciones y los clips de originales/ y la deja en public/pelicula/v3
import sys, os, io, json, math, struct, subprocess, tempfile
import numpy as np, cv2
from PIL import Image, ImageFilter
from multiprocessing import Pool
AQUI = os.path.dirname(os.path.abspath(__file__)); ORI = AQUI + '/originales/'; PUB = AQUI + '/../../public/pelicula/'; SALE = PUB + 'v3/'
NEGRO = np.array([6, 7, 10], np.float32)
TAM = {'alta': (900, 1600), 'ancha': (1600, 900)}
suave = lambda x, a, b: (lambda k: k * k * (3 - 2 * k))(min(1., max(0., (x - a) / (b - a))))
abre = lambda r: np.asarray(Image.open(r).convert('RGB')).astype(np.float32)


def dibujos(clip, desde=0, hasta=999):  # el clip va a 30 por segundo, pero los dibujos cambian a 12: se queda uno de cada
    d = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-i', ORI + clip, '-vf', 'scale=in_color_matrix=bt709:in_range=tv,format=rgb24', d + '/%04d.png'], check=True)
    r = [f'{d}/{f}' for f in sorted(os.listdir(d))][desde:hasta]; peq = [np.asarray(Image.open(x).convert('L').resize((270, 480), Image.BOX)).astype(np.float32) for x in r]
    grupos = [[0]]
    for i in range(1, len(r)):
        if np.abs(peq[i] - peq[i - 1]).mean() < .8: grupos[-1].append(i)
        else: grupos.append([i])
    return [(r[g[-1]], desde + g[-1]) for g in grupos if len(g) > 1 or g[0] == len(r) - 1]


def rayos(w, h, cx, cy, fuerza, semilla, hueco=.34):  # líneas de velocidad hacia el centro
    az = np.random.default_rng(semilla); im = np.zeros((h * 2, w * 2), np.uint8); R = math.hypot(w, h) * 2
    for a in np.linspace(0, 2 * math.pi, 170, endpoint=False) + az.uniform(-.02, .02, 170):
        if az.random() > .35 + .5 * fuerza: continue
        r0 = h * 2 * (hueco + az.uniform(0, .5)); g = az.uniform(.0015, .0075) * (1 + fuerza)
        p = [(cx * 2 + math.cos(a) * r0, cy * 2 + math.sin(a) * r0), (cx * 2 + math.cos(a - g) * R, cy * 2 + math.sin(a - g) * R), (cx * 2 + math.cos(a + g) * R, cy * 2 + math.sin(a + g) * R)]
        cv2.fillPoly(im, [np.array(p, np.int32)], int(az.uniform(110, 255)), cv2.LINE_AA)
    return cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255 * fuerza


def carmin(a):  # el rojo de los clips salía algo tostado: lo iguala al de las ilustraciones
    r, g = a[..., 0], a[..., 1]; w = np.clip((r - 2.2 * g) / (.35 * r + 1), 0, 1); a = a.copy(); a[..., 2] += w * .09 * (r - g); a[..., 1] -= w * .03 * r; return a


def recorte(nombre, t):  # quién es él y quién el fondo, en ese dibujo (recorta.py)
    m = np.asarray(Image.open(f'{ORI}recortes/{nombre}-{t:03d}.webp').convert('L').resize((1080, 1920), Image.BICUBIC)).astype(np.float32) / 255; return np.clip(m * 2.2 - .9, 0, 1)


def mete(a, w, h, e, x, y, borde=cv2.BORDER_REPLICATE): return cv2.warpAffine(a, np.array([[e, 0, x], [0, e, y]], np.float32), (w, h), flags=cv2.INTER_AREA if e == 1 else cv2.INTER_CUBIC if e > 1 else cv2.INTER_LINEAR, borderMode=borde)


def coloca(a, w, h, ancho, x, y, pared=None, yo=None):  # la imagen vertical dentro de un cuadro más ancho: los lados siguen con el color de su pared y se apagan; él no se difumina
    e = ancho / a.shape[1]; b = mete(a, w, h, e, x, y)
    X = np.arange(w, dtype=np.float32); borde = np.zeros((h, w, 3), np.float32); m = ancho * .2; pared = a if pared is None else pared
    for lado, x0 in ((0, x), (1, x + ancho)):  # color medio de la pared en cada altura
        q = int(a.shape[1] * .035); c = pared[:, :q] if lado == 0 else pared[:, -q:]; c = cv2.GaussianBlur(c.mean(1, keepdims=True), (1, 0), sigmaX=.1, sigmaY=60)
        c = cv2.warpAffine(c, np.array([[1, 0, 0], [0, e, y]], np.float32), (1, h), borderMode=cv2.BORDER_REPLICATE).reshape(h, 1, 3)
        este = (X < x + ancho / 2 if lado == 0 else X >= x + ancho / 2)[None, :, None]; d = np.clip((x0 - X) if lado == 0 else (X - x0), 0, None) / w; k = np.exp(-(d / .2) ** 1.4)[None, :, None] * este
        borde += (NEGRO + (c - NEGRO) * .8) * k + NEGRO * (1 - k) * este
    t = np.clip(np.minimum((X - x) / m, (x + ancho - X) / m), 0, 1); t = np.repeat((t * t * (3 - 2 * t))[None, :], h, 0)
    if x > 0 and yo is not None: t = np.maximum(t, mete(yo, w, h, e, x, y, cv2.BORDER_CONSTANT))
    if x <= 0 and x + ancho >= w: return b, np.ones((h, w, 1), np.float32)
    return b * t[..., None] + borde * (1 - t[..., None]), t[..., None]


def escribe(a, w, h, calidad=78):
    i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if i.size != (w, h): i = i.resize((w, h), Image.LANCZOS)
    i = i.filter(ImageFilter.UnsharpMask(1.4, 55, 2)); s = io.BytesIO(); i.save(s, 'WEBP', quality=calidad, method=6, sharp_yuv=True); return s.getvalue()


def junta(nombre, hojas, w, h):  # 4 bytes (largo del índice) + índice + los WebP, de lo grueso a lo fino: la web empieza a moverse con los primeros
    lista = sorted(hojas, key=lambda i: (next(k for k, q in enumerate((8, 4, 2, 1)) if i % q == 0), i)); b = [hojas[i] for i in lista]
    ind = json.dumps({'w': w, 'h': h, 'n': len(hojas), 'i': lista, 'b': [len(x) for x in b]}, separators=(',', ':')).encode()
    os.makedirs(SALE, exist_ok=True); open(SALE + nombre + '.sml', 'wb').write(struct.pack('<I', len(ind)) + ind + b''.join(b)); print(nombre, len(hojas), sum(map(len, b)) // 1024, 'KB', flush=True)


def portada(a):
    a, forma = a; i = abre(ORI + 'portada.webp')
    if forma == 'ancha':  # entre las dos columnas de texto, y sin tubos encendidos detrás de las letras
        yo = recorte('portada', 0); i, _ = coloca(i, 1920, 1080, 800, 730, -30, None, yo); X = np.arange(1920); Y = np.arange(1080)
        k = np.maximum(np.clip((X - 1180) / 130, 0, 1)[None, :], np.clip((150 - Y) / 60, 0, 1)[:, None] * (X > 1000)[None, :]) * (1 - mete(yo, 1920, 1080, 800 / 1080, 730, -30, cv2.BORDER_CONSTANT)); i = i * (1 - k[..., None]) + np.minimum(i, [17, 22, 31]) * k[..., None]
    return 0, escribe(i, *((1080, 1920) if forma == 'alta' else (1920, 1080)), calidad=84)


def golpe(a):
    (k, n, ruta, t), forma, pared = a; i = carmin(abre(ruta)); w, h = TAM[forma]
    if forma == 'ancha':
        z = 830 + 870 * suave(t, 96, 152); cae = suave(t, 54, 80) * .17 + suave(t, 110, 152) * .06; cx, cy = .47, .29 + cae  # se acerca mientras llega el guante
        yo = recorte('golpe', t); x, y = w / 2 - cx * z, h * .42 - cy * z * 16 / 9; i, _ = coloca(i, w, h, z, x, y, abre(pared), yo)
        v = suave(t, 54, 66)
        if v: X = np.abs(np.arange(w) - w / 2) / z; yo = mete(yo, w, h, z / 1080, x, y, cv2.BORDER_CONSTANT)[..., None]; i = np.maximum(i, rayos(w, h, w / 2, h * .45, v, 40 + k, .5) * 235 * np.clip((X - .33) / .17, 0, 1)[None, :, None] * (1 - yo))
    return k, escribe(i, w, h)


def saludo(a):
    (k, n, ruta, t), forma, pared = a; i = carmin(abre(ruta)); w, h = TAM[forma]
    return k, escribe(coloca(i, w, h, 860, w / 2 - .46 * 860, -62, abre(pared), recorte('saludo', t))[0] if forma == 'ancha' else i, w, h)


N8 = 53
def ocho(a):  # una sola ilustración, por capas: se enciende el 8, él es una sombra, estalla la patada y llega el color
    k, forma = a; W, H = 1080, 1920; i = abre(ORI + 'ocho.webp'); m = np.asarray(Image.open(ORI + 'ocho-recorte.webp').convert('L')).astype(np.float32) / 255
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32); m = np.where((m > .5) & (Y < 1745), m, np.clip(m * 2 - .6, 0, 1) * (Y < 1745))
    fondo = cv2.inpaint(np.clip(i[::2, ::2], 0, 255).astype(np.uint8), (cv2.dilate(m[::2, ::2], np.ones((7, 7))) > .05).astype(np.uint8), 4, cv2.INPAINT_TELEA); fondo = cv2.resize(fondo, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    lejos = np.clip(cv2.GaussianBlur(cv2.dilate((m > .2).astype(np.float32), np.ones((13, 13))), (0, 0), 4) * 1.6, 0, 1)[..., None]; fondo = i * (1 - lejos) + fondo * lejos
    t = k; GOLPE = 23
    luz = [0, .55, .12, .0, .7, .25, .9, .6][t] if t < 8 else 1  # el tubo tarda en encenderse
    color = suave(t, GOLPE, GOLPE + 3); viene = suave(t, 6, GOLPE); queda = suave(t, GOLPE + 2, N8 - 1)
    zf = 1.03 + .04 * queda - .03 * viene; zp = (.97 + .03 * viene if t < GOLPE else 1 + .075 * math.exp(-(t - GOLPE) / 2.6)) + .035 * queda
    mueve = lambda a, z, cx, cy, dy=0: cv2.warpAffine(a, np.array([[z, 0, cx * (1 - z)], [0, z, cy * (1 - z) + dy]], np.float32), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    pie = (np.clip((Y - 1660) / 50, 0, 1) * np.exp(-((X - 390) / 130) ** 4))[..., None] * (1 - color); fondo = fondo * (1 - pie) + np.minimum(fondo.min(2, keepdims=True) * .5, 40) * pie  # su reflejo también es sombra
    f = mueve(fondo, zf, 540, 800) * (.05 + .95 * luz) * (1 - .25 * (t >= GOLPE) * math.exp(-(t - GOLPE) / 4))
    p = mueve(i, zp, 420, 1690); q = np.clip(mueve(m, zp, 420, 1690), 0, 1)[..., None]
    filo = np.clip(cv2.GaussianBlur(q[..., 0], (0, 0), 5) - .5, 0, .5)[..., None] * 2  # 0 en el borde, 1 dentro
    sombra = np.array([9, 10, 14], np.float32) + np.array([150, 170, 190], np.float32) * (1 - filo) ** 5 * luz * .7
    dentro = sombra * (1 - color) + p * color
    w, h = TAM[forma]; e, x0, y0 = (.82 * w / W, .09 * w, .085 * h) if forma == 'alta' else (545 / W, w / 2 - 272, -30)
    if t in (GOLPE, GOLPE + 1):  # el golpe: dos dibujos en blanco y negro, como en los combates de la tele
        v = t == GOLPE; l = cv2.GaussianBlur(p @ np.array([.3, .59, .11], np.float32), (0, 0), 1.2); dentro = np.repeat((np.clip((l - (182 if v else 58)) / 8, 0, 1) * 242 + 8)[..., None], 3, 2)
    f = coloca(f, w, h, e * W, x0, y0)[0]; suelo = np.clip((np.arange(h) - y0 - e * H * .93) / (e * H * .07), 0, 1)[:, None, None]; f = f * (1 - suelo) + NEGRO * suelo; dentro = mete(dentro, w, h, e, x0, y0); q = mete(q, w, h, e, x0, y0, cv2.BORDER_CONSTANT)[..., None]
    fx, fy = x0 + 800 * e, y0 + 560 * e; R = lambda fuerza, s, hueco: rayos(w, h, fx, fy, fuerza, s, hueco * (1 if forma == 'alta' else .85))
    if t == GOLPE: f = 250 - R(1, 7 + t, .1) * 245
    if t == GOLPE + 1: f = 8 + R(1, 7 + t, .1) * 245
    o = f * (1 - q) + dentro * q
    if GOLPE <= t < GOLPE + 9:  # el arco de la pierna
        ang0, ang1 = 78, -27; av = 1 if t > GOLPE else .8; arco = np.zeros((h, w), np.uint8); cx, cy = x0 + 430 * e, y0 + 690 * e
        for r, g, d in ((640, 50, 0), (555, 22, 7), (700, 14, -5), (495, 10, 12)):
            u = np.linspace(0, 1, 80); ang = np.radians(ang0 + d + (ang1 - ang0) * u * av); gr = g * np.sin(np.pi * u ** 1.9) * (1 - (t - GOLPE) / 9)
            p1 = np.stack([cx + np.cos(ang) * (r + gr) * e, cy + np.sin(ang) * (r + gr) * e], 1); p2 = np.stack([cx + np.cos(ang) * r * e, cy + np.sin(ang) * r * e], 1); cv2.fillPoly(arco, [np.concatenate([p1, p2[::-1]]).astype(np.int32)], 255, cv2.LINE_AA)
        arco = cv2.GaussianBlur(arco, (0, 0), 1.1).astype(np.float32)[..., None] / 255 * (1 - (t - GOLPE) / 9)
        o = o + ((np.array([235, 242, 250], np.float32) if t != GOLPE else np.array([200, 16, 30], np.float32)) - o) * arco * (1 - q * .9)
    if GOLPE + 1 < t < GOLPE + 12: o = np.maximum(o, R(1 - (t - GOLPE - 1) / 11, 60 + t, .32) * 225 * (1 - q))
    return k, escribe(o, w, h)


def bruma(a):  # el pasillo de siempre, en gris frío
    k, d, forma = a; i = np.asarray(Image.open(io.BytesIO(d)).convert('RGB')).astype(np.float32); l = (i * [.3, .5, .2]).sum(2, keepdims=True)
    l = np.minimum(l, 42 + (l - 42) * .28)  # los tubos, tenues: que no tachen los titulares
    s = io.BytesIO(); Image.fromarray(np.clip(l * [.9, .99, 1.12], 0, 255).astype(np.uint8)).save(s, 'WEBP', quality=60, method=6); return k, s.getvalue()


if __name__ == '__main__':
    forma = sys.argv[1]; que = sys.argv[2:] or ['portada', 'golpe', 'ocho', 'saludo', 'bruma']; w, h = TAM[forma]
    cv2.setNumThreads(1)
    with Pool(4) as P:
        for x in que:
            if x == 'portada':
                _, b = portada((0, forma)); junta(f'{forma}-portada', {0: b}, *((1080, 1920) if forma == 'alta' else (1920, 1080))); open(f'{SALE}{forma}-cartel.webp', 'wb').write(b)
            elif x == 'golpe': L = dibujos('golpe.mp4', 30); junta(f'{forma}-golpe', dict(P.imap_unordered(golpe, [((k, len(L), r, t), forma, L[0][0]) for k, (r, t) in enumerate(L)])), w, h)
            elif x == 'saludo': L = dibujos('saludo.mp4', 40, 105); junta(f'{forma}-saludo', dict(P.imap_unordered(saludo, [((k, len(L), r, t), forma, L[0][0]) for k, (r, t) in enumerate(L)])), w, h)
            elif x == 'ocho': junta(f'{forma}-ocho', dict(P.imap_unordered(ocho, [(k, forma) for k in range(N8)])), w, h)
            elif x == 'bruma':
                v = ORI + f'{forma}-bruma.sml'; d = open(v, 'rb').read(); n = struct.unpack('<I', d[:4])[0]; ind = json.loads(d[4:4 + n]); p = 4 + n; L = []
                for i, b in zip(ind['i'], ind['b']): L.append((i, d[p:p + b], forma)); p += b
                junta(f'{forma}-bruma', dict(P.imap_unordered(bruma, L)), ind['w'], ind['h'])
