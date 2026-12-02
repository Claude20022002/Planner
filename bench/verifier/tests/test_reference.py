"""Comptage naïf indépendant sur 300 tirages et test de taille."""

from collections import Counter, defaultdict
from itertools import combinations
from random import Random
from time import perf_counter
import unittest

from bench.verifier import verify

from .fixtures import assignment, documents, example, lesson, room, slot


def random_case(rng, size):
    p, _ = example()
    p["salles"] = [room(i) for i in range(1, 5)]
    p["creneaux"] = [slot(day * 10 + rank, day + 1, rank, 420 + rank * 60)
                     for day in range(4) for rank in range(1, 9)]
    for item in p["creneaux"]:
        if item["rang"] not in (4, 8):
            item["suivantId"] = item["id"] + 1
            item["finAvecSuivant"] = item["fin"] + 60
    p["lecons"] = []
    p["parametres"].update(maxMinutesJourGroupe=180, maxMinutesJourEnseignant=240)
    assignments = []
    for i in range(size):
        item = lesson(f"l{i:04}")
        item.update(enseignants=rng.sample(range(1, 8), rng.randint(1, 2)),
                    feuilles=rng.sample(range(1, 14), rng.randint(1, 2)),
                    longueur=rng.randint(1, 2), coursId=i, enseignementId=i)
        room_id = rng.choice((1, 2, 3, 4, None))
        item["distanciel"] = room_id is None
        item["typeSalleRequis"] = rng.choice((None, "salle"))
        p["lecons"].append(item)
        assignments.append(assignment(item["id"], rng.choice(p["creneaux"])["id"], room_id))
    return p, assignments


def reference(problem, assignments):
    """Énumère les paires et les minutes, sans importer les index métier."""
    lessons = {l["id"]: l for l in problem["lecons"]}
    slots = {s["id"]: s for s in problem["creneaux"]}
    values = []
    buckets = defaultdict(list)
    result = Counter()
    for a in assignments:
        item = lessons[a["lesson_id"]]
        s = slots[a["slot_id"]]
        two = item["longueur"] == 2 and s["suivantId"] is not None
        span = range(s["debut"], s["finAvecSuivant"] if two else s["fin"])
        packed = (a, item, s, set(span), list(range(s["rang"], s["rang"] + 1 + two)))
        values.append(packed)
        for kind, refs in (("Groupe", item["feuilles"]), ("Enseignant", item["enseignants"])):
            for ref in refs:
                buckets[kind, ref, s["jour"]].append(packed)
    for (a, l, s, am, _), (b, r, t, bm, _) in combinations(values, 2):
        if s["jour"] == t["jour"] and am & bm:
            result["h01_room_clash"] += int(a["room_id"] is not None and a["room_id"] == b["room_id"])
            result["h02_teacher_clash"] += len(set(l["enseignants"]) & set(r["enseignants"]))
            result["h03_group_clash"] += len(set(l["feuilles"]) & set(r["feuilles"]))
    for (kind, _, _), group in buckets.items():
        excess = sum(len(value[3]) for value in group) - problem["parametres"]["maxMinutesJour" + kind]
        if excess > 0:
            result["h11_daily_minutes"] += 1 + len(range(60, excess + 1, 60))
        if kind != "Groupe":
            continue
        ranks = [rank for _, _, _, _, covered in group for rank in covered]
        result["s04_gaps"] += max(0, len(range(min(ranks), max(ranks) + 1)) - len(ranks))
        housed = [value for value in group if value[0]["room_id"] is not None]
        for a, b in combinations(housed, 2):
            left, right = sorted((a, b), key=naive_order)
            if any(naive_order(left) < naive_order(other) < naive_order(right) for other in housed):
                continue
            distance = min(right[3]) - max(left[3]) - 1
            if (0 <= distance <= 30 and left[0]["room_id"] != right[0]["room_id"]
                    and left[1]["typeSalleRequis"] is None and right[1]["typeSalleRequis"] is None):
                result["s09_room_change"] += 1
    return result


def naive_order(item):
    return min(item[3]), max(item[3]), item[0]["lesson_id"]


class ReferenceTests(unittest.TestCase):
    def test_300_random_solutions(self):
        rng = Random(20261202)
        for i in range(300):
            problem, assignments = random_case(rng, rng.randint(1, 25))
            actual = verify(*documents(problem, assignments))
            expected = reference(problem, assignments)
            for key in ("h01_room_clash", "h02_teacher_clash", "h03_group_clash", "h11_daily_minutes",
                        "s04_gaps", "s09_room_change"):
                with self.subTest(sample=i, code=key):
                    level = "hard" if key.startswith("h") else "soft"
                    self.assertEqual(actual[level][key], expected[key])

    def test_2500_lessons(self):
        p, values = random_case(Random(4), 2500)
        args = documents(p, values)
        start = perf_counter()
        result = verify(*args)
        self.assertLess(perf_counter() - start, 2)
        self.assertGreater(result["hard_total"], 0)
        self.assertLessEqual(len(result["details"]["h01_room_clash"]), 50)
