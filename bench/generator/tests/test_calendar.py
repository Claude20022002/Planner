"""Témoins, preuves et compatibilité du générateur avec le contrat v1.2."""

from copy import deepcopy
from hashlib import sha256
import json

import pytest

from bench.generator import GenerationError, generate, relabel
from bench.generator.__main__ import main
from bench.generator.instance import canonical, problem_hash, tensions
from bench.generator.specs import normalize
from bench.verifier import verify


BASELINE = [
    ("S1-easy", "ccaef48a4df928934d94ed5b794826b7f7a34d60acbb5d7e34f358ce7b31ffe1",
     "1be039e7afb2e340e1dc2c54ea1f701518ec1df95290e55f74fec7847b6e9a24"),
    ("S1-medium", "9e1ad18d2b5bf0860c2a2fdf704e2ed02e90ab95b201810b95cb22aaec52784f",
     "7292cc30c577d0fac66014d694c22a1893f7200b01abf8b702cd1848f20c6881"),
    ("S1-tight", "37f9d05f9534eadd952a8cd29e07d10e266d421c5a0fd695a4ed55c285b7d592",
     "3d7e9cfb070efb213a7a7744f5e73c2bbe50eb2f1bff98f74b630d3fb3362729"),
    ("S2-easy", "d1f411a53dd917bd0064f890e7f16a55bdb9d6798f41729e59725ea24767097d",
     "11a92ece48a75f032c1bde29c8fcc5ae0932597e41058ee4968cd7d88390ddcb"),
    ("S2-medium", "f44af9f2e4efce9638aa0193da65da47b81f991f7891a6b7b26dc12d165c7fff",
     "67cfb6ff68d3187c676574000fb6247f6d04e45176821331bfdfca5ffa63138c"),
    ("S2-tight", "117aace7e48581daba7c00ecb989e2def42fc389bfd838cd1ea1d4736c69e107",
     "0316bd27f8f8395f5676dd5aa30ba94e9619b6bd4f33d0544c120a2ded22a00c"),
    ("S3-easy", "b0f51159c9f0aab653a8bd15ee9870a3496e6fc90b0773238d6f74b60ee33486",
     "19cdd06b1f5d5769a285c1ea24b72a4d82a2e2d2c646a0df7efe9803d65a2ded"),
    ("S3-medium", "e0ef5ad6740bada858b811ba5e5dc7ce79f6cdb936d8da1b8f033d3e41294b66",
     "8e98f2b8dd8178491c9f0a1648bedae9b9963606332bd9fa2b4f2172474e2c7c"),
    ("S3-tight", "c3d02c0f6f0ba178ef6abf72d69ee5309beee8c2d1a655266d432e96552d3911",
     "c02d6f89476d958813660640711791247a638ce19b73ff4d53985cffd95a1653"),
    ("S4-easy", "00f2c17b0d0f3e5a22335d7d198ae02bb4dd5f80a8bb2c7a281f1994c3e9ddbd",
     "59a621b5de59f08eba2ad2a70911e1d07539fedd5ef7cd2ee6f8604393b7f39e"),
]


@pytest.mark.parametrize("seed, baseline", list(enumerate(BASELINE, 1)))
def test_default_keeps_instance_and_report_bit_for_bit(seed, baseline):
    scenario, instance_hash, report_hash = baseline
    instance = generate(scenario, seed=seed)
    report = verify(instance, instance["planted"])
    for champ in ("status", "partial", "n_unplaced", "inherited_violations", "placed_share"):
        del report[champ]
    assert sha256(canonical(instance).encode()).hexdigest() == instance_hash
    assert sha256(canonical(report).encode()).hexdigest() == report_hash


@pytest.mark.parametrize("option", ["staggered", "holidays", "volumes",
                                   {"family": "volumes", "missing": True}, "calendar_only"])
def test_families_have_verified_witnesses(option):
    spec = dict(normalize("S1-easy"), calendar=option)
    instance = generate(spec, seed=11)
    assert instance == generate(spec, seed=11)
    assert instance["instance_hash"] == problem_hash(instance["problem"])
    assert instance["expected_feasibility"] == "feasible"
    assert verify(instance, instance["planted"])["feasible"]


def test_staggered_masks_are_disjoint_and_common_lessons_use_the_union():
    instance = generate(dict(normalize("S2-easy"), calendar={"family": "staggered", "weeks": 5}))
    by_leaf = {}
    common = []
    for lesson in instance["problem"]["lecons"]:
        masks = lesson.get("semainesParFeuille", {})
        if not masks:
            continue
        assert set(lesson["semaines"]) == {week for dates in masks.values() for week in dates}
        for leaf, dates in masks.items():
            assert by_leaf.setdefault(leaf, dates) == dates
        if len({tuple(dates) for dates in masks.values()}) > 1:
            common.append(lesson)
    assert common and {tuple(v) for v in by_leaf.values()} == {(1, 3, 5), (2, 4)}
    renamed, _ = relabel(instance, 12)
    assert verify(renamed, renamed["planted"])["soft"] == verify(instance, instance["planted"])["soft"]


def test_holidays_close_a_day_used_by_the_witness_and_raise_peak_load():
    baseline = generate("S1-easy")
    instance = generate(dict(normalize("S1-easy"), calendar={"family": "holidays", "weeks": 3}))
    days = {s["id"]: s["jour"] for s in instance["problem"]["creneaux"]}
    occupied = {days[a["slot_id"]] for a in instance["planted"]["assignments"]}
    assert {row["jour"] for row in instance["problem"]["calendrier"]["joursFermes"]} & occupied
    assert instance["meta"]["rho"] > baseline["meta"]["rho"]


def test_weekly_load_uses_leaf_masks_and_dated_unavailability():
    instance = generate(dict(normalize("S1-easy"), calendar="calendar_only"))
    p = instance["problem"]
    lesson = p["lecons"][0]
    teacher = lesson["enseignants"][0]
    p["voeux"] = [dict(type="INDISPONIBLE", enseignantId=teacher,
                      creneauId=p["creneaux"][0]["id"], semaines=[1])]
    p["ressources"].append(dict(nature="ENSEIGNANT", id=999_999))
    ratios = tensions(p)
    assert ratios["rho_rooms"] == ratios["rho_teachers"] == 1
    assert ratios["rho_groups"] <= 1


@pytest.mark.parametrize("missing", [False, True])
def test_volume_proof_accounts_for_held_minutes_and_unavoidable_shortfall(missing):
    spec = dict(normalize("S1-easy"), calendar=dict(family="volumes", weeks=3, missing=missing))
    instance = generate(spec)
    rows = instance["meta"]["calendar_volume_proof"]
    report = verify(instance, instance["planted"])
    assert report["medium_total"] == sum(row["missing_hours"] for row in rows)
    assert sum(row["minimum_missing_minutes"] for row in rows) == (61 if missing else 0)
    assert all(row["held_minutes"] <= row["upper_minutes"] for row in rows)
    if missing:
        assert report["medium_total"] >= 2
    else:
        assert all(row["held_minutes"] == row["target_minutes"] for row in rows)
    renamed, _ = relabel(instance, 19)
    assert verify(renamed, renamed["planted"])["medium"] == report["medium"]


def test_calendar_only_has_a_counting_proof_for_the_same_undated_problem():
    instance = generate(dict(normalize("S1-easy"), calendar={"family": "calendar_only", "weeks": 5}))
    problem = deepcopy(instance["problem"])
    del problem["calendrier"]
    for lesson in problem["lecons"]:
        del lesson["semaines"]
    demand = sum(l["longueur"] for l in problem["lecons"] if not l["distanciel"])
    supply = len(problem["salles"]) * len(problem["creneaux"])
    assert (demand, supply) == (5, 1) and demand > supply
    digest = problem_hash(problem)
    undated = dict(instance, problem=problem, instance_hash=digest)
    reuse = dict(instance["planted"], instance_hash=digest)
    assert verify(undated, reuse)["hard"]["h01_room_clash"] == 10
    assert "5 > 1" in instance["meta"]["without_calendar_proof"]


@pytest.mark.parametrize("config", ["bad", {"family": "volumes", "weeks": 1},
                                    {"family": "holidays", "missing": False},
                                    {"family": "volumes", "missing": 1}])
def test_invalid_calendar_config_is_rejected(config):
    with pytest.raises(GenerationError):
        generate(dict(normalize("S1-easy"), calendar=config))


def test_calendar_cli_emits_a_verified_instance(tmp_path):
    result = tmp_path / "calendar.json"
    assert main(["--spec", "S1-easy", "--calendar", "calendar_only", "--out", str(result)]) == 0
    instance = json.loads(result.read_text(encoding="utf-8"))
    assert verify(instance, instance["planted"])["feasible"]
