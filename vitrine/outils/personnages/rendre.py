# Modèle et rend les figurines de la vitrine avec Blender 5.2 (corps, accessoires et rôles dans les modules voisins).
import argparse
import json
from pathlib import Path
import sys
from time import perf_counter

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from accessoires import ACCESSOIRES  # noqa: E402
from corps import tenue, visage  # noqa: E402
from formes import matiere, mettre_a_l_echelle  # noqa: E402
from roles import ROLES  # noqa: E402
from atelier import construire_personnage, exporter  # noqa: E402
from expressions import EXPRESSIONS, regler  # noqa: E402
from gestes import GESTES, echantillonner  # noqa: E402
from poses import POSES, appliquer  # noqa: E402


def orienter(objet, cible):
    objet.rotation_euler = (Vector(cible) - objet.location).to_track_quat("-Z", "Y").to_euler()


def preparer_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("Ambiance de studio")
    fond = scene.world.node_tree.nodes.get("Background")
    fond.inputs["Color"].default_value = (.52, .58, .70, 1)
    fond.inputs["Strength"].default_value = .32
    for nom, position, puissance, taille, couleur in (
        ("Principale", (-4, -6, 9), 1100, 5.5, (1, .91, .82)),
        ("Remplissage", (4, -3, 5), 460, 4.5, (.83, .91, 1)),
        ("Contour", (2, 4, 8), 900, 4.0, (1, .93, .85)),
    ):
        lumiere = bpy.data.lights.new(nom, "AREA")
        lumiere.energy, lumiere.size, lumiere.color = puissance, taille, couleur
        objet = bpy.data.objects.new(nom, lumiere)
        scene.collection.objects.link(objet)
        objet.location = position
        orienter(objet, (0, 0, 3.6))
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    camera = bpy.data.cameras.new("Portrait")
    camera.type, camera.ortho_scale = "ORTHO", 7.37
    scene.camera = bpy.data.objects.new("Portrait", camera)
    scene.collection.objects.link(scene.camera)
    return scene


def palette(role):
    mats = {cle: matiere(cle, role[cle]) for cle in (
        "peau", "levres", "cheveux", "haut", "bord", "tissu", "pantalon", "chaussures", "accent")}
    mats.update(encre=matiere("Encre", "231B26", .43), ivoire=matiere("Ivoire", "FAF1DA"))
    mats.update({cle: matiere(cle, teinte) for cle, teinte in role.get("teintes", {}).items()})
    return mats


def habiller(role, mats):
    visage(mats, role)
    avant = tenue(mats, role)
    for accessoire in role["accessoires"]:
        ACCESSOIRES[accessoire](mats, role, avant)
    if role.get("stature", 1) != 1:
        mettre_a_l_echelle(role["stature"])

VUES = {"face": (-.10, -13, 3.95), "trois-quarts": (7.28, -11.65, 4.11)}


def portrait(scene, fichier, vue, pose=None):
    x, y, z = VUES[vue]
    decalage = -.64 if pose == "assis" else 0
    scene.camera.location = (x, y, z + decalage)
    orienter(scene.camera, (-.10, -.025, 3.33 + decalage))
    scene.render.filepath = str(fichier)
    depart = perf_counter()
    bpy.ops.render.render(write_still=True)
    return {"secondes": round(perf_counter() - depart, 2), "octets_png": fichier.stat().st_size}


def portraits_expressifs(scene, dossier, nom, expressions, taille):
    scene.render.resolution_x = scene.render.resolution_y = 280
    scene.camera.data.ortho_scale = 2.1 * taille
    scene.camera.location = (1.45, -11.65, 5.72 * taille)
    orienter(scene.camera, (0, -.05, 5.73 * taille))
    for cle in EXPRESSIONS:
        regler(expressions, **{cle: 1})
        scene.render.filepath = str(dossier / f"{nom}-expression-{cle}.png")
        bpy.ops.render.render(write_still=True)


def produire(nom, dossier, sources, poses, vues, expressions=False, gestes=False):
    scene = preparer_scene()
    role = ROLES[nom]
    mats = palette(role)
    taille = role.get("stature", 1)
    if sources or poses or expressions or gestes:
        rig, visage_animable = construire_personnage(role, mats)
        appliquer(rig, None, taille)
        portrait_camera = scene.camera
        portrait_camera.location = VUES["trois-quarts"]
        orienter(portrait_camera, (-.10, -.025, 3.33))
        if sources:
            exporter(rig, visage_animable, nom, sources, taille)
        if gestes and nom in GESTES:
            for image in echantillonner(rig, visage_animable, nom, taille):
                portrait(scene, dossier / f"{nom}-geste-{image}.png", "trois-quarts", GESTES[nom][0])
            appliquer(rig, None, taille)
            regler(visage_animable)
        if expressions:
            portraits_expressifs(scene, dossier, nom, visage_animable, taille)
        if not poses:
            return
        if expressions:
            scene.render.resolution_x = scene.render.resolution_y = 512
            scene.camera.data.ortho_scale = 7.37
    else:
        habiller(role, mats)
    mesures = {}
    for pose in poses or (None,):
        if pose:
            appliquer(rig, pose, taille)
            regler(visage_animable, concentre=float(pose == "reflechir"))
        for vue in vues:
            cle = f"{pose}-{vue}" if pose else vue
            mesures[cle] = portrait(scene, dossier / f"{nom}-{cle}.png", vue, pose)
    suffixe = "poses" if poses else "rendus"
    (dossier / f"{nom}-{suffixe}.json").write_text(json.dumps(mesures, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    arguments = argparse.ArgumentParser(description="Rendre les figurines de Planner.")
    arguments.add_argument("dossier", type=Path)
    arguments.add_argument("--role", choices=(*ROLES, "tous", "famille"), default="enseignant")
    arguments.add_argument("--sources", type=Path, help="Répertoire des fichiers Blender et GLB.")
    arguments.add_argument("--pose", choices=(*POSES, "toutes"), action="append")
    arguments.add_argument("--vue", choices=VUES, action="append")
    arguments.add_argument("--expressions", action="store_true", help="Rendre les cinq expressions en gros plan.")
    arguments.add_argument("--gestes-site", action="store_true", help="Rendre les images des trois gestes de la vitrine.")
    options = arguments.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    destination = options.dossier.resolve()
    destination.mkdir(parents=True, exist_ok=True)
    choix = {"tous": tuple(ROLES), "famille": tuple(ROLES)[2:]}.get(options.role, (options.role,))
    sources = options.sources.resolve() if options.sources else None
    if sources:
        sources.mkdir(parents=True, exist_ok=True)
    poses = tuple(POSES) if "toutes" in (options.pose or ()) else options.pose
    vues = options.vue or (("trois-quarts",) if poses else tuple(VUES))
    for personnage in choix:
        produire(personnage, destination, sources, poses, vues, options.expressions, options.gestes_site)
