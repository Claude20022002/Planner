"""Confronte au vérificateur des emplois du temps aux dates de groupe réellement distinctes."""

from collections import defaultdict
from itertools import product

import pytest

from bench.generator import generate
from bench.generator.tests.test_private_higher_ed import spec
from bench.verifier import verify

from . import _comparer, lire_resultat
from .export import exporter
from .mesure_calendrier import DATES, dater_groupes
from .test_noyau import _java


@pytest.fixture(scope="module", params=list(product(((300, "tight"), (800, "medium")), range(102, 107))))
def instance_privee(request):
    (taille, tension), graine = request.param
    return generate(spec(taille, tension), seed=graine)


@pytest.mark.parametrize("dates", DATES)
def test_dates_de_groupe_au_verificateur(tmp_path, instance_privee, dates):
    instance = dater_groupes(instance_privee, dates)
    probleme = instance["problem"]
    promotions = {p["id"]: p["filiere"] for p in instance["meta"]["context"]["promotions"]}
    masques = defaultdict(set)
    for lecon in probleme["lecons"]:
        if "semaines" in lecon:
            filiere, = {promotions[g] for g in lecon["groupes"] if g in promotions}
            masques[filiere].add(tuple(lecon["semaines"]))
    assert masques.keys() == set(promotions.values())
    assert all(len(semaines) == dates for semaines in masques.values())
    assert probleme["voeux"] == instance_privee["problem"]["voeux"]

    chemin = tmp_path / "groupes.n1"
    index = exporter(instance, chemin, "full", instance["planted"])
    sortie = _java(chemin, "--seed", instance["meta"]["seed"], "--moves", 160, "--check", 1)
    resultat, brut, coups = lire_resultat(sortie, index)
    assert coups == 160 and resultat["status_claimed"] == "feasible"
    solution = dict(instance["planted"], assignments=resultat["assignments"])
    assert _comparer(instance, solution, "full", resultat, brut)
    assert verify(instance, solution)["feasible"]
