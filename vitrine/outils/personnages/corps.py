# Corps commun des figurines : visage, coiffure, mains, jambes, vêtement et manches, réglés par le rôle.
from math import cos, pi, sin, sqrt
from random import Random

from mathutils import Vector

from formes import anneaux, bloc, ovale, profil, trait

# Sections du vêtement (y, z, demi-largeur, demi-profondeur), du bas vers le col.
BAS_DU_VETEMENT = ((.025, 2.97, .508, .312), (.025, 3.00, .560, .352))
HAUT_DU_VETEMENT = (
    (.025, 3.18, .576, .359), (.03, 3.64, .515, .332), (.032, 4.29, .633, .397), (.06, 4.65, .669, .383),
    (.038, 4.81, .531, .299), (.03, 4.88, .294, .253), (.02, 4.92, .261, .239),
)
MANCHE_DROITE = ((.758, -.015, 3.80), (.641, -.495, 3.56))


def coiffure(materiau, role):
    evasement = role.get("evasement", 0)
    base, ecart, ovalisation = role.get("masse", (1.53, .50, .11))

    def surface(angle, azimut):
        ouverture = sin(angle) if angle <= pi / 2 or not evasement else 1 + evasement * (angle - pi / 2)
        return (.631 * ouverture * cos(azimut), -.003 + .614 * ouverture * sin(azimut),
                5.78 + .789 * cos(angle))

    sections = []
    for fraction in (1, .98, .80, .60, .38, .17, .04):
        angles = [j * pi / 16 for j in range(32)]
        sections.append([surface(fraction * (base + ecart * sin(t) + ovalisation * cos(2 * t)), t) for t in angles])
    anneaux("Masse de cheveux", sections, materiau, fermer=not evasement)
    hasard = Random(208)
    for i in range(role["boucles"]):
        angle = .15 + .95 * sqrt((i + .5) / role["boucles"])
        azimut = i * pi * (3 - sqrt(5))
        x, y, z = surface(angle, azimut)
        taille = role["volume"] * hasard.uniform(.87, 1.18)
        boucle = ovale("Mèche", (x, y, z), (taille * role["allongement"], taille, taille * .76), materiau)
        boucle.rotation_euler.z = azimut if role["raie"] is None else role["raie"]


def visage(m, role, animable=False):
    ovale("Cou", (0, .015, 4.99), (.245, .233, .395), m["peau"])
    ovale("Tête", (0, -.045, 5.70), (.586, .559, .755), m["peau"])
    for cote in (-1, 1):
        if role.get("oreilles", True):
            ovale("Oreille", (cote * .558, -.018, 5.62), (.143, .102, .184), m["peau"])
            ovale("Creux de l’oreille", (cote * .603, -.106, 5.62), (.041, .018, .079), m["levres"])
        if not animable:
            oeil = ovale("Œil", (cote * .209, -.570, 5.755), (.061, .027, .083), m["encre"])
            oeil.rotation_euler.z = cote * .32
            ovale("Reflet", (cote * .209 - .016, -.595, 5.788), (.014, .009, .014), m["ivoire"])
            trait("Sourcil", [(cote * x, y, z) for x, y, z in
                  ((.127, -.555, 5.914), (.206, -.542, 5.944), (.280, -.515, 5.914))], .022, m["cheveux"])
    ovale("Nez", (0, -.608, 5.594), (.094, .105, .093), m["peau"])
    if not animable:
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


def centre_du_poing(manche):
    """Centre du poing au bout d’une manche (coude, poignet), comme le pose `tenue`."""
    coude, poignet = Vector(manche[0]), Vector(manche[1])
    axe = (poignet - coude).normalized()
    return poignet + axe * .061 + axe * .102


def devant_du_vetement(sections):
    """Renvoie la fonction z → y de la face avant du vêtement, par interpolation des sections."""
    points = [(z, y - b) for y, z, _, b in sections]

    def avant(z):
        for (z0, y0), (z1, y1) in zip(points, points[1:]):
            if z0 <= z <= z1:
                return y0 + (y1 - y0) * (z - z0) / (z1 - z0)
        return points[0][1] if z < points[0][0] else points[-1][1]
    return avant


def tenue(m, role):
    for cote in (-1, 1):
        profil("Jambe", [((cote * x, y, z), a, b) for x, y, z, a, b in (
            (.38, 0, .29, .172, .176), (.38, 0, .33, .181, .188),
            (.353, .02, 1.22, .205, .211), (.319, -.025, 1.75, .227, .233),
            (.29, .02, 2.36, .274, .273), (.27, .04, 3.18, .313, .311),
        )], m["pantalon"])
        chaussure = bloc("Chaussure", (cote * .386, -.174, .186), (.49, .77, .322), .148, m["chaussures"])
        semelle = bloc("Semelle", (cote * .386, -.187, .071), (.501, .79, .128), .060, m[role["semelle"]])
        chaussure.rotation_euler.z = semelle.rotation_euler.z = cote * .12
    carrure = role.get("carrure", 1)
    sections = [(y, z, a * carrure, b * carrure)
                for y, z, a, b in (*role.get("bas", BAS_DU_VETEMENT), *HAUT_DU_VETEMENT)]
    profil("Vêtement", [((0, y, z), a, b) for y, z, a, b in sections], m["haut"])
    profil("Col", [((0, -.011, z), a, b) for z, a, b in (
        (4.79, .281, .269), (4.83, .291, .269), (4.95, .264, .245), (4.97, .238, .223),
    )], m["tissu"])
    avant = devant_du_vetement(sections)
    if role["devant"] == "glissiere":
        trait("Glissière", ((0, -.313, 3.12), (0, -.313, 3.65),
                            (0, -.372, 4.29), (0, -.320, 4.69)), .014, m["bord"])
        bloc("Tirette", (0, -.337, 4.66), (.039, .032, .102), .012, m["accent"])
    elif role["devant"] == "poches":
        for cote in (-1, 1):
            trait("Ouverture de poche", ((cote * .252, -.271, 3.47), (cote * .295, -.263, 3.38),
                                        (cote * .345, -.250, 3.28)), .023, m["bord"])
    else:
        DEVANTS[role["devant"]](m, avant)
    coude, poignet = role["manche"]
    for cote, articulation, extremite in ((-1, coude, poignet), (1, *role.get("manche_droite", MANCHE_DROITE))):
        epaule = Vector((cote * .438 * carrure, .044, 4.61))
        articulation, extremite = Vector(articulation), Vector(extremite)
        trajet = ((epaule, .238, .256), (epaule.lerp(articulation, .27), .254, .252),
                  (articulation, .190, .192), (articulation.lerp(extremite, .80), .144, .147),
                  (extremite, .134, .137))
        profil("Manche", trajet, m["haut"])
        axe = (extremite - articulation).normalized()
        profil("Poignet du vêtement", [(extremite + axe * avancer, .136, .139)
                                      for avancer in (-.102, -.087, .027, .047)], m["bord"])
        depart = extremite + axe * .061
        if cote == -1 and role.get("main_gauche") == "ouverte":
            main_ouverte(depart, (-.97, -.22, .25), m["peau"])
        else:
            poing = ovale("Main", depart + axe * .102, (.121, .107, .181), m["peau"])
            poing.rotation_euler = axe.to_track_quat("Z", "Y").to_euler()
    return avant


def boutons(m, avant):
    trait("Patte de boutonnage", [(0, avant(z) - .004, z) for z in (3.08, 3.70, 4.30, 4.72)], .011, m["bord"])
    for z in (3.32, 3.70, 4.08, 4.46):
        ovale("Bouton", (0, avant(z) - .014, z), (.036, .018, .036), m["tissu"])


def manteau(m, avant):
    for z in (2.62, 3.08, 3.54, 4.00):
        ovale("Bouton du manteau", (.09, avant(z) - .016, z), (.048, .022, .048), m["encre"])
    trait("Bord du manteau", [(.02, avant(z) - .006, z) for z in (2.30, 2.90, 3.60, 4.30, 4.70)], .014, m["bord"])
    for cote in (-1, 1):
        trait("Poche du manteau", [(cote * x, avant(z) + .03, z) for x, z in
                                   ((.26, 2.78), (.36, 2.74), (.47, 2.70))], .026, m["bord"])


def revers(m, avant):
    ovale("Chemise", (0, avant(4.55) + .035, 4.55), (.24, .045, .40), m["tissu"]).rotation_euler.x = -.22
    for cote in (-1, 1):
        trait("Revers", [(cote * x, avant(z) - .014, z) for x, z in
                         ((.29, 4.82), (.27, 4.55), (.15, 4.18), (.035, 3.90))], .06, m["bord"])
    for z in (3.78, 3.56):
        ovale("Bouton de veste", (0, avant(z) - .014, z), (.04, .02, .04), m["encre"])
    bloc("Pochette", (.36, avant(4.30) - .01, 4.33), (.15, .045, .085), .02, m["accent"])


DEVANTS = {"boutons": boutons, "manteau": manteau, "revers": revers}
