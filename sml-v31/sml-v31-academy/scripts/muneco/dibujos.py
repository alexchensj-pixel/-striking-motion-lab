# dibujos.py : la ropa pintada con los colores de SML (pantalón, cinturilla, guante y tira). Se guarda como PNG en la carpeta de trabajo.
from PIL import Image, ImageDraw, ImageFont

NARANJA, NEGRO, BLANCO = (255, 92, 34), (17, 17, 19), (240, 238, 233)
# se pinta al doble de su tamaño y se reduce: bordes limpios


def logo(alto, slash=NARANJA, letra=BLANCO):
    """S/ML, como en la web."""
    f = ImageFont.truetype('letra.ttf', alto * 2)
    junta = -0.03 * alto * 2
    x, trozos = 0, []
    for c, color in (('S', letra), ('/', slash), ('M', letra), ('L', letra)):
        trozos.append((x, c, color))
        x += f.getlength(c) + junta
    im = Image.new('RGBA', (int(x) + 20, alto * 3), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for x, c, color in trozos:
        d.text((x + 6, 0), c, font=f, fill=color + (255,))
    im = im.crop(im.getbbox())
    return im.resize((round(im.width * alto / im.height), alto), Image.LANCZOS)


def pega(im, dibujo, cx, cy):
    im.paste(dibujo, (round(cx - dibujo.width / 2), round(cy - dibujo.height / 2)), dibujo)


def pantalon(px=2048, alto=0.36):
    """Dos piernas, una al lado de la otra. Abajo, el borde. El centro de cada mitad es el lado de fuera."""
    w, h = px * 2, px // 4 * 2
    im = Image.new('RGB', (w, h), NARANJA)
    d = ImageDraw.Draw(im)
    y = lambda m: h - m / alto * h  # metros desde el borde
    grado = w / 2 / 360
    for c in (w / 4, 3 * w / 4):
        for extra, color in ((2.2, BLANCO), (0, NEGRO)):  # franja negra a los lados, con vivo blanco
            d.polygon([(c - (9 + extra) * grado, 0), (c + (9 + extra) * grado, 0), (c + (22 + extra) * grado, h), (c - (22 + extra) * grado, h)], fill=color)
    d.rectangle([0, y(0.0135), w, h], fill=BLANCO)
    d.rectangle([0, y(0.0105), w, h], fill=NEGRO)
    pega(im, logo(round(0.062 / alto * h), NEGRO), w / 4 - 88 * grado, y(0.082))  # delante, en la pierna izquierda
    return im.resize((px, px // 4), Image.LANCZOS)


def cinta(px=2048):
    w, h = px * 2, px // 16 * 2
    im = Image.new('RGB', (w, h), NEGRO)
    d = ImageDraw.Draw(im)
    for i in range(1, 6):
        d.rectangle([0, h * i / 6 - 2, w, h * i / 6 + 1], fill=(34, 34, 37))
    for c in (0.25, 0.75):
        g = logo(round(h * 0.70))
        d.rectangle([c * w - g.width * 0.62, 0, c * w + g.width * 0.62, h], fill=NEGRO)
        pega(im, g, c * w, h / 2)
    return im.resize((px, px // 16), Image.LANCZOS)


def guante(px=1024):
    w, h = px * 2, px // 2 * 2
    im = Image.new('RGB', (w, h), NARANJA)
    pega(im, logo(round(h * 0.155), NEGRO), w / 2, h * 0.36)
    return im.resize((px, px // 2), Image.LANCZOS)


def tira(px=1024):
    w, h = px * 2, px // 4 * 2
    im = Image.new('RGB', (w, h), NEGRO)
    d = ImageDraw.Draw(im)
    d.rectangle([0, h * 0.90, w, h * 0.945], fill=NARANJA)
    pega(im, logo(round(h * 0.36)), w / 2, h * 0.50)
    return im.resize((px, px // 4), Image.LANCZOS)


def guarda():
    for n, f in (('pantalon', pantalon), ('cinta', cinta), ('guante', guante), ('tira', tira)):
        f().save(f'dibujo-{n}.png', optimize=True)


if __name__ == '__main__':
    guarda()
