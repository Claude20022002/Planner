"""Prototype : un premier planning valide, vite. Créneaux d'abord (CP-SAT), salles ensuite (CP-SAT), repli si les salles ne suivent pas.

Un ou plusieurs campus (une variable par leçon, créneau et campus ; trajet compris) ; contraintes déclarées et grilles qui se
chevauchent refusées clairement. Le vérificateur indépendant tranche toujours à la fin.
"""
from __future__ import annotations

from collections import defaultdict
from time import perf_counter

from ortools.sat.python import cp_model

from bench.adapters.capacity import overcapacity_cost, room_terms
from bench.adapters.milp_model import profile_instance
from bench.verifier import verify


ROOMS_SECONDS = 2  # affectation des salles à créneaux fixés, au plus près de l'effectif


class Unsupported(ValueError):
    """Instance hors du périmètre du prototype."""


class Infeasible(ValueError):
    """Infaisabilité prouvée : le modèle des créneaux est une relaxation du problème."""


class Data:
    """Index de l'instance : domaines filtrés (régime, suivant, indisponibilités), salles admissibles, ressources."""

    def __init__(self, problem: dict):
        if problem.get("contraintesDeclarees"):
            raise Unsupported("contraintes déclarées")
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
                r["id"] for r in problem["salles"] if lesson.get("typeSalleRequis") in (None, r["type"]) and room_terms(r)[0] >= lesson["effectif"]
                and set(lesson["equipementsRequis"]) <= set(r["equipements"]))
            choices = {}
            for slot in problem["creneaux"]:
                cells = (slot["id"],) if lesson["longueur"] == 1 else ((slot["id"], slot["suivantId"]) if slot["suivantId"] else None)
                if cells is None or lesson.get("regime") not in (None, slot["regime"]) or any(c in blocked[t] for t in lesson["enseignants"] for c in cells):
                    continue
                choices[slot["id"]] = cells
            if lesson["epinglee"]:
                choices = {lesson["creneau"]["id"]: choices.get(lesson["creneau"]["id"], (lesson["creneau"]["id"],))}
                self.admissible[key] = frozenset({lesson["salle"]["id"]} if lesson.get("salle") else ())
            self.domain[key] = choices
            if not choices or not (self.admissible[key] or lesson["distanciel"] or lesson["epinglee"]):
                raise Unsupported(f"leçon {key} sans valeur recevable (infaisable)")
        # Salles admissibles rangées par campus ; None : leçon sans salle (distanciel), hors de la règle de trajet
        self.by_campus = {}
        for key, rooms in self.admissible.items():
            sites = defaultdict(set)
            for room in rooms:
                sites[self.rooms[room]["campusId"]].add(room)
            self.by_campus[key] = {c: frozenset(r) for c, r in sites.items()} or {None: frozenset()}
        self.lessons = {x["id"]: x for x in problem["lecons"]}
        self.overlaps = len({(c["jour"], c["debut"]) for c in problem["creneaux"]}) != len(problem["creneaux"])
        if self.overlaps:
            raise Unsupported("grilles qui se chevauchent")
        self.close = self._close_cells()

    def travel(self, one, two) -> int:
        limits = self.problem["parametres"]
        if one is None or two is None or one == two:
            return 0
        return (limits.get("trajets") or {}).get(f"{min(one, two)}-{max(one, two)}", limits["trajetDefautMinutes"])

    def _close_cells(self) -> list:
        """Couples de cases d'un même jour trop proches pour changer de campus : (case avant, case après, campus avant, campus après)."""
        sites = sorted({r["campusId"] for r in self.rooms.values() if r["campusId"] is not None})
        longest = max((self.travel(a, b) for a in sites for b in sites), default=0)
        if longest and longest >= min(s["fin"] - s["debut"] for s in self.slots.values()):
            raise Unsupported("trajet plus long qu'un créneau")  # la condition sur les voisines ne vaudrait plus pour toutes les paires
        return [(x["id"], y["id"], a, b) for x in self.slots.values() for y in self.slots.values()
                if x["jour"] == y["jour"] and x["fin"] <= y["debut"] and y["debut"] - x["fin"] < longest
                for a in sites for b in sites if a != b and y["debut"] - x["fin"] < self.travel(a, b)]

    def minutes(self, key: str, slot: int) -> int:
        lesson, s = self.lessons[key], self.slots[slot]
        return (s["finAvecSuivant"] if lesson["longueur"] == 2 and s["finAvecSuivant"] else s["fin"]) - s["debut"]


def _model(data: Data, soft: bool) -> tuple:
    """Modèle des créneaux (et campus), sans les salles exactes."""
    model = cp_model.CpModel()
    y = {(k, s, c): model.new_bool_var("") for k, choices in data.domain.items() for s in choices for c in data.by_campus[k]}
    busy, load, classes, sited = defaultdict(list), defaultdict(list), defaultdict(list), defaultdict(list)
    for key, choices in data.domain.items():
        model.add_exactly_one(y[key, s, c] for s in choices for c in data.by_campus[key])
        for s, cells in choices.items():
            for campus, rooms in data.by_campus[key].items():
                var = y[key, s, campus]
                for cell in cells:
                    for resource in data.resources[key]:
                        busy[resource, cell].append(var)
                        sited[resource, cell, campus].append(var)
                    if rooms:
                        classes[rooms, cell].append(var)
                for resource in data.resources[key]:
                    load[resource, data.slots[s]["jour"]].append((data.minutes(key, s), var))
    for literals in busy.values():
        if len(literals) > 1:
            model.add_at_most_one(literals)
    for resource in dict.fromkeys(r for r, _, _ in sited) if data.close else ():
        for before, after, one, two in data.close:
            left, right = sited.get((resource, before, one)), sited.get((resource, after, two))
            if left and right:
                model.add_at_most_one(left + right)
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
    if soft:
        model.minimize(_soft(model, data, y))
    return model, y


def _times(data: Data, model, y: dict, limit: float, threads: int, seed: int, quick: bool, proof: bool) -> dict | None:
    """Une recherche. `quick` : ni présolution ni relaxation linéaire, trouve vite mais ne prouve rien d'utile ; sinon réglage par défaut."""
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = max(0.1, limit)
    solver.parameters.num_workers, solver.parameters.random_seed = threads, seed
    if quick:
        solver.parameters.linearization_level, solver.parameters.cp_model_presolve = 0, False
    status = solver.solve(model)
    if status == cp_model.INFEASIBLE and proof:
        raise Infeasible("aucune répartition des créneaux ne tient (relaxation sans les salles exactes)")
    if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return None
    return {k: next((s, c) for s in choices for c in data.by_campus[k] if solver.value(y[k, s, c])) for k, choices in data.domain.items()}


def _soft(model, data: Data, y: dict):
    """Coûts de créneau seulement : vœux et jours distincts (les trous sont laissés à la recherche locale)."""
    cost, per_day = [], defaultdict(list)
    wishes = defaultdict(int)
    for wish in data.problem["voeux"]:
        wishes[wish["enseignantId"], wish["creneauId"]] += {"EVITER": 3, "PREFERE": -1}.get(wish["type"], 0)
    for (key, s, _), var in y.items():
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
    for key, (slot, campus) in times.items():
        lesson, choices = data.lessons[key], sorted(data.by_campus[key][campus])
        if not choices:
            continue
        for room in choices:
            z[key, room] = model.new_bool_var("")
            waste = max(0, (data.rooms[room]["capacite"] - lesson["effectif"] - 1) // 10) + overcapacity_cost(lesson["effectif"], data.rooms[room], room_terms(data.rooms[room])[1:])
            if waste:
                cost.append(waste * z[key, room])
            for cell in data.domain[key][slot]:
                cells[room, cell].append(z[key, room])
        model.add_exactly_one(z[key, r] for r in choices)
    for literals in cells.values():
        if len(literals) > 1:
            model.add_at_most_one(literals)
    model.minimize(sum(cost) if cost else 0)
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds, solver.parameters.num_workers = max(0.5, limit), threads
    solver.parameters.random_seed = seed
    if solver.solve(model) in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return {k: next((r for r in data.by_campus[k][times[k][1]] if solver.value(z[k, r])), None) for k in times}, []
    return None, [(k, v) for k, v in times.items() if data.lessons[k]["longueur"] == 2]


def start(instance: dict, limit: float, threads: int, seed: int, profile: str = "core", soft: bool = False) -> tuple[dict | None, dict]:
    """Rend (solution vérifiée ou None, mesures)."""
    began, forbidden, rounds, stage = perf_counter(), 0, 0, 0
    data = Data(profile_instance(instance, profile)["problem"])
    model, y = _model(data, soft)
    built = perf_counter() - began
    solution = None
    while limit - (perf_counter() - began) > 0.3 and forbidden < 5:
        # Paliers qui doublent : recherche vive, puis réglage par défaut (preuve d'infaisabilité) ; queue lourde coupée par les reprises
        quick, share = stage % 2 == 0, (4 if stage % 2 == 0 else 1.5) * 2 ** (stage // 2)
        rest, rounds = limit - (perf_counter() - began), rounds + 1
        try:
            times = _times(data, model, y, min(share, rest), threads, seed + rounds, quick, not forbidden)
        except Infeasible as proof:
            return None, {"seconds": round(perf_counter() - began, 2), "prepare": round(built, 2), "rounds": rounds, "objective": None, "proof": str(proof)}
        if times is None:
            stage += 1
            continue
        rooms, conflict = _rooms(data, times, min(ROOMS_SECONDS, limit), threads, seed)
        if rooms is None:
            forbidden += 1
            model.add_bool_or([y[k, s, c].negated() for k, (s, c) in conflict or times.items()])
            continue
        candidate = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": "feasible-first",
                     "assignments": [{"lesson_id": k, "slot_id": s, "room_id": rooms.get(k)} for k, (s, _) in times.items()]}
        report = verify(profile_instance(instance, profile), candidate)
        if report["feasible"]:
            solution = candidate
            break
        forbidden += 1
        model.add_bool_or([y[k, s, c].negated() for k, (s, c) in times.items()])
    return solution, {"seconds": round(perf_counter() - began, 2), "prepare": round(built, 2), "rounds": rounds,
                      "objective": verify(profile_instance(instance, profile), solution)["objective"] if solution else None}
