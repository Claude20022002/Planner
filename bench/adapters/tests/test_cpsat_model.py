"""Recette ciblée des choix CP-SAT, des voisins et de la borne entière."""

from itertools import product
from time import monotonic

import pytest

from bench.adapters.milp_model import profile_instance
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot

pytest.importorskip("ortools")
from ortools.sat.python import cp_model

from bench.adapters.cpsat import engine
from bench.adapters.cpsat.engine import objective_bound
from bench.adapters.cpsat.model import assignments, build, prepare
from bench.adapters.cpsat.witness import room_domains


def solve_pinned(problem, placed, profile):
    for item, value in zip(problem["lecons"], placed, strict=True):
        room_id = value["room_id"]
        item.update(epinglee=True, creneau={"id": value["slot_id"]}, salle=None if room_id is None else {"id": room_id})
    instance, solution = documents(problem, placed)
    expected = verify(profile_instance(instance, profile), solution)
    model, decisions = build(instance, profile, None)
    solver = cp_model.CpSolver()
    status = solver.solve(model)
    # Le modèle v1.3 compte les fautes des épinglées au même titre que les autres.
    if expected["hard_total"]:
        assert status == cp_model.INFEASIBLE
        return expected
    assert status == cp_model.OPTIMAL
    assert solver.objective_value == expected["objective"]
    assert assignments(decisions, solver.value) == placed
    return expected


@pytest.mark.parametrize(("middle_room", "profile"), list(product((None, 3), ("core", "full"))))
def test_neighbors_with_a_room_and_a_long_trip(middle_room, profile):
    problem, _ = example()
    problem["creneaux"] = [slot(1, 1, 1, 480), slot(2, 1, 2, 540), slot(3, 1, 3, 600)]
    problem["salles"] = [room(1, 1), room(2, 2), room(3, None)]
    problem["lecons"] = [lesson(key) for key in ("a", "b", "c")]
    problem["lecons"][1]["distanciel"] = True
    problem["parametres"]["trajetDefautMinutes"] = 120
    placed = [assignment("a", 1, 1), assignment("b", 2, middle_room), assignment("c", 3, 2)]
    expected = solve_pinned(problem, placed, profile)
    # Q40 : b, à distance, ne situe personne, même avec une salle ; a et c restent voisines.
    assert expected["hard"]["h12_travel"] == 2
    assert expected["soft"]["s09_room_change"] == 0


def test_gaps_use_occupied_length_when_distinct_slots_share_a_rank():
    problem, _ = example()
    problem["creneaux"] = [slot(1, 1, 1, 480), slot(2, 1, 1, 540), slot(3, 1, 4, 600)]
    problem["lecons"] = [lesson(key) for key in ("a", "b", "c")]
    expected = solve_pinned(problem, [assignment("a", 1), assignment("b", 2), assignment("c", 3)], "full")
    assert expected["soft"]["s04_gaps"] == 1


def test_integer_bound_rounds_up_with_numeric_tolerance():
    assert objective_bound(18.2) == 19
    assert objective_bound(18.0000001) == 18
    assert objective_bound(float("inf")) is None


def test_hard_witness_is_verified_then_completed(tmp_path, monkeypatch):
    problem, _ = example()
    instance, planted = documents(problem, [assignment("a", 999)])
    instance["planted"] = planted
    monkeypatch.setattr(engine, "WITNESS_PROBE_LESSONS", 1)
    start = monotonic()
    request = dict(instance=instance, warm_start=None, profile="full", threads=1, seed=1, limit=10)
    result = engine.optimize(request, tmp_path, start, start)
    assert result["status_claimed"] == "optimal"
    assert result["trajectory"][0][2] is None
    solution = dict(planted, assignments=result["assignments"])
    checked = verify(instance, solution)
    assert checked["feasible"]
    assert checked["objective"] == result["native_objective"] == result["bound"]


def test_timing_probe_requires_disjoint_room_domains():
    problem, _ = example()
    problem["salles"][1]["capacite"] = 50
    problem["lecons"][1]["effectif"] = 40
    instance, _ = documents(problem, [])
    schedule = prepare(instance, "core")
    assert set(schedule.decisions["a"].z) == {1, 2}
    assert set(schedule.decisions["b"].z) == {2}
    assert room_domains(schedule.decisions) is None
