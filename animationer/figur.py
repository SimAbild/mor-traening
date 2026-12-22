"""Figuren: regner led ud og bygger kroppen af afrundede kegler.

Akser: x = vandret i billedet, y = op, z = mod kameraet.
Side 1 er den side, der vender mod kameraet (eller opad i sideplanken), -1 den anden.
"""
import numpy as np

HUD, TROEJE, BUKSER, SKO, HAAR = range(5)
LAAR, SKINNEBEN, OVERARM, UNDERARM = .40, .385, .275, .25
HOFTEBREDDE, SKULDERBREDDE = .088, .155          # halve bredder
STRAKT_BEN = .78494                              # 178 grader: helt lige, men ikke låst


def v(*a):
    return np.array(a, np.float32)


def enhed(a):
    return a / np.linalg.norm(a)


def retning(grader):
    """Lodret op ved 0 grader, hælder frem (+x) ved positive grader."""
    return v(np.sin(np.radians(grader)), np.cos(np.radians(grader)), 0)


def led(a, b, l1, l2, mod):
    """Finder knæ eller albue, når begge ender og længderne er kendt."""
    d = b - a
    afstand = min(np.linalg.norm(d), (l1 + l2) * .99999)
    d = enhed(d)
    langs = (l1**2 - l2**2 + afstand**2) / (2 * afstand)
    ud = enhed(mod - d * np.dot(mod, d))
    return a + d * langs + ud * np.sqrt(max(l1**2 - langs**2, 0))


class Krop:
    """Bækken, ryg og hoved. Arme og ben sættes på bagefter."""

    def __init__(self, midte, baekken_op, frem, ryg_op=None, hoved_op=None, sidehaeld=0.):
        ret = lambda op: enhed(frem - op * np.dot(frem, op))
        self.midte, self.baekken_op = midte, baekken_op
        self.ryg_op = baekken_op if ryg_op is None else ryg_op
        self.hoved_op = self.ryg_op if hoved_op is None else enhed(hoved_op)
        self.frem, self.ryg_frem, self.hoved_frem = ret(baekken_op), ret(self.ryg_op), ret(self.hoved_op)
        self.side = np.cross(self.frem, baekken_op)
        self.ryg_side = np.cross(self.ryg_frem, self.ryg_op)
        self.hofte = {s: midte + self.side * HOFTEBREDDE * s + baekken_op * sidehaeld * s for s in (1, -1)}
        self.laend = midte + baekken_op * .12
        self.skulder = {s: self.laend + self.ryg_op * .325 + self.ryg_side * SKULDERBREDDE * s for s in (1, -1)}
        self.knae, self.ankel, self.taa, self.saal = {}, {}, {}, {}
        self.albue, self.haand, self.fingre = {}, {}, {}
        self.muskler = []

    def ben(self, s, ankel, taa, knae_mod=None, knae=None, saal=None):
        self.ankel[s], self.taa[s] = ankel, enhed(taa)
        self.knae[s] = led(self.hofte[s], ankel, LAAR, SKINNEBEN, knae_mod) if knae is None else knae
        skinne = enhed(ankel - self.knae[s])
        self.saal[s] = enhed(skinne - self.taa[s] * np.dot(skinne, self.taa[s])) if saal is None else enhed(saal)

    def arm(self, s, haand, albue_mod=None, fingre=None, albue=None):
        self.haand[s] = haand
        self.albue[s] = led(self.skulder[s], haand, OVERARM, UNDERARM, albue_mod) if albue is None else albue
        self.fingre[s] = enhed(haand - self.albue[s]) if fingre is None else enhed(fingre)

    # ---------- Røde muskler: (fra, til, radius, retning ud, styrke, tøj) ----------
    def _laar_frem(self, s):
        akse = enhed(self.knae[s] - self.hofte[s])
        return enhed(self.frem - akse * np.dot(self.frem, akse))

    def _paa_laar(self, s, andel):
        return self.hofte[s] + (self.knae[s] - self.hofte[s]) * andel

    def baglaar(self, s, styrke):
        self.muskler.append((self._paa_laar(s, .32), self._paa_laar(s, .88), .115, -self._laar_frem(s), styrke, BUKSER))

    def forlaar(self, s, styrke):
        self.muskler.append((self._paa_laar(s, .30), self._paa_laar(s, .80), .115, self._laar_frem(s), styrke, BUKSER))

    def balle(self, s, styrke):
        p = self.hofte[s] - self.frem * .07 - self.baekken_op * .02
        self.muskler.append((p + self.baekken_op * .03, p - self.baekken_op * .03, .105, -self.frem + self.side * s * .5, styrke, BUKSER))

    def hofteboejer(self, s, styrke):
        p = self.hofte[s] + self.frem * .06
        self.muskler.append((p + self.baekken_op * .05, self._paa_laar(s, .38) + self._laar_frem(s) * .05, .095, self.frem + self.side * s * .55, styrke, BUKSER))

    def skraa_mave(self, s, styrke):
        p = self.midte + self.side * .09 * s + self.frem * .04
        self.muskler.append((p + self.baekken_op * .08, p + self.baekken_op * .24, .095, self.side * s + self.frem * .9, styrke, TROEJE))

    # ---------- Kropsdele: (fra, til, radius fra, radius til, farve) ----------
    def dele(self):
        ud = []
        m, op, bag, side = self.midte, self.baekken_op, -self.frem, self.side
        ud.append((m + side * .035 + bag * .02, m - side * .035 + bag * .02, .104, .104, BUKSER))
        bryst = self.laend + self.ryg_op * .31
        for s in (1, -1):
            h, k, a = self.hofte[s], self.knae[s], self.ankel[s]
            taa, saal, skinne = self.taa[s], self.saal[s], enhed(a - k)
            laeg = enhed(-self._laar_frem(s) + skinne * np.dot(self._laar_frem(s), skinne))
            ud += [(h, k, .083, .053, BUKSER),
                   (h + bag * .035 - op * .01, h + bag * .03 - op * .05, .088, .075, BUKSER),
                   (k, a, .050, .033, HUD),
                   (k + skinne * .08 + laeg * .012, k + skinne * .19 + laeg * .009, .045, .036, HUD)]
            hael, balle, spids = a + saal * .049 - taa * .035, a + saal * .053 + taa * .115, a + saal * .059 + taa * .165
            ud += [(hael, balle, .036, .034, SKO), (balle, spids, .034, .024, SKO), (a, hael + taa * .03, .034, .034, SKO)]
            rs = self.ryg_side
            liv = self.laend + self.ryg_op * .08 + rs * .045 * s
            top = bryst + rs * .075 * s
            ud += [(m + op * .07 + side * .055 * s, liv, .092, .080, TROEJE), (liv, top, .080, .078, TROEJE)]
            sk, al, ha = self.skulder[s], self.albue[s], self.haand[s]
            midt = sk + (al - sk) * .45
            f = self.fingre[s]
            bred = enhed(rs - f * np.dot(rs, f)) * .013
            ud += [(top, sk, .070, .052, TROEJE), (sk, midt, .053, .047, TROEJE), (midt, al, .041, .036, HUD),
                   (al, ha, .037, .025, HUD), (ha, ha + f * .055, .026, .024, HUD),
                   (ha + f * .05 + bred, ha + f * .118 + bred * 1.3, .016, .012, HUD),
                   (ha + f * .05 - bred, ha + f * .118 - bred * 1.3, .016, .012, HUD)]
        nakke, hop, hfr = self.laend + self.ryg_op * .35, self.hoved_op, self.hoved_frem
        hoved = nakke + hop * .185
        ud += [(nakke, hoved - hop * .04, .048, .045, HUD),
               (hoved + hop * .025, hoved - hop * .035 + hfr * .022, .082, .062, HUD),
               (hoved + hfr * .078 - hop * .005, hoved + hfr * .085 - hop * .018, .012, .014, HUD),
               (hoved + hop * .035 - hfr * .018, hoved - hop * .02 - hfr * .03, .086, .074, HAAR),
               (hoved - hfr * .115 + hop * .045, hoved - hfr * .12 + hop * .04, .042, .042, HAAR)]
        return ud
