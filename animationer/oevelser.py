"""De seks øvelser. Facit for udførelsen står i docs/OEVELSER.md.

Hver øvelse har en funktion, der giver kroppens stilling. p går fra 0 (start) til 1 (slut).
"""
from dataclasses import dataclass, field
from typing import Callable

import numpy as np

from figur import (LAAR, OVERARM, SKINNEBEN, SKULDERBREDDE, STRAKT_BEN, UNDERARM, Krop, enhed, led, retning, v)
from tegner import Kamera, Kasse

FREM, OP, UD = v(1, 0, 0), v(0, 1, 0), v(0, 0, 1)
ANKEL = .085                                     # anklens højde, når foden er flad
SKAB, TRAE, MAATTE = (228, 233, 240), (214, 184, 146), (150, 190, 180)


def bloed(p):
    p = min(max(p, 0), 1)
    return p * p * (3 - 2 * p)


def mellem(a, b, p):
    return a + (b - a) * p


def frem_og_tilbage(antal, ms, start, slut):
    """Samme billeder bruges begge veje, så vejen tilbage ligner vejen ud."""
    trin = [i / antal for i in range(antal + 1)]
    ud = [(trin[0], start)] + [(p, ms) for p in trin[1:-1]] + [(trin[-1], slut)]
    return ud + [(p, ms) for p in trin[-2:0:-1]]


@dataclass
class Oevelse:
    stilling: Callable
    kamera: Kamera
    forloeb: list
    kasser: list = field(default_factory=list)
    rystelser: Callable = lambda p: ()
    plade: Callable = None                       # møbler, der bevæger sig


# ---------- 1. Hoftebøjning ----------

def hinge(p):
    hofte_p, ryg_p = bloed(p * 1.12), bloed(p * 1.12 - .12)       # hoften starter først
    skinne, laar = mellem(7, -7, hofte_p), mellem(-7, -21, hofte_p)
    ankel = v(0, ANKEL, 0)
    knae = ankel + retning(skinne) * SKINNEBEN
    ryg = retning(mellem(1, 56, ryg_p))
    k = Krop(knae + retning(laar) * LAAR, ryg, FREM if ryg_p < .99 else v(1, -.2, 0), hoved_op=ryg + v(.03, .03, 0))
    for s in (1, -1):
        z = v(0, 0, .088 * s)
        k.ben(s, ankel + z, FREM, knae=knae + z)
        lav, hoej = 0., 1.6                      # hånden glider ned foran på låret
        for _ in range(24):
            f = (lav + hoej) / 2
            haand = k.hofte[s] + (k.knae[s] - k.hofte[s]) * f + v(mellem(.075, .105, ryg_p), 0, .06 * s)
            lav, hoej = (f, hoej) if np.linalg.norm(haand - k.skulder[s]) < .505 else (lav, f)
        k.arm(s, haand, v(-1, 0, .3 * s))
        k.baglaar(s, ryg_p)
        k.balle(s, .9 * ryg_p)
    return k


# ---------- 2. Sideplanke på knæ ----------

def sideplanke(p):
    p = bloed(p)
    haeld = np.radians(mellem(20.5, 24.5, p))
    akse, opad = v(np.cos(haeld), np.sin(haeld), 0), v(-np.sin(haeld), np.cos(haeld), 0)
    lige = np.radians(24.5)
    knae = v(0, .105, 0)
    albue = v(.8465 * np.cos(lige) + .155 * np.sin(lige), .04, 0)
    vip = np.radians(mellem(29, 0, p))
    skulder = albue + v(-np.sin(vip), np.cos(vip), 0) * OVERARM
    side = opad
    for _ in range(12):                          # finder den stilling, hvor skulderen rammer støttearmen
        bryst = skulder + side * SKULDERBREDDE
        hofte = led(knae, bryst, LAAR, .445, v(0, -.45, -1))
        k = Krop(hofte, enhed(bryst - hofte), UD)
        side = k.ryg_side
    for s in (1, -1):
        kn = k.hofte[s] + enhed(knae + opad * .05 * s - k.hofte[s]) * LAAR
        k.ben(s, kn + v(0, -.01, -SKINNEBEN), v(-.6, 0, -.8), knae=kn)
    k.arm(-1, albue + v(0, 0, UNDERARM), albue=albue, fingre=UD)
    hvil = k.hofte[1] + k.side * .075 + k.baekken_op * .05 + k.frem * .05
    k.arm(1, hvil, k.side + k.frem * .5, fingre=-k.baekken_op + k.frem * .5)
    k.skraa_mave(-1, .15 + .85 * p)
    return k


# ---------- 3. Donkey kicks, liggende ----------

def donkey(p):
    spaend, loeft = bloed(p / .45), bloed((p - .3) / .7)          # spænd først, løft bagefter
    k = Krop(v(0, .125, 0), FREM, -OP, hoved_op=v(1, .16, 0))
    for s in (1, -1):
        k.arm(s, v(.63, .05, .045 * s), v(.2, 0, s), fingre=v(.1, 0, -s))
    dyk = .125 - .058 - (.06 * loeft)            # knæet løftes kun 6 cm
    vinkel = np.arcsin(dyk / LAAR)
    knae = k.hofte[1] + v(-np.cos(vinkel), -np.sin(vinkel), 0) * LAAR
    k.ben(1, knae + retning(-6) * SKINNEBEN, -FREM, knae=knae)
    fjern = np.arcsin((.125 - .058) / LAAR)
    knae = k.hofte[-1] + v(-np.cos(fjern), -np.sin(fjern), 0) * LAAR
    k.ben(-1, knae + v(-SKINNEBEN, -.008, 0), v(-1, -.12, 0), knae=knae, saal=v(-.12, 1, 0))
    k.balle(1, .1 + .9 * spaend)
    return k


# ---------- 4. Hoftestræk med fod på stol ----------

SAEDE = .45

def hoftestraek(p):
    tuck, frem = bloed(p / .38), bloed((p - .38) / .62)           # først tuck, så frem
    ankel = v(0, ANKEL, .088)
    hofte = ankel + retning(mellem(0, 12, frem)) * STRAKT_BEN
    k = Krop(hofte - UD * .088, retning(mellem(9, -13, tuck)), FREM, ryg_op=retning(mellem(-2, 1, tuck)), hoved_op=OP)
    k.ben(1, ankel, FREM, knae_mod=FREM)
    k.ben(-1, v(.60, SAEDE + ANKEL, -.10), FREM, knae_mod=v(1, .6, 0))
    k.arm(1, k.hofte[1] + v(-.035, .15, .075), v(-1, 0, .7), fingre=v(.8, -.5, -.1))
    k.arm(-1, v(.21, .945, -.44), v(-.6, -.3, -.5), fingre=v(.6, -.05, -.5))
    k.hofteboejer(1, .1 + .35 * tuck + .55 * frem)
    return k


def stol():
    ben = [Kasse((x, 0, z), (x + .035, SAEDE - .035, z + .035), TRAE) for x in (.46, .845) for z in (-.32, .085)]
    ryg = [Kasse((.845, SAEDE, z), (.88, .90, z + .035), TRAE) for z in (-.32, .085)]
    ryg += [Kasse((.85, y, -.285), (.875, y + .07, .085), TRAE) for y in (.62, .82)]
    return ben + ryg + [Kasse((.45, SAEDE - .035, -.33), (.89, SAEDE, .13), TRAE)]


# ---------- 5. Elephant walks ----------

def elephant(bal):
    """bal = 1: det nærmeste ben er strakt. bal = -1: det fjerneste er strakt."""
    tilbage, haev = 0., .014                     # hoften er lige over anklerne: lodrette ben
    strakt_hofte = v(tilbage, ANKEL + np.sqrt(STRAKT_BEN**2 - tilbage**2 - .012**2), 0)
    midte = strakt_hofte - v(0, haev, 0)
    ryg = retning(62)
    k = Krop(midte, ryg, v(1, -.5, 0), hoved_op=ryg + v(.04, .02, 0))
    for s in (1, -1):
        strakt = (1 + s * bal) / 2
        k.hofte[s] = midte + v(0, haev * s * bal, .088 * s)
        vip = np.radians(14 * (1 - strakt))      # hælen løfter sig, forfoden bliver
        taa, saal = v(np.cos(vip), -np.sin(vip), 0), v(-np.sin(vip), -np.cos(vip), 0)
        ankel = v(.115, ANKEL - .053, .10 * s) - saal * .053 - taa * .115
        k.ben(s, ankel, taa, knae_mod=v(1, 0, .04 * s), saal=saal)
        k.arm(s, v(.85, .945, .15 * s), v(0, -1, .5 * s), fingre=v(1, -.05, 0))
        k.baglaar(s, strakt**1.5)
    return k


# ---------- 6. Vibrationsbræt ----------

PLADE = .11

def ryst(p):
    return .005 * p                              # p er -1 eller 1: brættet ryster lidt

def vibration(p):
    ankel = v(0, PLADE + ANKEL + ryst(p), 0)
    knae = ankel + retning(19) * SKINNEBEN
    hofte = knae + retning(-21) * LAAR
    k = Krop(hofte - v(0, ryst(p) * .7, 0), retning(9), FREM, hoved_op=retning(3))
    for s in (1, -1):
        k.ben(s, ankel + v(0, 0, .11 * s), FREM, knae_mod=v(1, 0, .05 * s))
        k.arm(s, v(.362, .955, .17 * s), v(-.6, -1, .4 * s), fingre=v(1, -.05, 0))
        k.forlaar(s, .75)
    return k


def rystestreger(p):
    y, ud = .055, .012 * p
    bue = lambda x, r: [(x + r * np.cos(a), y + .07 * np.sin(a), .30) for a in np.linspace(-1, 1, 9)]
    return [[(-x[0], x[1], x[2]) for x in bue(.27, .05 + ud)], [(-x[0], x[1], x[2]) for x in bue(.31, .07 + ud)]]


# ---------- Samling ----------

def koekkenbord(x, z=.44):
    return Kasse((x, 0, -z), (x + .52, .915, z), SKAB, skabsfront=0)


_skift = [np.cos(np.pi * i / 15) for i in range(15)]

OEVELSER = {
    "hinge": Oevelse(hinge, Kamera((-.75, 1.45, 3.9), (-.02, .80, 0), 4.0), frem_og_tilbage(16, 110, 800, 700)),
    "sideplanke": Oevelse(sideplanke, Kamera((-.35, 2.0, 3.4), (.44, .24, -.05), 4.9), frem_og_tilbage(13, 75, 700, 2500),
                          [Kasse((-.42, -.02, -.60), (1.32, .006, .42), MAATTE)]),
    "donkey-kicks": Oevelse(donkey, Kamera((-.75, 1.25, 3.7), (-.03, .22, 0), 4.6), frem_og_tilbage(14, 85, 600, 900),
                            [Kasse((-1.0, -.02, -.42), (.88, .006, .42), MAATTE)]),
    "hoftestraek": Oevelse(hoftestraek, Kamera((-1.0, 1.45, 3.9), (.27, .78, 0), 3.9), frem_og_tilbage(18, 85, 700, 2500),
                           stol() + [Kasse((-.42, 0, -.95), (.89, .915, -.42), SKAB, skabsfront=2),
                                     Kasse((.90, 0, -.95), (.93, 1.45, .28), (240, 240, 243))]),
    "elephant-walks": Oevelse(elephant, Kamera((-.75, 1.50, 3.65), (.33, .64, 0), 4.2),
                              [(x, 800 if i in (0, 15) else 85) for i, x in enumerate(_skift + [-x for x in _skift])],
                              [koekkenbord(.42)]),
    "vibrationsbraet": Oevelse(vibration, Kamera((-.95, 1.50, 3.9), (.22, .84, 0), 3.8), [(1, 60), (-1, 60)],
                               [koekkenbord(.33)], rystestreger,
                               lambda p: [Kasse((-.17, .0, -.33), (.27, PLADE + ryst(p), .33), (120, 126, 138))]),
}
