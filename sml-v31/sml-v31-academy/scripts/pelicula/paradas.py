# paradas.py : saca de la película ya montada las imágenes fijas de las páginas de método y de San Blas (public/images/escenas). Desde la raíz del proyecto.
import io, json, os, struct
from PIL import Image
SALE = 'public/images/escenas/'; os.makedirs(SALE, exist_ok=True)
for forma in ('alta', 'ancha'):
    for nombre, toma, dibujo in (('metodo', 'golpe', 9), ('sanblas', 'saludo', 12), ('pasillo', 'bruma', 0)):
        d = open(f'public/pelicula/v4/{forma}-{toma}.sml', 'rb').read(); n = struct.unpack('<I', d[:4])[0]; x = json.loads(d[4:4 + n]); p = 4 + n
        for i, b in zip(x['i'], x['b']):
            if i == dibujo: Image.open(io.BytesIO(d[p:p + b])).convert('RGB').save(f'{SALE}{nombre}-{forma}.webp', quality=80, method=6)
            p += b
