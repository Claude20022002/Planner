"""Modèle CP-SAT à décisions séparées pour les créneaux et les salles."""

from collections import defaultdict
from dataclasses import dataclass

from ortools.sat.python import cp_model

from bench.verifier.facts import Facts
from bench.verifier.inputs import WEIGHTS, parse
from bench.verifier.soft import preferred_max

from ..capacity import room_cost, room_terms
from ..milp_model import ModelError, NoCandidate, eligible_rooms, profile_instance
from ..pinned import REFUS_EPINGLEES, format_v14
from ..records import canonical
from .agenda import add_calendars
from .entree_declaree import lire_entree
from .objective import add_soft_rules
from .regles_declarees import couts_declares, lecons_distinguees


@dataclass(frozen=True, slots=True)
class Time:
    """Choix de temps admissible et coût des vœux."""

    slot: int
    day: int
    start: int
    end: int
    rank: int
    cost: int


@dataclass(slots=True)
class Decision:
    """Variables de temps et de salle d'une leçon."""

    lesson: dict
    times: list
    y: dict
    z: dict
    start: object
    end: object
    duration: object
    days: dict
    interval: object
    campuses: dict
    room_code: object


def value_of(model, options, name):
    """Lie une variable de domaine discret à ses sélecteurs exclusifs."""
    domain = cp_model.Domain.from_values([value for value, _ in options])
    result = model.new_int_var_from_domain(domain, name)
    model.add(result == sum(value * flag for value, flag in options))
    return result


def presence(model, choices, name):
    """Réutilise un sélecteur quand il représente déjà la présence."""
    if len(choices) == 1:
        return choices[0]
    result = model.new_bool_var(name)
    model.add(result == sum(choices))
    return result


def eligible_times(facts, lesson, weights, stride):
    teachers = set(lesson["enseignants"])
    for slot in facts.slots.values():
        sid = slot["id"]
        if lesson["epinglee"] and sid != lesson["creneau"]["id"]:
            continue
        if lesson["regime"] is not None and slot["regime"] != lesson["regime"]:
            continue
        occupied = (sid,)
        end = slot["fin"]
        if lesson["longueur"] == 2:
            if slot["suivantId"] is None:
                continue
            occupied += (slot["suivantId"],)
            end = slot["finAvecSuivant"]
        if facts.hits("INDISPONIBLE", teachers, occupied):
            continue
        cost = (weights["s05_avoid"] * facts.hits("EVITER", teachers, occupied)
                - weights["s06_preferred"] * facts.hits("PREFERE", teachers, occupied))
        offset = (slot["jour"] - 1) * stride
        yield Time(sid, slot["jour"], offset + slot["debut"], offset + end, slot["rang"], cost)


def add_time(model, key, times):
    y = {time.slot: model.new_bool_var(f"y[{key},{time.slot}]") for time in times}
    model.add_exactly_one(y.values())
    start = value_of(model, [(t.start, y[t.slot]) for t in times], f"start[{key}]")
    end = value_of(model, [(t.end, y[t.slot]) for t in times], f"end[{key}]")
    durations = {t.end - t.start for t in times}
    if len(durations) == 1:
        duration = next(iter(durations))
        interval = model.new_fixed_size_interval_var(start, duration, f"lesson[{key}]")
    else:
        duration = value_of(model, [(t.end - t.start, y[t.slot]) for t in times], f"duration[{key}]")
        interval = model.new_interval_var(start, duration, end, f"lesson[{key}]")
    by_day = defaultdict(list)
    for t in times:
        by_day[t.day].append(y[t.slot])
    days = {day: presence(model, flags, f"day[{key},{day}]") for day, flags in by_day.items()}
    return y, start, end, duration, days, interval


def add_rooms(model, key, rooms, room_codes):
    z, by_campus = {}, defaultdict(list)
    for room in rooms:
        rid = None if room is None else room["id"]
        z[rid] = model.new_bool_var(f"z[{key},{rid}]")
        if room is not None:
            by_campus[room["campusId"]].append(z[rid])
    model.add_exactly_one(z.values())
    campuses = {c: presence(model, flags, f"campus[{key},{c}]") for c, flags in by_campus.items()}
    room_code = sum(room_codes[rid] * flag for rid, flag in z.items())
    return z, campuses, room_code


def choice_cost(flags, costs):
    """Extrait un minimum constant de choix mutuellement exclusifs."""
    baseline = min(costs.values())
    return baseline + sum((cost - baseline) * flags[key] for key, cost in costs.items() if cost != baseline)


def local_cost(decision, rooms, weights, terms):
    time_costs = {time.slot: time.cost for time in decision.times}
    room_costs = {room["id"] if room is not None else None: room_cost(decision.lesson, room, weights, terms)
                  for room in rooms}
    return choice_cost(decision.y, time_costs) + choice_cost(decision.z, room_costs)


def symmetry(model, decisions, distinguees=()):
    """Ordonne les leçons strictement interchangeables d'un enseignement."""
    previous = {}
    for key in sorted(decisions):
        if key in distinguees:
            continue
        decision = decisions[key]
        signature = canonical({k: v for k, v in decision.lesson.items() if k != "id"})
        if signature in previous:
            model.add(previous[signature].start <= decision.start)
        if not decision.lesson["epinglee"]:
            previous[signature] = decision


def add_hint(model, decisions, warm_start):
    """Passe les choix admissibles d'une solution de départ au moteur."""
    if not warm_start:
        return
    hinted = set()
    for item in warm_start["assignments"]:
        key = item["lesson_id"]
        if key in decisions and key not in hinted:
            choice = decisions[key]
            for selectors, field in ((choice.y, "slot_id"), (choice.z, "room_id")):
                if item[field] in selectors:
                    model.add_hint(selectors[item[field]], 1)
            hinted.add(key)


@dataclass(slots=True)
class Schedule:
    """Modèle dur et données nécessaires à son objectif."""

    model: cp_model.CpModel
    decisions: dict
    groups: dict
    costs: list
    weights: dict
    creneaux: dict
    regles: list


def prepare(instance, profile):
    """Construit les intervalles indépendamment de la matrice des MILP."""
    instance = profile_instance(instance, profile)
    regles = instance["problem"].get("contraintesDeclarees", [])
    if regles:
        problem, slots, rooms, lessons = lire_entree(instance)
    else:
        if "calendrier" in instance["problem"]:
            raise ModelError("Le modèle CP-SAT ne prend pas en charge le calendrier v1.3.")
        if format_v14(instance["problem"]):
            raise ModelError(REFUS_EPINGLEES)
        empty = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"], solver="cpsat", assignments=[])
        problem, slots, rooms, lessons = parse(instance, empty)
    facts = Facts(problem, slots, rooms, lessons, ())
    weights = {code: problem["poidsDesRegles"].get(name, default) for code, (name, default) in WEIGHTS.items()}
    model = cp_model.CpModel()
    decisions = {}
    costs = [weights["s06_preferred"] * preferred_max(facts)]
    stride = max((slot["fin"] for slot in slots.values()), default=0) + 1
    room_codes = {rid: index for index, rid in enumerate(rooms, 1)}
    room_codes[None] = 0
    terms = {rid: room_terms(room) for rid, room in rooms.items()}
    for key, lesson in lessons.items():
        times = list(eligible_times(facts, lesson, weights, stride))
        choices = eligible_rooms(lesson, rooms.values(), terms)
        if lesson["epinglee"]:
            pinned = (lesson.get("salle") or {}).get("id")
            choices = [room for room in choices if (room["id"] if room is not None else None) == pinned]
        if not times or not choices:
            raise NoCandidate(f"La leçon {key} n’a aucune affectation admissible.")
        y, start, end, duration, days, interval = add_time(model, key, times)
        z, campuses, room_code = add_rooms(model, key, choices, room_codes)
        decision = Decision(lesson, times, y, z, start, end, duration, days, interval, campuses, room_code)
        decisions[key] = decision
        costs.append(local_cost(decision, choices, weights, terms))
    groups = add_calendars(model, decisions, problem["parametres"])
    return Schedule(model, decisions, groups, costs, weights, slots, regles)


def complete(schedule, warm_start):
    """Ajoute les coûts du profil et l'indice de départ."""
    model, decisions = schedule.model, schedule.decisions
    costs = [*schedule.costs, *add_soft_rules(model, schedule.groups, decisions, schedule.weights)]
    if schedule.regles:
        couts_declares(model, decisions, schedule.creneaux, schedule.regles, costs)
    model.minimize(sum(costs))
    symmetry(model, decisions, lecons_distinguees(schedule.regles))
    add_hint(model, decisions, warm_start)


def build(instance, profile, warm_start):
    """Construit le modèle complet du profil."""
    schedule = prepare(instance, profile)
    complete(schedule, warm_start)
    return schedule.model, schedule.decisions


def assignments(decisions, value):
    """Convertit les deux familles de choix en solution du banc."""
    return [
        dict(lesson_id=key, slot_id=next(s for s, flag in d.y.items() if value(flag)),
             room_id=next(r for r, flag in d.z.items() if value(flag)))
        for key, d in decisions.items()
    ]
