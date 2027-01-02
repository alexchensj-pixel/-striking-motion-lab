# paradas.py : saca del pasillo ya montado la imagen fija que va detrás de los textos en «El método» y «San Blas» (public/images/escenas). Desde la raíz del proyecto.
import io, json, os, struct
from PIL import Image
SALE = 'public/images/escenas/'; os.makedirs(SALE, exist_ok=True)
for forma in ('alta', 'ancha'):
    for nombre, toma, dibujo in (('pasillo', 'bruma', 0),):
        d = open(f'public/pelicula/v5/{forma}-{toma}.sml', 'rb').read(); n = struct.unpack('<I', d[:4])[0]; x = json.loads(d[4:4 + n]); p = 4 + n
        for i, b in zip(x['i'], x['b']):
            if i == dibujo: Image.open(io.BytesIO(d[p:p + b])).convert('RGB').save(f'{SALE}{nombre}-{forma}.webp', quality=80, method=6)
            p += b
