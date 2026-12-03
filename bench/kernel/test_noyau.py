"""Confronte le score incrémental, le recalcul Java et le vérificateur du banc."""

from copy import deepcopy
from pathlib import Path
from random import Random
from subprocess import run
from tempfile import TemporaryDirectory

import pytest

from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.generator.specs import normalize
from bench.verifier import verify
from bench.verifier.tests.fixtures import documents, example, lesson, room, slot

from . import CODES, TRAVAIL, commande, compiler, lire_resultat, solve
from .export import exporter


@pytest.fixture
def dossier():
    compiler()
    with TemporaryDirectory(dir=TRAVAIL) as racine:
        yield Path(racine)


def _java(chemin, *options):
    resultat = run(commande(chemin, *options), capture_output=True, text=True, encoding="utf-8", timeout=180)
    assert resultat.returncode == 0, resultat.stderr
    return resultat.stdout


def _fixture():
    p, _ = example()
    p["creneaux"] += [slot(6, 1, 5, 690), slot(7, 2, 2, 540), slot(8, 2, 70, 710)]
    p["salles"] = [room(1, 1, 18), room(2, 2, 85), room(3, None, 45)]
    p["salles"][0]["equipements"].clear()
    p["salles"][1]["type"] = "labo"
    p["parametres"].update(maxMinutesJourGroupe=150, maxMinutesJourEnseignant=140,
                           trajetDefautMinutes=15, trajets={"1-2": 110})
    p["voeux"] = [dict(enseignantId=1, creneauId=c, type=t) for c, t in (
        (1, "INDISPONIBLE"), (1, "INDISPONIBLE"), (2, "EVITER"), (3, "PREFERE"), (2, "PREFERE"),
    )]
    p["lecons"] = [lesson(f"l{i:02}") for i in range(12)]
    for i, l in enumerate(p["lecons"]):
        l.update(type="CM" if i % 3 == 0 else "TD", longueur=1 + i % 2,
                 enseignants=[i % 2 + 1, 1, 1], groupes=[1, 2, 3], groupesDirects=[1 + i % 3],
                 feuilles=[] if i % 2 else [1, i % 3 + 1], enseignementId=1 + i % 3,
                 equipementsRequis=["tableau"] if i % 2 else [], typeSalleRequis="labo" if i % 5 == 0 else None,
                 distanciel=i % 2 == 0, regime="autre" if i == 3 else "initiale")
    p["lecons"][0].update(epinglee=True, creneau={"id": 4}, salle={"id": 2})
    p["poidsDesRegles"] = {"Vœu : créneau préféré": 17, "Journées sans trous": 2}
    return p


def test_300_affectations(dossier):
    p = _fixture()
    instance, _ = documents(p, [])
    hasard = Random(20261203)
    chemin, trace = dossier / "instance.n1", dossier / "trace.n1"
    index = exporter(instance, chemin, "full")
    attendus = []
    couverts = set()
    with trace.open("w", encoding="ascii") as sortie:
        sortie.write("300\n")
        for _ in range(300):
            rangs = [(hasard.randrange(-1, len(index.creneaux)), hasard.randrange(-1, len(index.salles)))
                     for _ in index.lecons]
            lignes = [(i, c, s if c >= 0 else -1) for i, (c, s) in enumerate(rangs)]
            sortie.write(" ".join(str(v) for _, c, s in lignes for v in (c, s)) + "\n")
            _, solution = documents(p, index.affectations(lignes))
            report = verify(instance, solution)
            valeurs = report["hard"] | report["soft"]
            couverts.update(c for c, n in valeurs.items() if n)
            attendus.append([report["preferred_max"], *(valeurs[c] for c in CODES)])
    scores = [list(map(int, ligne.split()[2:])) for ligne in _java(chemin, "--audit", trace).splitlines()]
    assert scores == attendus
    assert set(CODES) <= couverts


@pytest.mark.parametrize("scenario", ["S1", "S2"])
@pytest.mark.parametrize("tension", ["easy", "medium", "tight"])
@pytest.mark.parametrize("seed", [101, 102, 103])
def test_delta_a_chaque_coup(dossier, scenario, tension, seed):
    spec = normalize(f"{scenario}-{tension}")
    instance = generate(dict(spec, n_campus=2, seed=seed))
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin)
    resultat, score, coups = lire_resultat(_java(chemin, "--seed", seed, "--moves", 20_000, "--check", 1), index)
    assert coups == 20_000
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver="kernel", assignments=resultat["assignments"])
    attendu = verify(profile_instance(instance, "core"), solution)
    assert attendu["feasible"]
    assert score[0] == attendu["objective"]
    assert score[2:] == [(attendu["hard"] | attendu["soft"])[c] for c in CODES]


def test_determinisme_et_depart(dossier):
    instance = generate("S1-easy")
    chemin = dossier / "instance.n1"
    depart = instance["planted"]
    index = exporter(instance, chemin, "full", depart)
    p1, s1, n1 = lire_resultat(_java(chemin, "--seed", 5, "--moves", 700), index)
    p2, s2, n2 = lire_resultat(_java(chemin, "--seed", 5, "--moves", 700), index)
    assert p1["assignments"] == p2["assignments"]
    assert p1["nodes_or_iterations"] == p2["nodes_or_iterations"]
    assert [c for _, c, _ in p1["trajectory"]] == [c for _, c, _ in p2["trajectory"]]
    assert s1 == s2 and n1 == n2 == 700
    assert p1["trajectory"][0][1] == verify(instance, depart)["objective"]


def test_adaptateur_et_refus():
    instance = generate("S1-easy")
    record, solution = solve(instance, 2, 1, 7, "full", instance["planted"])
    assert record["status"] == "feasible", record
    assert record["warm_start"] and record["assignments_changed"] >= 0
    assert record["objective"] == verify(instance, solution)["objective"]
    refusee = deepcopy(instance)
    refusee["problem"]["contraintesDeclarees"] = [{}]
    record, solution = solve(refusee, 1, 1, 1)
    assert solution is None and record["status"] == "error"
    assert "contraintes déclarées" in record["error"]
