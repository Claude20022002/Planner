"""Lit et valide les documents hebdomadaires sans exposer leurs libellés."""

from pathlib import Path

from jsonschema import Draft202012Validator

from bench.adapters.records import read_json
from bench.generator.instance import problem_hash
from bench.verifier import InputError, verify

SCHEMAS = Path(__file__).resolve().parents[1] / "schemas"


def valider(document, version):
    schema = read_json(SCHEMAS / f"{version}.json")
    if not Draft202012Validator(schema).is_valid(document):
        raise InputError(f"Document incompatible avec {version}.")
    return document


def lire(chemin, version):
    try:
        return valider(read_json(chemin), version)
    except (OSError, ValueError) as erreur:
        raise InputError(f"Lecture impossible pour un document {version}.") from erreur


def charger_instance(chemin):
    instance = lire(chemin, "instance.v1")
    probleme = instance["problem"]
    if "calendrier" in probleme:
        raise InputError("Une instance hebdomadaire ne doit pas porter de calendrier.")
    if problem_hash(probleme) != instance["instance_hash"]:
        raise InputError("L’empreinte ne correspond pas au problème hebdomadaire.")
    return instance


def charger_semaine(chemin, reference):
    instance = charger_instance(chemin)
    solution = lire(reference, "solution.v1") if reference is not None else instance["planted"]
    if solution is None:
        raise InputError("Référence hebdomadaire manquante.")
    verify(instance, solution)
    return instance, solution
