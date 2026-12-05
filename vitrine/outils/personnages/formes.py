# Formes de base des figurines : matières, volumes arrondis, tubes, traits et rotations de groupe.
from math import cos, pi, sin

import bpy
from mathutils import Euler, Matrix, Vector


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


def cylindre(nom, position, rayon, hauteur, arrondi, materiau):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=rayon, depth=hauteur, location=position)
    objet = finir(bpy.context.object, nom, materiau)
    biseau = objet.modifiers.new("Bords arrondis", "BEVEL")
    biseau.width, biseau.segments = arrondi, 4
    objet.modifiers.new("Normales pondérées", "WEIGHTED_NORMAL")
    return objet


def tore(nom, position, grand, petit, materiau):
    bpy.ops.mesh.primitive_torus_add(major_radius=grand, minor_radius=petit, major_segments=48,
                                     minor_segments=16, location=position)
    return finir(bpy.context.object, nom, materiau)


def anneaux(nom, sections, materiau, fermer=True):
    taille = len(sections[0])
    sommets = [point for section in sections for point in section]
    faces = [tuple(reversed(range(taille)))] if fermer else []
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
    return objet


def tourner(objets, pivot, angles):
    """Fait pivoter un groupe d’objets d’un bloc autour d’un point."""
    bpy.context.view_layer.update()
    centre = Vector(pivot)
    rotation = Matrix.Translation(centre) @ Euler(angles).to_matrix().to_4x4() @ Matrix.Translation(-centre)
    for objet in objets:
        objet.matrix_world = rotation @ objet.matrix_world


def mettre_a_l_echelle(facteur):
    """Grandit ou rapetisse toute la figurine autour du sol, sans toucher aux lumières ni à la caméra."""
    bpy.context.view_layer.update()
    echelle = Matrix.Scale(facteur, 4)
    for objet in bpy.context.scene.objects:
        if objet.type in {"MESH", "CURVE"}:
            objet.matrix_world = echelle @ objet.matrix_world
