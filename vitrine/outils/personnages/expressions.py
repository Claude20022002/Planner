# Formes du visage, combinables dans Blender et exportées en cibles de morphing glTF.
from math import sqrt

import bpy
from mathutils import Vector

from formes import ovale, trait

EXPRESSIONS = {
    "sourire-calme": "Sourire calme",
    "grand-sourire": "Grand sourire",
    "sourcils-leves": "Sourcils levés",
    "clin-d-oeil": "Clin d’œil",
    "concentre": "Concentré",
}
FORMES = tuple(EXPRESSIONS.values())[1:]


def faconner(objet, variations):
    """Les variations reçoivent et renvoient un point dans l’espace de la figurine."""
    bpy.ops.object.select_all(action="DESELECT")
    objet.select_set(True)
    bpy.context.view_layer.objects.active = objet
    if objet.type == "CURVE":
        bpy.ops.object.convert(target="MESH")
        objet = bpy.context.object
        for face in objet.data.polygons:
            face.use_smooth = True
    bpy.context.view_layer.update()
    monde = objet.matrix_world.copy()
    local = monde.inverted()
    base = objet.shape_key_add(name=EXPRESSIONS["sourire-calme"], from_mix=False)
    for nom in FORMES:
        cle = objet.shape_key_add(name=nom, from_mix=False)
        cle.value = 0
        if nom in variations:
            for origine, cible in zip(base.data, cle.data):
                cible.co = local @ variations[nom](monde @ origine.co)
    return objet


def yeux(m, cote):
    x, z = cote * .209, 5.755
    oeil = ovale("Œil", (x, -.570, z), (.061, .027, .083), m["encre"])
    oeil.rotation_euler.z = cote * .32
    reflet = ovale("Reflet", (x - .016, -.595, 5.788), (.014, .009, .014), m["ivoire"])

    def lever(p):
        return Vector((p.x, p.y + .003, z + (p.z - z) * 1.06))

    def concentrer(p):
        return Vector((p.x, p.y, z + (p.z - z) * .79))

    variations = {"Sourcils levés": lever, "Concentré": concentrer}
    if cote == 1:
        variations["Clin d’œil"] = lambda p: Vector((p.x, p.y, z + (p.z - z) * .14))
    oeil = faconner(oeil, variations)
    if cote == 1:
        variations["Clin d’œil"] = lambda p: Vector((p.x, p.y + .13, z))
    return oeil, faconner(reflet, variations)


def sourcil(m, cote):
    objet = trait("Sourcil", [(cote * x, y, z) for x, y, z in
                  ((.127, -.555, 5.914), (.206, -.542, 5.944), (.280, -.515, 5.914))],
                  .022, m["cheveux"])
    variations = {
        "Sourcils levés": lambda p: p + Vector((0, .027, .102)),
        "Concentré": lambda p: p + Vector((0, -.014, -.042 + .51 * (abs(p.x) - .21))),
    }
    if cote == 1:
        variations["Clin d’œil"] = lambda p: p + Vector((0, .011, .035))
    return faconner(objet, variations)


def bouche(m):
    def surface(x, z):
        return -.045 - .559 * sqrt(1 - (x / .586) ** 2 - ((z - 5.70) / .755) ** 2)

    def ouvrir(p):
        z = p.z + abs(p.x) * .20
        return Vector((p.x, surface(p.x, z) - .010 + (p.y + .451) * .30, z))

    def montrer_dents(p):
        z = p.z + abs(p.x) * .07
        return Vector((p.x, surface(p.x, z) - .038 + (p.y + .455) * .25, z))

    def lever_levre(p):
        z = 5.506 - .51 * (p.z - 5.404)
        return Vector((p.x, surface(p.x, z) + p.y - surface(p.x, p.z), z))

    points = ((-.18, -.541, 5.487), (-.119, -.554, 5.420), (0, -.568, 5.394),
              (.119, -.554, 5.420), (.18, -.541, 5.487))
    sourire = faconner(trait("Sourire", points, .021, m["levres"]), {
        "Grand sourire": lever_levre,
        "Concentré": lambda p: Vector((p.x * .66, p.y - .019, 5.426 + (p.z - 5.426) * .16)),
    })
    ouverture = ovale("Bouche ouverte", (0, -.451, 5.444), (.188, .084, .079), m["levres"])
    ouverture = faconner(ouverture, {"Grand sourire": ouvrir})
    dents = ovale("Dents", (0, -.455, 5.477), (.135, .039, .021), m["ivoire"])
    dents = faconner(dents, {"Grand sourire": montrer_dents})
    return sourire, ouverture, dents


def construire(m):
    objets = [*yeux(m, -1), sourcil(m, -1), *yeux(m, 1), sourcil(m, 1), *bouche(m)]
    bpy.ops.object.select_all(action="DESELECT")
    for objet in objets:
        objet.select_set(True)
    bpy.context.view_layer.objects.active = objets[0]
    bpy.ops.object.join()
    visage = bpy.context.object
    visage.name = "Expressions du visage"
    visage.data.shape_keys.name = "Expressions du visage"
    return visage


def regler(visage, **expressions):
    for cle, nom in zip(tuple(EXPRESSIONS)[1:], FORMES):
        visage.key_blocks[nom].value = expressions.get(cle, 0)
