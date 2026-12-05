"""Périmètre des contraintes déclarées que l'oracle CP-SAT peut prouver."""

from bench.verifier import InputError
from bench.verifier.declared import CODES, evaluate
from bench.verifier.facts import Facts, Report
from bench.verifier.inputs import parse

from ..milp_model import ModelError
from ..pinned import format_v14, refus_epinglees, REFUS_EPINGLEES


def refus(regle, raison):
    """Identifie la déclaration qui empêche le calcul."""
    return ModelError(f"Contrainte {regle['id']}. {raison}")


def lire_entree(instance):
    """Valide les déclarations et détecte les fautes fixes que l'oracle ne gère pas."""
    probleme = instance["problem"]
    regles = probleme["contraintesDeclarees"]
    if "calendrier" in probleme:
        ids = ", ".join(str(regle["id"]) for regle in regles)
        raise ModelError(f"Contraintes {ids}. CP-SAT ne prend pas en charge le calendrier v1.3.")
    if format_v14(probleme):
        raise ModelError(REFUS_EPINGLEES)
    vide = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"], solver="cpsat", assignments=[])
    probleme, creneaux, salles, lecons = parse(instance, vide)
    for regle in regles:
        if regle["niveau"] == "MOYEN":
            raise refus(regle, "Le niveau MOYEN exige un ordre lexicographique que CP-SAT ne publie pas.")
        if regle["famille"] == "REPARTITION":
            raise refus(regle, "REPARTITION par écart de jours est hors du modèle CP-SAT.")
        if regle.get("quoi") == "SEANCES_A_LA_SUITE":
            raise refus(regle, "SEANCES_A_LA_SUITE dépend des suites de voisins effectifs, hors du modèle CP-SAT.")

    fixes = [dict(lesson_id=l["id"], slot_id=l["creneau"]["id"], room_id=(l.get("salle") or {}).get("id"))
             for l in lecons.values() if l["epinglee"]]
    if fixes:
        sans_regles = dict(probleme, contraintesDeclarees=[])
        if erreur := refus_epinglees(dict(instance, problem=sans_regles)):
            raise ModelError(erreur)
        faits = Facts(sans_regles, creneaux, salles, lecons, fixes)
        for regle in regles:
            if regle["niveau"] != "DUR":
                continue
            faits.problem["contraintesDeclarees"] = [regle]
            rapport = Report(CODES.values(), (), (), faits.placements)
            evaluate(faits, rapport)
            if rapport.inherited:
                raison = ("Une épinglée est sans vis-à-vis épinglé à son heure (Q39). "
                          "Une leçon libre peut la couvrir ou laisser une faute héritée.") if (
                              regle.get("relation") == "EN_MEME_TEMPS"
                          ) else "Les placements épinglés produisent une faute héritée."
                raise refus(regle, raison)
    return probleme, creneaux, salles, lecons


def erreur_entree(instance):
    """Donne au superviseur le même motif que la construction directe."""
    try:
        lire_entree(instance)
    except (ModelError, InputError, KeyError, TypeError) as erreur:
        return str(erreur)
    return None
