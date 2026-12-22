"""Laver animationerne. Kræver numpy og pillow.

python lav_animationer.py              alle øvelser
python lav_animationer.py hinge        én øvelse
python lav_animationer.py --ark ud.png tre stillinger fra hver øvelse, til hurtig kontrol
"""
import os

for navn in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS"):
    os.environ[navn] = "1"                       # én tråd pr. proces er hurtigst her

import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

from oevelser import OEVELSER
from tegner import tegn

MEDIER = Path(__file__).resolve().parent.parent / "medier"


def billede(opgave):
    navn, p = opgave
    o = OEVELSER[navn]
    return tegn(o.stilling(p), o.kasser + (o.plade(p) if o.plade else []), o.kamera, o.rystelser(p))


def main():
    if "--ark" in sys.argv:
        i = sys.argv.index("--ark")
        navne = sys.argv[i + 2:] or list(OEVELSER)
        felter = [(n, p) for n in navne for p in ((1, 0, -1) if n == "elephant-walks" else (0, .45, 1))]
        with ProcessPoolExecutor(6) as pulje:
            billeder = list(pulje.map(billede, felter))
        ark = Image.new("RGB", (3 * 640, len(navne) * 480))
        for nr, b in enumerate(billeder):
            ark.paste(b, (nr % 3 * 640, nr // 3 * 480))
        ark.save(sys.argv[i + 1])
        return
    navne = sys.argv[1:] or list(OEVELSER)
    unikke = [(n, p) for n in navne for p in dict.fromkeys(p for p, _ in OEVELSER[n].forloeb)]
    with ProcessPoolExecutor(6) as pulje:
        faerdige = dict(zip(unikke, pulje.map(billede, unikke)))
    for n in navne:
        ramme = [faerdige[n, p] for p, _ in OEVELSER[n].forloeb]
        ramme[0].save(MEDIER / f"{n}.webp", save_all=True, append_images=ramme[1:],
                      duration=[ms for _, ms in OEVELSER[n].forloeb], loop=0, quality=82, method=4)


if __name__ == "__main__":
    main()
