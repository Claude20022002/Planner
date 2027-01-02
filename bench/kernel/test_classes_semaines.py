"""Confronte au vérificateur des emplois du temps aux dates de groupe réellement distinctes."""

from collections import defaultdict
from itertools import product

import pytest

from bench.generator import generate
from bench.generator.tests.test_private_higher_ed import spec
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson

from . import _comparer, lire_resultat
from .export import exporter
from .mesure_calendrier import DATES, dater_groupes
from .test_calendrier import _auditer, _calendrier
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


def test_quarante_classes_avec_plafond_journalier(tmp_path, java=_java):
    probleme, _ = example()
    # Fermer la semaine du bit 31 empêche son extension de signe de masquer la perte des bits hauts.
    _calendrier(probleme, 40, joursFermes=[dict(semaine=32, jour=1)])
    probleme["parametres"].update(maxMinutesJourGroupe=60, maxMinutesJourEnseignant=60)
    probleme["lecons"] = [
        dict(lesson(f"s{semaine:02}"), enseignementId=1, semaines=[semaine])
        for semaine in range(1, 41)
    ]
    # Les semaines sont isolées dans l'ordre, donc la semaine 40 occupe le bit 39.
    probleme["lecons"].append(dict(lesson("s40-b"), enseignementId=1, semaines=[40]))
    placements = [assignment(f"s{semaine:02}", 4 if semaine == 32 else 1) for semaine in range(1, 41)]
    conforme = placements + [assignment("s40-b", 4)]
    conflit = placements + [assignment("s40-b", 2)]
    rapports = _auditer(tmp_path, probleme, [conforme, conflit, conforme], java)
    # Deux ressources dépassent chacune le plafond de deux demi-heures.
    assert [r["hard"]["h11_daily_minutes"] for r in rapports] == [0, 4, 0]

    instance, depart = documents(probleme, conforme)
    chemin = tmp_path / "quarante-classes.n1"
    index = exporter(instance, chemin, "full", depart)
    resultat, brut, coups = lire_resultat(java(chemin, "--seed", 1, "--moves", 160, "--check", 1), index)
    solution = dict(depart, assignments=resultat["assignments"])
    assert coups == 160 and resultat["status_claimed"] == "feasible"
    assert _comparer(instance, solution, "full", resultat, brut)
    assert verify(instance, solution)["feasible"]
