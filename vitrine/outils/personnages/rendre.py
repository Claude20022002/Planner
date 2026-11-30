# Modèle et rend les figurines d'essai de la vitrine avec Blender 5.2.
import argparse
import json
from math import cos, pi, sin, sqrt
from pathlib import Path
from random import Random
import sys
from time import perf_counter

import bpy
from mathutils import Vector


ROLES = {
    "enseignant": {
        "peau": "9E5F42", "levres": "552522", "cheveux": "322029",
        "haut": "25606C", "bord": "194552", "tissu": "EFE3C9",
        "pantalon": "725850", "chaussures": "292C38", "accent": "DA9856",
        "boucles": 44, "volume": .117, "allongement": 1.18, "raie": None,
        "manche": ((-.89, .03, 4.03), (-1.24, -.30, 4.24)),
    },
    "eleve": {
        "peau": "D9986F", "levres": "863F36", "cheveux": "52382F",
        "haut": "836CB0", "bord": "60508A", "tissu": "E8DDF2",
        "pantalon": "37475D", "chaussures": "4D566B", "accent": "DEB565",
        "boucles": 22, "volume": .163, "allongement": 1.65, "raie": -.44,
        "manche": ((-.77, .01, 3.97), (-.80, -.31, 3.53)),
    },
}


def matiere(nom, hexadecimale, rugosite=.72):
    couleur = [int(hexadecimale[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lineaire = tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in couleur)
    materiau = bpy.data.materials.new(nom)
    materiau.diffuse_color = (*lineaire, 1)
    shader = materiau.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = materiau.diffuse_color
    shader.inputs["Roughness"].default_value = rugosite
    return materiau


def finir(objet, nom, materiau):
    objet.name = nom
    objet.data.materials.append(materiau)
    for face in objet.data.polygons:
        face.use_smooth = True
    return objet


def ovale(nom, position, rayons, materiau):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=position)
    objet = finir(bpy.context.object, nom, materiau)
    objet.scale = rayons
    return objet


def bloc(nom, position, dimensions, rayon, materiau):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    objet = finir(bpy.context.object, nom, materiau)
    objet.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    biseau = objet.modifiers.new("Coins arrondis", "BEVEL")
    biseau.width, biseau.segments = rayon, 5
    objet.modifiers.new("Normales pondérées", "WEIGHTED_NORMAL")
    return objet


def anneaux(nom, sections, materiau):
    taille = len(sections[0])
    sommets = [point for section in sections for point in section]
    faces = [tuple(reversed(range(taille)))]
    for depart in range(0, len(sommets) - taille, taille):
        for i in range(taille):
            j = (i + 1) % taille
            faces.append((depart + i, depart + j, depart + taille + j, depart + taille + i))
    faces.append(tuple(range(len(sommets) - taille, len(sommets))))
    maillage = bpy.data.meshes.new(nom)
    maillage.from_pydata(sommets, [], faces)
    maillage.update()
    objet = bpy.data.objects.new(nom, maillage)
    bpy.context.collection.objects.link(objet)
    finir(objet, nom, materiau).modifiers.new("Surface lisse", "SUBSURF").levels = 2
    return objet


def profil(nom, points, materiau):
    centres = [Vector(point) for point, _, _ in points]
    sections = []
    for i, (centre, (_, largeur, profondeur)) in enumerate(zip(centres, points)):
        axe = (centres[min(i + 1, len(centres) - 1)] - centres[max(i - 1, 0)]).normalized()
        droite = Vector((0, 1, 0)).cross(axe).normalized()
        arriere = axe.cross(droite)
        angles = [j * pi / 8 for j in range(16)]
        sections.append([centre + droite * (largeur * cos(t)) + arriere * (profondeur * sin(t)) for t in angles])
    return anneaux(nom, sections, materiau)


def trait(nom, points, epaisseur, materiau):
    courbe = bpy.data.curves.new(nom, "CURVE")
    courbe.dimensions = "3D"
    courbe.bevel_depth = epaisseur
    courbe.use_fill_caps = True
    spline = courbe.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for controle, point in zip(spline.bezier_points, points):
        controle.co = point
        controle.handle_left_type = controle.handle_right_type = "AUTO"
    objet = bpy.data.objects.new(nom, courbe)
    bpy.context.collection.objects.link(objet)
    courbe.materials.append(materiau)


def coiffure(materiau, role):
    def surface(angle, azimut):
        return (.631 * sin(angle) * cos(azimut), -.003 + .614 * sin(angle) * sin(azimut),
                5.78 + .789 * cos(angle))

    sections = []
    for fraction in (1, .98, .80, .60, .38, .17, .04):
        angles = [j * pi / 16 for j in range(32)]
        sections.append([surface(fraction * (1.53 + .50 * sin(t) + .11 * cos(2 * t)), t) for t in angles])
    anneaux("Masse de cheveux", sections, materiau)
    hasard = Random(208)
    for i in range(role["boucles"]):
        angle = .15 + .95 * sqrt((i + .5) / role["boucles"])
        azimut = i * pi * (3 - sqrt(5))
        x, y, z = surface(angle, azimut)
        taille = role["volume"] * hasard.uniform(.87, 1.18)
        boucle = ovale("Mèche", (x, y, z), (taille * role["allongement"], taille, taille * .76), materiau)
        boucle.rotation_euler.z = azimut if role["raie"] is None else role["raie"]


def visage(m, role):
    ovale("Cou", (0, .015, 4.99), (.245, .233, .395), m["peau"])
    ovale("Tête", (0, -.045, 5.70), (.586, .559, .755), m["peau"])
    for cote in (-1, 1):
        ovale("Oreille", (cote * .558, -.018, 5.62), (.143, .102, .184), m["peau"])
        ovale("Creux de l’oreille", (cote * .603, -.106, 5.62), (.041, .018, .079), m["levres"])
        oeil = ovale("Œil", (cote * .209, -.570, 5.755), (.061, .027, .083), m["encre"])
        oeil.rotation_euler.z = cote * .32
        ovale("Reflet", (cote * .209 - .016, -.595, 5.788), (.014, .009, .014), m["ivoire"])
        trait("Sourcil", [(cote * x, y, z) for x, y, z in
              ((.127, -.555, 5.914), (.206, -.542, 5.944), (.280, -.515, 5.914))], .022, m["cheveux"])
    ovale("Nez", (0, -.608, 5.594), (.094, .105, .093), m["peau"])
    trait("Sourire", [(-.18, -.541, 5.487), (-.119, -.554, 5.420), (0, -.568, 5.394),
                     (.119, -.554, 5.420), (.18, -.541, 5.487)], .021, m["levres"])
    coiffure(m["cheveux"], role)


def main_ouverte(depart, sens, materiau):
    axe = Vector(sens).normalized()
    travers = Vector((-axe.z, 0, axe.x)).normalized()
    paume = Vector(depart) + axe * .14
    objet = ovale("Paume", paume, (.112, .087, .158), materiau)
    objet.rotation_euler = axe.to_track_quat("Z", "Y").to_euler()
    for ecart, longueur in ((-.083, .105), (-.028, .151), (.029, .166), (.084, .129)):
        base = paume + axe * .092 + travers * ecart
        bout = base + axe * longueur + travers * (ecart * .19) + Vector((0, -.041, 0))
        trait("Doigt", (base, base.lerp(bout, .62), bout), .034, materiau)
        ovale("Bout du doigt", bout, (.034,) * 3, materiau)
    trait("Pouce", (paume - travers * .050, paume - travers * .123,
                    paume - travers * .161 + axe * .057), .046, materiau)


def tenue(m, role, enseignant):
    for cote in (-1, 1):
        profil("Jambe", [((cote * x, y, z), a, b) for x, y, z, a, b in (
            (.38, 0, .29, .172, .176), (.38, 0, .33, .181, .188),
            (.353, .02, 1.22, .205, .211), (.319, -.025, 1.75, .227, .233),
            (.29, .02, 2.36, .274, .273), (.27, .04, 3.18, .313, .311),
        )], m["pantalon"])
        chaussure = bloc("Chaussure", (cote * .386, -.174, .186), (.49, .77, .322), .148, m["chaussures"])
        semelle = bloc("Semelle", (cote * .386, -.187, .071), (.501, .79, .128), .060, m["encre"] if enseignant else m["ivoire"])
        chaussure.rotation_euler.z = semelle.rotation_euler.z = cote * .12
    profil("Vêtement", [((0, y, z), a, b) for y, z, a, b in (
        (.025, 2.97, .508, .312), (.025, 3.00, .560, .352), (.025, 3.18, .576, .359),
        (.03, 3.64, .515, .332), (.032, 4.29, .633, .397), (.06, 4.65, .669, .383),
        (.038, 4.81, .531, .299), (.03, 4.88, .294, .253), (.02, 4.92, .261, .239),
    )], m["haut"])
    profil("Col", [((0, -.011, z), a, b) for z, a, b in (
        (4.79, .281, .269), (4.83, .291, .269), (4.95, .264, .245), (4.97, .238, .223),
    )], m["tissu"])
    if enseignant:
        trait("Glissière", ((0, -.313, 3.12), (0, -.313, 3.65),
                            (0, -.372, 4.29), (0, -.320, 4.69)), .014, m["bord"])
        bloc("Tirette", (0, -.337, 4.66), (.039, .032, .102), .012, m["accent"])
    else:
        for cote in (-1, 1):
            trait("Ouverture de poche", ((cote * .252, -.271, 3.47), (cote * .295, -.263, 3.38),
                                        (cote * .345, -.250, 3.28)), .023, m["bord"])
    coude, poignet = role["manche"]
    for cote, articulation, extremite in ((-1, coude, poignet), (1, (.758, -.015, 3.80), (.641, -.495, 3.56))):
        epaule = Vector((cote * .438, .044, 4.61))
        articulation, extremite = Vector(articulation), Vector(extremite)
        trajet = ((epaule, .238, .256), (epaule.lerp(articulation, .27), .254, .252),
                  (articulation, .190, .192), (articulation.lerp(extremite, .80), .144, .147),
                  (extremite, .134, .137))
        profil("Manche", trajet, m["haut"])
        axe = (extremite - articulation).normalized()
        profil("Poignet du vêtement", [(extremite + axe * avancer, .136, .139)
                                      for avancer in (-.102, -.087, .027, .047)], m["bord"])
        depart = extremite + axe * .061
        if cote == -1 and enseignant:
            main_ouverte(depart, (-.97, -.22, .25), m["peau"])
        else:
            poing = ovale("Main", depart + axe * .102, (.121, .107, .181), m["peau"])
            poing.rotation_euler = axe.to_track_quat("Z", "Y").to_euler()
    if enseignant:
        for nom, decalage, dimensions, materiau in (
            ("Tranche du carnet", 0, (.506, .099, .749), m["ivoire"]),
            ("Couverture avant", -.064, (.552, .038, .786), m["accent"]),
            ("Couverture arrière", .065, (.552, .038, .786), m["accent"]),
        ):
            carnet = bloc(nom, (.462, -.447 + decalage, 3.863), dimensions, .018, materiau)
            carnet.rotation_euler.y = -.20
    else:
        bloc("Sac à dos", (0, .464, 4.01), (.91, .55, 1.19), .23, m["accent"])
        for cote in (-1, 1):
            trait("Bretelle", ((cote * .31, .43, 4.55), (cote * .38, .00, 4.69),
                              (cote * .407, -.307, 4.40), (cote * .398, -.314, 4.06),
                              (cote * .495, -.091, 3.73), (cote * .39, .41, 3.56)), .052, m["accent"])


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


def rendre(nom, dossier):
    scene = preparer_scene()
    role = ROLES[nom]
    mats = {cle: matiere(cle, role[cle]) for cle in (
        "peau", "levres", "cheveux", "haut", "bord", "tissu", "pantalon", "chaussures", "accent")}
    mats.update(encre=matiere("Encre", "231B26", .43), ivoire=matiere("Ivoire", "FAF1DA"))
    visage(mats, role)
    tenue(mats, role, nom == "enseignant")
    mesures = {}
    for vue, position in (("face", (-.10, -13, 3.95)), ("trois-quarts", (7.28, -11.65, 4.11))):
        scene.camera.location = position
        orienter(scene.camera, (-.10, -.025, 3.33))
        fichier = dossier / f"{nom}-{vue}.png"
        scene.render.filepath = str(fichier)
        depart = perf_counter()
        bpy.ops.render.render(write_still=True)
        mesures[vue] = {"secondes": round(perf_counter() - depart, 2), "octets_png": fichier.stat().st_size}
    (dossier / f"{nom}-rendus.json").write_text(json.dumps(mesures, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    arguments = argparse.ArgumentParser(description="Rendre les figurines d’essai de Planner.")
    arguments.add_argument("dossier", type=Path)
    arguments.add_argument("--role", choices=(*ROLES, "tous"), default="enseignant")
    options = arguments.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    destination = options.dossier.resolve()
    destination.mkdir(parents=True, exist_ok=True)
    for personnage in ROLES if options.role == "tous" else (options.role,):
        rendre(personnage, destination)
