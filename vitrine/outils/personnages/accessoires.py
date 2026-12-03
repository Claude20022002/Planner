# Accessoires qui font reconnaître chaque rôle : carnet, sac, classeur, casque, téléphone, lunettes…
from math import cos, pi, sin

from mathutils import Vector

from corps import MANCHE_DROITE, centre_du_poing
from formes import bloc, cylindre, ovale, tore, tourner, trait


def carnet(m, role, avant):
    for nom, decalage, dimensions, materiau in (
        ("Tranche du carnet", 0, (.506, .099, .749), m["ivoire"]),
        ("Couverture avant", -.064, (.552, .038, .786), m["accent"]),
        ("Couverture arrière", .065, (.552, .038, .786), m["accent"]),
    ):
        objet = bloc(nom, (.462, -.447 + decalage, 3.863), dimensions, .018, materiau)
        objet.rotation_euler.y = -.20


def sac(m, role, avant):
    bloc("Sac à dos", (0, .464, 4.01), (.91, .55, 1.19), .23, m["accent"])
    for cote in (-1, 1):
        trait("Bretelle", ((cote * .31, .43, 4.55), (cote * .38, .00, 4.69),
                          (cote * .407, -.307, 4.40), (cote * .398, -.314, 4.06),
                          (cote * .495, -.091, 3.73), (cote * .39, .41, 3.56)), .052, m["accent"])


def classeur(m, role, avant):
    pivot = Vector((.47, -.50, 3.86))
    lot = [bloc("Feuillets", pivot + Vector((.01, 0, 0)), (.54, .12, .78), .02, m["ivoire"]),
           bloc("Dos du classeur", pivot + Vector((.285, 0, 0)), (.06, .21, .84), .03, m["accent"])]
    for cote in (-1, 1):
        lot.append(bloc("Plat du classeur", pivot + Vector((0, cote * .08, 0)), (.60, .035, .84), .02, m["accent"]))
    for i, teinte in enumerate(("onglet_a", "onglet_b", "onglet_c")):
        lot.append(bloc("Onglet", pivot + Vector((-.30, -.01, .24 - .20 * i)), (.09, .09, .12), .025, m[teinte]))
    tourner(lot, pivot, (0, -.20, 0))


def casque(m, role, avant):
    arceau = [(.72 * sin(a), -.02, 5.78 + .92 * cos(a)) for a in (-1.92, -1.25, -.62, 0, .62, 1.25, 1.92)]
    trait("Arceau du casque", arceau, .032, m["encre"])
    for cote in (-1, 1):
        ovale("Écouteur", (cote * .70, -.02, 5.58), (.075, .155, .165), m["encre"])
        ovale("Coussinet", (cote * .645, -.02, 5.58), (.04, .13, .14), m["accent"])
    trait("Micro", ((-.73, -.10, 5.52), (-.66, -.40, 5.36), (-.42, -.60, 5.30), (-.25, -.64, 5.33)), .019, m["encre"])
    ovale("Bonnette", (-.23, -.645, 5.335), (.055, .045, .045), m["accent"])


def barbe(m, role, avant):
    ovale("Barbe", (0, -.26, 5.13), (.46, .36, .26), m["cheveux"])
    for cote in (-1, 1):
        ovale("Favori", (cote * .515, -.15, 5.44), (.075, .11, .25), m["cheveux"])


def echarpe(m, role, avant):
    tour = tore("Écharpe", (0, .0, 4.86), .30, .115, m["accent"])
    tour.scale.y = .93
    tour.rotation_euler.x = .14
    ovale("Nœud d’écharpe", (-.14, -.40, 4.69), (.14, .09, .13), m["accent"])


def telephone(m, role, avant):
    main = centre_du_poing(role["manche"])
    centre = main + Vector((.02, -.06, .19))
    lot = [bloc("Téléphone", centre, (.29, .05, .52), .045, m["encre"]),
           bloc("Écran", centre + Vector((0, -.027, 0)), (.245, .008, .45), .03, m["ecran"])]
    for hauteur, dimensions, teinte in ((.11, (.18, .008, .12), "ivoire"), (-.06, (.18, .008, .08), "accent")):
        lot.append(bloc("Carte de l’écran", centre + Vector((0, -.033, hauteur)), dimensions, .02, m[teinte]))
    tourner(lot, centre, (-.12, 0, .18))


def queue(m, role, avant):
    ovale("Attache", (0, .60, 5.96), (.10, .08, .10), m["haut"])
    for y, z, rayons in ((.70, 5.84, (.15, .15, .19)), (.76, 5.60, (.15, .14, .25)),
                         (.73, 5.33, (.12, .12, .22)), (.66, 5.12, (.07, .07, .13))):
        ovale("Queue de cheval", (0, y, z), rayons, m["cheveux"])


def sacoche(m, role, avant):
    trait("Bandoulière", ((.33, .30, 4.60), (.38, .02, 4.80), (.27, avant(4.45) - .035, 4.45),
                         (-.05, avant(4.00) - .035, 4.00), (-.30, avant(3.55) - .03, 3.55),
                         (-.47, -.32, 3.32)), .036, m["accent"])
    centre = Vector((-.43, avant(3.05) - .11, 3.05))
    lot = [bloc("Sacoche", centre, (.60, .17, .46), .07, m["accent"]),
           bloc("Rabat", centre + Vector((0, -.07, .07)), (.61, .05, .34), .05, m["bord_sac"]),
           bloc("Fermoir", centre + Vector((0, -.10, -.03)), (.07, .025, .06), .012, m["ivoire"])]
    tourner(lot, centre, (0, 0, -.32))


def gobelet(m, role, avant):
    main = centre_du_poing(role.get("manche_droite", MANCHE_DROITE))
    centre = main + Vector((-.02, -.07, .13))
    lot = [cylindre("Gobelet", centre, .115, .34, .03, m["gobelet"]),
           cylindre("Manchon", centre + Vector((0, 0, -.02)), .121, .13, .015, m["accent"]),
           cylindre("Couvercle", centre + Vector((0, 0, .18)), .125, .045, .018, m["couvercle"])]
    tourner(lot, centre, (.10, 0, 0))


def lunettes(m, role, avant):
    for cote in (-1, 1):
        monture = tore("Monture", (cote * .215, -.632, 5.765), .118, .017, m["encre"])
        monture.rotation_euler = (pi / 2, 0, cote * .30)
        monture.scale.z = .82
        trait("Branche", ((cote * .33, -.60, 5.78), (cote * .50, -.36, 5.80), (cote * .585, -.06, 5.72)), .016, m["encre"])
    trait("Pont", ((-.10, -.655, 5.775), (0, -.672, 5.79), (.10, -.655, 5.775)), .016, m["encre"])


def tablette(m, role, avant):
    pivot = Vector((.462, -.47, 3.863))
    lot = [bloc("Tablette", pivot, (.60, .045, .80), .05, m["encre"]),
           bloc("Écran", pivot + Vector((0, -.025, 0)), (.53, .008, .72), .03, m["ecran"])]
    for hauteur, dimensions, teinte in ((.18, (.40, .008, .16), "ivoire"), (-.06, (.40, .008, .10), "accent"),
                                        (-.22, (.40, .008, .10), "ivoire")):
        lot.append(bloc("Carte de l’écran", pivot + Vector((0, -.031, hauteur)), dimensions, .02, m[teinte]))
    tourner(lot, pivot, (0, -.20, 0))


ACCESSOIRES = {fonction.__name__: fonction for fonction in (
    carnet, sac, classeur, casque, barbe, echarpe, telephone, queue, sacoche, gobelet, lunettes, tablette)}
