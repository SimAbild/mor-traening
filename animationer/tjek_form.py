"""Kontrollerer formen i hvert eneste billede mod docs/OEVELSER.md."""
import sys

import numpy as np

from figur import LAAR, OVERARM, SKINNEBEN, UNDERARM, enhed
from oevelser import OEVELSER

fejl = []


def krav(navn, tekst, ok, maalt):
    print(f"{'OK  ' if ok else 'FEJL'} {navn:16} {tekst} ({maalt})")
    if not ok:
        fejl.append((navn, tekst))


def vinkel(a, b, c):
    return np.degrees(np.arccos(np.clip(enhed(a - b) @ enhed(c - b), -1, 1)))


def mellem_retninger(a, b):
    return np.degrees(np.arccos(np.clip(enhed(a) @ enhed(b), -1, 1)))


def flyt(punkter):
    p = np.array(punkter)
    return np.linalg.norm(p - p[0], axis=1).max() * 100


K = {n: [o.stilling(p) for p, _ in o.forloeb] for n, o in OEVELSER.items()}
knae = lambda k, s: vinkel(k.hofte[s], k.knae[s], k.ankel[s])
taaled = lambda k, s: k.ankel[s] + k.saal[s] * .053 + k.taa[s] * .115

for navn, kroppe in K.items():
    afvig = max(abs(np.linalg.norm(a - b) - l) for k in kroppe for s in (1, -1) for a, b, l in (
        (k.hofte[s], k.knae[s], LAAR), (k.knae[s], k.ankel[s], SKINNEBEN),
        (k.skulder[s], k.albue[s], OVERARM), (k.albue[s], k.haand[s], UNDERARM)))
    krav(navn, "knogler har samme længde i alle billeder", afvig < .003, f"{afvig * 1000:.1f} mm")
    lavest = min(min(d[0][1] - d[2], d[1][1] - d[3]) for k in kroppe for d in k.dele())
    krav(navn, "ingen kropsdele synker ned i gulvet", lavest > -.02, f"{lavest * 100:.1f} cm")

h = K["hinge"]
top, bund = h[0], h[16]
krav("hinge", "numsen skubbes bagud", top.midte[0] - bund.midte[0] > .15, f"{(top.midte[0] - bund.midte[0]) * 100:.0f} cm")
krav("hinge", "hoften går mere bagud end ned", top.midte[0] - bund.midte[0] > 3 * (top.midte[1] - bund.midte[1]), f"{(top.midte[1] - bund.midte[1]) * 100:.0f} cm ned")
krav("hinge", "ryggen er neutral, hverken svaj eller runding", max(mellem_retninger(k.baekken_op, k.ryg_op) for k in h) < 1, "bækken og ryg på linje")
krav("hinge", "knæene beholder samme bløde bøjning", np.ptp([knae(k, 1) for k in h]) < 2, f"{knae(top, 1):.0f}-{knae(bund, 1):.0f} grader")
krav("hinge", "fødderne står stille", flyt([k.ankel[1] for k in h]) < .1, "0 cm")
krav("hinge", "læner sig ikke bagover i toppen", top.ryg_op[0] >= 0, "oprejst")

h = K["sideplanke"]
slut = h[13]
midt_kn = (slut.knae[1] + slut.knae[-1]) / 2
krav("sideplanke", "lige linje fra skulder til knæ", vinkel(slut.laend + slut.ryg_op * .325, slut.midte, midt_kn) > 177, f"{vinkel(slut.laend + slut.ryg_op * .325, slut.midte, midt_kn):.0f} grader")
krav("sideplanke", "hoften føres frem og op", slut.midte[2] - h[0].midte[2] > .08 and slut.midte[1] > h[0].midte[1] + .03, f"{(slut.midte[2] - h[0].midte[2]) * 100:.0f} cm frem, {(slut.midte[1] - h[0].midte[1]) * 100:.0f} cm op")
krav("sideplanke", "albuen er lige under skulderen", np.linalg.norm((slut.albue[-1] - slut.skulder[-1])[[0, 2]]) < .02, "lodret overarm")
krav("sideplanke", "hofte over hofte", abs(slut.side[2]) < .02, "ingen rotation")
krav("sideplanke", "albuen flytter sig ikke", flyt([k.albue[-1] for k in h]) < .1, "0 cm")
skulder = max(np.linalg.norm(k.albue[-1] + enhed(k.skulder[-1] - k.albue[-1]) * OVERARM - k.skulder[-1]) for k in h)
krav("sideplanke", "støttearmen passer til skulderen", skulder < .003, f"{skulder * 1000:.1f} mm")

h = K["donkey-kicks"]
krav("donkey-kicks", "bækken og lænd ligger helt stille", flyt([k.midte for k in h]) < .1 and flyt([k.laend for k in h]) < .1, "0 cm")
loeft = max(k.knae[1][1] for k in h) - h[0].knae[1][1]
krav("donkey-kicks", "knæet løftes kun lidt", .04 < loeft < .07, f"{loeft * 100:.0f} cm")
krav("donkey-kicks", "knæet er bøjet hele tiden", all(80 < knae(k, 1) < 105 for k in h), f"{min(knae(k, 1) for k in h):.0f}-{max(knae(k, 1) for k in h):.0f} grader")
tidlig = next(k for k in h if k.muskler[0][4] > .5)
krav("donkey-kicks", "ballen spændes, før benet løftes", tidlig.knae[1][1] - h[0].knae[1][1] < .005, "spænd først")

h = K["hoftestraek"]
start, slut = h[0], h[18]
tuck = lambda k: np.degrees(np.arctan2(k.baekken_op[0], k.baekken_op[1]))
foer = [k for k in h[:19] if k.midte[0] - start.midte[0] < .005]
krav("hoftestraek", "tuck er færdig, før hoften skubbes frem", tuck(foer[-1]) < -10, f"bækken {tuck(start):.0f} til {tuck(foer[-1]):.0f} grader")
krav("hoftestraek", "tuck holdes under hele skubbet", max(tuck(k) for k in h[8:19]) < -10, "holdes")
krav("hoftestraek", "det stående ben er lige", min(knae(k, 1) for k in h) > 177, f"{min(knae(k, 1) for k in h):.0f} grader")
krav("hoftestraek", "overkroppen er rank", max(mellem_retninger(k.ryg_op, np.array([0, 1, 0])) for k in h) < 3, "lodret")
krav("hoftestraek", "begge fødder står stille", max(flyt([k.ankel[s] for k in h]) for s in (1, -1)) < .1, "0 cm")

h = K["elephant-walks"]
krav("elephant-walks", "det strakte ben er lige på begge sider", knae(h[0], 1) > 177 and knae(h[15], -1) > 177, f"{knae(h[0], 1):.0f} og {knae(h[15], -1):.0f} grader")
skraa = max(mellem_retninger((k.hofte[s] - k.ankel[s]) * [1, 1, 0], np.array([0, 1, 0])) for k, s in ((h[0], 1), (h[15], -1)))
krav("elephant-walks", "det strakte ben står lodret", skraa < 1, f"{skraa:.1f} grader skråt")
krav("elephant-walks", "det andet knæ er tydeligt bøjet", knae(h[0], -1) < 150 and knae(h[15], 1) < 150, f"{knae(h[0], -1):.0f} grader")
krav("elephant-walks", "lang, lige ryg", max(mellem_retninger(k.baekken_op, k.ryg_op) for k in h) < 1, "bækken og ryg på linje")
krav("elephant-walks", "forfødderne glider ikke", max(flyt([taaled(k, s) for k in h]) for s in (1, -1)) < .1, "0 cm")
krav("elephant-walks", "hælen er i gulvet på det strakte ben", abs(h[0].taa[1][1]) < .01 and abs(h[15].taa[-1][1]) < .01, "flad fod")

h = K["vibrationsbraet"]
krav("vibrationsbraet", "knæene er bøjet mindst 20 grader", max(knae(k, 1) for k in h) < 160, f"{180 - knae(h[0], 1):.0f} grader")
krav("vibrationsbraet", "hovedet er roligt", flyt([k.laend + k.ryg_op * .5 for k in h]) < .4, f"{flyt([k.laend for k in h]):.1f} cm")

print(f"\n{len(fejl)} fejl")
sys.exit(bool(fejl))
