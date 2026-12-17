"""Vérifie le délai externe et la qualification des résultats annoncés."""

from pathlib import Path
from tempfile import TemporaryDirectory
from time import monotonic
import sys
import unittest
from unittest.mock import patch

from bench.adapters.cbc.engine import optimize as optimize_cbc
from bench.adapters.common import reconcile, run
from bench.adapters.milp_model import build_model
from bench.adapters.processes import run_process
from bench.adapters.records import gap, initial, validate_record
from bench.verifier.tests.fixtures import assignment

from .fixtures import cases
from .test_adapters import bench_instance


class RuntimeTests(unittest.TestCase):
    def test_external_timeout(self):
        with TemporaryDirectory() as scratch:
            start = monotonic()
            command = [sys.executable, "-c", "import time; time.sleep(120)"]
            timed_out, code, _, metrics = run_process(command, start + 0.5, scratch)
            self.assertTrue(timed_out)
            self.assertNotEqual(code, 0)
            self.assertLess(monotonic() - start, 5.5)
            self.assertIn("cpu_time", metrics)

    def test_construction_timeout(self):
        def blocked(command, deadline, directory):
            self.assertTrue((Path(directory) / "request.json").exists())
            return True, 124, "", {"peak_rss_mb": 1.0}

        instance = bench_instance(next(cases()))
        with patch("bench.adapters.common.run_process", blocked):
            r, solution = run("cpsat", instance, 10, 1, 1)
        self.assertEqual(r["status"], "timeout")
        self.assertIsNone(r["t_build"])
        self.assertIsNone(solution)

    def test_cbc_bound_without_witness(self):
        from pulp import LpSolutionNoSolutionFound

        instance = bench_instance(list(cases())[-1])
        matrix = build_model(instance)
        self.assertEqual(matrix.offset, 1)
        request = dict(threads=1, seed=1, limit=10, warm_start=None)

        def stop_at_bound(model, engine):
            Path(engine.optionsDict["logPath"]).write_text("Lower bound: 0.00\n", encoding="utf-8")
            model.sol_status = LpSolutionNoSolutionFound

        with TemporaryDirectory() as scratch, patch("pulp.LpProblem.solve", stop_at_bound):
            result = optimize_cbc(matrix, request, 10, Path(scratch), monotonic())
        self.assertEqual(result["status_claimed"], "unknown")
        self.assertEqual(result["bound"], 0)
        self.assertNotIn("assignments", result)

    def test_proof_requires_agreement(self):
        instance = bench_instance(next(cases()))
        record = initial(instance, "cpsat", "core", 1, 1, 30, None)
        result = dict(status_claimed="optimal", native_objective=2,
                      assignments=[assignment("a", 2)], bound=2)
        solution = reconcile(record, result, instance, None, False)
        self.assertEqual(record["status"], "feasible")
        self.assertEqual(record["objective"], 0)
        self.assertIsNone(record["bound"])
        self.assertIsNotNone(solution)
        result.update(native_objective=0, bound=0)
        reconcile(record, result, instance, None, False)
        self.assertEqual(record["status"], "optimal")
        self.assertEqual(record["gap_unified"], 0)
        record = initial(instance, "cpsat", "core", 1, 1, 30, None)
        result.update(assignments=[assignment("a", 999)])
        self.assertIsNone(reconcile(record, result, instance, None, False))
        self.assertEqual(record["status"], "error")
        self.assertTrue(record["invalid"])
        self.assertIsNone(record["objective"])
        validate_record(record)

    def test_gaps_and_checkpoint(self):
        self.assertEqual(gap(10, 6), 40)
        self.assertIsNone(gap(10, None))
        self.assertEqual(gap(0, None), 0)
        instance = bench_instance(next(cases()))
        record = initial(instance, "cpsat", "core", 1, 1, 30, None)
        solution = reconcile(record, dict(status_claimed="feasible", assignments=[assignment("a", 1)],
                                          native_objective=1, bound=0), instance, None, True)
        self.assertIsNotNone(solution)
        self.assertEqual(record["status"], "feasible")
        self.assertEqual(record["gap_unified"], 100)
