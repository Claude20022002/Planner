"""Cas limites synthétiques, sans présomption de faisabilité."""

from copy import deepcopy

from . import generate
from .instance import assemble
from .specs import WEIGHTS


def example(name, update):
    instance = generate("S1-easy")
    problem = instance["problem"]
    update(problem)
    return assemble(problem, dict(instance["meta"]["spec"], variant=name))


def empty_lists():
    """Retire tous les faits du problème."""
    return example("empty_lists", lambda p: p.update(
        creneaux=[], salles=[], voeux=[], ressources=[], lecons=[], contraintesDeclarees=[]
    ))


def duplicate_ids():
    """Duplique une leçon et son identifiant."""
    return example("duplicate_ids", lambda p: p["lecons"].append(deepcopy(p["lecons"][0])))


def zero_capacity():
    """Fixe à zéro la capacité d'une salle."""
    return example("zero_capacity", lambda p: p["salles"][0].update(capacite=0))


def zero_weight():
    """Coupe toutes les règles souples remplaçables."""
    return example("zero_weight", lambda p: p.update(poidsDesRegles=dict.fromkeys(WEIGHTS, 0)))


def max_weight():
    """Applique le poids maximal à toutes les règles remplaçables."""
    return example("max_weight", lambda p: p.update(poidsDesRegles=dict.fromkeys(WEIGHTS, 1000)))


def unknown_pinned_slot():
    """Épingle une leçon à un créneau hors de la grille."""
    return example("unknown_pinned_slot", lambda p: p["lecons"][0].update(
        epinglee=True, creneau={"id": 999_999}, salle={"id": p["salles"][0]["id"]}
    ))


def absent_teacher_wish():
    """Introduit le vœu d'un enseignant absent des ressources."""
    return example("absent_teacher_wish", lambda p: p["voeux"].append(
        dict(enseignantId=999_999, creneauId=p["creneaux"][0]["id"], type="EVITER")
    ))
