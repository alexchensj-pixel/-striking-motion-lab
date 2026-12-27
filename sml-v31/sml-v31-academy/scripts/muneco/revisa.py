# revisa.py : busca saltos, pies que resbalan o se hunden, guantes dentro de la cabeza y piernas que se atraviesan
import bpy, sys

import pose, tecnicas, numpy as np

bpy.ops.wm.open_mainfile(filepath='figura.blend')
M = pose.Muneco()
fps = 30


def seg(p1, q1, p2, q2):
    b = 1e9
    for i in np.linspace(0, 1, 9):
        x = p1 + (q1 - p1) * i
        d = q2 - p2
        h = np.clip((x - p2) @ d / (d @ d), 0, 1)
        b = min(b, np.linalg.norm(x - p2 - d * h))
    return b


for n in sys.argv[1:] or list(tecnicas.TECNICAS):
    X = tecnicas.TECNICAS[n]
    for l in ('mal', 'bien'):
        d = X[l]()
        k = pose.Tecnica(tecnicas.GUARDIA, d['pistas'])
        N = round(d['T'] * fps)
        Js = []
        Ts = []
        av = {}
        for i in range(N + 1):
            T = M.resuelve(k.en(i / fps))
            Js.append(dict(M.J))
            Ts.append(T)

        def pon(c, v, i):
            if c not in av or v > av[c][0]:
                av[c] = (round(float(v), 2), round(i / fps, 2))

        for i in range(N + 1):
            J = Js[i]
            for s in 'lr':
                if J['alcance_p' + s] > 1.0:
                    pon('pierna ' + s + ' no llega', J['alcance_p' + s], i)
                if J['bola_' + s][2] < -0.004 or J['tobillo_' + s][2] < 0.06:
                    pon('pie ' + s + ' hundido', 0.1 - min(J['bola_' + s][2], J['tobillo_' + s][2] - 0.07), i)
                c = (J['guante_' + s] - J['cabeza']) / np.array([0.075, 0.095, 0.12])
                r = np.linalg.norm(c)
                if r < 1.42:
                    pon('guante ' + s + ' en la cabeza', 1.42 - r, i)
            g = np.linalg.norm(J['guante_l'] - J['guante_r'])
            if g < 0.105:
                pon('guantes juntos', 0.105 - g, i)
            for a, b, r in (('rodilla', 'tobillo', 0.075), ('cadera', 'rodilla', 0.115)):
                q = seg(J[a + '_l'], J[b + '_l'], J[a + '_r'], J[b + '_r'])
                if q < r:
                    pon('piernas se tocan ' + b, r - q, i)
            q = min(
                seg(J['rodilla_l'], J['tobillo_l'], J['cadera_r'], J['rodilla_r']), seg(J['rodilla_r'], J['tobillo_r'], J['cadera_l'], J['rodilla_l'])
            )
            if q < 0.09:
                pon('gemelo contra muslo', 0.09 - q, i)
            if i:
                for j, v in J.items():
                    if isinstance(v, np.ndarray):
                        e = np.linalg.norm(v - Js[i - 1][j])
                        if e > 0.30:
                            pon('salto ' + j, e, i)
                for b, t in Ts[i].items():
                    c = (np.trace(t.R @ Ts[i - 1][b].R.T) - 1) / 2
                    g_ = np.degrees(np.arccos(np.clip(c, -1, 1)))
                    if g_ > 42:
                        pon('giro brusco ' + b, g_, i)
        print(n, l, av or 'bien')
