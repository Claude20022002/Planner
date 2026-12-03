# Assemble les planches WebP de la vitrine et la planche d’expressions de l’atelier (Pillow).
import argparse
import json
from functools import reduce
from pathlib import Path

from PIL import Image, ImageDraw

from planche import NOMS, police, teinte_claire
from roles import ROLES

GESTES = {
    "enseignant": ("montrer", 296),
    "eleve": ("assis", 244),
    "administration": ("montrer", 192),
}
IMAGES = 8
LIBELLES = {
    "sourire-calme": "Sourire calme",
    "grand-sourire": "Grand sourire",
    "sourcils-leves": "Sourcils levés",
    "clin-d-oeil": "Clin d’œil",
    "concentre": "Concentré",
}


def union(a, b):
    return min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])


def webp(rendus, dossier):
    dossier.mkdir(parents=True, exist_ok=True)
    mesures = {}
    for role, (pose, hauteur) in GESTES.items():
        originaux = [Image.open(rendus / f"{role}-geste-{i}.png").convert("RGBA") for i in range(IMAGES)]
        gauche, haut, droite, bas = reduce(union, (image.getchannel("A").getbbox() for image in originaux))
        cadre = gauche - 2, haut - 2, droite + 2, bas + 2
        largeur = round((cadre[2] - cadre[0]) * hauteur / (cadre[3] - cadre[1]))
        planche = Image.new("RGBA", (largeur, hauteur * IMAGES))
        for i, image in enumerate(originaux):
            cadre_image = image.crop(cadre).resize((largeur, hauteur), Image.Resampling.LANCZOS)
            planche.paste(cadre_image, (0, i * hauteur))
        nom = f"{role}-{pose}"
        fixe, sequence = dossier / f"{nom}.webp", dossier / f"{nom}-geste.webp"
        # Les deux encodages gardent le même cadrage.
        cadre_image.save(fixe, quality=82, method=6)
        # Emploi du temps inclut aussi les affiches et le guide de VIT-25.
        qualite, qualite_alpha = (30, 50) if role == "enseignant" else (55, 100)
        planche.save(sequence, quality=qualite, alpha_quality=qualite_alpha, method=6)
        mesures[nom] = {"largeur": largeur, "hauteur": hauteur, "images": IMAGES,
                        "fixe_octets": fixe.stat().st_size, "sequence_octets": sequence.stat().st_size}
    return mesures


def planche_expressions(rendus, sortie):
    taille, pas, marge = 176, 188, 28
    planche = Image.new("RGB", (175 + len(LIBELLES) * pas + marge, 100 + len(ROLES) * pas + marge), "#f1f0eb")
    dessin = ImageDraw.Draw(planche)
    dessin.text((marge, 21), "Expressions des personnages de Planner", font=police(True, 31), fill="#263544")
    for i, libelle in enumerate(LIBELLES.values()):
        dessin.text((175 + i * pas + taille // 2, 74), libelle, anchor="mt", font=police(True, 17), fill="#263544")
    for i, (role, reglage) in enumerate(ROLES.items()):
        y = 100 + i * pas
        dessin.text((marge, y + taille // 2), NOMS[role].split(" (")[0],
                    anchor="lm", font=police(True, 18), fill="#263544")
        for j, cle in enumerate(LIBELLES):
            x = 175 + j * pas
            vignette = Image.open(rendus / f"{role}-expression-{cle}.png").convert("RGBA")
            vignette = vignette.resize((taille, taille), Image.Resampling.LANCZOS)
            fond = Image.new("RGB", (taille, taille), teinte_claire(reglage["haut"]))
            fond.paste(vignette, (0, 0), vignette)
            planche.paste(fond, (x, y))
    planche.save(sortie, optimize=True)


if __name__ == "__main__":
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument("rendus", type=Path)
    options.add_argument("--medias", type=Path)
    options.add_argument("--planche-expressions", type=Path)
    args = options.parse_args()
    if args.medias:
        print(json.dumps(webp(args.rendus, args.medias), indent=2))
    if args.planche_expressions:
        planche_expressions(args.rendus, args.planche_expressions)
