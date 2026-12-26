"""Contrôles indépendants du témoin, de l'empreinte et des scénarios nommés."""

from collections import Counter, defaultdict
from hashlib import sha256
from itertools import product
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from time import perf_counter
import unittest

from bench.generator import generate, latin_hypercube, permute, perturb, relabel, restore_solution
from bench.generator import edge_cases

SCHEMAS = Path(__file__).resolve().parents[2] / "schemas"


def assert_planted(test, instance):
    problem = instance["problem"]
    rooms = {r["id"]: r for r in problem["salles"]}
    slots = {s["id"]: s for s in problem["creneaux"]}
    assignments = {a["lesson_id"]: a for a in instance["planted"]["assignments"]}
    test.assertEqual(len(assignments), len(problem["lecons"]))
    blocked = {(w["enseignantId"], w["creneauId"]) for w in problem["voeux"] if w["type"] == "INDISPONIBLE"}
    calendars = defaultdict(list)
    occupied = {}
    for lesson in problem["lecons"]:
        test.assertFalse(set(lesson).intersection(("creneau", "salle")))
        assignment = assignments[lesson["id"]]
        room = rooms[assignment["room_id"]]
        slot = slots[assignment["slot_id"]]
        ids = [slot["id"]]
        end = slot["fin"]
        if lesson["longueur"] == 2:
            test.assertIn(slot["suivantId"], slots)
            ids.append(slot["suivantId"])
            end = slot["finAvecSuivant"]
        occupied[lesson["id"]] = ids
        test.assertEqual(lesson["regime"], slot["regime"])
        test.assertEqual(lesson["typeSalleRequis"], room["type"])
        test.assertLessEqual(lesson["effectif"], room["capacite"])
        test.assertLessEqual(set(lesson["equipementsRequis"]), set(room["equipements"]))
        test.assertTrue(blocked.isdisjoint(product(lesson["enseignants"], ids)))
        for kind, refs in (("rooms", [room["id"]]), ("groups", lesson["feuilles"]), ("teachers", lesson["enseignants"])):
            for ref in refs:
                calendars[kind, ref, slot["jour"]].append((slot["debut"], end, room["campusId"]))
    for (kind, _, _), lessons in calendars.items():
        if kind != "rooms":
            limit = problem["parametres"]["maxMinutesJour" + ("Groupe" if kind == "groups" else "Enseignant")]
            test.assertLessEqual(sum(b - a for a, b, _ in lessons), limit)
        for (_, end, first), (start, _, second) in zip(sorted(lessons), sorted(lessons)[1:]):
            test.assertLessEqual(end, start)
            if kind != "rooms" and first != second:
                test.assertLessEqual(end + problem["parametres"]["trajetDefautMinutes"], start)
    for constraint in problem.get("contraintesDeclarees", []):
        for lesson in constraint["lecons"]:
            test.assertTrue(set(occupied[lesson]).isdisjoint(constraint["creneaux"]))


class GeneratorTests(unittest.TestCase):
    def test_acceptance_matrix(self):
        for scale, tension, seed in product(range(1, 5), ("easy", "medium", "tight"), (1, 2, 3)):
            with self.subTest(scale=scale, tension=tension, seed=seed):
                result = generate(f"S{scale}-{tension}", seed=seed)
                assert_planted(self, result)
                problem, meta = result["problem"], result["meta"]
                lessons = problem["lecons"]
                teachers = {r["id"] for r in problem["ressources"] if r["nature"] == "ENSEIGNANT"}
                leaves = {r["id"] for r in problem["ressources"] if r["nature"] == "GROUPE"}
                unavailable = sum(w["type"] == "INDISPONIBLE" for w in problem["voeux"])
                counts = Counter(lesson["type"] for lesson in lessons)
                self.assertGreaterEqual(counts["CM"] / len(lessons), .15)
                self.assertEqual(set(counts), {"CM", "TD", "TP"})
                self.assertEqual({l["longueur"] for l in lessons}, {1, 2})
                self.assertAlmostEqual(meta["rho_rooms"], sum(l["longueur"] for l in lessons) / (40 * meta["n_rooms"]))
                self.assertAlmostEqual(meta["rho_teachers"], sum(l["longueur"] * len(l["enseignants"]) for l in lessons) / (40 * len(teachers) - unavailable))
                self.assertAlmostEqual(meta["rho_groups"], sum(l["longueur"] * len(l["feuilles"]) for l in lessons) / (40 * len(leaves)))
                self.assertLessEqual(abs(meta["rho"] - meta["spec"]["rho"]), .03)

    def test_reproducibility(self):
        with tempfile.TemporaryDirectory() as directory:
            paths = [Path(directory) / name for name in ("a.json", "b.json")]
            for number, path in enumerate(paths, 1):
                subprocess.run(
                    [sys.executable, "-B", "-m", "bench.generator", "--spec", "S4-tight",
                     "--seed", "1", "--out", str(path)],
                    env=dict(os.environ, PYTHONHASHSEED=str(number)), check=True,
                )
            self.assertEqual(paths[0].read_bytes(), paths[1].read_bytes())
            data = json.loads(paths[0].read_bytes())
            canonical = json.dumps(data["problem"], sort_keys=True, separators=(",", ":"), ensure_ascii=False)
            self.assertEqual(data["instance_hash"], sha256(canonical.encode("utf-8")).hexdigest())

    def test_large_scenario(self):
        start = perf_counter()
        data = generate("S6-tight")
        self.assertLess(perf_counter() - start, 60)
        self.assertLessEqual(len(data["problem"]["lecons"]), 5000)
        self.assertLessEqual(len(json.dumps(data["problem"], ensure_ascii=False).encode("utf-8")), 5_242_880)
        assert_planted(self, data)

    def test_schema(self):
        try:
            from jsonschema import Draft202012Validator
        except (ImportError, PermissionError) as error:
            self.skipTest(str(error))
        validator = Draft202012Validator(json.loads((SCHEMAS / "instance.v1.json").read_bytes()))
        for scale, tension in product(range(1, 7), ("easy", "medium", "tight")):
            validator.validate(generate(f"S{scale}-{tension}"))
        for result in special_instances():
            validator.validate(result)

    def test_infeasible_proofs(self):
        for scale, variant in product((1, 3), ("pigeonhole", "teacher_blocked", "room_capacity", "no_room")):
            with self.subTest(scale=scale, variant=variant):
                instance = generate(dict(generate(f"S{scale}-easy")["meta"]["spec"], variant=variant))
                self.assertEqual(instance["expected_feasibility"], "infeasible")
                self.assertIsNone(instance["planted"])
                self.assertTrue(instance["meta"]["infeasibility_proof"])
                problem = instance["problem"]
                weeks = len(problem["creneaux"])
                clones = [l for l in problem["lecons"] if l["id"].startswith("preuve-")]
                if variant == "pigeonhole":
                    self.assertTrue(set.intersection(*(set(l["feuilles"]) for l in clones)))
                    self.assertGreater(sum(l["longueur"] for l in clones), weeks)
                if variant == "teacher_blocked":
                    counts = Counter(w["enseignantId"] for w in problem["voeux"] if w["type"] == "INDISPONIBLE")
                    self.assertTrue(any(counts[t] == weeks for l in problem["lecons"] for t in l["enseignants"]))
                if variant == "room_capacity":
                    self.assertEqual(sum("equipement-unique" in r["equipements"] for r in problem["salles"]), 1)
                    self.assertGreater(sum(l["longueur"] for l in clones), weeks)
                if variant == "no_room":
                    self.assertGreater(max(l["effectif"] for l in problem["lecons"]), max(r["capacite"] for r in problem["salles"]))

    def test_transforms(self):
        base = generate(dict(generate("S2-easy")["meta"]["spec"], n_campus=2, n_declared=5))
        assert_planted(self, base)
        permuted = permute(base, 9)
        self.assertEqual(permuted["meta"]["rho"], base["meta"]["rho"])
        self.assertNotEqual(permuted["instance_hash"], base["instance_hash"])
        assert_planted(self, permuted)
        renamed, mapping = relabel(base, 9)
        assert_planted(self, renamed)
        self.assertEqual(restore_solution(renamed["planted"], mapping, base), base["planted"])
        for kind in ("room_closed", "teacher_absent_day", "new_unavailability", "lesson_added"):
            new, touched = perturb(base, base["planted"], kind, 5)
            self.assertEqual(new["expected_feasibility"], "unknown")
            self.assertIsNone(new["planted"])
            self.assertTrue(set(touched).issubset({l["id"] for l in new["problem"]["lecons"]}))
            self.assertTrue(touched)
            self.assertNotEqual(new["instance_hash"], base["instance_hash"])

    def test_latin_hypercube(self):
        try:
            sample = latin_hypercube(5, 42)
        except (ImportError, PermissionError) as error:
            self.skipTest(str(error))
        self.assertEqual(sample, latin_hypercube(5, 42))
        self.assertEqual(len({spec["rho"] for spec in sample}), 5)
        for spec in sample:
            assert_planted(self, generate(spec))

    def test_named_edge_cases(self):
        for item in special_instances():
            self.assertEqual(item["expected_feasibility"], "unknown")
            self.assertIsNone(item["planted"])


def special_instances():
    return [case() for case in (
        edge_cases.empty_lists, edge_cases.duplicate_ids, edge_cases.zero_capacity,
        edge_cases.zero_weight, edge_cases.max_weight, edge_cases.unknown_pinned_slot,
        edge_cases.absent_teacher_wish,
    )]
