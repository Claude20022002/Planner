"""Régression des générations historiques et contrat des variantes E6."""

from hashlib import sha256

import pytest

from bench.generator import generate
from bench.generator.instance import canonical, problem_hash
from bench.generator.specs import PINNED_VARIANTS, normalize
from bench.runner.e6 import GRAINES, instance_de, paires
from bench.verifier import WEIGHTS, verify


def test_generateur_historique_bit_pour_bit():
    # Relevé avant CX-29 sur 1d73be0a, enveloppes complètes avec leurs témoins et empreintes.
    anciens = [generate(f"S{taille}-{tension}", seed=graine)
               for taille in range(1, 7) for tension in ("easy", "medium", "tight") for graine in GRAINES]
    anciens += [generate(dict(normalize("S1-easy"), variant=variante), seed=graine)
                for variante in PINNED_VARIANTS for graine in GRAINES]
    assert len(anciens) == 75
    assert sha256(canonical(anciens).encode("utf-8")).hexdigest() == (
        "0e93f9e8d5b29fe844eba6feefbdbc2d36902f4f7b4a4f1c0babfd7e449f0213"
    )


@pytest.mark.parametrize("profil", ("core", "full"))
@pytest.mark.parametrize("variante,epinglees,heritees", (
    (None, 0, {}),
    ("pinned_healthy", 1, {}),
    ("pinned_room_clash", 2, {"h01_room_clash": 1}),
    ("pinned_unavailable", 1, {"h10_unavailable": 1}),
    ("pinned_missing_room", 1, {"h07_room_required": 1}),
))
def test_jeu_e6(profil, variante, epinglees, heritees):
    instance = instance_de("S1-easy", 201, profil, variante)
    problem = instance["problem"]
    poids = {nom: defaut for nom, defaut in WEIGHTS.values()}
    if profil == "core":
        poids[WEIGHTS["s09_room_change"][0]] = 0
    assert problem["poidsDesRegles"] == poids
    assert problem_hash(problem) == instance["instance_hash"]
    attendues = max(1, (len(problem["lecons"]) - epinglees) // 10) if variante else 0
    assert sum(lecon["epinglee"] for lecon in problem["lecons"]) == epinglees + attendues
    temoin = {a["lesson_id"]: a for a in instance["planted"]["assignments"]}
    for lecon in (l for l in problem["lecons"] if l["epinglee"] and l["type"] != "occupation"):
        assert lecon["creneau"]["id"] == temoin[lecon["id"]]["slot_id"]
        assert (lecon["salle"] or {}).get("id") == temoin[lecon["id"]]["room_id"]
    rapport = verify(instance, instance["planted"])
    assert rapport["feasible"] and rapport["inherited_violations"] == heritees
    assert rapport["hard_total"] == sum(heritees.values())


@pytest.mark.parametrize("part", [-1, 101, True, "10"])
def test_part_epinglee_invalide(part):
    with pytest.raises(ValueError, match="pinned_share"):
        generate(dict(normalize("S1-easy"), pinned_share=part), seed=201)


def test_grille_appariee_et_scelles():
    grille = list(paires())
    assert len(grille) == 360
    assert len({a.key() for paire in grille for a in paire}) == 720
    for a, b in grille:
        assert {a.solver, b.solver} == {"timefold", "planner-noyau"}
        assert (a.spec, a.seed, a.profile, a.variant, a.repeat) == (b.spec, b.seed, b.profile, b.variant, b.repeat)
        assert a.seed in (201, 202, 203) and a.spec.startswith("S")
        assert a.time_limit == b.time_limit == 60
    assert len(list(paires(recette=True))) == 3
    with pytest.raises(ValueError, match="hors du jeu"):
        instance_de("S1-easy", 301, "full", None)
    with pytest.raises(ValueError, match="hors du jeu"):
        instance_de("comp02", 201, "full", None)
