#!/usr/bin/env python3
"""Règle une voix ElevenLabs sur le débit des vidéos rap qui marchent, sans changer son timbre.

  python3 -I promo/questions-rap/voix.py entree.mp3 sortie.mp3 [--mots mots.json] [--debit 3.7] [--blanc 90] [--ecart 0.07] [--ton 0] [--seuil -36]

1. raccourcit les silences entre les phrases à `--blanc` millièmes de seconde (le début et la fin aussi) ;
2. si `--mots` est donné, accélère ou ralentit très légèrement (`--ecart`, 7 % au plus sauf demande) pour tomber sur `--debit` mots par seconde ;
3. avec `--ton`, monte ou descend la voix de quelques demi-tons (la même voix sort un peu plus grave ou plus aiguë d'une génération à l'autre) ;
4. met le volume au niveau des réseaux (-14 LUFS) ;
5. écrit à côté `sortie.json` : chaque mot avec son nouveau début et sa nouvelle fin, pour les sous-titres et les images.

Mesures du 24/12/2026 sur 7 vidéos TikTok rap avec voix off (0,3 à 3,6 millions de vues), même outil des deux côtés :
débit 2,9 à 4,6 mots par seconde (la plus vue : 3,7) ; trous sans voix de 0,2 à 0,3 s, 4 à 19 % du temps ;
chaque phrase monte de 5 à 8 demi-tons sur ses premiers mots puis descend jusqu'au bout.
ElevenLabs laisse d'origine 27 à 35 % de trous : c'est ce que ce script corrige.
"""
import argparse
import json
import subprocess

import numpy as np

SR = 48000
ECART_MAX = 0.07  # la hauteur et le timbre ne bougent pas ; au-delà, une voix accélérée finit par s'entendre


def lire(chemin):
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", chemin, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                          capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32)


def silences(x, pas=240, fenetre=480, seuil_db=-36, mini=0.05):
    """Les silences, en secondes : niveau 36 dB sous les moments forts."""
    n = (len(x) - fenetre) // pas
    cumul = np.concatenate([[0.0], np.cumsum(x.astype(np.float64) ** 2)])
    debut = np.arange(n) * pas
    niveau = np.sqrt((cumul[debut + fenetre] - cumul[debut]) / fenetre)
    calme = niveau < np.percentile(niveau, 98) * 10 ** (seuil_db / 20)
    bords = np.flatnonzero(np.diff(np.concatenate([[0], calme.astype(np.int8), [0]])))
    centre = fenetre / 2 / SR
    trouves = [(a * pas / SR + (centre if a else 0), len(x) / SR if b == n else b * pas / SR + centre)
               for a, b in zip(bords[::2], bords[1::2])]
    return [(a, b) for a, b in trouves if b - a >= mini]


def resserre(x, blanc, seuil=-36):
    """Garde `blanc` secondes de chaque silence (`seuil` : à combien de décibels sous les moments forts commence un silence). Renvoie le son et la table [ancien début, ancienne fin, nouveau début]."""
    duree = len(x) / SR
    garde, t = [], 0.0
    for a, b in silences(x, seuil_db=seuil):
        if a <= 0.001:                      # avant le premier mot : la voix part tout de suite
            t = max(0.0, b - 0.012)
        elif b >= duree - 0.001:            # après le dernier mot
            garde.append((t, min(duree, a + 0.05)))
            t = None
        elif b - a > blanc:
            garde.append((t, a + blanc / 2))
            t = b - blanc / 2
    if t is not None:
        garde.append((t, duree))
    fondu = int(0.006 * SR)
    sortie, table, pos = np.zeros(len(x) + fondu, np.float32), [], 0
    for k, (a, b) in enumerate(garde):
        morceau = x[int(a * SR):int(b * SR)].copy()
        rampe = np.linspace(0, 1, fondu, dtype=np.float32)
        morceau[:fondu] *= rampe
        morceau[-fondu:] *= rampe[::-1]
        if k:
            pos -= fondu
        sortie[pos:pos + len(morceau)] += morceau
        table.append((a, b, pos / SR))
        pos += len(morceau)
    return sortie[:pos], table


def place(t, table):
    """Où tombe l'instant `t` de l'original dans le son resserré."""
    for a, b, nouveau in table:
        if t < a:
            return nouveau
        if t <= b:
            return nouveau + t - a
    a, b, nouveau = table[-1]
    return nouveau + b - a


def ffmpeg(x, filtres, sortie=None):
    commande = ["ffmpeg", "-hide_banner", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", filtres]
    commande += ["-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "192k", sortie] if sortie else ["-f", "null", "-"]
    return subprocess.run(commande, input=x.tobytes(), capture_output=True, check=True).stderr.decode()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("entree")
    p.add_argument("sortie")
    p.add_argument("--mots", help="les minutages rendus par ElevenLabs : [{text, start, end}]")
    p.add_argument("--debit", type=float, default=3.7, help="mots dits par seconde")
    p.add_argument("--blanc", type=float, default=90, help="silence gardé entre deux phrases, en millièmes de seconde")
    p.add_argument("--ecart", type=float, default=ECART_MAX, help="changement de vitesse permis au plus (0.07 = 7 %%)")
    p.add_argument("--ton", type=float, default=0, help="demi-tons à ajouter pour retrouver la hauteur moyenne des autres vidéos")
    p.add_argument("--seuil", type=float, default=-36, help="à combien de décibels sous les moments forts commence un silence ; -42 garde les fins de mots soufflées (« fame », « SAINT »)")
    o = p.parse_args()

    x, table = resserre(lire(o.entree), o.blanc / 1000, o.seuil)
    duree, tempo, dits = len(x) / SR, 1.0, []
    if o.mots:
        # les indications entre crochets ne sont pas dites
        crochet = False
        for m in json.load(open(o.mots, encoding="utf-8")):
            crochet = crochet or m["text"].startswith("[")
            if not crochet:
                dits.append(m)
            elif m["text"].endswith("]"):
                crochet = False
        naturel = len(dits) / duree
        tempo = float(np.clip(o.debit / naturel, 1 - o.ecart, 1 + o.ecart))
        print(f"{len(dits)} mots, {naturel:.2f} mots par seconde après les silences, vitesse x{tempo:.3f}")
    ton = 2 ** (o.ton / 12)
    etire = f"rubberband=tempo={tempo:.5f}:pitch={ton:.5f}:pitchq=quality:formant=preserved," if abs(tempo - 1) > 0.002 or o.ton else ""
    mesure = ffmpeg(x, etire + "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json")
    m = json.loads(mesure[mesure.rindex("{"):mesure.rindex("}") + 1])
    ffmpeg(x, etire + "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:"
           f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
           f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}", o.sortie)
    mots = [{"mot": q["text"], "debut": round(place(q["start"], table) / tempo, 3), "fin": round(place(q["end"], table) / tempo, 3)}
            for q in dits]
    final = duree / tempo
    json.dump({"duree": round(final, 3), "debit": round(len(mots) / final, 2) if mots else None, "mots": mots},
              open(o.sortie.rsplit(".", 1)[0] + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{o.sortie} : {final:.2f} s" + (f", {len(mots) / final:.2f} mots par seconde" if mots else ""))


if __name__ == "__main__":
    main()
