"""Valeurs manuelles des règles souples, niveaux et entrées malformées."""

import ast
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from bench.verifier import InputError, verify

from .fixtures import documents, example


def report(problem, assignments):
    return verify(*documents(problem, assignments))


class ScoreTests(unittest.TestCase):
    def test_soft_rules_and_boundaries(self):
        p, values = example()
        self.assertEqual(report(p, values)["objective"], 0)
        values[1].update(slot_id=3, room_id=2)
        p["salles"][1].update(campusId=2, capacite=36)
        p["lecons"][1].update(type="CM")
        p["voeux"] = [dict(type="EVITER", enseignantId=1, creneauId=3),
                      dict(type="PREFERE", enseignantId=1, creneauId=2),
                      dict(type="PREFERE", enseignantId=1, creneauId=3)]
        result = report(p, values)
        # Deux campus, une paire de même enseignement, le TD avant le CM.
        # Rang 2 libre, un vœu de chaque type touché ; présentiel : s07 est éprouvée dans test_distanciel (Q40).
        # Capacité excédentaire 11 => une dizaine au-delà de la marge.
        # Changement de salle à exactement 30 min ; P = 1 + 1.
        self.assertEqual(tuple(result["soft"].values())[:9], (1, 1, 1, 1, 1, 1, 0, 1, 1))
        self.assertEqual(result["preferred_max"], 2)
        self.assertEqual(result["objective"], 47)  # 10+20+5+5+3+1+1+2.
        p["salles"][1]["capacite"] = 35
        p["creneaux"][2].update(debut=571, fin=631)
        p["lecons"][1]["groupesDirects"] = [2]
        p["lecons"][1]["groupes"] = [2]
        result = report(p, values)["soft"]
        self.assertEqual(result["s08_room_size"], 0)  # Marge de 10.
        self.assertEqual(result["s09_room_change"], 0)  # Pause de 31.
        self.assertEqual(result["s03_cm_first"], 0)  # Feuilles égales, groupes directs disjoints.

    def test_double_lesson_preferences(self):
        p, values = example()
        p["lecons"][0]["longueur"] = 2
        p["voeux"] = [dict(type="PREFERE", enseignantId=1, creneauId=key) for key in (1, 2, 3)]
        result = report(p, values)
        self.assertEqual(result["soft"]["s06_preferred"], 2)
        self.assertEqual(result["preferred_max"], 3)  # 2 pour a, 1 pour b.
        self.assertEqual(result["objective"], 1)

    def test_declared_families_and_levels(self):
        p, values = example()
        values[1].update(slot_id=3, room_id=2)
        p["lecons"][0]["longueur"] = 2
        p["creneaux"][2].update(debut=630, fin=690)
        for level, field in (("DUR", "hard"), ("MOYEN", "medium"), ("SOUPLE", "soft")):
            for code, constraint, expected in (
                ("d_plage", dict(famille="PLAGE", lecons=["a"], creneaux=[1, 2], salles=[]), 2),
                ("d_plage", dict(famille="PLAGE", lecons=[], creneaux=[3], salles=[2]), 1),
                ("d_plage", dict(famille="PLAGE", lecons=["a"], creneaux=[], salles=[]), 0),
                ("d_plafond", dict(famille="PLAFOND", quoi="SEANCES", seuil=1, paquets=[{"a": ["a", "b"]}]), 1),
                ("d_plafond", dict(famille="PLAFOND", quoi="SEANCES", seuil=2, paquets=[{"a": ["a", "b"]}]), 0),
                ("d_plafond", dict(famille="PLAFOND", quoi="HEURES", seuil=2, paquets=[{"a": ["a", "b"]}]), 1),
                ("d_plafond", dict(famille="PLAFOND", quoi="HEURES", seuil=3, paquets=[{"a": ["a", "b"]}]), 0),
                ("d_plafond", dict(famille="PLAFOND", quoi="SEANCES_A_LA_SUITE", seuil=1, paquets=[{"a": ["a", "b"]}]), 1),
                ("d_repartition", dict(famille="REPARTITION", ecart=1, paquets=[{"a": ["a", "b"]}]), 1),
                ("d_repartition", dict(famille="REPARTITION", ecart=0, paquets=[{"a": ["a", "b"]}]), 0),
                ("d_ensemble", dict(famille="ENSEMBLE", relation="EN_MEME_TEMPS", paquets=[{"a": ["a"], "b": ["b"]}]), 2),
                ("d_ensemble", dict(famille="ENSEMBLE", relation="JAMAIS_LE_MEME_JOUR", paquets=[{"a": ["a"], "b": ["b"]}]), 1),
                ("d_ensemble", dict(famille="ENSEMBLE", relation="JAMAIS_A_LA_SUITE", paquets=[{"a": ["a"], "b": ["b"]}]), 1),
            ):
                with self.subTest(level=level, constraint=constraint):
                    p["contraintesDeclarees"] = [dict(constraint, id=1, niveau=level, poids=7)]
                    result = report(p, values)
                    self.assertEqual(result[field][code], expected)
                    if level == "SOUPLE":
                        self.assertEqual(result["objective"], 22 + 7 * expected)  # Même jour 20, changement de salle 2.
        p["lecons"][1].update(epinglee=True, creneau={"id": 3}, salle={"id": 2})
        p["contraintesDeclarees"] = [dict(id=1, famille="PLAGE", niveau="DUR", lecons=[], creneaux=[3], salles=[2])]
        self.assertEqual(report(p, values)["hard"]["d_plage"], 0)  # Une salle cible ignore les épingles.

    def test_malformed_and_cli_statuses(self):
        for case in ("duplicate_lesson", "illegal_slot", "bad_hash", "string_assignment"):
            with self.subTest(case=case):
                p, values = example()
                if case == "duplicate_lesson":
                    p["lecons"].append(dict(p["lecons"][0]))
                if case == "illegal_slot":
                    p["creneaux"][0]["suivantId"] = 999
                if case == "string_assignment":
                    values[0]["slot_id"] = "1"
                instance, solution = documents(p, values)
                if case == "bad_hash":
                    solution["instance_hash"] = "a" * 64
                with self.assertRaises(InputError):
                    verify(instance, solution)
        with tempfile.TemporaryDirectory() as tmp:
            p, values = example()
            paths = [Path(tmp) / f"{label}.json" for label in ("instance", "solution")]
            for expected, unknown in ((0, 1), (1, 999), (2, "incorrect")):
                values[0]["slot_id"] = unknown
                for path, data in zip(paths, documents(p, values)):
                    path.write_text(json.dumps(data), encoding="utf-8")
                completed = subprocess.run([sys.executable, "-B", "-m", "bench.verifier", *map(str, paths)],
                                           capture_output=True, check=False)
                self.assertEqual(completed.returncode, expected)
                if expected != 2:
                    self.assertEqual(json.loads(completed.stdout)["feasible"], expected == 0)

    def test_imports_standard_library(self):
        for path in Path(__file__).resolve().parents[1].glob("*.py"):
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.ImportFrom) and node.level == 0:
                    self.assertIn(node.module.split(".")[0], sys.stdlib_module_names)
                if isinstance(node, ast.Import):
                    for name in node.names:
                        self.assertIn(name.name.split(".")[0], sys.stdlib_module_names)
