"""Compare les quatre solveurs natifs à l'oracle énuméré des marges."""

from copy import deepcopy

import pytest

from bench.adapters import cbc, cpsat, highs, scip
from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.generator.instance import problem_hash
from bench.generator.specs import normalize
from bench.verifier import verify
from bench.verifier.tests.fixtures import example

from .fixtures import costs
from .test_adapters import bench_instance


def single_lesson(headcount, **room_fields):
    problem, _ = example()
    problem["creneaux"] = problem["creneaux"][:2]
    problem["lecons"] = problem["lecons"][:1]
    problem["lecons"][0]["effectif"] = headcount
    problem["salles"][0].update(room_fields)
    return problem


def check_optimum(adapter, problem, expected, *, avoidable=None, profile="core"):
    instance = bench_instance(problem)
    legal = costs(problem, profile)
    assert min(legal.values(), default=None) == expected
    record, solution = adapter.solve(instance, 35, 1, 1, profile)
    if expected is None:
        assert record["status"] == "infeasible", record
        assert solution is None
        return
    assert record["status"] == "optimal", record
    assert record["objective"] == record["bound"] == expected
    checked = verify(profile_instance(instance, profile), solution)
    assert checked["feasible"]
    assert solution.get("overcapacity", []) == checked["overcapacity"]
    if avoidable is not None:
        assert checked["avoidable"] == avoidable


@pytest.mark.parametrize("adapter", [cpsat, highs, cbc, scip],
                         ids=["cpsat", "highs", "cbc", "scip"])
def test_engines_match_enumeration(adapter):
    for excess, expected in ((1, 2), (4, 12), (7, 42)):
        problem = single_lesson(30 + excess, capacite=30, tolerance={"places": 9})
        problem["salles"] = problem["salles"][:1]
        check_optimum(adapter, problem, expected)

    problem = single_lesson(34, capacite=30, tolerance={"places": 9}, hard_cap=33)
    problem["salles"] = problem["salles"][:1]
    check_optimum(adapter, problem, None)
    problem["lecons"][0]["effectif"] = 27
    problem["salles"][0]["hard_cap"] = 26
    check_optimum(adapter, problem, None)
    problem = single_lesson(34, capacite=30, tolerance={"places": 9})
    problem["salles"][1]["capacite"] = 34
    check_optimum(adapter, problem, 0, avoidable=0)


@pytest.mark.parametrize("field, low, high", [
    ("relative_pct", 10, 40), ("places", 3, 12), ("hard_cap", 33, 34),
])
def test_more_margin_cannot_worsen_optimum(field, low, high):
    problem = single_lesson(34, capacite=30)
    problem["salles"][1]["capacite"] = 150
    small = problem["salles"][0]
    small["tolerance"] = {"places": 12} if field == "hard_cap" else {}
    target = small if field == "hard_cap" else small["tolerance"]
    target[field] = low
    check_optimum(cpsat, problem, 11, avoidable=0, profile="full")
    target[field] = high
    check_optimum(cpsat, problem, 8, avoidable=1, profile="full")


def test_zero_nominal_capacity_is_solved_and_reported():
    problem = single_lesson(1, capacite=0, tolerance={"places": 1})
    problem["salles"] = problem["salles"][:1]
    check_optimum(cpsat, problem, 2)


def test_margin_only_native_infeasibility_without_margin():
    spec = dict(normalize("S1-easy"), variant="margin_only", margin={"tolerance": {"places": 1}})
    instance = generate(spec, seed=1)
    checked = verify(instance, instance["planted"])
    assert checked["feasible"] and checked["soft"]["s10_overcapacity"] == 2
    without = deepcopy(instance)
    for room in without["problem"]["salles"]:
        room.pop("tolerance", None)
        room.pop("hard_cap", None)
    without.update(instance_hash=problem_hash(without["problem"]), planted=None,
                   expected_feasibility="infeasible")
    assert verify(without, instance["planted"] | {"instance_hash": without["instance_hash"]})["hard"]["h04_capacity"] == 1
    record, solution = cpsat.solve(without, 60, 1, 1)
    assert record["status"] == record["status_claimed"] == "infeasible", record
    assert record["t_search"] > 0
    assert solution is None
