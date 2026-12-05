"""Instance ITC 2019 fictive pour les tests de MOT-16a : aucune donnée publique, tout est écrit ici.

Une classe se décrit par `classe(id, options, ...)` ; une option ou un bloc par (jours, début, longueur, semaines), chaînes
de bits comme dans le format officiel (7 jours, 4 semaines par défaut). Salles 1 à 3 de 30 places, sans trajet par défaut.
"""

import pathlib

TOUTES = "1111"


def classe(ident: int, options, salles=(1,), cours: int = 1, config: int = 1, sous_partie: int = 1, parent=None, sans_salle=False) -> dict:
    return {"id": ident, "options": options, "salles": salles, "cours": cours, "config": config, "sous_partie": sous_partie,
            "parent": parent, "sans_salle": sans_salle}


def option(jours: str = "1000000", debut: int = 96, longueur: int = 12, semaines: str = TOUTES) -> tuple:
    return (jours, debut, longueur, semaines)


def _temps(balise: str, o: tuple, penalite: bool) -> str:
    return f'<{balise} days="{o[0]}" start="{o[1]}" length="{o[2]}" weeks="{o[3]}"' + (' penalty="1"' if penalite else "") + "/>"


def texte(classes=(), distributions=(), etudiants=(), trajets=(), indisponibles=(), salles=(1, 2, 3), semaines: int = 4,
          nom: str = "essai", poids=(1, 1, 10, 10)) -> str:
    """`distributions` : (type, obligatoire, pénalité, classes) ; `etudiants` : cours demandés par étudiant ;
    `trajets` : (salle, salle, créneaux) ; `indisponibles` : (salle, jours, début, longueur, semaines)."""
    corps_salles = ""
    for s in salles:
        corps_salles += f'<room id="{s}" capacity="30">' + "".join(f'<travel room="{b}" value="{v}"/>' for a, b, v in trajets if a == s)
        corps_salles += "".join(_temps("unavailable", i[1:], False) for i in indisponibles if i[0] == s) + "</room>"
    arbre: dict = {}
    for c in classes:
        arbre.setdefault(c["cours"], {}).setdefault(c["config"], {}).setdefault(c["sous_partie"], []).append(c)
    corps_cours = ""
    for k, configs in arbre.items():
        corps_cours += f'<course id="{k}">'
        for g, parties in configs.items():
            corps_cours += f'<config id="{g}">'
            for p, liste in parties.items():
                corps_cours += f'<subpart id="{p}">'
                for c in liste:
                    attributs = f' parent="{c["parent"]}"' * (c["parent"] is not None) + ' room="false"' * c["sans_salle"]
                    corps_cours += (f'<class id="{c["id"]}" limit="10"{attributs}>'
                                    + "".join(f'<room id="{s}" penalty="0"/>' for s in ([] if c["sans_salle"] else c["salles"]))
                                    + "".join(_temps("time", o, True) for o in c["options"]) + "</class>")
                corps_cours += "</subpart>"
            corps_cours += "</config>"
        corps_cours += "</course>"
    corps_distributions = "".join(
        f'<distribution type="{t}" ' + ('required="true"' if obligatoire else f'penalty="{pen}"') + ">"
        + "".join(f'<class id="{c}"/>' for c in liste) + "</distribution>" for t, obligatoire, pen, liste in distributions)
    corps_etudiants = "".join(f'<student id="{i + 1}">' + "".join(f'<course id="{k}"/>' for k in cours) + "</student>"
                              for i, cours in enumerate(etudiants))
    t, r, d, e = poids
    return (f'<problem name="{nom}" nrDays="7" slotsPerDay="288" nrWeeks="{semaines}">'
            f'<optimization time="{t}" room="{r}" distribution="{d}" student="{e}"/>'
            f"<rooms>{corps_salles}</rooms><courses>{corps_cours}</courses>"
            f"<distributions>{corps_distributions}</distributions><students>{corps_etudiants}</students></problem>")


def ecrire(dossier: pathlib.Path, **options) -> pathlib.Path:
    chemin = dossier / f"{options.get('nom', 'essai')}.xml"
    chemin.write_text(texte(**options), encoding="utf-8")
    return chemin
