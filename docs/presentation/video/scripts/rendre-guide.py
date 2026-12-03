"""Rend les images du guide Emploi du temps à partir des captures Playwright."""
import io
import json
import sys
from pathlib import Path

from PIL import Image


def enregistrer_webp(image, fichier, maximum):
    for qualite in (72, 65, 58, 51, 44, 37, 30, 23, 19, 15):
        image.save(fichier, format="WEBP", quality=qualite, method=6)
        taille = fichier.stat().st_size
        if taille <= maximum:
            return taille
    raise SystemExit(f"Budget de capture dépassé pour {fichier.name}")


def rendre(captures, sortie):
    sortie.mkdir(parents=True, exist_ok=True)
    for langue in ("fr", "en"):
        dossier = captures / langue
        positions = json.loads((dossier / "positions.json").read_text(encoding="utf-8"))
        for nom, largeur in (("guide-grille", 1104), ("guide-mois", 930)):
            p = positions[nom]
            hauteur = round(largeur * 5 / 8)
            with Image.open(dossier / (nom + ".png")) as image:
                gauche = min(image.width - largeur, max(0, round(p["x"] + p["width"] / 2 - largeur / 2)))
                haut = min(image.height - hauteur, max(0, round(p["y"] + min(p["height"], 250) / 2 - hauteur / 2)))
                cadre = image.crop((gauche, haut, gauche + largeur, haut + hauteur))
                poster = cadre.convert("RGB").resize((640, 400), Image.Resampling.LANCZOS)
            fichier = sortie / f"{nom}-{langue}.webp"
            taille = enregistrer_webp(poster, fichier, 7_500)
            print(f"{fichier.name} {taille} octets")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage : python rendre-guide.py <captures> <sortie>")
    if sys.argv[1] == "--image":
        with Image.open(io.BytesIO(sys.stdin.buffer.read())) as cadre:
            enregistrer_webp(cadre.convert("RGB"), Path(sys.argv[2]), 11_000)
    else:
        rendre(*(Path(argument) for argument in sys.argv[1:]))
