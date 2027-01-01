# forma.py : el cuerpo de MB-Lab con las medidas que se le pidan (0,5 = neutro)
import json, itertools, os, re, numpy as np
D = os.environ.get('MBLAB', 'mblab') + '/'  # lo que baja «pelicula.sh viste»


def combina(prefijo, pares):
    nombres = [prefijo + '_' + '-'.join(n) for n in itertools.product(*[['max', 'min']] * len(pares))]
    pesos = [sum(n) for n in itertools.product(*pares)]
    tope, mejor = max(max(p) for p in pares), max(pesos)
    pesos = [max(0, p - mejor / 1.5) for p in pesos]
    s = sum(pesos)
    return nombres, [tope * p / s if s else 0 for p in pesos]


def cuerpo(base, morfos, medidas):
    V = np.array(json.load(open(D + f'vertices/{base}_verts.json')), float)
    M = json.load(open(D + 'morphs/human_male_morphs.json'))
    for f in morfos:
        M |= json.load(open(D + f'morphs/{f}.json'))
    grupos = {re.sub(r'_(min|max)(-(min|max))*$', '', k) for k in M}
    usadas = set()
    for g in sorted(grupos):
        cat, props = g.split('_', 1)
        val = []
        for p in props.split('-'):
            c = f'{cat}_{p}'
            v = medidas.get(c, 0.5)
            if c in medidas:
                usadas.add(c)
            val.append([max(0, 2 * v - 1), max(0, 1 - 2 * v)])
        for n, w in zip(*combina(g, val)):
            if w and n in M:
                d = np.array(M[n], float)
                V[d[:, 0].astype(int)] += w * d[:, 1:]
    falta = set(medidas) - usadas
    if falta:
        print('sin morfo:', falta)
    return V


if __name__ == '__main__':
    M = json.load(open(D + 'morphs/m_ca01_morphs.json'))
    print(sorted({re.sub(r'_(min|max)(-(min|max))*$', '', k) for k in M}))
