"""Vérifie l'arrêt demandé et l'arrêt sans amélioration en construction."""

from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, slot
from bench.verifier.tests.test_pinned import epingler

from . import lire_resultat
from .export import exporter
from .test_noyau import _java, dossier


def test_arret_demande_avant_la_construction(dossier):
    probleme, _ = example()
    epingler(probleme["lecons"][0], 1, 1)
    instance, depart = documents(probleme, [assignment("a", 1), assignment("b", 4)])
    chemin = dossier / "arret.n1"
    index = exporter(instance, chemin, "full", depart)
    signal = dossier / "signal"
    signal.touch()
    resultat, _, coups = lire_resultat(_java(chemin, "--moves", 1000, "--stop-file", signal, "--stats"), index)
    rapport = verify(instance, documents(probleme, resultat["assignments"])[1])
    assert coups == 0 and resultat["coups_recuit"] == 0 and resultat["nodes_or_iterations"] == 0
    assert rapport["partial"] and rapport["n_unplaced"] == 1
    assert resultat["assignments"][0] == assignment("a", 1)


def test_arret_sans_progres_garde_le_partiel(dossier):
    probleme, _ = example()
    probleme["creneaux"] = [slot(1, 1, 1, 480)]
    instance, _ = documents(probleme, [])
    chemin = dossier / "sans-progres.n1"
    index = exporter(instance, chemin, "full")
    resultat, _, coups = lire_resultat(_java(chemin, "--moves", 2000000, "--idle-seconds", 0.1, "--stats"), index)
    rapport = verify(instance, documents(probleme, resultat["assignments"])[1])
    assert 0 < coups < 2000000 and resultat["coups_recuit"] == 0
    assert rapport["partial"] and rapport["n_unplaced"] == 1
