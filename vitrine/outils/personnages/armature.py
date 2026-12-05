# Armature FK et liaisons du corps et des accessoires aux os des figurines.
import bpy
from mathutils import Vector

from corps import MANCHE_DROITE

ATTACHES = {
    "barbe": "Tête", "casque": "Tête", "lunettes": "Tête", "queue": "Tête",
    "carnet": "Main.D", "classeur": "Main.D", "gobelet": "Main.D",
    "tablette": "Main.D", "telephone": "Main.G",
    "echarpe": "Torse", "sac": "Torse", "sacoche": "Torse",
}


def construire(role):
    """Installe l’armature aux articulations déjà définies par le modèle."""
    os = bpy.data.armatures.new("Armature FK")
    rig = bpy.data.objects.new("Personnage", os)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.show_in_front = True
    os.display_type = "STICK"
    taille = role.get("stature", 1)
    bpy.ops.object.mode_set(mode="EDIT")

    def ajouter(nom, debut, fin, parent=None, deformant=True):
        articulation = os.edit_bones.new(nom)
        articulation.head = Vector(debut) * taille
        articulation.tail = Vector(fin) * taille
        articulation.use_deform = deformant
        if parent:
            articulation.parent = os.edit_bones[parent]
            articulation.use_connect = (articulation.head - articulation.parent.tail).length < .0001

    sol, hanches, dos, nuque = (0, 0, 0), (0, .035, 3.04), (0, .03, 3.70), (0, .015, 5.02)
    ajouter("Racine", sol, (0, 0, .66), deformant=False)
    ajouter("Bassin", hanches, dos, "Racine")
    ajouter("Torse", dos, nuque, "Bassin")
    ajouter("Tête", nuque, (0, -.035, 6.35), "Torse")
    main_libre = "D" if "telephone" in role["accessoires"] else "G"
    for signe, cote, bras in ((-1, "G", role["manche"]), (1, "D", role.get("manche_droite", MANCHE_DROITE))):
        coude, poignet = map(Vector, bras)
        epaule = (signe * .438 * role.get("carrure", 1), .044, 4.61)
        axe = (poignet - coude).normalized()
        bout = poignet + axe * .39
        ajouter(f"Bras.{cote}", epaule, coude, "Torse")
        ajouter(f"Avant-bras.{cote}", coude, poignet, f"Bras.{cote}")
        ajouter(f"Main.{cote}", poignet, bout, f"Avant-bras.{cote}")
        hanche, genou, cheville = (signe * .27, .04, 3.16), (signe * .32, -.025, 1.75), (signe * .38, 0, .32)
        ajouter(f"Cuisse.{cote}", hanche, genou, "Bassin")
        ajouter(f"Tibia.{cote}", genou, cheville, f"Cuisse.{cote}")
        ajouter(f"Pied.{cote}", cheville, (signe * .39, -.42, .12), f"Tibia.{cote}")
        if cote == main_libre:
            debut = poignet + axe * .23
            ajouter("Index", debut, debut + axe * .27, f"Main.{cote}")
        if cote == main_libre and "tablette" not in role["accessoires"]:
            centre = poignet + axe * .16 + Vector((0, -.09, .21))
            ajouter("Tablette", centre, centre + Vector((0, 0, .32)), f"Main.{cote}")
    bpy.ops.object.mode_set(mode="OBJECT")
    rig["Main libre"] = main_libre
    return rig


def lier(objet, rig, poids):
    """Convertit les traits en maillages et ajoute la déformation, avant le lissage."""
    bpy.ops.object.select_all(action="DESELECT")
    objet.select_set(True)
    bpy.context.view_layer.objects.active = objet
    if objet.type == "CURVE":
        bpy.ops.object.convert(target="MESH")
        objet = bpy.context.object
    monde = objet.matrix_world.copy()
    objet.parent = rig
    objet.matrix_world = monde
    for nom, coefficients in poids.items():
        groupe = objet.vertex_groups.new(name=nom)
        for indices, valeur in coefficients:
            groupe.add(indices, valeur, "REPLACE")
    modificateur = objet.modifiers.new("Armature du personnage", "ARMATURE")
    modificateur.object = rig
    modificateur.use_deform_preserve_volume = True
    if objet.modifiers[0].type == "SUBSURF":
        objet.modifiers.move(len(objet.modifiers) - 1, 0)
    return objet


def rigide(objet, rig, os):
    objet = lier(objet, rig, {os: [(list(range(len(objet.data.vertices))), 1)]} if objet.type == "MESH" else {})
    if objet.type == "MESH" and objet.vertex_groups.get(os) is None:
        objet.vertex_groups.new(name=os).add(list(range(len(objet.data.vertices))), 1, "REPLACE")


def plier(objet, rig, os_a, os_b, valeurs):
    """Le profil possède seize sommets par anneau, dans l’ordre de construction."""
    poids = {os_a: [], os_b: []}
    for anneau, valeur in enumerate(valeurs):
        indices = list(range(anneau * 16, (anneau + 1) * 16))
        if valeur:
            poids[os_a].append((indices, valeur))
        if valeur < 1:
            poids[os_b].append((indices, 1 - valeur))
    lier(objet, rig, poids)


def lier_corps(rig, tete, corps):
    """Attribution selon les volumes nommés, dans l’ordre qui les construit."""
    for objet in tete:
        rigide(objet, rig, "Tête")
    cote_bras, cote_jambe = "", ""
    for objet in corps:
        nom = objet.name.split(".")[0]
        if nom == "Jambe":
            cote_jambe = "G" if not cote_jambe else "D"
            plier(objet, rig, f"Tibia.{cote_jambe}", f"Cuisse.{cote_jambe}", (1, 1, .95, .5, .05, 0))
        elif nom in {"Chaussure", "Semelle"}:
            rigide(objet, rig, f"Pied.{cote_jambe}")
        elif nom == "Manche":
            cote_bras = "G" if not cote_bras else "D"
            plier(objet, rig, f"Bras.{cote_bras}", f"Avant-bras.{cote_bras}", (1, .95, .5, .05, 0))
        elif nom == "Poignet du vêtement":
            rigide(objet, rig, f"Avant-bras.{cote_bras}")
        elif cote_bras:
            rigide(objet, rig, f"Main.{cote_bras}")
        elif nom == "Vêtement":
            valeurs = [max(0, min(1, (4.22 - v.co.z) / .94)) for v in list(objet.data.vertices)[::16]]
            plier(objet, rig, "Bassin", "Torse", valeurs)
        else:
            rigide(objet, rig, "Torse")
