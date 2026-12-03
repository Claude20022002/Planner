"""Prototype : un premier planning valide, vite. Créneaux d'abord (CP-SAT), salles ensuite (CP-SAT), repli si les salles ne suivent pas.

Un campus, aucune contrainte déclarée (refus clair sinon). Le vérificateur indépendant tranche toujours à la fin.
"""
from __future__ import annotations

from collections import defaultdict
from time import perf_counter

from ortools.sat.python import cp_model

from bench.adapters.milp_model import profile_instance
from bench.verifier import verify


class Unsupported(ValueError):
    """Instance hors du périmètre du prototype."""


class Infeasible(ValueError):
    """Infaisabilité prouvée : le modèle des créneaux est une relaxation du problème."""


class Data:
    """Index de l'instance : domaines filtrés (régime, suivant, indisponibilités), salles admissibles, ressources."""

    def __init__(self, problem: dict):
        if problem.get("contraintesDeclarees"):
            raise Unsupported("contraintes déclarées")
        if len({r["campusId"] for r in problem["salles"]}) > 1:
            raise Unsupported("plusieurs campus")
        self.problem, self.slots = problem, {c["id"]: c for c in problem["creneaux"]}
        self.rooms = {r["id"]: r for r in problem["salles"]}
        blocked = defaultdict(set)
        for wish in problem["voeux"]:
            if wish["type"] == "INDISPONIBLE":
                blocked[wish["enseignantId"]].add(wish["creneauId"])
        self.domain, self.occupied, self.admissible, self.resources = {}, {}, {}, {}
        for lesson in problem["lecons"]:
            key = lesson["id"]
            self.resources[key] = [("g", g) for g in lesson["feuilles"] or lesson["groupesDirects"]] + [("t", t) for t in lesson["enseignants"]]
            self.admissible[key] = frozenset() if lesson["distanciel"] else frozenset(
                r["id"] for r in problem["salles"] if lesson.get("typeSalleRequis") in (None, r["type"]) and r["capacite"] >= lesson["effectif"]
                and set(lesson["equipementsRequis"]) <= set(r["equipements"]))
            choices = {}
            for slot in problem["creneaux"]:
                cells = (slot["id"],) if lesson["longueur"] == 1 else ((slot["id"], slot["suivantId"]) if slot["suivantId"] else None)
                if cells is None or lesson.get("regime") not in (None, slot["regime"]) or any(c in blocked[t] for t in lesson["enseignants"] for c in cells):
                    continue
                choices[slot["id"]] = cells
            if lesson["epinglee"]:
                choices = {lesson["creneau"]["id"]: choices.get(lesson["creneau"]["id"], (lesson["creneau"]["id"],))}
            self.domain[key] = choices
            if not choices or (not self.admissible[key] and not lesson["distanciel"]):
                raise Unsupported(f"leçon {key} sans valeur recevable (infaisable)")
        self.lessons = {x["id"]: x for x in problem["lecons"]}
        self.overlaps = len({(c["jour"], c["debut"]) for c in problem["creneaux"]}) != len(problem["creneaux"])
        if self.overlaps:
            raise Unsupported("grilles qui se chevauchent")

    def minutes(self, key: str, slot: int) -> int:
        lesson, s = self.lessons[key], self.slots[slot]
        return (s["finAvecSuivant"] if lesson["longueur"] == 2 and s["finAvecSuivant"] else s["fin"]) - s["debut"]


def _times(data: Data, limit: float, threads: int, seed: int, forbidden: list, soft: bool) -> dict | None:
    model = cp_model.CpModel()
    y = {(k, s): model.new_bool_var("") for k, choices in data.domain.items() for s in choices}
    busy, load, classes = defaultdict(list), defaultdict(list), defaultdict(list)
    for key, choices in data.domain.items():
        model.add_exactly_one(y[key, s] for s in choices)
        for s, cells in choices.items():
            for cell in cells:
                for resource in data.resources[key]:
                    busy[resource, cell].append(y[key, s])
                if data.admissible[key]:
                    classes[data.admissible[key], cell].append(y[key, s])
            for resource in data.resources[key]:
                load[resource, data.slots[s]["jour"]].append((data.minutes(key, s), y[key, s]))
    for literals in busy.values():
        if len(literals) > 1:
            model.add_at_most_one(literals)
    limits = data.problem["parametres"]
    for (resource, _), terms in load.items():
        cap = limits["maxMinutesJourGroupe" if resource[0] == "g" else "maxMinutesJourEnseignant"]
        if sum(m for m, _ in terms) > cap:
            model.add(sum(m * v for m, v in terms) <= cap)
    # Condition de Hall sur les familles de salles : les leçons dont toutes les salles sont dans S ne dépassent pas |S| à un créneau
    families = {f for f, _ in classes}
    unions = families | {a | b for a in families for b in families if a & b}
    for cell in data.slots:
        for union in unions:
            terms = [v for f in families if f <= union for v in classes.get((f, cell), ())]
            if len(terms) > len(union):
                model.add(sum(terms) <= len(union))
    for refused in forbidden:
        model.add_bool_or([y[k, s].negated() for k, s in refused])
    if soft:
        model.minimize(_soft(model, data, y))
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = max(0.5, limit)
    solver.parameters.num_workers, solver.parameters.random_seed = threads, seed
    status = solver.solve(model)
    if status == cp_model.INFEASIBLE and not forbidden:
        raise Infeasible("aucune répartition des créneaux ne tient (relaxation sans les salles exactes)")
    if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return None
    return {k: next(s for s in choices if solver.value(y[k, s])) for k, choices in data.domain.items()}


def _soft(model, data: Data, y: dict):
    """Coûts de créneau seulement : vœux et jours distincts (les trous sont laissés à la recherche locale)."""
    cost, per_day = [], defaultdict(list)
    wishes = defaultdict(int)
    for wish in data.problem["voeux"]:
        wishes[wish["enseignantId"], wish["creneauId"]] += {"EVITER": 3, "PREFERE": -1}.get(wish["type"], 0)
    for (key, s), var in y.items():
        weight = sum(wishes[t, c] for t in data.lessons[key]["enseignants"] for c in data.domain[key][s])
        if weight:
            cost.append(weight * var)
        per_day[data.lessons[key]["enseignementId"], data.slots[s]["jour"]].append(var)
    for literals in per_day.values():
        if len(literals) > 1:
            extra = model.new_int_var(0, len(literals), "")
            model.add(extra >= sum(literals) - 1)
            cost.append(20 * extra)
    return sum(cost) if cost else 0


def _rooms(data: Data, times: dict, limit: float, threads: int, seed: int) -> tuple[dict | None, list]:
    """Salles pour des créneaux fixés, au plus près de l'effectif. En cas d'échec : les leçons en cause, pour interdire ce placement."""
    model, z, cells = cp_model.CpModel(), {}, defaultdict(list)
    cost = []
    for key, slot in times.items():
        if not data.admissible[key]:
            continue
        lesson = data.lessons[key]
        for room in data.admissible[key]:
            z[key, room] = model.new_bool_var("")
            waste = max(0, (data.rooms[room]["capacite"] - lesson["effectif"] - 1) // 10)
            if waste:
                cost.append(waste * z[key, room])
            for cell in data.domain[key][slot]:
                cells[room, cell].append(z[key, room])
        model.add_exactly_one(z[key, r] for r in data.admissible[key])
    for literals in cells.values():
        if len(literals) > 1:
            model.add_at_most_one(literals)
    model.minimize(sum(cost) if cost else 0)
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds, solver.parameters.num_workers = max(0.5, limit), threads
    solver.parameters.random_seed = seed
    if solver.solve(model) in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return {k: next((r for r in data.admissible[k] if solver.value(z[k, r])), None) for k in times}, []
    return None, [(k, s) for k, s in times.items() if data.lessons[k]["longueur"] == 2]


def start(instance: dict, limit: float, threads: int, seed: int, profile: str = "core", soft: bool = False) -> tuple[dict | None, dict]:
    """Rend (solution vérifiée ou None, mesures)."""
    began, forbidden, rounds = perf_counter(), [], 0
    data = Data(profile_instance(instance, profile)["problem"])
    built = perf_counter() - began
    solution = None
    while perf_counter() - began < limit and rounds < 5:
        rounds += 1
        try:
            times = _times(data, limit - (perf_counter() - began) - 1, threads, seed + rounds, forbidden, soft)
        except Infeasible as proof:
            return None, {"seconds": round(perf_counter() - began, 2), "prepare": round(built, 2), "rounds": rounds, "objective": None, "proof": str(proof)}
        if times is None:
            break
        rooms, conflict = _rooms(data, times, min(2, limit), threads, seed)
        if rooms is None:
            forbidden.append(conflict or list(times.items()))
            continue
        candidate = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": "feasible-first",
                     "assignments": [{"lesson_id": k, "slot_id": s, "room_id": rooms.get(k)} for k, s in times.items()]}
        report = verify(profile_instance(instance, profile), candidate)
        if report["feasible"]:
            solution = candidate
            break
        forbidden.append(list(times.items()))
    return solution, {"seconds": round(perf_counter() - began, 2), "prepare": round(built, 2), "rounds": rounds,
                      "objective": verify(profile_instance(instance, profile), solution)["objective"] if solution else None}
