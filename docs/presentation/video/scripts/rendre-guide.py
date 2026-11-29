"""Rend les images du guide Emploi du temps à partir des captures Playwright."""
import json
import sys
from pathlib import Path

from PIL import Image


def rendre(captures, sortie):
    sortie.mkdir(parents=True, exist_ok=True)
    for langue in ("fr", "en"):
        dossier = captures / langue
        positions = json.loads((dossier / "positions.json").read_text(encoding="utf-8"))
        for nom, largeur in (("guide-grille", 1104), ("guide-export", 680)):
            p = positions[nom]
            hauteur = round(largeur * 5 / 8)
            with Image.open(dossier / (nom + ".png")) as image:
                gauche = min(image.width - largeur, max(0, round(p["x"] + p["width"] / 2 - largeur / 2)))
                haut = min(image.height - hauteur, max(0, round(p["y"] + min(p["height"], 250) / 2 - hauteur / 2)))
                cadre = image.crop((gauche, haut, gauche + largeur, haut + hauteur))
                poster = cadre.convert("RGB").resize((640, 400), Image.Resampling.LANCZOS)
            fichier = sortie / f"{nom}-{langue}.webp"
            for qualite in (72, 65, 58, 51, 44, 37):
                poster.save(fichier, format="WEBP", quality=qualite, method=6)
                if fichier.stat().st_size <= 10_000:
                    break
            taille = fichier.stat().st_size
            print(f"{fichier.name} {taille} octets")
            if taille > 10_000:
                raise SystemExit(f"Budget de capture dépassé pour {fichier.name}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage : python rendre-guide.py <captures> <sortie>")
    rendre(*(Path(argument) for argument in sys.argv[1:]))
