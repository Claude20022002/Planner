"""Adaptateur et préparation du prototype. Les tests qui lancent MiniZinc sont sautés s'il est absent (PROTO_MINIZINC ou Docker)."""
import os
import shutil
import subprocess

import pytest

from bench.adapters import proto as adapter
from bench.adapters.records import validate_record
from bench.adapters.tests.fixtures import cases, costs
from bench.adapters.tests.test_adapters import bench_instance
from bench.generator import generate
from proto.donnees import Refus, SansValeur, limite, preparer, surplus
from proto.micro import optimum, tirer
from proto.resoudre import lire


def moteur() -> bool:
    if os.environ.get("PROTO_MINIZINC"):
        return True
    return bool(shutil.which("docker")) and subprocess.run(["docker", "image", "inspect", "minizinc/minizinc"], capture_output=True).returncode == 0


besoin = pytest.mark.skipif(not moteur(), reason="MiniZinc absent")


@pytest.mark.parametrize("salle, attendu", [({"capacite": 30}, (30, 0)), ({"capacite": 30, "tolerance": {"relative_pct": 10, "places": 5}}, (33, 3)),
                                            ({"capacite": 100, "tolerance": {"relative_pct": 10}}, (110, 10)), ({"capacite": 30, "tolerance": {"places": 5}, "hard_cap": 28}, (28, 5))])
def test_limit(salle, attendu):
    assert limite(salle) == attendu


def test_surplus_matches_contract_examples():
    salle = {"capacite": 30, "tolerance": {"relative_pct": 10}}
    assert [surplus(30 + e, salle) for e in (1, 2, 3)] == [2, 8, 26]


def test_declared_constraints_are_refused():
    instance = generate("S1-easy", seed=1)
    instance["problem"]["contraintesDeclarees"] = [{"id": 1}]
    with pytest.raises(Refus):
        preparer(instance)
    record, solution = adapter.solve(instance, 5, 1, 1)
    assert record["status"] == "error" and solution is None
    validate_record(record)


def test_empty_domain_is_infeasible():
    instance = generate("S1-easy", seed=1)
    instance["problem"]["lecons"][0]["effectif"] = 10_000
    with pytest.raises(SansValeur):
        preparer(instance)
    assert adapter.solve(instance, 5, 1, 1)[0]["status"] == "infeasible"


def test_stream_reading():
    texte = '{"type":"solution","output":{"json":{"c":[1],"r":[0],"C":7}},"time":500}\n{"type":"statistics","statistics":{"objectiveBound":5}}\n{"type":"status","status":"UNKNOWN"}'
    out = lire(texte, "", 1.0)
    assert (out["statut"], out["objectif"], out["borne"], out["trajectoire"]) == ("feasible", 7, 5, [[0.5, 7]])
    assert lire('{"type":"status","status":"UNSATISFIABLE"}', "", 1.0)["statut"] == "infeasible"
    assert lire('{"type":"error","message":"x"}', "", 1.0)["statut"] == "error"


@besoin
@pytest.mark.parametrize("numero", range(5))
def test_enumerated_optimum(numero):
    problem = list(cases())[numero]
    attendus = costs(problem, "core")
    record, solution = adapter.solve(bench_instance(problem), 30, 1, 1)
    validate_record(record)
    assert not record["invalid"]
    assert (record["status"], record["objective"]) == (("optimal", min(attendus.values())) if attendus else ("infeasible", None))


@besoin
@pytest.mark.parametrize("graine", [2, 4, 5, 6, 10])
def test_drawn_instance_matches_enumeration(graine):
    instance = tirer(graine)
    attendu = optimum(instance, "core")
    record, _ = adapter.solve(instance, 30, 1, 1)
    assert record["objective"] == attendu and record["status"] == ("infeasible" if attendu is None else "optimal")
