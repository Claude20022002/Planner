# Convertit les rendus de `rendre.py` en WebP, relève poids et temps, et compose la planche de revue de la famille.
# Hors de Blender, avec Pillow : python planche.py <dossier des rendus> [--titre …]
import argparse
import json
from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from roles import ROLES  # noqa: E402

NOMS = {"enseignant": "Enseignant", "eleve": "Élève", "administration": "Administration",
        "parent": "Parent", "vacataire": "Vacataire", "direction": "Direction (comparatif)"}
TRAITS = {"enseignant": "veste zippée, carnet", "eleve": "pull, sac à dos",
          "administration": "carré, casque d’accueil, classeur à onglets",
          "parent": "manteau long, écharpe, barbe, téléphone",
          "vacataire": "queue de cheval, sacoche, gobelet",
          "direction": "veste à revers, pochette, lunettes, tablette"}
VUES = (("face", "Face"), ("trois-quarts", "Trois quarts"))
CADRE = (106, 0, 406, 512)  # même découpe pour tous : les tailles restent comparables


def police(gras, taille):
    fichier = "segoeuib.ttf" if gras else "segoeui.ttf"
    try:
        return ImageFont.truetype(f"C:/Windows/Fonts/{fichier}", taille)
    except OSError:
        return ImageFont.load_default(taille)


def teinte_claire(hexadecimale, part=.86):
    couleur = [int(hexadecimale[i:i + 2], 16) for i in (0, 2, 4)]
    return tuple(round(c + (255 - c) * part) for c in couleur)


def teinte_sombre(hexadecimale, part=.35):
    return tuple(round(int(hexadecimale[i:i + 2], 16) * (1 - part)) for i in (0, 2, 4))


def octets(n):
    return f"{n:,}".replace(",", "\u202f")


def convertir(dossier):
    mesures = {}
    for nom in ROLES:
        temps = json.loads((dossier / f"{nom}-rendus.json").read_text(encoding="utf-8"))
        for vue, _ in VUES:
            png = dossier / f"{nom}-{vue}.png"
            image = Image.open(png)
            webp = png.with_suffix(".webp")
            image.save(webp, "WEBP", quality=82, method=6)  # réglages de VIT-26b
            alpha_identique = Image.open(webp).getchannel("A").tobytes() == image.getchannel("A").tobytes()
            mesures[f"{nom}-{vue}"] = {"secondes": temps[vue]["secondes"], "octets_png": png.stat().st_size,
                                       "octets_webp": webp.stat().st_size, "taille": list(image.size),
                                       "cadre_alpha": list(image.getchannel("A").getbbox()),
                                       "alpha_identique": alpha_identique}
    (dossier / "mesures.json").write_text(json.dumps(mesures, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return mesures


def composer(dossier, mesures, titre):
    vignette_l, vignette_h, marge, colonnes = 255, 435, 40, 3
    carte_l, carte_h = 2 * vignette_l + 3 * 20, 74 + vignette_h + 74
    largeur = colonnes * carte_l + (colonnes + 1) * marge
    lignes = -(-len(ROLES) // colonnes)
    hauteur = 175 + lignes * (carte_h + marge) + 30
    planche = Image.new("RGB", (largeur, hauteur), (244, 243, 241))
    dessin = ImageDraw.Draw(planche)
    dessin.text((marge + 4, 34), "PLANNER  /  VIT-26c", font=police(True, 18), fill=(54, 84, 96))
    dessin.text((marge, 62), titre, font=police(True, 46), fill=(24, 42, 54))
    dessin.text((marge + 4, 124), "Six figurines Blender sur fond transparent · même script, même éclairage, "
                "même échelle · vignettes WebP sur fond clair", font=police(False, 20), fill=(84, 96, 104))
    for rang, (nom, role) in enumerate(ROLES.items()):
        x = marge + (rang % colonnes) * (carte_l + marge)
        y = 175 + (rang // colonnes) * (carte_h + marge)
        dessin.rounded_rectangle((x, y, x + carte_l, y + carte_h), 22, fill="white", outline=(222, 222, 222))
        dessin.text((x + 22, y + 16), NOMS[nom], font=police(True, 26), fill=teinte_sombre(role["haut"]))
        dessin.text((x + 22, y + 50), TRAITS[nom], font=police(False, 16), fill=(100, 108, 114))
        for i, (vue, libelle) in enumerate(VUES):
            vx, vy = x + 20 + i * (vignette_l + 20), y + 74
            dessin.rounded_rectangle((vx, vy, vx + vignette_l, vy + vignette_h), 16, fill=teinte_claire(role["haut"]))
            image = Image.open(dossier / f"{nom}-{vue}.webp").convert("RGBA").crop(CADRE)
            image = image.resize((vignette_l, vignette_h), Image.LANCZOS)
            planche.paste(image, (vx, vy), image)
            mesure = mesures[f"{nom}-{vue}"]
            dessin.text((vx + 2, vy + vignette_h + 10), libelle, font=police(True, 18), fill=(30, 40, 48))
            dessin.text((vx + 2, vy + vignette_h + 36),
                        f"{octets(mesure['octets_webp'])} o WebP · {str(mesure['secondes']).replace('.', ',')} s",
                        font=police(False, 16), fill=(90, 100, 108))
    dessin.text((marge + 4, hauteur - 34), "512 × 512 px par vue  /  Cycles CPU, 32 échantillons  /  Blender 5.2.3 LTS",
                font=police(False, 16), fill=(90, 100, 108))
    sortie = dossier / "planche-vit-26c-famille.png"
    planche.save(sortie, optimize=True)
    return sortie


if __name__ == "__main__":
    arguments = argparse.ArgumentParser(description="WebP, mesures et planche des figurines de Planner.")
    arguments.add_argument("dossier", type=Path)
    arguments.add_argument("--titre", default="Famille des figurines")
    options = arguments.parse_args()
    print(composer(options.dossier, convertir(options.dossier), options.titre))
