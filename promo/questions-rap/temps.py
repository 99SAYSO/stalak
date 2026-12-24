#!/usr/bin/env python3
"""Les minutages d'un film « questions rap », tirés de sa voix finie.

  python3 -I promo/questions-rap/temps.py rap-04-gold-record voix.mp3 promo/questions-rap/temps-b.json

Lit `voix.mp3` et `voix.json` (écrits par voix.py), vérifie que la voix dit le script validé (scripts.py) mot pour mot, puis écrit
{ duree, plans: [début de chaque plan], mots: [[mot, début, fin, plan], …], bouche: [ouverture de la bouche, 30 valeurs par seconde] }.
La bouche suit le volume en décibels : fermée à -37,8 dB, grande ouverte à -12 dB (la même règle que pour le film A).
"""
import json
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scripts  # noqa: E402

SR, IPS = 48000, 30


def main():
    nom, voix, sortie = sys.argv[1:4]
    plans = scripts.VIDEOS[nom]["plans"]
    v = json.load(open(voix.rsplit(".", 1)[0] + ".json", encoding="utf-8"))
    attendus = [(m, i + 1) for i, p in enumerate(plans) for m in p[1].replace("stalak.app", "stalak dot app").split()]
    dits = [m["mot"] for m in v["mots"]]
    if [m for m, _ in attendus] != dits:
        sys.exit("la voix ne dit pas le script : " + str([(a, b) for (a, _), b in zip(attendus, dits) if a != b][:5]))
    mots = [[m["mot"], m["debut"], m["fin"], p] for m, (_, p) in zip(v["mots"], attendus)]
    debuts = [0.0] + [next(m[1] for m in mots if m[3] == p) for p in range(2, len(plans) + 1)]
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", voix, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(brut, np.float32).astype(np.float64)
    n = int(np.ceil(len(x) / SR * IPS))
    niveau = [np.sqrt(np.mean(x[max(0, i * SR // IPS - 1200):i * SR // IPS + 1200] ** 2) + 1e-12) for i in range(n)]
    bouche = np.clip((20 * np.log10(niveau) + 37.8) / 25.8, 0, 1)
    json.dump({"duree": round(len(x) / SR, 4), "plans": [round(d, 3) for d in debuts], "mots": mots, "bouche": [round(float(b), 2) for b in bouche]},
              open(sortie, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"{sortie} : {len(x) / SR:.2f} s, {len(mots)} mots, {len(debuts)} plans")
    for p, d in enumerate(debuts, 1):
        print(f"  plan {p:2d}  {d:6.2f} s  " + " ".join(m[0] for m in mots if m[3] == p))


if __name__ == "__main__":
    main()
