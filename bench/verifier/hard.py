"""Complétude et règles dures du contrat MOT-14."""

from heapq import heappop, heappush
from itertools import chain, pairwise

from .capacity import capacity_limit
from .facts import chronological


def c01_unassigned_slot(facts, report):
    for lesson_id, values in facts.assignments.items():
        if lesson_id in facts.lessons and any(value["slot_id"] is None for value in values):
            report.add("c01_unassigned_slot", 1, [lesson_id])


def c02_unknown_reference(facts, report):
    code = "c02_unknown_reference"
    for lesson_id, lesson in facts.lessons.items():
        values = facts.assignments.get(lesson_id, ())
        if len(values) != 1:
            report.add(code, 1, [lesson_id])
        for value in values:
            slot, room = value["slot_id"], value["room_id"]
            report.add(code, int(slot is not None and slot not in facts.slots)
                       + int(room is not None and room not in facts.rooms), [lesson_id])
            if lesson["epinglee"]:
                pinned_room = (lesson.get("salle") or {}).get("id")
                if pinned_room not in facts.rooms:
                    pinned_room = None
                if slot != lesson["creneau"]["id"] or room != pinned_room:
                    report.add(code, 1, [lesson_id])
    for lesson_id in facts.assignments.keys() - facts.lessons.keys():
        report.add(code, 1, [lesson_id])


def clashes(code, groups, report):
    for values in groups.values():
        if len(values) < 2:
            continue
        heap, pinned_heap, involved = [], [], []
        ordered = sorted(values, key=chronological)
        count = inherited = 0
        for i, placement in enumerate(ordered):
            while heap and heap[0] <= placement.start:
                heappop(heap)
            count += len(heap)
            if heap or i + 1 < len(ordered) and ordered[i + 1].start < placement.end:
                involved.append(placement.id)
            heappush(heap, placement.end)
            if placement.lesson["epinglee"]:
                while pinned_heap and pinned_heap[0] <= placement.start:
                    heappop(pinned_heap)
                inherited += len(pinned_heap)
                heappush(pinned_heap, placement.end)
        report.add(code, count, involved, inherited=inherited)


def h01_room_clash(facts, report):
    clashes("h01_room_clash", facts.by_room, report)


def h02_teacher_clash(facts, report):
    clashes("h02_teacher_clash", facts.by_teacher, report)


def h03_group_clash(facts, report):
    clashes("h03_group_clash", facts.by_group, report)


def h04_capacity(facts, report):
    for p in facts.placements.values():
        if p.room is None:
            continue
        _, limit = capacity_limit(p.room)
        excess = p.lesson["effectif"] - limit
        if excess > 0:
            report.add("h04_capacity", 1 + excess // 10, [p.id])


def h05_room_type(facts, report):
    for p in facts.placements.values():
        required = p.lesson["typeSalleRequis"]
        if p.room is not None and required is not None and required != p.room["type"]:
            report.add("h05_room_type", 1, [p.id])


def h06_equipment(facts, report):
    for p in facts.placements.values():
        if p.room is not None and set(p.lesson["equipementsRequis"]).difference(p.room["equipements"]):
            report.add("h06_equipment", 1, [p.id])


def h07_room_required(facts, report):
    for p in facts.placements.values():
        if p.room is None and not p.lesson["distanciel"]:
            report.add("h07_room_required", 1, [p.id])


def h08_regime(facts, report):
    for p in facts.placements.values():
        if p.lesson["regime"] is not None and p.lesson["regime"] != p.slot["regime"]:
            report.add("h08_regime", 1, [p.id])


def h09_two_slots(facts, report):
    for p in facts.placements.values():
        if p.lesson["longueur"] == 2 and p.slot["suivantId"] is None:
            report.add("h09_two_slots", 1, [p.id])


def h10_unavailable(facts, report):
    for p in facts.placements.values():
        report.add("h10_unavailable", facts.hits("INDISPONIBLE", p.teachers, p.occupied), [p.id])


def h11_daily_minutes(facts, report):
    for kind, groups in (("Enseignant", facts.by_teacher), ("Groupe", facts.by_group)):
        limit = facts.problem["parametres"]["maxMinutesJour" + kind]
        for values in groups.values():
            excess = sum(p.end - p.start for p in values) - limit
            if excess > 0:
                report.add("h11_daily_minutes", 1 + excess // 60, (p.id for p in values))


def short_trips(values, parameters):
    """Énumère les paires voisines en faute pour une ressource et un jour."""
    housed = sorted((p for p in values if p.room is not None), key=chronological)
    for first, second in pairwise(housed):
        left, right = first.room["campusId"], second.room["campusId"]
        pause = second.start - first.end
        if left is None or right is None or left == right or pause < 0:
            continue
        route = "-".join(map(str, sorted((left, right), key=lambda k: (type(k).__name__, k))))
        if pause < parameters["trajets"].get(route, parameters["trajetDefautMinutes"]):
            yield first.id, second.id


def h12_travel(facts, report):
    parameters = facts.problem["parametres"]
    for values in chain(facts.by_group.values(), facts.by_teacher.values()):
        for pair in short_trips(values, parameters):
            report.add("h12_travel", 1, pair)
