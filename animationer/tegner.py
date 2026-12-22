"""Tegner figur og møbler som en tegning med streger og perspektiv."""
import numpy as np
from PIL import Image, ImageDraw

from figur import BUKSER, TROEJE, enhed, v

BREDDE, HOEJDE, SKALA, FELT = 640, 480, 2, 32
FARVER = np.array([[222, 222, 226], [120, 160, 205], [92, 100, 116], [70, 74, 84], [96, 84, 78]], np.float32)
ROED, STREG = v(226, 62, 52), v(38, 40, 48)
LYS = enhed(v(-.35, .85, .55))
LYS_PAA_FLADE = {0: .90, 1: 1.0, 2: .96}


class Kasse:
    def __init__(self, a, b, farve, skabsfront=None):
        self.a, self.b, self.farve, self.skabsfront = v(*a), v(*b), v(*farve), skabsfront

    def ram(self, o, r):
        with np.errstate(divide="ignore", invalid="ignore"):
            a, b = (self.a - o) / r, (self.b - o) / r
        naer, fjern = np.minimum(a, b), np.maximum(a, b)
        t = naer.max(1)
        return np.where((t < fjern.min(1)) & (t > 0), t, np.inf), naer.argmax(1)

    def afstand(self, p):
        return np.linalg.norm(np.maximum(np.maximum(self.a - p, p - self.b), 0), axis=1)

    def mal(self, p, akse):
        farve = self.farve * np.array([LYS_PAA_FLADE[i] for i in range(3)], np.float32)[akse][:, None]
        if self.skabsfront is None:
            return farve
        y = p[:, 1] - self.b[1]
        farve[akse == 1] = (236, 226, 208)
        lodret = akse != 1
        farve[lodret & (y > -.043)] = (214, 200, 176)
        farve[lodret & (p[:, 1] < .08)] = (150, 156, 166)
        paa = (akse == self.skabsfront) & (y < -.043) & (p[:, 1] > .08)
        langs = 2 - self.skabsfront
        midt = (self.a[langs] + self.b[langs]) / 2
        q = p[:, langs] - midt
        kvart = (self.b[langs] - self.a[langs]) / 4
        farve[paa & ((np.abs(q) < .004) | (np.abs(y + .215) < .004))] = (120, 126, 138)
        farve[paa & (np.abs(y + .13) < .009) & (np.abs(np.abs(q) - kvart) < .06)] = (120, 126, 138)
        farve[lodret & ((np.abs(y + .043) < .003) | (np.abs(p[:, 1] - .08) < .003))] = (90, 94, 104)
        return farve


class Kamera:
    def __init__(self, sted, maal, zoom):
        self.sted, self.zoom = v(*sted), zoom
        self.frem = enhed(v(*maal) - self.sted)
        self.hoejre = enhed(np.cross(self.frem, v(0, 1, 0)))
        self.op = np.cross(self.hoejre, self.frem)

    def straaler(self, b, h):
        x, y = np.meshgrid((np.arange(b) + .5 - b / 2) / (h / 2), (h / 2 - np.arange(h) - .5) / (h / 2))
        r = self.frem * self.zoom + x[..., None] * self.hoejre + y[..., None] * self.op
        return (r / np.linalg.norm(r, axis=-1, keepdims=True)).astype(np.float32)

    def pixel(self, p, b, h):
        q = p - self.sted
        dybde = q @ self.frem
        k = self.zoom * h / 2 / dybde
        return v(b / 2 + (q @ self.hoejre) * k, h / 2 - (q @ self.op) * k), k


class Dele:
    """Kropsdelene som tabeller, så mange punkter kan regnes på én gang."""

    def __init__(self, dele):
        self.a, self.b = np.array([d[0] for d in dele], np.float32), np.array([d[1] for d in dele], np.float32)
        self.ra, self.rb = np.array([d[2] for d in dele], np.float32), np.array([d[3] for d in dele], np.float32)
        self.farve = np.array([d[4] for d in dele])

    def udvalg(self, i):
        ny = object.__new__(Dele)
        ny.a, ny.b, ny.ra, ny.rb, ny.farve = self.a[i], self.b[i], self.ra[i], self.rb[i], self.farve[i]
        return ny

    def afstande(self, p):
        ba = self.b - self.a
        pa = p[None] - self.a[:, None]
        t = np.clip(np.einsum("knj,kj->kn", pa, ba) / np.maximum((ba * ba).sum(1), 1e-9)[:, None], 0, 1)
        q = pa - t[..., None] * ba[:, None]
        return np.sqrt(np.einsum("knj,knj->kn", q, q)) - (self.ra[:, None] + t * (self.rb - self.ra)[:, None])

    def flade(self, p, k=.014):
        d = self.afstande(p)
        m = d.min(0)
        return m - k * np.log(np.exp(-(d - m) / k).sum(0)), d


def gaa_frem(o, r, dele, t, slut):
    ramt, aktiv = np.zeros(len(r), bool), np.arange(len(r))
    for _ in range(80):
        if not len(aktiv):
            break
        d, _ = dele.flade(o + r[aktiv] * t[aktiv, None])
        fundet = d < .0012
        ramt[aktiv[fundet]] = True
        t[aktiv] += np.where(fundet, 0, d * .95)
        aktiv = aktiv[~fundet & (t[aktiv] < slut)]
    return ramt


def muskel_vaegt(p, n, slags, muskler):
    ud = np.zeros(len(p), np.float32)
    for a, b, radius, udad, styrke, toej in muskler:
        ba, pa = b - a, p - a
        t = np.clip(pa @ ba / max(ba @ ba, 1e-9), 0, 1)
        afstand = np.linalg.norm(pa - t[:, None] * ba, axis=1)
        vaegt = np.clip((radius - afstand) / .022, 0, 1) * np.clip((n @ enhed(udad) - .05) / .22, 0, 1)
        ud = np.maximum(ud, vaegt * styrke * (slags == toej))
    return ud


def tegn(krop, kasser, kamera, rystelser=()):
    b, h = BREDDE * SKALA, HOEJDE * SKALA
    r, o = kamera.straaler(b, h), kamera.sted
    alle = Dele(krop.dele())
    flad = r.reshape(-1, 3)

    # Gulv og møbler
    t = -o[1] / np.minimum(flad[:, 1], -1e-4)
    dybde = np.where(flad[:, 1] < 0, t, 60).astype(np.float32)
    navn = np.zeros(len(flad), np.int32)
    billede = np.full((len(flad), 3), 255, np.float32)
    for nr, kasse in enumerate(kasser):
        tk, akse = kasse.ram(o, flad)
        i = np.flatnonzero(tk < dybde)
        dybde[i], navn[i] = tk[i], 100 + 10 * nr + akse[i]
        billede[i] = kasse.mal(o + flad[i] * tk[i, None], akse[i])

    # Blød skygge tæt på krop og møbler, regnet i lav opløsning
    grov = np.s_[2::4, 2::4]
    dg, ng, rg = dybde.reshape(h, b)[grov], navn.reshape(h, b)[grov], r[grov]
    pg = (o + rg * dg[..., None]).reshape(-1, 3)
    skygge = np.zeros(len(pg), np.float32)
    naer = np.flatnonzero(np.abs(pg).max(1) < 3)
    skygge[naer] = .30 * np.exp(-np.maximum(alle.afstande(pg[naer]).min(0), 0) / .06)
    gulv = naer[ng.reshape(-1)[naer] == 0]
    for kasse in kasser:
        skygge[gulv] = np.maximum(skygge[gulv], .16 * np.exp(-kasse.afstand(pg[gulv]) / .05))
    skygge = np.maximum(skygge - .006, 0)
    skygge = np.asarray(Image.fromarray(skygge.reshape(dg.shape)).resize((b, h), Image.BILINEAR)).reshape(-1)
    billede *= 1 - skygge[:, None] * v(1, .97, .9)

    # Krop, ét lille felt ad gangen med kun de dele, der er i nærheden
    navn, dybde = navn.reshape(h, b), dybde.reshape(h, b)
    billede, normal = billede.reshape(h, b, 3), np.zeros((h, b, 3), np.float32)
    pa, ka = zip(*(kamera.pixel(p, b, h) for p in alle.a))
    pb, kb = zip(*(kamera.pixel(p, b, h) for p in alle.b))
    pa, pb = np.array(pa), np.array(pb)
    rad = np.maximum(alle.ra, alle.rb) * np.maximum(ka, kb) + .03 * np.maximum(ka, kb)
    start = min(np.linalg.norm(q - o) for q in np.concatenate([alle.a, alle.b])) - .2
    slut = max(np.linalg.norm(q - o) for q in np.concatenate([alle.a, alle.b])) + .2
    ab = pb - pa
    for y0 in range(0, h, FELT):
        for x0 in range(0, b, FELT):
            c = v(x0 + FELT / 2, y0 + FELT / 2)
            u = np.clip(((c - pa) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-6), 0, 1)
            valgt = np.flatnonzero(np.linalg.norm(c - pa - u[:, None] * ab, axis=1) < rad + FELT * .71)
            if not len(valgt):
                continue
            dele, felt = alle.udvalg(valgt), np.s_[y0:y0 + FELT, x0:x0 + FELT]
            rf = r[felt].reshape(-1, 3)
            tf = np.full(len(rf), start, np.float32)
            ramt = gaa_frem(o, rf, dele, tf, slut) & (tf < dybde[felt].reshape(-1))
            i = np.flatnonzero(ramt)
            if not len(i):
                continue
            p = o + rf[i] * tf[i, None]
            n = sum(e * dele.flade(p + .0015 * e)[0][:, None] for e in np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], np.float32))
            n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
            slags = dele.farve[dele.afstande(p).argmin(0)]
            m = muskel_vaegt(p, n, slags, krop.muskler)[:, None]
            farve = FARVER[slags] * (1 - m) + ROED * m
            lys = n @ LYS
            tone = .74 + .15 / (1 + np.exp(-(lys - .02) * 26)) + .13 / (1 + np.exp(-(lys - .55) * 26))
            yy, xx = y0 + i // FELT, x0 + i % FELT
            billede[yy, xx] = np.minimum(farve * tone[:, None], 255)
            dybde[yy, xx], navn[yy, xx], normal[yy, xx] = tf[i], 1 + slags, n

    # Streger, hvor dybde, flade eller farve skifter
    kant = np.zeros((h, b), bool)
    krop_her = navn > 0
    for i1, i2 in ((np.s_[1:], np.s_[:-1]), (np.s_[:, 1:], np.s_[:, :-1])):
        spring = (np.abs(dybde[i1] - dybde[i2]) > .035) & (krop_her[i1] | krop_her[i2])
        inde = (navn[i1] > 0) & (navn[i1] < 100) & (navn[i2] > 0) & (navn[i2] < 100)
        fold = inde & ((normal[i1] * normal[i2]).sum(-1) < .55)
        k = spring | (navn[i1] != navn[i2]) | fold
        kant[i1] |= k
        kant[i2] |= k
    billede[kant] = STREG
    ud = Image.fromarray(np.clip(billede, 0, 255).astype(np.uint8))
    pen = ImageDraw.Draw(ud)
    for linje in rystelser:
        pen.line([tuple(kamera.pixel(v(*p), b, h)[0]) for p in linje], fill=(226, 62, 52), width=6, joint="curve")
    return ud.resize((BREDDE, HOEJDE), Image.LANCZOS)
