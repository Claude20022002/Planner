# Rend les états animés d'un guide de formulaire (façon Visme Forms) avec les figurines de Planner.
# Lancement : blender -b -P animer.py -- <dossier de sortie> --role administration [--essai]
import argparse
import json
from pathlib import Path
import sys
from time import perf_counter

import bpy

# Modules des figurines de VIT-26, lus sans être modifiés : <racine du dépôt>/vitrine/outils/personnages.
DEPOT = Path(__file__).resolve().parents[4] / "vitrine" / "outils" / "personnages"
sys.dont_write_bytecode = True
sys.path.insert(0, str(DEPOT))
from rendre import palette, portrait, preparer_scene  # noqa: E402
from roles import ROLES  # noqa: E402
from atelier import construire_personnage  # noqa: E402
from expressions import regler  # noqa: E402
from poses import appliquer, quaternions, viser  # noqa: E402


def articulations(rig):
    quaternions(rig)
    bpy.context.view_layer.update()
    return {os.name: (os.rotation_quaternion.copy(), os.scale.copy(), os.location.copy())
            for os in rig.pose.bones}


def poser(rig, etat):
    for os in rig.pose.bones:
        rotation, echelle, position = etat[os.name]
        os.rotation_mode = "QUATERNION"
        os.rotation_quaternion = rotation
        os.scale = echelle
        os.location = position


def melanger(rig, a, b, t):
    for os in rig.pose.bones:
        ra, ea, pa = a[os.name]
        rb, eb, pb = b[os.name]
        os.rotation_mode = "QUATERNION"
        os.rotation_quaternion = ra.slerp(rb, t)
        os.scale = ea.lerp(eb, t)
        os.location = pa.lerp(pb, t)
    bpy.context.view_layer.update()


def bras_libre(rig, directions):
    libre = rig["Main libre"]
    signe = -1 if libre == "G" else 1
    for segment, (x, y, z) in zip(("Bras", "Avant-bras", "Main"), directions):
        viser(rig.pose.bones[f"{segment}.{libre}"], (signe * x, y, z))


def etats(rig, taille):
    """Poses clés : repos et une pose par état du guide."""
    cles = {}
    appliquer(rig, None, taille)
    cles["repos"] = articulations(rig)
    appliquer(rig, "accueillir", taille)
    cles["salut"] = articulations(rig)
    # Main qui s'agite : l'avant-bras et la main penchent vers l'extérieur.
    appliquer(rig, "accueillir", taille)
    bras_libre(rig, ((.30, -.35, .92), (.55, -.24, .80), (.60, -.20, .78)))
    cles["salut-bis"] = articulations(rig)
    appliquer(rig, "montrer", taille)
    cles["montrer"] = articulations(rig)
    appliquer(rig, "reflechir", taille)
    cles["reflechir"] = articulations(rig)
    appliquer(rig, None, taille)
    os = rig.pose.bones
    os["Tête"].rotation_mode = "XYZ"
    from math import radians
    os["Tête"].rotation_euler = (radians(-4), radians(12), radians(8))
    bras_libre(rig, ((.62, -.30, -.72), (.75, -.45, .10), (.70, -.50, .20)))
    cles["oups"] = articulations(rig)
    appliquer(rig, None, taille)
    os["Tête"].rotation_mode = "XYZ"
    os["Tête"].rotation_euler = (radians(-6), radians(-6), 0)
    bras_libre(rig, ((.38, -.12, .92), (.18, -.10, .98), (.12, -.12, 1)))
    cles["bravo"] = articulations(rig)
    return cles


# Chaque clip : (pose de départ, pose d'arrivée, visage de départ, visage d'arrivée, images)
CLIPS = {
    "salut": ("repos", "salut", {}, {"grand-sourire": 1, "sourcils-leves": .6}, 7),
    "salut-boucle": ("salut", "salut-bis", {"grand-sourire": 1, "sourcils-leves": .6},
                     {"grand-sourire": 1, "sourcils-leves": .6}, 4),
    "montrer": ("repos", "montrer", {}, {"grand-sourire": .35, "sourcils-leves": .5}, 7),
    "reflechir": ("repos", "reflechir", {}, {"concentre": 1}, 7),
    "oups": ("repos", "oups", {}, {"sourcils-leves": 1}, 7),
    "bravo": ("repos", "bravo", {}, {"grand-sourire": 1, "clin-d-oeil": 1}, 7),
}


def visage(expressions, a, b, t):
    cles = set(a) | set(b)
    regler(expressions, **{c: a.get(c, 0) + (b.get(c, 0) - a.get(c, 0)) * t for c in cles})


def main():
    arguments = argparse.ArgumentParser()
    arguments.add_argument("dossier", type=Path)
    arguments.add_argument("--role", default="administration", choices=tuple(ROLES))
    arguments.add_argument("--essai", action="store_true")
    arguments.add_argument("--echantillons", type=int, default=32)
    options = arguments.parse_args(sys.argv[sys.argv.index("--") + 1:])
    dossier = options.dossier.resolve()
    dossier.mkdir(parents=True, exist_ok=True)
    scene = preparer_scene()
    scene.cycles.samples = options.echantillons
    role = ROLES[options.role]
    taille = role.get("stature", 1)
    rig, expressions = construire_personnage(role, palette(role))
    cles = etats(rig, taille)
    temps = {}
    clips = {"essai": ("repos", "salut", {}, {"grand-sourire": 1}, 2)} if options.essai else CLIPS
    for nom, (depart, arrivee, va, vb, images) in clips.items():
        for i in range(images):
            t = i / (images - 1)
            avance = t * t * (3 - 2 * t)
            melanger(rig, cles[depart], cles[arrivee], avance)
            visage(expressions, va, vb, avance)
            fichier = dossier / f"{options.role}-{nom}-{i}.png"
            debut = perf_counter()
            portrait(scene, fichier, "trois-quarts")
            temps[fichier.name] = round(perf_counter() - debut, 2)
            print("RENDU", fichier.name, temps[fichier.name], flush=True)
    (dossier / f"{options.role}-temps.json").write_text(json.dumps(temps, indent=2), encoding="utf-8")


main()
