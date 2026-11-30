# Prépare les sources animables, les accessoires de geste et les exports pour l’atelier.
import bpy
from mathutils import Vector

from accessoires import ACCESSOIRES
from armature import ATTACHES, construire, lier_corps, rigide
from corps import tenue, visage
from expressions import construire as construire_expressions, regler
from formes import bloc, mettre_a_l_echelle, ovale
from poses import appliquer, enregistrer


def elements():
    return [objet for objet in bpy.context.scene.objects if objet.type in {"MESH", "CURVE"}]


def construire_personnage(role, mats):
    visage(mats, role, animable=True)
    expressions = construire_expressions(mats)
    tete = elements()
    avant = tenue(mats, role)
    corps = [objet for objet in elements() if objet not in tete]
    accessoires = {}
    for nom in role["accessoires"]:
        avant_accessoire = set(elements())
        ACCESSOIRES[nom](mats, role, avant)
        accessoires[nom] = [objet for objet in elements() if objet not in avant_accessoire]
    taille = role.get("stature", 1)
    mettre_a_l_echelle(taille)
    rig = construire(role)
    lier_corps(rig, tete, corps)
    for nom, objets in accessoires.items():
        for objet in objets:
            rigide(objet, rig, ATTACHES[nom])
    ajouter_gestes(rig, mats, taille)
    return rig, expressions.data.shape_keys


def ajouter_gestes(rig, mats, taille):
    index = rig.data.bones["Index"]
    axe = (index.tail_local - index.head_local).normalized()
    travers = Vector((0, -1, 0)).cross(axe).normalized()
    centre = index.head_local + .13 * taille * axe - .058 * taille * travers
    doigt = ovale("Index tendu", centre, (.050 * taille, .050 * taille, .19 * taille), mats["peau"])
    doigt.rotation_euler = axe.to_track_quat("Z", "Y").to_euler()
    bpy.context.view_layer.update()
    rigide(doigt, rig, "Index")
    if "Tablette" in rig.data.bones:
        centre = rig.data.bones["Tablette"].head_local
        coque = bloc("Tablette de pose", centre, (.61 * taille, .061 * taille, .79 * taille), .036, mats["encre"])
        ecran = bloc("Écran de pose", centre + Vector((0, -.033 * taille, 0)),
                     (.53 * taille, .009 * taille, .70 * taille), .024, mats.get("ecran", mats["tissu"]))
        bpy.context.view_layer.update()
        for objet in (coque, ecran):
            rigide(objet, rig, "Tablette")


def exporter(rig, expressions, nom, dossier, taille):
    scene = bpy.context.scene
    scene.frame_end = 48
    enregistrer(rig, expressions, taille)
    regler(expressions)
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    for espace in (espace for ecran in bpy.data.screens for zone in ecran.areas
                   for espace in zone.spaces if espace.type == "VIEW_3D"):
        espace.shading.color_type = "MATERIAL"
        espace.overlay.show_floor = False
        espace.region_3d.view_perspective = "CAMERA"
    scene.tool_settings.use_keyframe_insert_auto = False
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(dossier / f"{nom}.blend"))
    # Le GLB doit garder les formes du visage. Cuire les biseaux et le lissage
    # des autres maillages après la sauvegarde de la source éditable.
    bpy.ops.object.select_all(action="DESELECT")
    for enfant in rig.children:
        bpy.context.view_layer.objects.active = enfant
        for modificateur in list(enfant.modifiers):
            if modificateur.type != "ARMATURE":
                bpy.ops.object.modifier_apply(modifier=modificateur.name)
        enfant.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(
        filepath=str(dossier / f"{nom}.glb"), export_format="GLB", use_selection=True,
        export_apply=False, export_animation_mode="ACTIONS", export_cameras=False,
        export_lights=False, export_morph=True,
    )
    appliquer(rig, None, taille)
