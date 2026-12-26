"""Marge de capacité du noyau (contrat v1.2, § 3.6) : bornes, coût, plafond dur, préférence, sans marge rien ne change.

Le vérificateur v1.1 ignore la marge : ces tests recomptent eux-mêmes, règle par règle, d'après le contrat.
"""
from pathlib import Path
from random import Random
from subprocess import run
from tempfile import TemporaryDirectory

import pytest

from bench.generator import generate
from bench.generator.specs import normalize
from bench.margin import bounds, cost, overcapacity
from bench.runner.parameter_probes import instance, lesson, room, slot

from . import TRAVAIL, commande, compiler, lire_resultat
from .export import exporter

DEFAUT = {"relative_pct": 10, "places": 5}


def resoudre(cas, *options, graine=1, coups=4000):
    compiler()
    with TemporaryDirectory(dir=TRAVAIL) as racine:
        chemin = Path(racine) / "x.n1"
        index = exporter(cas, chemin, "core", None)
        sortie = run(commande(chemin, "--moves", coups, "--check", 1, "--seed", graine, "--seconds", 30, *options), capture_output=True, text=True, encoding="utf-8")
    assert sortie.returncode == 0, sortie.stderr
    return lire_resultat(sortie.stdout, index)[0]


def seul(effectif, salles, n=1, creneaux=1, **plus):
    """n leçons de ressources distinctes, sur une grille collée."""
    return instance([slot(i + 1, 480 + 60 * i, 60, i + 1) for i in range(creneaux)], salles,
                    [lesson(f"l{i}", effectif=effectif, enseignementId=i + 1, coursId=i + 1, enseignants=[10 + i], groupes=[i + 1], groupesDirects=[i + 1], feuilles=[i + 1], **plus) for i in range(n)])


def reference(salle, effectif):
    """Coût recompté place par place, d'après le texte du contrat ; None : refusé."""
    tolerance = salle.get("tolerance") or {}
    donnees = []
    if "relative_pct" in tolerance:
        donnees.append(salle["capacite"] * tolerance["relative_pct"] // 100)
    if "places" in tolerance:
        donnees.append(tolerance["places"])
    marge = min(donnees) if donnees else 0
    limite = salle["capacite"] + marge
    if salle.get("hard_cap") is not None:
        limite = min(limite, salle["hard_cap"])
    if effectif > limite:
        return None
    total = 0
    for place in range(1, max(0, effectif - salle["capacite"]) + 1):
        total += 2 if 3 * (place - 1) < marge else 6 if 3 * (place - 1) < 2 * marge else 18
    return total


@pytest.mark.parametrize("tolerance", [None, {}, {"relative_pct": 10}, {"places": 3}, {"relative_pct": 10, "places": 5}, {"relative_pct": 33, "places": 100}, {"relative_pct": 0}, {"relative_pct": 7}])
@pytest.mark.parametrize("plafond", [None, 0, 25, 31, 33, 500])
def test_bornes_et_cout(tolerance, plafond):
    for places in (0, 1, 9, 18, 30, 31, 100):
        salle = {"capacite": places, "hard_cap": plafond, **({"tolerance": tolerance} if tolerance is not None else {})}
        limite, a, b = bounds(salle)
        for effectif in range(0, 140):
            attendu = reference(salle, effectif)
            assert (effectif <= limite) == (attendu is not None), (salle, effectif)
            if attendu is not None:
                assert cost(max(0, effectif - places), a, b) == attendu, (salle, effectif)


@pytest.mark.parametrize("effectif, plus, cout", [(18, {}, 0), (19, {"tolerance": DEFAUT}, 2), (20, {"tolerance": DEFAUT}, None), (20, {"tolerance": {"relative_pct": 15}}, 8),
                                                  (20, {"tolerance": {"places": 2}}, 8), (19, {"tolerance": DEFAUT, "hard_cap": 18}, None), (18, {"hard_cap": 17}, None), (19, {}, None)])
def test_noyau_et_contrat(effectif, plus, cout):
    salle = room(1, 18, **plus)
    assert reference(salle, effectif) == cout
    resultat = resoudre(seul(effectif, [salle]))
    if cout is None:
        assert resultat["status_claimed"] == "unknown"
    else:
        assert (resultat["overcapacity_cost"], resultat["native_objective"]) == (cout, cout)


def test_faisable_seulement_par_la_marge():
    salles = lambda **plus: [room(1, 18, **plus), room(2, 20)]
    assert resoudre(seul(20, salles(), n=2))["status_claimed"] == "unknown"
    cas = seul(20, salles(tolerance={"relative_pct": 15}), n=2)
    resultat = resoudre(cas)
    assert resultat["overcapacity_cost"] == 8
    assert [x["room_id"] for x in overcapacity(cas["problem"], resultat["assignments"])] == [1]
    assert overcapacity(cas["problem"], resultat["assignments"])[0] | {"lesson_id": 0} == {"lesson_id": 0, "slot_id": 1, "room_id": 1, "excess": 2, "excess_pct": 11}


@pytest.mark.parametrize("graine", range(1, 6))
def test_salle_suffisante_libre_jamais_de_depassement(graine):
    # La salle suffisante est énorme (taille inadaptée : 38 points) : le coût préférerait le dépassement (2 points), la passe finale le retire
    cas = seul(19, [room(1, 18, tolerance=DEFAUT), room(2, 400)])
    assert resoudre(cas, graine=graine)["assignments"][0]["room_id"] == 2
    assert resoudre(cas, "--feasibility", graine=graine)["assignments"][0]["room_id"] == 2


def test_le_plus_gros_effectif_choisit_d_abord():
    # 19 en salle de 18 et 22 en salle de 20 : seul l'ordre « 22 vers 22, puis 19 vers 20 » ôte les deux dépassements
    cas = seul(19, [room(1, 18, tolerance=DEFAUT), room(2, 20, tolerance=DEFAUT), room(3, 22)], n=2)
    cas["problem"]["lecons"][1]["effectif"] = 22
    for graine in range(1, 6):
        resultat = resoudre(cas, "--feasibility", graine=graine)
        assert resultat["overcapacity_cost"] == 0, graine


def test_passe_finale_reste_sur_le_campus():
    cas = seul(19, [room(1, 18, tolerance=DEFAUT), room(2, 400, campusId=2)])
    assert resoudre(cas)["assignments"][0]["room_id"] == 1


def test_epinglee_en_depassement_reste_en_place():
    cas = seul(19, [room(1, 18, tolerance=DEFAUT), room(2, 20)])
    cas["problem"]["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    resultat = resoudre(cas)
    assert (resultat["assignments"][0]["room_id"], resultat["overcapacity_cost"]) == (1, 2)


def test_une_marge_plus_grande_ne_rend_jamais_plus_mauvais_l_optimum():
    # Micro-cas résolus à l'optimum par énumération des salles (un créneau, trois leçons, trois salles)
    from itertools import permutations
    hasard = Random(7)
    for _ in range(300):
        capacites, effectifs = [hasard.randint(5, 40) for _ in range(3)], [hasard.randint(5, 42) for _ in range(3)]
        precedent = float("inf")
        for pct in (0, 5, 10, 20, 40):
            optimum = float("inf")
            for ordre in permutations(range(3)):
                total = 0
                for l, s in enumerate(ordre):
                    c = reference({"capacite": capacites[s], "tolerance": {"relative_pct": pct}}, effectifs[l])
                    total = float("inf") if c is None else total + c + max(0, (capacites[s] - effectifs[l] - 1) // 10)
                optimum = min(optimum, total)
            assert optimum <= precedent
            precedent = optimum


@pytest.mark.parametrize("spec, campus", [("S1-tight", 1), ("S2-tight", 2), ("S3-tight", 1)])
def test_delta_et_plafonds_sur_instances_serrees(spec, campus):
    cas = generate({**normalize(spec), "n_campus": campus}, seed=205)
    hasard = Random(3)
    for salle in cas["problem"]["salles"]:
        salle["capacite"] = max(1, round(salle["capacite"] * 0.93))
        if salle["type"] != "labo":
            salle.update(tolerance={"relative_pct": 20, "places": 12}, hard_cap=salle["capacite"] + hasard.choice((8, 12, 40)))
    resultat = resoudre(cas, coups=20_000)
    if resultat["status_claimed"] == "feasible":
        salles, lecons = {s["id"]: s for s in cas["problem"]["salles"]}, {x["id"]: x for x in cas["problem"]["lecons"]}
        attendu = [reference(salles[a["room_id"]], lecons[a["lesson_id"]]["effectif"]) for a in resultat["assignments"] if a["room_id"] is not None]
        assert None not in attendu and sum(attendu) == resultat["overcapacity_cost"]
