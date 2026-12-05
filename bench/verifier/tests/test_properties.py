"""Invariants de permutation, renommage et pondération."""

from random import Random
import unittest

from bench.verifier import verify
from bench.verifier.inputs import WEIGHTS

from .fixtures import documents, example


def run_properties(test, seed, multiplier, room_size):
    p, assignments = example()
    assignments[1].update(slot_id=3, room_id=2)
    p["salles"][1].update(capacite=room_size, campusId=2)
    p["creneaux"][2].update(debut=570, fin=630)
    p["voeux"] = [dict(type="PREFERE", enseignantId=1, creneauId=key) for key in (2, 3)]
    p["poidsDesRegles"] = {name: default for name, default in WEIGHTS.values()}
    before = verify(*documents(p, assignments))
    test.assertGreaterEqual(before["objective"], 0)
    rng = Random(seed)
    for value in p.values():
        if isinstance(value, list):
            rng.shuffle(value)
    rng.shuffle(assignments)
    test.assertEqual(before, verify(*documents(p, assignments)))
    for item in p["salles"]:
        item["id"] += 10
        item["campusId"] += 10
    for s in p["creneaux"]:
        s["id"] += 20
        if s["suivantId"] is not None:
            s["suivantId"] += 20
    for item in p["lecons"]:
        item["id"] = {"a": "z", "b": "y"}[item["id"]]
        for field in ("enseignants", "groupes", "groupesDirects", "feuilles"):
            item[field] = [x + 30 for x in item[field]]
        item["enseignementId"] = "renommé"
        item["coursId"] += 100
    for item in p["ressources"]:
        item["id"] += 30
    for wish in p["voeux"]:
        wish["enseignantId"] += 30
        wish["creneauId"] += 20
    for assignment in assignments:
        assignment["lesson_id"] = {"a": "z", "b": "y"}[assignment["lesson_id"]]
        assignment["slot_id"] += 20
        assignment["room_id"] += 10
    renamed = verify(*documents(p, assignments))
    for key in ("hard", "medium", "soft", "objective", "preferred_max"):
        test.assertEqual(before[key], renamed[key])
    p["poidsDesRegles"] = {name: weight * multiplier for name, weight in p["poidsDesRegles"].items()}
    scaled = verify(*documents(p, assignments))
    test.assertEqual(scaled["objective"], before["objective"] * multiplier)
    p["voeux"].append(dict(type="EVITER", enseignantId=31, creneauId=21))
    after = verify(*documents(p, assignments))
    test.assertGreaterEqual(after["objective"], scaled["objective"])


class PropertyTests(unittest.TestCase):
    def test_properties_stdlib(self):
        for seed in range(40):
            run_properties(self, seed, seed % 4, 25 + seed)

    def test_properties_hypothesis(self):
        try:
            from hypothesis import example, given, settings, strategies
        except (ImportError, PermissionError) as error:
            self.skipTest(str(error))

        @settings(deadline=None)
        @given(strategies.integers(), strategies.integers(0, 50), strategies.integers(25, 100))
        @example(seed=0, multiplier=0, room_size=25)
        def check(seed, multiplier, room_size):
            run_properties(self, seed, multiplier, room_size)

        check()
