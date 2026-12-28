# revisa.py : busca saltos, pies que resbalan o se hunden, guantes dentro de la cabeza, piernas o paredes que se atraviesan y codos que se abren en los golpes rectos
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
                # un golpe recto (el brazo acaba estirado): a mitad de camino, el codo va por debajo del puño y no a un lado
                if l == 'bien' and 0.45 < J['alcance_' + s] < 0.93 and max(x['alcance_' + s] for x in Js[max(0, i - 12) : i + 13]) > 0.97:
                    d = J['muneca_' + s] - J['hombro_' + s]
                    q = np.dot(J['codo_' + s] - J['hombro_' + s], np.array([-d[1], d[0], 0]) / np.hypot(d[0], d[1])) * (1 if s == 'l' else -1)
                    if q > 0.08 and d[2] > -0.1:
                        pon('codo ' + s + ' abierto', q, i)
                r = np.linalg.norm(M.contra_la_cara(s, Ts[i]['hand_' + s], Ts[i]['head'], 0.01))
                if r > 0:
                    pon('guante ' + s + ' en la cabeza', r, i)
                if 'pared' in X:
                    for j, r in (('codo_', 0.045), ('guante_', 0.075), ('hombro_', 0.07)):
                        q = np.sign(X['pared']) * J[j + s][0] + r - abs(X['pared'])
                        if q > 0.004:
                            pon(j + s + ' atraviesa la pared', q, i)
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
