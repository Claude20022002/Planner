"""Reproduit les blocages du niveau moyen et compare les témoins du noyau."""

from hashlib import sha256
from itertools import combinations, product

import pytest

from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.generator.specs import normalize
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, slot

from . import _comparer, lire_resultat
from .export import exporter
from .test_noyau import _java, _regle


GRAINES = range(101, 111)
COUPS = 200_000


def piege(forme, repetitions=1):
    probleme, _ = example()
    ids = "abc" if forme == "triangle" else "abcd"
    aretes = list(combinations(ids, 2)) if forme == "triangle" else list(zip(ids, ids[1:]))
    probleme["creneaux"] = [slot(c, c, 1, 480) for c in (1, 2, 3)]
    probleme["salles"] = []
    probleme["lecons"] = [dict(lesson(l), enseignementId=l, enseignants=[i], groupes=[i], groupesDirects=[i],
                               feuilles=[i], distanciel=True) for i, l in enumerate(ids, 1)]
    probleme["ressources"] = [dict(nature=nature, id=i) for i in range(1, len(ids) + 1)
                             for nature in ("ENSEIGNANT", "GROUPE")]
    # Changer une leçon ôte une plage moyenne, mais rompt au moins une simultanéité (deux fautes).
    # Les séances sont indépendantes pour les ressources, donc Kempe ne les déplace pas ensemble.
    probleme["contraintesDeclarees"] = [dict(regle, id=i) for i, regle in enumerate([
        _regle("PLAGE", "MOYEN", lecons=list(ids), salles=[], creneaux=[1]),
        *(_regle("ENSEMBLE", "MOYEN", paquets=[dict(a=[a], b=[b]) for a, b in aretes], relation="EN_MEME_TEMPS")
          for _ in range(repetitions)),
        _regle("PLAGE", "DUR", lecons=list(ids), salles=[], creneaux=[3]),
        _regle("PLAGE", "SOUPLE", lecons=list(ids), salles=[], creneaux=[2], poids=100),
    ], 1)]
    return documents(probleme, [assignment(l, 1, None) for l in ids])


def executer(instance, index, chemin, graine, coups, *options):
    sortie = _java(chemin, "--seed", graine, "--moves", coups, *options)
    resultat, brut, effectues = lire_resultat(sortie, index)
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver="kernel", assignments=resultat["assignments"])
    assert effectues == coups
    assert _comparer(instance, solution, "core", resultat, brut)
    rapport = verify(profile_instance(instance, "core"), solution)
    assert rapport["feasible"]
    return rapport, sortie


@pytest.mark.parametrize("forme,barriere", [("triangle", 3), ("chaine", 1)])
def test_blocage_de_la_recherche_monotone(tmp_path, forme, barriere):
    instance, depart = piege(forme)
    n = len(depart["assignments"])
    assert verify(instance, depart)["medium_total"] == n
    releves = {}
    for slots in product((1, 2, 3), repeat=n):
        _, solution = documents(instance["problem"], [dict(a, slot_id=c) for a, c in zip(depart["assignments"], slots)])
        rapport = verify(instance, solution)
        if rapport["feasible"]:
            releves[slots] = rapport["medium_total"]
    assert len(releves) == 2**n
    assert releves[(2,) * n] == 0
    assert min(m for slots, m in releves.items() if slots.count(2) == 1) == n + barriere
    chemin = tmp_path / "piege.n1"
    index = exporter(instance, chemin, warm_start=depart)
    for graine in GRAINES:
        rapport, _ = executer(instance, index, chemin, graine, COUPS)
        assert rapport["medium_total"] == n


# Chaque empreinte couvre le budget, le nombre d'évaluations, les coûts, les placements et les compteurs.
# Enregistrée sur 0f436362, avant les modifications Java, en omettant uniquement les horodatages.
REFERENCES = {
    ("S1-easy", 101): "e2838dc11c758c7d3d3b2d563783029268d63ea0e48fb980374a8994d6483139",
    ("S1-tight", 102): "e0b4366a281eddb41c3f97a31d547fd39126f72ef94c5a22725355bfc1632428",
    ("S2-medium", 103): "ace52bf6dfae9464b58e270334fec12dc6be2de875e215dfc32b651f36e3cd4e",
}


def empreinte_defaut(chemin, scenario, graine):
    instance = generate(dict(normalize(scenario), n_declared=10, seed=graine))
    index = exporter(instance, chemin, warm_start=instance["planted"])
    _, sortie = executer(instance, index, chemin, graine, 4000, "--check", 1)
    lignes = []
    for ligne in sortie.splitlines():
        champs = ligne.split()
        if champs[0] == "RESULT":
            del champs[5]
            del champs[3]
        elif champs[0] == "TRACE":
            del champs[1]
        lignes.append(" ".join(champs))
    return sha256("\n".join(lignes).encode("ascii")).hexdigest()


@pytest.mark.parametrize("scenario,graine", REFERENCES)
def test_defaut_identique_a_la_reference(tmp_path, scenario, graine):
    assert empreinte_defaut(tmp_path / "reference.n1", scenario, graine) == REFERENCES[scenario, graine]


@pytest.mark.parametrize("forme", ("triangle", "chaine"))
@pytest.mark.parametrize("variante", ("oscille", "kempe"))
def test_ablations_a_chaque_coup(tmp_path, forme, variante):
    instance, depart = piege(forme)
    chemin = tmp_path / "piege.n1"
    index = exporter(instance, chemin, warm_start=depart)
    releves = [executer(instance, index, chemin, graine, COUPS, "--ablation", variante, "--check", 1)[0]
               for graine in GRAINES]
    if variante == "oscille":
        assert sum(r["medium_total"] == 0 for r in releves) >= 8
        assert all(r["objective"] >= 100 * len(depart["assignments"]) for r in releves if r["medium_total"] == 0)
    else:
        assert all(r["medium_total"] == len(depart["assignments"]) for r in releves)


def test_oscillation_refuse_une_hausse_superieure_au_plafond(tmp_path):
    # Doubler les simultanéités du triangle élève la première marche à sept unités.
    instance, depart = piege("triangle", repetitions=2)
    chemin = tmp_path / "plafond.n1"
    index = exporter(instance, chemin, warm_start=depart)
    rapport, sortie = executer(instance, index, chemin, 103, 10_000, "--ablation", "oscille", "--stats")
    resultat, _, _ = lire_resultat(sortie, index)
    assert rapport["medium_total"] == 3
    assert resultat["acceptations"] == 0 and resultat["coups_recuit"] == 10_000


def test_oscillation_reprend_le_meilleur_quand_le_seuil_redescend(tmp_path):
    probleme, _ = example()
    probleme.update(
        creneaux=[slot(c, c, 1, 480) for c in (1, 2)], salles=[],
        lecons=[dict(lesson("a"), distanciel=True)],
        contraintesDeclarees=[_regle("PLAGE", "MOYEN", lecons=["a"], salles=[], creneaux=[2])],
    )
    instance, depart = documents(probleme, [assignment("a", 1, None)])
    chemin = tmp_path / "reprise.n1"
    index = exporter(instance, chemin, warm_start=depart)
    # Le cycle dure 5 000 coups : le seuil vaut 1 à l'âge 4 500, puis 0 à 4 501.
    for coups, ecart in ((4501, 1), (4502, 0)):
        lignes = _java(chemin, "--seed", 102, "--moves", coups, "--ablation", "oscille",
                       "--check", 1, "--stats-etat").splitlines()
        assert lignes[-1] == f"ECART_MOYEN {ecart}"
        resultat, _, effectues = lire_resultat("\n".join(lignes[:-1]), index)
        assert effectues == coups and resultat["assignments"] == depart["assignments"]


def test_oscillation_refuse_le_dur_meme_si_moyen_et_c_baissent(tmp_path):
    probleme, _ = example()
    probleme["creneaux"] = [slot(c, c, 1, 480) for c in (1, 2, 3)]
    probleme["salles"] = []
    probleme["lecons"] = [dict(lesson("a"), distanciel=True)]
    probleme["contraintesDeclarees"] = [
        dict(_regle("PLAGE", niveau, lecons=["a"], salles=[], creneaux=[c], poids=100), id=c)
        for niveau, c in (("MOYEN", 1), ("SOUPLE", 2), ("DUR", 3))
    ]
    instance, depart = documents(probleme, [assignment("a", 1, None)])
    _, interdit = documents(probleme, [assignment("a", 3, None)])
    assert verify(instance, interdit)["hard"]["d_plage"] == 1
    chemin = tmp_path / "dur.n1"
    index = exporter(instance, chemin, warm_start=depart)
    rapport, _ = executer(instance, index, chemin, 104, 5_000, "--ablation", "oscille", "--check", 1)
    assert rapport["medium_total"] == 0 and rapport["objective"] == 100


def piege_kempe():
    probleme, _ = example()
    probleme["creneaux"] = []
    for jour, origine in ((1, 0), (2, 10)):
        probleme["creneaux"].extend([
            slot(origine + 1, jour, 1, 480, origine + 2), slot(origine + 2, jour, 2, 540),
            dict(slot(origine + 3, jour, 2, 570), regime="decalee"),
            dict(slot(origine + 4, jour, 3, 615), regime="soir"),
        ])
    probleme["salles"][0]["equipements"] = ["a", "c"]
    probleme["salles"][1]["equipements"] = ["b"]
    probleme["lecons"] = [
        dict(lesson("a"), longueur=2, equipementsRequis=["a"]),
        dict(lesson("b"), regime="decalee", groupes=[2], groupesDirects=[2], feuilles=[2], equipementsRequis=["b"]),
        dict(lesson("c"), regime="soir", enseignants=[2], groupes=[2], groupesDirects=[2], feuilles=[2], equipementsRequis=["c"]),
    ]
    probleme["ressources"].extend([dict(nature="ENSEIGNANT", id=2), dict(nature="GROUPE", id=2)])
    probleme["contraintesDeclarees"] = [_regle("PLAGE", "MOYEN", lecons=["a"], salles=[], creneaux=[1])]
    return documents(probleme, [assignment("a", 1), assignment("b", 13, 2), assignment("c", 4)])


def test_kempe_ferme_la_chaine_sur_des_intervalles_de_grilles_distinctes(tmp_path):
    instance, depart = piege_kempe()
    assert verify(instance, depart)["medium_total"] == 1
    solution = dict(depart, assignments=[assignment("a", 11), assignment("b", 3, 2), assignment("c", 14)])
    attendu = verify(instance, solution)
    assert attendu["feasible"] and attendu["medium_total"] == 0
    chemin = tmp_path / "kempe.n1"
    index = exporter(instance, chemin, warm_start=depart)
    defaut, _ = executer(instance, index, chemin, 101, 4000, "--check", 1)
    ferme, _ = executer(instance, index, chemin, 101, 4000, "--ablation", "kempe", "--check", 1)
    assert defaut["medium_total"] == 1 and ferme["medium_total"] == 0


@pytest.mark.parametrize("variante", ["base", "guide", "etalonnage", "descente"])
def test_le_filtre_reste_hors_des_autres_strategies(tmp_path, variante):
    """Coordinateur : `filtre()` ne vaut que pour FILTRE, OSCILLE et KEMPE ; sinon l'ablation de CX-10 compare le filtre à lui-même."""
    instance = generate(normalize("S2-tight"), seed=4)
    chemin = tmp_path / "instance.n1"
    index = exporter(instance, chemin, "core", None)
    evaluations = {}
    for strategie in ("filtre", variante):
        resultat, _, coups = lire_resultat(_java(chemin, "--seed", 4, "--moves", 20_000, "--ablation", strategie), index)
        evaluations[strategie] = resultat["nodes_or_iterations"] / coups
    assert evaluations[variante] > 1.2 * evaluations["filtre"]
