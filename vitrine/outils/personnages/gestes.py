# Échantillonne les articulations et expressions Blender pour les trois gestes de la vitrine.
from expressions import regler
from poses import appliquer, quaternions, viser

GESTES = {
    "eleve": ("assis", "accueillir"),
    "enseignant": (None, "montrer"),
    "administration": (None, "montrer"),
}
IMAGES = 8


def articulations(rig):
    quaternions(rig)
    return {os.name: (os.rotation_quaternion.copy(), os.scale.copy()) for os in rig.pose.bones}


def geste(rig, nom, taille):
    assis, action = GESTES[nom]
    libre = rig["Main libre"]
    appliquer(rig, assis, taille)
    if nom == "enseignant":
        # La manche de la figurine modèle est déjà pliée devant le torse.
        for segment, direction in (("Bras", (-.39, 0, -1)), ("Avant-bras", (-.30, -.22, -1)),
                                   ("Main", (-.25, -.25, -1))):
            viser(rig.pose.bones[f"{segment}.{libre}"], direction)
    debut = articulations(rig)
    appliquer(rig, assis or action, taille, geste=action)
    if nom == "eleve":
        # Accueil discret, avec le coude bas et la main tournée vers la carte.
        for segment, direction in (("Bras", (-.38, -.11, -.92)), ("Avant-bras", (-.77, -.58, .28)),
                                   ("Main", (-.82, -.47, .27))):
            viser(rig.pose.bones[f"{segment}.{libre}"], direction)
    if nom == "enseignant":
        for segment in ("Avant-bras", "Main"):
            viser(rig.pose.bones[f"{segment}.{libre}"], (-1, -.17, -.19))
    return debut, articulations(rig)


def echantillonner(rig, expressions, nom, taille):
    debut, fin = geste(rig, nom, taille)
    for image in range(IMAGES):
        temps = image / (IMAGES - 1)
        avance = temps * temps * (3 - 2 * temps)
        for os in rig.pose.bones:
            rotation, echelle = debut[os.name]
            rotation_finale, echelle_finale = fin[os.name]
            os.rotation_quaternion = rotation.slerp(rotation_finale, avance)
            os.scale = echelle.lerp(echelle_finale, avance)
        regler(expressions, **{"grand-sourire": avance, "sourcils-leves": .85 * avance})
        yield image
