# mallas.py : operaciones con mallas (P: puntos, F: caras, W: pesos del esqueleto): suavizar, rellenar y tapar
import numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import spsolve


def laplace(n, F):
    """Vecinos de cada punto y cuánto se separa de la media de ellos."""
    E = np.unique(np.sort(np.array([(f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f))]), 1), axis=0)
    A = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr()
    return A, sp.eye(n, format='csr') - sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A


def rellena(P, F, zona):
    """La piel de `zona` pasa a ser la continuación suave de la que la rodea."""
    _, L = laplace(len(P), F)
    i, j = np.nonzero(zona)[0], np.nonzero(~zona)[0]
    K = (L @ L).tocsr()[i]
    P = P.copy()
    P[i] = spsolve(K[:, i].tocsc(), -(K[:, j] @ P[j]))
    return P


def compacta(P, F, *otros):
    """Quita los puntos que no usa ninguna cara."""
    us = np.unique([i for f in F for i in f])
    inv = -np.ones(len(P), int)
    inv[us] = range(len(us))
    return (P[us], [[int(inv[i]) for i in f] for f in F], *[o[us] for o in otros])


def tapa(P, F, W, zona, anillos=4):
    """Quita `zona`, con todo lo que tenga por dentro, y cierra cada hueco con piel lisa."""
    quedan = [f for f in F if not any(zona[i] for i in f)]
    lados = lambda fs: {(f[i], f[(i + 1) % len(f)]) for f in fs for i in range(len(f))}
    ar, aq = lados(quedan), lados([f for f in F if any(zona[i] for i in f)])
    borde = {b: a for a, b in ar if (b, a) in aq and (b, a) not in ar}
    P, W, F2, nuevos = list(P), list(W), list(quedan), []
    while borde:
        a = next(iter(borde))
        vuelta = [a]
        x = borde.pop(a)
        while x != a:
            vuelta.append(x)
            x = borde.pop(x)
        m = len(vuelta)
        c, w, ant = np.mean([P[i] for i in vuelta], 0), np.mean([W[i] for i in vuelta], 0), vuelta
        for k in range(1, anillos):
            fila = []
            for i in vuelta:
                fila.append(len(P))
                P.append(P[i] + (c - P[i]) * k / anillos)
                W.append(W[i] + (w - W[i]) * k / anillos)
            F2 += [[ant[i], ant[(i + 1) % m], fila[(i + 1) % m], fila[i]] for i in range(m)]
            nuevos += fila
            ant = fila
        F2 += [[ant[i], ant[(i + 1) % m], len(P)] for i in range(m)]
        nuevos.append(len(P))
        P.append(c)
        W.append(w)
    z = np.zeros(len(P), bool)
    z[nuevos] = True
    P, F2, W, z = compacta(np.array(P), F2, np.array(W), z)
    return rellena(P, F2, z), F2, W


def normales(P, F):
    n = np.zeros_like(P)
    for k in (3, 4):
        f = np.array([x for x in F if len(x) == k], int)
        if len(f):
            q = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, -1]] - P[f[:, 0]])
            for c in range(k):
                np.add.at(n, f[:, c], q)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def suaviza(P, F, vueltas, cuanto=0.5, peso=None):
    _, L = laplace(len(P), F)
    w = cuanto if peso is None else cuanto * peso[:, None]
    for _ in range(vueltas):
        P = P - w * (L @ P)
    return P
