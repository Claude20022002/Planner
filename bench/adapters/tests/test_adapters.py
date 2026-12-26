"""Validation de la matrice et des preuves natives sur des cas courts."""

from copy import deepcopy
from itertools import product
import unittest

from bench.adapters import cbc, cpsat, highs, scip
from bench.adapters.cbc.engine import options as cbc_options
from bench.adapters.highs.engine import options as highs_options
from bench.adapters.scip.engine import options as scip_options
from bench.adapters.milp_model import build_model, profile_instance
from bench.adapters.records import validate_record
from bench.adapters.scip.comparer import borne_par_choix, retenir_borne
from bench.generator import generate
from bench.generator.instance import assemble
from bench.verifier import verify
from bench.verifier.tests.fixtures import documents

from .fixtures import cases, costs, fixed_cost


def bench_instance(problem):
    instance, _ = documents(problem, [])
    instance["meta"]["scenario"] = "miniature"
    return instance


class MatrixTests(unittest.TestCase):
    def test_matrix_matches_enumeration(self):
        for profile, problem in product(("core", "full"), cases()):
            with self.subTest(profile=profile, lessons=len(problem["lecons"])):
                matrix = build_model(bench_instance(problem), profile)
                expected = costs(problem, profile)
                self.assertTrue(expected)
                options = [(s["id"], rid) for s in problem["creneaux"]
                           for rid in [r["id"] for r in problem["salles"]] + [None]]
                ids = [lesson["id"] for lesson in problem["lecons"]]
                for choices in product(options, repeat=len(ids)):
                    self.assertEqual(fixed_cost(matrix, dict(zip(ids, choices))), expected.get(choices))
                stats = matrix.complexity()
                self.assertEqual(stats["nnz"], sum(len(row) for row, _, _ in matrix.rows))
                self.assertLessEqual(stats["density"], 1)

    def test_passed_threads_and_seeds(self):
        for threads in (1, 8):
            request = dict(threads=threads, seed=17)
            self.assertEqual(highs_options(request, 60)["threads"], threads)
            self.assertEqual(highs_options(request, 60)["random_seed"], 17)
            cbc_kwargs = cbc_options(request, 60, "cbc.log", True)
            self.assertEqual(cbc_kwargs["threads"], threads)
            self.assertIn("randomCbcSeed 17", cbc_kwargs["options"])
            self.assertEqual(scip_options(request)["parallel/maxnthreads"], threads)
            self.assertEqual(scip_options(request)["randomization/randomseedshift"], 17)

    def test_borne_par_choix(self):
        for problem in cases():
            instance = bench_instance(problem)
            self.assertLessEqual(borne_par_choix(instance), min(costs(problem, "core").values()))
        r = dict(status="timeout", objective=None, bound=None)
        retenir_borne(r, 12)
        self.assertIsNone(r["bound"])
        self.assertEqual(r["best_known_bound"], 12)
        self.assertEqual(r["bound_source"], "choix_independants")

    def test_declared_rejected(self):
        p = next(cases())
        p["contraintesDeclarees"] = [dict(id=1, famille="PLAGE", niveau="DUR",
                                         lecons=[], creneaux=[], salles=[])]
        for adapter in (cbc, cpsat, highs, scip):
            r, solution = adapter.solve(bench_instance(p), 10, 1, 1)
            self.assertEqual(r["status"], "error")
            self.assertIn("déclarées", r["error"])
            self.assertIsNone(solution)
            validate_record(r)


class EngineTests(unittest.TestCase):
    def check_access(self, adapter):
        probe, _ = adapter.solve(bench_instance(next(cases())), 35, 1, 1)
        error = probe["error"] or ""
        if probe["status"] == "error" and any(
            indicator in error for indicator in ("PermissionError", "Accès refusé", "ImportError", "ModuleNotFoundError")
        ):
            self.skipTest(error)
        self.assertEqual(probe["status"], "optimal", probe)

    def check_engine(self, adapter):
        self.check_access(adapter)
        for problem in cases():
            expected = min(costs(problem, "core").values())
            instance = bench_instance(problem)
            record, solution = adapter.solve(instance, 60, 1, 1)
            validate_record(record)
            self.assertEqual(record["status"], "optimal", record)
            self.assertEqual((record["objective"], record["bound"], record["gap_unified"]), (expected, expected, 0))
            self.assertTrue(verify(profile_instance(instance, "core"), solution)["feasible"])
        base = generate("S1-easy")
        problem = deepcopy(base["problem"])
        problem["lecons"] = problem["lecons"][:3]
        ids = {lesson["id"] for lesson in problem["lecons"]}
        warm = [item for item in base["planted"]["assignments"] if item["lesson_id"] in ids]
        instance = assemble(problem, base["meta"]["spec"], warm, expected="feasible")
        record, _ = adapter.solve(instance, 60, 1, 1, warm_start=instance["planted"])
        self.assertEqual(record["status"], "optimal", record)
        self.assertEqual(record["objective"], record["bound"])
        self.assertTrue(record["warm_start"])
        self.assertIsNotNone(record["assignments_changed"])

    def test_cbc(self):
        self.check_engine(cbc)

    def test_highs(self):
        self.check_engine(highs)

    def test_scip(self):
        self.check_engine(scip)

    def test_cpsat(self):
        self.check_engine(cpsat)
        for p in cases():
            instance = bench_instance(p)
            expected = min(costs(p, "full").values())
            r, solution = cpsat.solve(instance, 60, 8, 2, "full")
            self.assertEqual(r["status"], "optimal", r)
            self.assertEqual(r["objective"], expected)
            self.assertEqual(r["objective"], verify(instance, solution)["objective"])
            self.assertEqual(r["threads"], 8)

    def test_cpsat_infeasible(self):
        self.check_access(cpsat)
        for variant in ("pigeonhole", "teacher_blocked", "room_capacity", "no_room"):
            config = generate("S1-easy")["meta"]["spec"]
            instance = generate(dict(config, variant=variant))
            r, solution = cpsat.solve(instance, 60, 1, 1)
            self.assertEqual(r["status"], "infeasible", (variant, r))
            self.assertIsNone(solution)
