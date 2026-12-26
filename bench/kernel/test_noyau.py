"""Confronte le score incrémental, le recalcul Java et le vérificateur du banc."""

from pathlib import Path
from random import Random
from subprocess import run
from tempfile import TemporaryDirectory

import pytest

from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.generator.specs import normalize
from bench.verifier import DECLARED_CODES, verify
from bench.verifier.declared import evaluate
from bench.verifier.facts import Facts, Report
from bench.verifier.inputs import parse
from bench.verifier.tests.fixtures import documents, example, lesson, room, slot

from . import CODES, TRAVAIL, _compteurs, commande, compiler, lire_resultat, solve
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
    ids = [l["id"] for l in p["lecons"]]
    paquets = [dict(a=ids[:7] + ids[:2], b=ids[4:] + ids[5:7]), dict(a=ids[7:], b=ids[:4])]
    for niveau in ("DUR", "MOYEN", "SOUPLE"):
        p.setdefault("contraintesDeclarees", []).extend([
            _regle("PLAGE", niveau, lecons=ids[:5], creneaux=[2, 3, 4, 2], salles=[]),
            _regle("PLAGE", niveau, lecons=ids, creneaux=[1, 3, 5], salles=[1, 2]),
            _regle("PLAGE", niveau, lecons=ids, creneaux=[1], salles=[999]),
            *(_regle("PLAFOND", niveau, paquets=paquets, quoi=mode, seuil=1)
              for mode in ("SEANCES", "HEURES", "SEANCES_A_LA_SUITE")),
            _regle("REPARTITION", niveau, paquets=paquets, ecart=2),
            *(_regle("ENSEMBLE", niveau, paquets=paquets, relation=relation)
              for relation in ("EN_MEME_TEMPS", "JAMAIS_LE_MEME_JOUR", "JAMAIS_A_LA_SUITE")),
        ])
    for i, regle in enumerate(p["contraintesDeclarees"]):
        regle.update(id=i + 1, poids=7 * (i + 1))
    return p


def _regle(famille, niveau, **parametres):
    return dict(id=1, famille=famille, niveau=niveau, poids=1) | parametres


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
            for niveau in ("hard", "medium", "soft"):
                couverts.update((niveau, c) for c, n in report[niveau].items() if n)
            declares = Report(DECLARED_CODES, DECLARED_CODES, DECLARED_CODES)
            evaluate(Facts(*parse(instance, solution), solution["assignments"]), declares)
            attendus.append([report["preferred_max"], *_compteurs(report), declares.soft_declared_cost, 0])
    scores = [list(map(int, ligne.split()[2:])) for ligne in _java(chemin, "--audit", trace).splitlines()]
    assert scores == attendus
    # Depuis Q40, les tirages ne produisent plus de s09 : sa comparaison Java contre vérificateur,
    # avec une valeur positive, est faite par test_distanciel.py::test_q40_topologie_des_seances.
    assert set(CODES) - {"s09_room_change"} <= {c for _, c in couverts}
    assert all((niveau, c) in couverts for niveau in ("hard", "medium", "soft") for c in DECLARED_CODES)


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
    assert score[2:] == _compteurs(attendu)


@pytest.mark.parametrize("scenario", ["S1", "S2"])
@pytest.mark.parametrize("nombre", [10, 40])
@pytest.mark.parametrize("profil", ["core", "full"])
def test_delta_declare_a_chaque_coup(dossier, scenario, nombre, profil):
    spec = normalize(f"{scenario}-tight")
    instance = generate(dict(spec, n_campus=2, n_declared=nombre, seed=101))
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin, profil)
    resultat, score, coups = lire_resultat(_java(chemin, "--seed", 101, "--moves", 20_000, "--check", 1), index)
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver="kernel", assignments=resultat["assignments"])
    attendu = verify(profile_instance(instance, profil), solution)
    assert coups == 20_000 and attendu["feasible"]
    assert score == [attendu["objective"], attendu["preferred_max"], *_compteurs(attendu)]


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


def test_adaptateur_et_arret_au_premier():
    instance = generate("S1-easy")
    record, solution = solve(instance, 2, 1, 7, "full", instance["planted"])
    assert record["status"] == "feasible", record
    assert record["warm_start"] and record["assignments_changed"] >= 0
    assert record["objective"] == verify(instance, solution)["objective"]
    premier, solution = solve(instance, 2, 1, 7, "full", instance["planted"], stop_first=True)
    assert premier["status"] == "feasible" and premier["assignments_changed"] == 0
    assert len(premier["trajectory"]) == 1 and premier["t_first"] == premier["t_best"]
    refuse, solution = solve(instance, 1, 2, 1)
    assert solution is None and refuse["status"] == "error"


def _deux_lecons():
    p, _ = example()
    p["lecons"] = [lesson("a"), lesson("b")]
    p["salles"] = [room(1, 1, 50), room(2, 1, 50)]
    for i, l in enumerate(p["lecons"]):
        l.update(enseignants=[i + 1], groupes=[i + 1], groupesDirects=[i + 1], feuilles=[i + 1])
    return p


def test_construction_simultaneite_et_reste():
    p = _deux_lecons()
    p["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    p["contraintesDeclarees"] = [_regle("ENSEMBLE", "DUR", paquets=[dict(a=["a"], b=["b"])],
                                          relation="EN_MEME_TEMPS")]
    instance, _ = documents(p, [])
    instance["meta"]["scenario"] = "CX-10"
    record, solution = solve(instance, 3, 1, 17, "full", stop_first=True)
    assert record["status"] == "feasible", record
    assert [a["slot_id"] for a in solution["assignments"]] == [1, 1]

    p["contraintesDeclarees"].append(_regle("PLAGE", "DUR", lecons=["b"], salles=[], creneaux=[1]))
    instance, _ = documents(p, [])
    instance["meta"]["scenario"] = "CX-10"
    record, solution = solve(instance, 1, 1, 17, stop_first=True)
    assert solution is not None and record["status"] == record["status_claimed"] == "unknown", record
    assert record["n_unplaced"] == 1 and record["objective"] is None
    assert verify(instance, solution)["partial"]


def test_score_lexicographique(dossier):
    p = _deux_lecons()
    p["contraintesDeclarees"] = [
        _regle("PLAGE", "MOYEN", lecons=["a"], salles=[], creneaux=[1]),
        _regle("PLAGE", "SOUPLE", lecons=["a"], salles=[], poids=1_000_000,
               creneaux=[c["id"] for c in p["creneaux"] if c["id"] != 1]),
    ]
    instance, depart = documents(p, [dict(lesson_id=l, slot_id=1, room_id=i) for i, l in enumerate(("a", "b"), 1)])
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin, "full", depart)
    resultat, score, _ = lire_resultat(_java(chemin, "--moves", 500, "--check", 1), index)
    assert resultat["trajectory"][0][1] < 1_000_000 <= score[0]
    assert score[2 + len(CODES) + 4] == 0


def test_ifs_expulse_un_conflit_declare_seul(dossier):
    p = _deux_lecons()
    p["lecons"][0]["typeSalleRequis"] = "salle"
    p["lecons"][1]["typeSalleRequis"] = p["salles"][1]["type"] = "labo"
    p["voeux"] = [dict(enseignantId=2, creneauId=c["id"], type="INDISPONIBLE")
                 for c in p["creneaux"] if c["jour"] == 2]
    p["contraintesDeclarees"] = [_regle("ENSEMBLE", "DUR", paquets=[dict(a=["a"], b=["b"])],
                                          relation="JAMAIS_LE_MEME_JOUR")]
    instance, depart = documents(p, [dict(lesson_id="a", slot_id=1, room_id=1)])
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin, "full", depart)
    resultat, score, coups = lire_resultat(
        _java(chemin, "--seed", 17, "--moves", 200, "--check", 1, "--feasibility"), index)
    assert coups >= 2
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver="kernel", assignments=resultat["assignments"])
    assert resultat["assignments"][0]["slot_id"] in {4, 5}
    attendu = verify(instance, solution)
    assert attendu["feasible"] and score[0] == attendu["objective"]


def test_filtre_conserve_les_coups_acceptes(dossier):
    instance = generate(dict(normalize("S1-tight"), n_campus=2, n_declared=10, seed=101))
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin, "full", instance["planted"])
    options = ("--seed", 101, "--moves", 4000, "--check", 1)
    reference, score, coups = lire_resultat(_java(chemin, *options, "--ablation", "base"), index)
    filtre, score_filtre, coups_filtre = lire_resultat(_java(chemin, *options), index)
    assert coups == coups_filtre == 4000
    assert score == score_filtre and reference["assignments"] == filtre["assignments"]
    assert [c for _, c, _ in reference["trajectory"]] == [c for _, c, _ in filtre["trajectory"]]
    assert filtre["nodes_or_iterations"] < reference["nodes_or_iterations"]


@pytest.mark.parametrize("variante", ["guide", "etalonnage", "descente"])
def test_ablation_conserve_un_temoin(dossier, variante):
    instance = generate(dict(normalize("S1-medium"), n_campus=2, n_declared=10, seed=102))
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin, "full", instance["planted"])
    options = ("--seconds", 3) if variante == "descente" else ()
    resultat, score, coups = lire_resultat(
        _java(chemin, "--seed", 102, "--moves", 2500, "--check", 1, "--ablation", variante, *options), index)
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver="kernel", assignments=resultat["assignments"])
    attendu = verify(instance, solution)
    assert coups == 2500 and attendu["feasible"]
    assert score == [attendu["objective"], attendu["preferred_max"], *_compteurs(attendu)]
