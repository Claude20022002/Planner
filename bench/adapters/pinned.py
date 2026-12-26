"""Refus des occupations et fautes épinglées que les anciens modèles ignorent."""

from bench.verifier import InputError, verify


REFUS_EPINGLEES = "Cet adaptateur ne prend pas en charge les entrées et les fautes héritées v1.4."


def format_v14(probleme):
    """Détecte les nouveaux champs facultatifs et les références de salle à normaliser."""
    salles = {s["id"] for s in probleme["salles"]}
    return any(
        lecon["type"] == "occupation" or not {"typeSalleRequis", "equipementsRequis"} <= lecon.keys()
        or (lecon["epinglee"] and lecon.get("salle") and lecon["salle"]["id"] not in salles)
        for lecon in probleme["lecons"]
    )


def refus_epinglees(instance):
    """Repère les violations déjà imposées par les placements fixes."""
    probleme = instance["problem"]
    if format_v14(probleme):
        return REFUS_EPINGLEES
    epinglees = [lecon for lecon in probleme["lecons"] if lecon["epinglee"]]
    if not epinglees:
        return None
    complet = len(epinglees) == len(probleme["lecons"])
    # Une leçon libre peut rendre un trajet possible ou satisfaire une contrainte déclarée.
    fixe = probleme if complet else dict(probleme, lecons=epinglees, contraintesDeclarees=[])
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver="epinglees", assignments=[
                        dict(lesson_id=l["id"], slot_id=(l.get("creneau") or {}).get("id"),
                             room_id=(l.get("salle") or {}).get("id"))
                        for l in epinglees
                    ])
    try:
        rapport = verify(dict(instance, problem=fixe), solution)
    except InputError as erreur:
        return str(erreur)
    if any(complet or code != "h12_travel" for code in rapport["inherited_violations"]):
        return REFUS_EPINGLEES
    return None
