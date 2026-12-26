"""Modèle entier en lignes creuses, commun à HiGHS, CBC et CP-SAT."""

from collections import defaultdict
from dataclasses import dataclass

from bench.verifier.facts import Facts
from bench.verifier.inputs import WEIGHTS, parse
from bench.verifier.soft import preferred_max

from .capacity import room_cost, room_terms
from .model_rules import hard_constraints, soft_constraints
from .pinned import REFUS_EPINGLEES, format_v14


class ModelError(ValueError):
    """Signale une instance hors du périmètre du modèle."""


class NoCandidate(ModelError):
    """Une leçon ne possède aucune affectation admissible."""


@dataclass(frozen=True, slots=True)
class Choice:
    lesson: str
    slot: int
    room: int | None
    campus: int | None
    day: int
    start: int
    end: int
    rank: int
    length: int
    situe: bool  # Q40 : une salle, hors distanciel


class Matrix:
    """Stocke les coefficients, les bornes et l'intégralité des variables."""

    def __init__(self):
        self.variables = []
        self.rows = []
        self.cost = {}
        self.offset = 0
        self.choices = {}

    def variable(self, upper=1, cost=0):
        index = len(self.variables)
        self.variables.append(upper)
        if cost:
            self.cost[index] = cost
        return index

    def row(self, terms, lower=None, upper=None):
        coefficients = defaultdict(int)
        for index, coefficient in terms:
            coefficients[index] += coefficient
        self.rows.append(({i: c for i, c in coefficients.items() if c}, lower, upper))

    def presence(self, indices):
        ids = tuple(indices)
        if len(ids) == 1:
            return ids[0]
        flag = self.variable()
        self.row([(i, 1) for i in ids] + [(flag, -1)], lower=0)
        self.row([(i, 1) for i in ids] + [(flag, -len(ids))], upper=0)
        return flag

    def complexity(self):
        """Retourne le profil de la matrice, sans chargement du solveur."""
        n_vars = len(self.variables)
        n_cons = len(self.rows)
        nnz = sum(len(coefficients) for coefficients, _, _ in self.rows)
        n_bin = sum(upper == 1 for upper in self.variables)
        return dict(n_vars=n_vars, n_bin=n_bin, n_int=n_vars - n_bin, n_cont=0,
                    n_cons=n_cons, nnz=nnz, density=nnz / (n_vars * n_cons) if n_vars and n_cons else 0)

    def assignments(self, values):
        """Extrait les affectations d'un vecteur d'incumbent."""
        return [dict(lesson_id=c.lesson, slot_id=c.slot, room_id=c.room)
                for i, c in self.choices.items() if values[i] > 0.5]

    def hint(self, solution):
        """Transforme les affectations disponibles en indice partiel."""
        if not solution:
            return {}
        placements = {a["lesson_id"]: (a["slot_id"], a["room_id"]) for a in solution["assignments"]}
        return {i: 1 for i, c in self.choices.items() if placements.get(c.lesson) == (c.slot, c.room)}


def profile_instance(instance, profile):
    """Applique la règle désactivée par le profil core."""
    if profile not in ("core", "full"):
        raise ModelError(f"Profil inconnu : {profile}.")
    problem = instance["problem"]
    weights = dict(problem.get("poidsDesRegles", {}))
    if profile == "core":
        weights[WEIGHTS["s09_room_change"][0]] = 0
    return dict(instance, problem=dict(problem, poidsDesRegles=weights))


def eligible_rooms(lesson, rooms, terms):
    required = lesson["typeSalleRequis"]
    equipment = set(lesson["equipementsRequis"])
    result = [room for room in rooms if
              (required is None or room["type"] == required) and terms[room["id"]][0] >= lesson["effectif"]
              and equipment.issubset(room["equipements"])]
    if lesson["distanciel"]:
        result.append(None)
    return result


def pin_allows(lesson, slot, room_id):
    return not lesson["epinglee"] or (
        slot["id"] == lesson["creneau"]["id"] and room_id == (lesson.get("salle") or {}).get("id")
    )


def add_candidates(matrix, facts, weights):
    by_lesson = defaultdict(list)
    terms = {rid: room_terms(room) for rid, room in facts.rooms.items()}
    for key, lesson in facts.lessons.items():
        rooms = eligible_rooms(lesson, facts.rooms.values(), terms)
        room_costs = {room["id"] if room is not None else None: room_cost(lesson, room, weights, terms)
                      for room in rooms}
        teachers = set(lesson["enseignants"])
        for slot in facts.slots.values():
            if lesson["regime"] is not None and slot["regime"] != lesson["regime"]:
                continue
            ids = (slot["id"],)
            end = slot["fin"]
            if lesson["longueur"] == 2:
                if slot["suivantId"] is None:
                    continue
                ids += (slot["suivantId"],)
                end = slot["finAvecSuivant"]
            if facts.hits("INDISPONIBLE", teachers, ids):
                continue
            slot_cost = (
                weights["s05_avoid"] * facts.hits("EVITER", teachers, ids)
                - weights["s06_preferred"] * facts.hits("PREFERE", teachers, ids)
            )
            for room in rooms:
                room_id = room["id"] if room is not None else None
                if not pin_allows(lesson, slot, room_id):
                    continue
                column = matrix.variable(cost=slot_cost + room_costs[room_id])
                matrix.choices[column] = Choice(key, slot["id"], room_id,
                                                room["campusId"] if room is not None else None,
                                                slot["jour"], slot["debut"], end, slot["rang"], len(ids),
                                                room is not None and not lesson["distanciel"])
                by_lesson[key].append(column)
        if not by_lesson[key]:
            raise NoCandidate(f"La leçon {key} n’a aucune affectation admissible.")
        matrix.row([(index, 1) for index in by_lesson[key]], lower=1, upper=1)
    return by_lesson


def build_model(instance, profile="core"):
    """Construit une seule représentation de l'objectif C et des contraintes."""
    if "calendrier" in instance["problem"]:
        raise ModelError("Le modèle MILP ne prend pas en charge le calendrier v1.3.")
    if format_v14(instance["problem"]):
        raise ModelError(REFUS_EPINGLEES)
    instance = profile_instance(instance, profile)
    if instance["problem"].get("contraintesDeclarees"):
        raise ModelError("Les adaptateurs de référence refusent les contraintes déclarées.")
    empty = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                 assignments=[], solver="model")
    problem, slots, rooms, lessons = parse(instance, empty)
    facts = Facts(problem, slots, rooms, lessons, ())
    overrides = problem["poidsDesRegles"]
    weights = {code: overrides.get(name, default) for code, (name, default) in WEIGHTS.items()}
    matrix = Matrix()
    matrix.offset = weights["s06_preferred"] * preferred_max(facts)
    by_lesson = add_candidates(matrix, facts, weights)
    resource_days = hard_constraints(matrix, facts)
    soft_constraints(matrix, facts, resource_days, by_lesson, weights)
    return matrix


def complexity(instance):
    """Calcule le profil core identique pour tous les adaptateurs."""
    try:
        return build_model(instance, "core").complexity()
    except NoCandidate:
        return Matrix().complexity()
