# Assemble les rendus en une planche WebP par personnage : une ligne par clip, une colonne par image.
# Lancement : python construire_planches.py <dossier des rendus> <dossier personnages>
import json, sys
from functools import reduce
from pathlib import Path
from PIL import Image

RENDUS, SORTIE = Path(sys.argv[1]), Path(sys.argv[2])
CLIPS = {"salut": 7, "salut-boucle": 4, "montrer": 7, "reflechir": 7, "oups": 7, "bravo": 7}
HAUTEUR = 420
manifeste = {"clips": list(CLIPS), "images": CLIPS}
# Les trois guides du prototype : l'accueil, un enseignant, un élève.
for role in ("administration", "enseignant", "eleve"):
    images = {c: [Image.open(RENDUS / f"{role}-{c}-{i}.png").convert("RGBA") for i in range(n)] for c, n in CLIPS.items()}
    boites = [im.getchannel("A").getbbox() for liste in images.values() for im in liste]
    g, h, d, b = reduce(lambda a, c: (min(a[0], c[0]), min(a[1], c[1]), max(a[2], c[2]), max(a[3], c[3])), boites)
    cadre = (g - 4, h - 4, d + 4, b + 2)
    largeur = round((cadre[2] - cadre[0]) * HAUTEUR / (cadre[3] - cadre[1]))
    colonnes = max(CLIPS.values())
    planche = Image.new("RGBA", (largeur * colonnes, HAUTEUR * len(CLIPS)))
    for ligne, (clip, liste) in enumerate(images.items()):
        for col, im in enumerate(liste):
            planche.paste(im.crop(cadre).resize((largeur, HAUTEUR), Image.Resampling.LANCZOS), (col * largeur, ligne * HAUTEUR))
    fichier = SORTIE / f"{role}.webp"
    planche.save(fichier, quality=80, alpha_quality=90, method=6)
    manifeste[role] = {"largeur": largeur, "hauteur": HAUTEUR}
    print(role, largeur, "x", HAUTEUR, fichier.stat().st_size, "octets")
print(json.dumps(manifeste))
