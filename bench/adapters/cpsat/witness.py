"""Construit un témoin par les créneaux quand les salles sont interchangeables."""

from collections import defaultdict
from dataclasses import dataclass
from heapq import heappop, heappush

from ortools.sat.python import cp_model

from .agenda import at_most_by_time, days_for
from .model import symmetry


@dataclass(slots=True)
class Timing:
    """Choix temporels d'une leçon dans la recherche de faisabilité."""

    lesson: dict
    times: list
    y: dict
    start: object


def room_domains(decisions):
    """Accepte les classes de salles identiques ou disjointes d'un même campus."""
    domains = defaultdict(list)
    campuses = set()
    for key, decision in decisions.items():
        if None in decision.z:
            return None
        campuses.update(decision.campuses)
        domains[frozenset(decision.z)].append(key)
    rooms = set()
    for domain in domains:
        if not rooms.isdisjoint(domain):
            return None
        rooms.update(domain)
    return domains if len(campuses) == 1 else None


def time_limits(model, resources, maximum):
    for timings in resources.values():
        at_most_by_time(model, timings)
        for entries in days_for(timings).values():
            first = min(t.start for _, times in entries for t in times)
            last = max(t.end for _, times in entries for t in times)
            if last - first > maximum:
                total = sum((t.end - t.start) * d.y[t.slot] for d, times in entries for t in times)
                model.add(total <= maximum)


def build_timing(decisions, domains, parameters):
    """Résout les conflits de temps et la capacité simultanée des salles."""
    model = cp_model.CpModel()
    timings = {}
    teachers, groups = defaultdict(list), defaultdict(list)
    for key, d in decisions.items():
        y = {t.slot: model.new_bool_var(f"y[{key},{t.slot}]") for t in d.times}
        model.add_exactly_one(y.values())
        start = sum(t.start * y[t.slot] for t in d.times)
        timing = timings[key] = Timing(d.lesson, d.times, y, start)
        for teacher in sorted(set(d.lesson["enseignants"]), key=str):
            teachers[teacher].append(timing)
        for leaf in sorted(set(d.lesson["feuilles"] or d.lesson["groupesDirects"]), key=str):
            groups[leaf].append(timing)
    time_limits(model, teachers, parameters["maxMinutesJourEnseignant"])
    time_limits(model, groups, parameters["maxMinutesJourGroupe"])
    for rooms, keys in domains.items():
        if len(keys) > len(rooms):
            at_most_by_time(model, [timings[key] for key in keys], len(rooms))
    symmetry(model, timings)
    return model, timings


def place_rooms(timings, domains, value):
    """Colore les intervalles triés par début avec les salles de chaque classe."""
    result = []
    for domain, keys in domains.items():
        available = sorted(domain)
        occupied = []
        classes = []
        for key in keys:
            timing = timings[key]
            time = next(t for t in timing.times if value(timing.y[t.slot]))
            classes.append((time.start, time.end, key, time.slot))
        for start, end, key, slot in sorted(classes):
            while occupied and occupied[0][0] <= start:
                _, room = heappop(occupied)
                heappush(available, room)
            room = heappop(available)
            heappush(occupied, (end, room))
            result.append(dict(lesson_id=key, slot_id=slot, room_id=room))
    return result
