"""Structure d'une instance : graphe des conflits, DSatur, symétries, taille des modèles, borne inférieure par décomposition.

    python -m bench.analysis.structure results/raw/starts-design-noise.serveur-1.jsonl
Développement, hors verdict. Lit le seul jeu `design`. Additionne les bornes des blocs salles et temps.
Le bloc temps prend le maximum des relaxations par enseignant et par grappe de cours (preuve dans structure_cm).
"""
from __future__ import annotations

import json
import math
import statistics
import sys
from collections import Counter, defaultdict

import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix

from bench.adapters.capacity import room_cost, room_terms
from bench.adapters.milp_model import eligible_rooms, profile_instance
from bench.verifier.facts import Facts
from bench.verifier.inputs import WEIGHTS, parse

from .structure_cm import (
    PLAFOND_GRAPPE, SECONDES_GRAPPE, borne_duale, borne_grappes, jours_distincts,
    sans_chevauchement, solveur_temporel,
)


class Structure:
    """Domaines filtrés et index d'une instance au profil core."""

    def __init__(self, instance: dict):
        instance = profile_instance(instance, "core")
        empty = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "assignments": [], "solver": "x"}
        problem, slots, rooms, lessons = parse(instance, empty)
        facts = Facts(problem, slots, rooms, lessons, ())
        self.weights = {code: problem["poidsDesRegles"].get(name, default) for code, (name, default) in WEIGHTS.items()}
        self.problem, self.slots, self.rooms, self.lessons = problem, slots, rooms, lessons
        self.terms = {rid: room_terms(room) for rid, room in rooms.items()}
        self.times, self.choices, self.users = {}, {}, defaultdict(list)
        for key, lesson in lessons.items():
            teachers, options = set(lesson["enseignants"]), {}
            for slot in slots.values():
                cells = (slot["id"],) if lesson["longueur"] == 1 else ((slot["id"], slot["suivantId"]) if slot["suivantId"] is not None else None)
                if cells is None or lesson["regime"] not in (None, slot["regime"]) or facts.hits("INDISPONIBLE", teachers, cells):
                    continue
                if lesson["epinglee"] and slot["id"] != lesson["creneau"]["id"]:
                    continue
                end = slot["fin"] if lesson["longueur"] == 1 else slot["finAvecSuivant"]
                wish = self.weights["s05_avoid"] * facts.hits("EVITER", teachers, cells) - self.weights["s06_preferred"] * facts.hits("PREFERE", teachers, cells)
                options[slot["id"]] = (slot["jour"], slot["debut"], end, wish)
            self.times[key] = options
            self.choices[key] = [r for r in eligible_rooms(lesson, rooms.values(), self.terms)
                                 if not lesson["epinglee"] or (r or {}).get("id") == (lesson.get("salle") or {}).get("id")]
            for resource in {("g", g) for g in lesson["feuilles"] or lesson["groupesDirects"]} | {("t", t) for t in teachers}:
                self.users[resource].append(key)
        # Meilleur vœu par leçon, comme dans C : régime et longueur seuls, sans retirer les indisponibilités (contrat, § 3.5)
        self.best = {}
        for key, lesson in lessons.items():
            gains = [facts.hits("PREFERE", set(lesson["enseignants"]), (s["id"],) if lesson["longueur"] == 1 else (s["id"], s["suivantId"]))
                     for s in slots.values() if lesson["regime"] in (None, s["regime"]) and (lesson["longueur"] == 1 or s["suivantId"] is not None)]
            self.best[key] = self.weights["s06_preferred"] * max(gains, default=0)

    def neighbours(self) -> dict:
        graph = {key: set() for key in self.lessons}
        for keys in self.users.values():
            for key in keys:
                graph[key].update(keys)
        for key, near in graph.items():
            near.discard(key)
        return graph

    def components(self, graph: dict) -> list[int]:
        seen, sizes = set(), []
        for root in graph:
            if root in seen:
                continue
            stack, size = [root], 0
            seen.add(root)
            while stack:
                node = stack.pop()
                size += 1
                fresh = graph[node] - seen
                seen |= fresh
                stack.extend(fresh)
            sizes.append(size)
        return sorted(sizes, reverse=True)

    def dsatur(self, graph: dict) -> int:
        """Coloration par saturation, domaines et salles compris (plus petite salle libre). Rend le nombre de leçons non placées."""
        placed, banned, taken = {}, {k: set() for k in self.lessons}, defaultdict(list)
        left, failed = set(self.lessons), 0

        def free(room, day, start, end):
            return room is None or all(d != day or e <= start or end <= s for d, s, e in taken[room["id"]])
        while left:
            key = min(left, key=lambda k: (len(self.times[k]) - len(banned[k]), -len(graph[k]), k))
            left.remove(key)
            rooms = sorted(self.choices[key], key=lambda r: (r is not None, r["capacite"] if r else 0))
            spot = next(((s, r) for s in sorted(set(self.times[key]) - banned[key], key=lambda s: self.times[key][s][3]) for r in rooms
                         if free(r, *self.times[key][s][:3])), None)
            if spot is None:
                failed += 1
                continue
            day, start, end, _ = self.times[key][spot[0]]
            placed[key] = spot
            if spot[1] is not None:
                taken[spot[1]["id"]].append((day, start, end))
            for other in graph[key] & left:
                banned[other].update(s for s, (d, b, e, _) in self.times[other].items() if d == day and b < end and start < e)
        return failed

    def symmetries(self) -> tuple[int, int]:
        """(classes de leçons strictement jumelles, classes de salles interchangeables)."""
        twin = Counter(json.dumps({k: v for k, v in x.items() if k != "id"}, sort_keys=True) for x in self.lessons.values())
        room = Counter(json.dumps({k: v for k, v in x.items() if k not in ("id", "nom")}, sort_keys=True) for x in self.rooms.values())
        return len(twin), len(room)

    def week_minutes(self) -> int:
        total = 0
        for day in {s["jour"] for s in self.slots.values()}:
            last = 0
            for start, end in sorted((s["debut"], s["fin"]) for s in self.slots.values() if s["jour"] == day):
                end = max(end, last)
                total += end - max(start, last)
                last = end
        return total

    def rooms_bound(self) -> int:
        """Transport relâché : chaque leçon choisit une classe de salles, chaque classe offre ses minutes de la semaine."""
        if not self.lessons:
            return 0
        classes, sample = Counter(), {}
        for room in self.rooms.values():
            mark = json.dumps({k: v for k, v in room.items() if k not in ("id", "nom")}, sort_keys=True)
            classes[mark] += 1
            sample[mark] = room
        marks, minutes = {m: i for i, m in enumerate(classes)}, self.week_minutes()
        cost, row, col, value, upper = [], [], [], [], [n * minutes for n in classes.values()]
        eq_row, eq_col, index = [], [], 0
        for number, (key, lesson) in enumerate(self.lessons.items()):
            if not self.times[key]:
                return 0
            lengths = []
            for candidate in self.times[key]:
                slot = self.slots[candidate]
                minutes_lesson = slot["fin"] - slot["debut"]
                if lesson["longueur"] == 2:
                    # L'union hebdomadaire ne compte pas le vide entre les deux créneaux.
                    following = self.slots[slot["suivantId"]]
                    minutes_lesson += following["fin"] - following["debut"]
                lengths.append(minutes_lesson)
            length = min(lengths)
            options = {None if r is None else json.dumps({k: v for k, v in r.items() if k not in ("id", "nom")}, sort_keys=True) for r in self.choices[key]}
            if not options:
                return 0
            for mark in sorted(options, key=str):
                cost.append(room_cost(lesson, sample.get(mark), self.weights, self.terms))
                eq_row.append(number)
                eq_col.append(index)
                if mark is not None:
                    row.append(marks[mark])
                    col.append(index)
                    value.append(length)
                index += 1
        inequality = coo_matrix((value, (row, col)), shape=(len(upper), index)).tocsr()
        equality = coo_matrix((np.ones(index), (eq_row, eq_col)), shape=(len(self.lessons), index)).tocsr()
        result = linprog(cost, A_ub=inequality, b_ub=upper, A_eq=equality, b_eq=np.ones(len(self.lessons)), bounds=(0, 1), method="highs")
        return math.ceil(result.fun - 1e-6) if result.success else 0

    def times_bound(self, seconds: float = 5, cluster_limit: int = PLAFOND_GRAPPE) -> int:
        """Retient la meilleure des deux bornes temporelles calculées séparément."""
        return max(self._owner_bound(seconds), borne_grappes(self, min(seconds, SECONDES_GRAPPE), cluster_limit))

    def _owner_bound(self, seconds: float) -> int:
        """Borne historique par enseignant propriétaire, sans coût s03."""
        owner, total = defaultdict(list), 0
        for key, lesson in self.lessons.items():
            owner[min(lesson["enseignants"], default=None)].append(key)
        for teacher, keys in owner.items():
            total += self._teacher(keys, seconds, teacher is not None)
        return total

    def _teacher(self, keys: list, seconds: float, collision: bool) -> int:
        solver = solveur_temporel(seconds)
        cells, days = defaultdict(list), defaultdict(list)
        for key in keys:
            if not self.times[key]:
                return 0
            choices = []
            for day, start, end, wish in self.times[key].values():
                variable = solver.addBinary(obj=wish + self.best[key])
                choices.append(variable)
                if collision:
                    cells[day].append((start, end, variable))
                days[self.lessons[key]["enseignementId"], day].append(variable)
            solver.addConstr(solver.qsum(choices) == 1)
        sans_chevauchement(solver, cells)
        count = Counter(self.lessons[k]["enseignementId"] for k in keys)
        jours_distincts(solver, days, count, self.weights["s02_distinct_days"])
        return borne_duale(solver)

    def report(self) -> dict:
        graph, n = self.neighbours(), len(self.lessons)
        twins, rooms = self.symmetries()
        sizes = self.components(graph)
        return {"lessons": n, "slots": len(self.slots), "rooms": len(self.rooms), "density": round(sum(map(len, graph.values())) / max(1, n * (n - 1)), 3),
                "components": len(sizes), "largest": max(sizes, default=0), "dsatur_unplaced": self.dsatur(graph), "lesson_classes": twins, "room_classes": rooms,
                "x_assignment": sum(len(self.times[k]) * len(self.choices[k]) for k in self.lessons),
                "y_plus_z": sum(len(self.times[k]) + len(self.choices[k]) for k in self.lessons),
                "bound_rooms": self.rooms_bound(), "bound_times": self.times_bound()}


def main() -> int:
    from bench.runner.starts import load
    best = {}
    for line in open(sys.argv[1], encoding="utf8"):
        row = json.loads(line)
        if row["set"] == "design" and row["status"] == "feasible":
            best[row["spec"], row["seed"]] = min(best.get((row["spec"], row["seed"]), math.inf), row["objective"])
    gaps = []
    for (spec, seed), value in sorted(best.items()):
        data = Structure(load({"spec": spec, "seed": seed})).report()
        bound = data["bound_rooms"] + data["bound_times"]
        gaps.append((value - bound) / max(1, value))
        print(json.dumps({"spec": spec, "seed": seed, **data, "bound": bound, "best": value, "gap_pct": round(100 * gaps[-1], 1)}), flush=True)
    print(json.dumps({"instances": len(gaps), "median_gap_pct": round(100 * statistics.median(gaps), 1)}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
