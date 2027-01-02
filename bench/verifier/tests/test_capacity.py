"""Vérifie les formules du § 3.6, leurs limites et la preuve d'évitabilité."""

import pytest

from bench.kernel.export import exporter
from bench.margin import bounds
from bench.verifier import InputError, capacity, verify

from .fixtures import documents, example


def case(headcount, **fields):
    problem, assignments = example()
    problem["salles"][0].update(fields)
    problem["lecons"][0]["effectif"] = headcount
    return problem, assignments


@pytest.mark.parametrize("headcount, fields, hard, soft", [
    (32, {"tolerance": {"relative_pct": 29}}, 0, 54),
    (33, {"tolerance": {"relative_pct": 29}}, 1, 0),
    (42, {"tolerance": {"relative_pct": 80, "places": 7}}, 2, 0),
    (29, {"tolerance": {"places": 8}, "hard_cap": 28}, 1, 0),
    (28, {"tolerance": {"places": 8}, "hard_cap": 28}, 0, 6),
    (24, {"tolerance": {"places": 8}, "hard_cap": 23}, 2, 0),
    (26, {"tolerance": {"places": 0, "relative_pct": 100}}, 1, 0),
    (26, {"tolerance": {}, "hard_cap": 50}, 1, 0),
    (26, {"hard_cap": None}, 1, 0),
])
def test_bounds(headcount, fields, hard, soft):
    result = verify(*documents(*case(headcount, **fields)))
    assert result["hard"]["h04_capacity"] == hard
    assert result["soft"]["s10_overcapacity"] == soft
    assert result["objective"] == (soft if hard == 0 else None)
    assert result["overcapacity"] == ([] if headcount <= 25 else [
        dict(lesson_id="a", slot_id=1, room_id=1, excess=headcount - 25,
             excess_pct=4 * (headcount - 25))
    ])


@pytest.mark.parametrize("explicite, omis", [
    (dict(tolerance=None, hard_cap=None), {}),
    (dict(tolerance=dict(relative_pct=None, places=2), hard_cap=None), dict(tolerance=dict(places=2))),
    (dict(tolerance=dict(relative_pct=10, places=None)), dict(tolerance=dict(relative_pct=10))),
    (dict(tolerance=dict(relative_pct=None, places=None)), {}),
])
def test_tolerance_nulle_egale_au_champ_absent(tmp_path, explicite, omis):
    source_nulle, solution_nulle = documents(*case(26, **explicite))
    source_omise, solution_omise = documents(*case(26, **omis))
    salle_nulle = source_nulle["problem"]["salles"][0]
    assert bounds(salle_nulle) == bounds(source_omise["problem"]["salles"][0])
    assert verify(source_nulle, solution_nulle) == verify(source_omise, solution_omise)
    nulle, omise = tmp_path / "nulle.n1", tmp_path / "omise.n1"
    exporter(source_nulle, nulle, "full")
    exporter(source_omise, omise, "full")
    assert nulle.read_bytes() == omise.read_bytes()
    assert all(salle_nulle[cle] == valeur for cle, valeur in explicite.items())


@pytest.mark.parametrize("maximum, costs", [
    (1, [2]), (2, [2, 8]), (3, [2, 8, 26]),
    (4, [2, 4, 10, 28]), (5, [2, 4, 10, 16, 34]),
    (8, [2, 4, 6, 12, 18, 24, 42, 60]),
])
def test_all_tier_boundaries(maximum, costs):
    for excess, expected in enumerate(costs, 1):
        result = verify(*documents(*case(25 + excess, tolerance={"places": maximum})))
        assert result["objective"] == expected


@pytest.mark.parametrize("formula, mutant, headcount, fields, expected", [
    ("capacity_limit", lambda _: (8, 33), 33,
     {"tolerance": {"places": 8, "relative_pct": 29}}, (1, 0)),
    ("capacity_limit", lambda _: (8, 25), 24,
     {"tolerance": {"places": 8}, "hard_cap": 23}, (2, 0)),
    ("excess_cost", lambda e, _: e * 2, 33, {"tolerance": {"places": 8}}, (0, 60)),
    ("excess_cost", lambda e, _: e * 18, 29, {"tolerance": {"places": 8}}, (0, 12)),
    ("excess_cost", lambda e, _: e * 6, 27, {"tolerance": {"places": 8}}, (0, 4)),
    ("excess_cost", lambda e, _: (2, 4, 10, 16, 22, 40, 58, 76)[e - 1],
     28, {"tolerance": {"places": 8}}, (0, 6)),
])
def test_formula_mutants(monkeypatch, formula, mutant, headcount, fields, expected):
    args = documents(*case(headcount, **fields))

    def measured():
        result = verify(*args)
        return result["hard"]["h04_capacity"], result["soft"]["s10_overcapacity"]

    assert measured() == expected
    monkeypatch.setattr(capacity, formula, mutant)
    if formula == "capacity_limit":
        monkeypatch.setattr("bench.verifier.hard.capacity_limit", mutant)
    assert measured() != expected


def test_percentage_truncation_and_mismatch():
    problem, assignments = case(29, capacite=27, tolerance={"places": 2})
    instance, solution = documents(problem, assignments)
    report = verify(instance, solution)
    assert report["overcapacity"] == [
        dict(lesson_id="a", slot_id=1, room_id=1, excess=2, excess_pct=7)
    ]
    solution["overcapacity"] = report["overcapacity"]
    assert verify(instance, solution)["feasible"]
    for wrong in ([], report["overcapacity"] * 2, [dict(report["overcapacity"][0], excess_pct=8)]):
        solution["overcapacity"] = wrong
        result = verify(instance, solution)
        assert result["overcapacity_mismatch"]
        assert not result["feasible"]
        assert result["complete"] and result["hard_total"] == 0 and result["objective"] is None


def test_report_order_does_not_depend_on_assignment_order():
    problem, assignments = case(27, tolerance={"places": 2})
    problem["lecons"][1]["effectif"] = 26
    instance, solution = documents(problem, assignments)
    expected = verify(instance, solution)
    solution["assignments"].reverse()
    solution["overcapacity"] = list(reversed(expected["overcapacity"]))
    assert verify(instance, solution) == expected


@pytest.mark.parametrize("variant, expected", [
    ("available", 1), ("second_interval", 0), ("different_campus", 0), ("wrong_type", 0),
    ("missing_equipment", 0), ("insufficient", 0), ("pinned", 0), ("too_large_for_limit", 1),
])
def test_avoidable(variant, expected):
    problem, assignments = case(26, tolerance={"places": 1})
    problem["lecons"][0].update(longueur=2, typeSalleRequis="salle", equipementsRequis=["tableau"])
    other = problem["salles"][1]
    other["capacite"] = 26
    if variant == "second_interval":
        assignments[1].update(slot_id=2, room_id=2)
    elif variant == "different_campus":
        other["campusId"] = 2
    elif variant == "wrong_type":
        other["type"] = "labo"
    elif variant == "missing_equipment":
        other["equipements"] = []
    elif variant == "insufficient":
        other["capacite"] = 25
    elif variant == "pinned":
        problem["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    elif variant == "too_large_for_limit":
        problem["salles"][0]["tolerance"]["places"] = 0
    result = verify(*documents(problem, assignments))
    assert result["avoidable"] == expected
    assert not any("o01" in code for level in ("hard", "medium", "soft") for code in result[level])


@pytest.mark.parametrize("fields", [
    {"tolerance": []}, {"tolerance": {"relative_pct": 101}}, {"tolerance": {"places": True}},
    {"tolerance": {"places": -1}}, {"hard_cap": 2.5}, {"hard_cap": -1},
])
def test_invalid_room_margin(fields):
    with pytest.raises(InputError):
        verify(*documents(*case(25, **fields)))


def test_zero_capacity_percentage_and_mutant(monkeypatch):
    problem, assignments = case(1, capacite=0)
    assignments[1]["room_id"] = 2
    args = documents(problem, assignments)
    checked = verify(*args)
    assert checked["hard"]["h04_capacity"] == 1
    assert checked["overcapacity"] == [
        dict(lesson_id="a", slot_id=1, room_id=1, excess=1, excess_pct=100)
    ]
    monkeypatch.setattr(capacity, "excess_percentage", lambda excess, nominal: 100 * excess // nominal)
    with pytest.raises(ZeroDivisionError):
        verify(*args)


def test_alternative_must_respect_hard_cap_and_mutant(monkeypatch):
    problem, assignments = case(26, tolerance={"places": 1})
    problem["salles"][1].update(capacite=26, hard_cap=25)
    args = documents(problem, assignments)
    assert verify(*args)["avoidable"] == 0
    original = capacity.capacity_limit

    def ignore_alternative_ceiling(room):
        if room["id"] == 2:
            return 0, room["capacite"]
        return original(room)

    monkeypatch.setattr(capacity, "capacity_limit", ignore_alternative_ceiling)
    assert verify(*args)["avoidable"] == 1


def test_penalty_is_excluded_from_configurable_weights():
    problem, assignments = case(26, tolerance={"places": 1})
    problem["poidsDesRegles"] = {"s10_overcapacity": 0}
    with pytest.raises(InputError, match="Poids"):
        verify(*documents(problem, assignments))
