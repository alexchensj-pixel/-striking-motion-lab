# une.py tecnica carpeta salida : junta «mal» y «bien», marca dónde mirar y saca salida.mp4 y salida.webp.
# El vídeo empieza y acaba en el momento clave: la portada es su primer fotograma y al repetirse no se nota el corte.
import json, os, shutil, subprocess, sys
from multiprocessing import Pool
from PIL import Image, ImageDraw
import tecnicas

n, carpeta, salida = sys.argv[1:4]
X = tecnicas.TECNICAS[n]
LADOS = ('mal', 'bien')
DATOS = {l: json.load(open(f'{carpeta}/{n}/{l}/datos.json')) for l in LADOS}
N = len(DATOS['mal']['rep'])
FPS = DATOS['mal']['fps']
CLAVE = round(DATOS['mal']['clave'] * FPS)
COLOR = dict(mal=(255, 72, 88), bien=(87, 201, 138))
FINO = 4  # el aro se dibuja a 4 veces su tamaño y se reduce: bordes limpios


def suave(x):
    x = max(0, min(1, x))
    return x * x * (3 - 2 * x)


def aro(im, punto, radio, color, fuerza):
    w, h = im.size
    r = radio * h
    x, y = punto[0] * w, (1 - punto[1]) * h
    m = int(r * 1.5 + 10)
    capa = Image.new('RGBA', (2 * m * FINO, 2 * m * FINO), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    g = max(2.2, h * 0.0052)
    for grueso, alfa in ((g * 2.6, 60), (g, 255)):
        a, b = (m - r - grueso / 2) * FINO, (m + r + grueso / 2) * FINO
        d.ellipse([a, a, b, b], outline=color + (int(alfa * fuerza),), width=int(grueso * FINO))
    capa = capa.resize((2 * m, 2 * m), Image.LANCZOS)
    im.paste(capa, (round(x - m), round(y - m)), capa)


def traza(im, puntos, color, fuerza):  # el camino que ha hecho una parte, con la punta en la última posición
    w, h = im.size
    q = [(x * w * FINO, (1 - y) * h * FINO) for x, y in puntos]
    capa = Image.new('RGBA', (w * FINO, h * FINO), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    g = max(2.2, h * 0.0052) * FINO
    for grueso, alfa in ((g * 2.6, 60), (g, 255)):
        d.line(q, fill=color + (int(alfa * fuerza),), width=int(grueso), joint='curve')
        for x, y in (q[0], q[-1]):
            d.ellipse([x - grueso / 2, y - grueso / 2, x + grueso / 2, y + grueso / 2], fill=color + (int(alfa * fuerza),))
    capa = capa.resize((w, h), Image.LANCZOS)
    im.paste(capa, (0, 0), capa)


def cuadro(i, fijo=False):
    mitades = []
    t = i / FPS
    t0, t1 = X['foco']
    for l in LADOS:
        d = DATOS[l]
        im = Image.open(f'{carpeta}/{n}/{l}/{d["rep"][i]:04d}.png').convert('RGB')
        if 'traza' in X:
            parte, a, b = X['traza']
            va = [q[parte] for q in d['puntos'][round(a * FPS) : round(min(t, b) * FPS) + 1]]
            k = 1 if fijo else 1 - suave((t - t1) / 0.22)
            if len(va) > 1 and k > 0.01:
                traza(im, va, COLOR[l], k)
        k = 1 if fijo else suave((t - t0) / 0.16) * (1 - suave((t - t1) / 0.22))
        for parte, radio in X['aro'][l] if k > 0.01 else []:
            puntos = [d['puntos'][i][p] for p in (parte if isinstance(parte, tuple) else (parte,))]
            centro = [sum(p[c] for p in puntos) / len(puntos) for c in (0, 1)]
            aro(im, centro, radio * (1 if fijo else 1 + 0.22 * (1 - suave((t - t0) / 0.2))), COLOR[l], k)
        mitades.append(im)
    w, h = mitades[0].size
    h -= h % 2
    junto = Image.new('RGB', (2 * w, h))
    junto.paste(mitades[0], (0, 0))
    junto.paste(mitades[1], (w, 0))
    ImageDraw.Draw(junto).rectangle([w - 1, 0, w, h], fill=(58, 60, 66))
    return junto


tmp = f'{carpeta}/{n}/une'


def guarda(i):
    cuadro((CLAVE + i) % N).save(f'{tmp}/{i:04d}.png', compress_level=1)


if __name__ == '__main__':
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    with Pool(3) as varios:
        varios.map(guarda, range(N), chunksize=4)
    cuadro(CLAVE, True).save(salida + '.webp', quality=82, method=6)
    for k, (t, x, y, ancho) in enumerate(X.get('fotos', ()), 1):  # las fotos de los pasos: segundo, centro y ancho en % de la mitad «bien»
        im = cuadro(round(t * FPS) % N)
        w, h = im.width // 2, im.height
        a = round(w * ancho / 100)
        x, y = w + min(max(round(w * x / 100 - a / 2), 0), w - a), min(max(round(h * y / 100 - a / 2), 0), h - a)
        im.crop((x, y, x + a, y + a)).resize((240, 240), Image.LANCZOS).save(f'{salida}-{k}.webp', quality=82, method=6)
    # El color va escrito en el archivo: sin eso, en iPhone el vídeo no saldría igual que la portada.
    color = '-vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 -color_range tv'
    orden = f'ffmpeg -v error -y -framerate {FPS} -i {tmp}/%04d.png {color} -c:v libx264 -preset veryslow -crf 25 -movflags +faststart -an'
    subprocess.run(orden.split() + [salida + '.mp4'], check=True)
    print(n, N, 'fotogramas,', os.path.getsize(salida + '.mp4') // 1024, 'KB de vídeo y', os.path.getsize(salida + '.webp') // 1024, 'KB de portada')
