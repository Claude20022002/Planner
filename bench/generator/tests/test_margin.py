"""Témoins de la famille margin_only et compatibilité des coûts v1.1."""

from hashlib import sha256
import json
from pathlib import Path

from jsonschema import Draft202012Validator
import pytest

from bench.generator import GenerationError, generate, permute, relabel, restore_solution
from bench.generator.specs import normalize
from bench.verifier import verify


MARGIN = {"tolerance": {"places": 1}}
SCHEMAS = Path(__file__).resolve().parents[2] / "schemas"


def test_margin_option_leaves_labs_unchanged():
    spec = normalize("S1-easy")
    prior = generate(spec)
    instance = generate(dict(spec, margin=MARGIN))
    old_rooms = prior["problem"]["salles"]
    new_rooms = instance["problem"]["salles"]
    assert any(room["type"] == "labo" for room in new_rooms)
    for old, new in zip(old_rooms, new_rooms, strict=True):
        assert new == (old if old["type"] == "labo" else old | MARGIN)
    assert instance["planted"]["assignments"] == prior["planted"]["assignments"]
    assert verify(instance, instance["planted"])["feasible"]
    regular_rooms = [room for room in new_rooms if room["type"] != "labo"]
    regular_rooms[0]["tolerance"]["places"] += 1
    assert regular_rooms[1]["tolerance"] == MARGIN["tolerance"]


@pytest.mark.parametrize("seed", [1, 2, 3])
def test_margin_only_planted_permuted_and_relabeled(seed):
    instance = generate(dict(normalize("S1-easy"), variant="margin_only", margin=MARGIN), seed=seed)
    schema = json.loads((SCHEMAS / "instance.v1.json").read_bytes())
    Draft202012Validator(schema).validate(instance)
    renamed, mapping = relabel(instance, seed)
    for item in (instance, permute(instance, seed), renamed):
        report = verify(item, item["planted"])
        assert item["expected_feasibility"] == "feasible"
        assert report["feasible"]
        assert report["soft"]["s10_overcapacity"] == 2
        assert report["avoidable"] == 0
        assert len(report["overcapacity"]) == 1

    enriched = renamed["planted"] | {"overcapacity": report["overcapacity"]}
    restored = restore_solution(enriched, mapping, instance)
    assert verify(instance, restored)["feasible"]
    assert restored["overcapacity"] == verify(instance, instance["planted"])["overcapacity"]


@pytest.mark.parametrize("fields", [
    {"margin": {"tolerance": {"relative_pct": 101}}},
    {"margin": {"tolerance": {"places": -1}}},
    {"margin": {"hard_cap": True}},
    {"margin": {"hard_cap": 0}},
    {"variant": "margin_only"},
    {"variant": "margin_only", "margin": {"tolerance": {"places": 0}}},
])
def test_incompatible_margin_spec(fields):
    with pytest.raises(GenerationError):
        generate(dict(normalize("S1-easy"), **fields))


def test_one_hundred_historical_costs():
    rows = []
    for seed in range(1, 101):
        instance = generate("S1-easy", seed=seed)
        checked = verify(instance, instance["planted"])
        assert checked["feasible"]
        assert checked["soft"].pop("s10_overcapacity") == 0
        rows.append([checked["objective"], checked["soft"]])
    # Empreinte extraite à 59c43bdd, avant l'implémentation de CX-12.
    digest = sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()
    assert digest == "f94e05115567973b3aa2f3e5c0a240f287fc458166a808619286d4253c3f0d25"
