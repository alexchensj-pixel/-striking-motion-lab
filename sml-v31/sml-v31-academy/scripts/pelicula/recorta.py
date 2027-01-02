# recorta.py isnet-anime.onnx : en cada dibujo de los clips, separa al peleador del fondo (originales/recortes). Solo hace falta si cambian los clips.
# El modelo, libre, está en https://github.com/danielgatis/rembg/releases (isnet-anime.onnx). Pide onnxruntime.
import sys, os
import numpy as np, onnxruntime as ort
from PIL import Image
from anime import dibujos, ORI
s = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider']); n = s.get_inputs()[0].name
os.makedirs(ORI + 'recortes', exist_ok=True)
for clip, a, z in (('golpe', 30, 999), ('saludo', 40, 105)):
    for ruta, t in dibujos(clip + '.mp4', a, z):
        i = Image.open(ruta).convert('RGB').resize((576, 1024), Image.LANCZOS); c = Image.new('RGB', (1024, 1024)); c.paste(i, (224, 0))
        m = s.run(None, {n: (np.asarray(c).astype(np.float32) / 255 - [.485, .456, .406]).transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
        Image.fromarray((np.clip((m - m.min()) / (m.max() - m.min()), 0, 1) * 255).astype('uint8')).crop((224, 0, 800, 1024)).save(f'{ORI}recortes/{clip}-{t:03d}.webp', quality=80)
