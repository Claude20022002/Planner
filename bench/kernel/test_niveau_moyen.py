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


def piege(forme):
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
        _regle("ENSEMBLE", "MOYEN", paquets=[dict(a=[a], b=[b]) for a, b in aretes], relation="EN_MEME_TEMPS"),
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
