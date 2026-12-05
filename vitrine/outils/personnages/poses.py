# Poses FK de départ, réutilisables dans Blender et exportées en clips glTF.
from math import radians

import bpy
from mathutils import Vector

# Axes monde : X à droite de l’image de face, Y vers l’arrière, Z vers le haut.
# Chaque geste cible le bras, l’avant-bras et la main du côté libre.
POSES = {
    "accueillir": ("Accueillir", (1, -.04, -.28), (.30, -.35, .92), (.25, -.24, 1), (0, -6, -5)),
    "montrer": ("Montrer du doigt", (1, -.06, -.22), (1, -.14, .26), (1, -.12, .21), (0, -9, -6)),
    "tablette": ("Tenir une tablette", (.37, -.12, -.94), (-.40, -.86, .36), (-.20, -.80, .50), (10, 0, 0)),
    "reflechir": ("Réfléchir", (.53, -.21, -.84), (-.59, -.45, .75), (-.32, .14, .88), (6, 11, 5)),
    "appui": ("S’appuyer sur un bord", (.78, -.10, -.62), (.53, -.22, -.74), (.73, -.48, -.07), (0, -8, -7)),
    "assis": ("S’asseoir", (.43, -.04, -.90), (-.31, -.86, -.39), (-.10, -.8, -.32), (3, -4, -3)),
}


def incliner(os, angles):
    os.rotation_mode = "XYZ"
    os.rotation_euler = tuple(map(radians, angles))


def viser(os, direction):
    """Aligne l’axe de l’os sur un vecteur dans l’espace de l’armature."""
    bpy.context.view_layer.update()
    base = os.parent.matrix @ os.parent.bone.matrix_local.inverted() @ os.bone.matrix_local
    cible = (base.to_3x3().inverted() @ Vector(direction)).normalized()
    os.rotation_mode = "QUATERNION"
    os.rotation_quaternion = Vector((0, 1, 0)).rotation_difference(cible)


def reinitialiser(rig):
    for os in rig.pose.bones:
        os.rotation_mode = "QUATERNION"
        os.rotation_quaternion = (1, 0, 0, 0)
        os.location = (0, 0, 0)
        os.scale = (1, 1, 1)
    for nom in ("Index", "Tablette"):
        if nom in rig.pose.bones:
            rig.pose.bones[nom].scale = (.001,) * 3
    bpy.context.view_layer.update()


def appliquer(rig, cle, taille, geste=None):
    reinitialiser(rig)
    if cle is None:
        return
    _, bras, avant_bras, main, tete = POSES[geste or cle]
    os = rig.pose.bones
    libre = rig["Main libre"]
    signe = -1 if libre == "G" else 1
    autre = "D" if libre == "G" else "G"
    if cle == "appui":
        incliner(os["Torse"], (4, -9 * signe, 0))
    if cle == "assis":
        os["Racine"].location.y = -1.35 * taille
        incliner(os["Torse"], (5, 0, 0))
        for cote, ecart in (("G", -.11), ("D", .11)):
            viser(os[f"Cuisse.{cote}"], (ecart, -1, -.04))
            viser(os[f"Tibia.{cote}"], (0, -.11, -1))
            viser(os[f"Pied.{cote}"], (0, -.42, -.20))
    if cle == "tablette" and "Tablette" not in os:
        libre, signe = autre, -signe
    incliner(os["Tête"], tete)
    for segment, (x, y, z) in zip(("Bras", "Avant-bras", "Main"), (bras, avant_bras, main)):
        viser(os[f"{segment}.{libre}"], (signe * x, y, z))
    if cle == "montrer":
        os["Index"].scale = (1, 1, 1)
    if cle == "tablette" and "Tablette" in os:
        os["Tablette"].scale = (1, 1, 1)
        viser(os["Tablette"], (0, -.12, 1))
    bpy.context.view_layer.update()


def quaternions(rig):
    for os in rig.pose.bones:
        if os.rotation_mode == "XYZ":
            rotation = os.rotation_euler.to_quaternion()
            os.rotation_mode = "QUATERNION"
            os.rotation_quaternion = rotation


def archiver(animation, action):
    slot = animation.action_slot
    animation.action = None
    piste = animation.nla_tracks.new()
    piste.name = action.name
    clip = piste.strips.new(action.name, 1, action)
    clip.action_slot = slot
    piste.mute = True


def enregistrer(rig, expressions, taille):
    """Stocke six actions indépendantes et retourne la figurine à sa pose de repos."""
    animation = rig.animation_data_create()
    visage = expressions.animation_data_create()
    for cle, (titre, *_) in POSES.items():
        appliquer(rig, cle, taille)
        quaternions(rig)
        action = bpy.data.actions.new(titre)
        action.use_fake_user = True
        animation.action = action
        for os in rig.pose.bones:
            for propriete in ("location", "rotation_quaternion", "scale"):
                os.keyframe_insert(data_path=propriete, frame=1, group=os.name)
                os.keyframe_insert(data_path=propriete, frame=2, group=os.name)
        if cle == "reflechir":
            visage.action = action
            concentration = expressions.key_blocks["Concentré"]
            concentration.value = 1
            concentration.keyframe_insert(data_path="value", frame=1)
            concentration.keyframe_insert(data_path="value", frame=2)
            archiver(visage, action)
            concentration.value = 0
        archiver(animation, action)
    reinitialiser(rig)
