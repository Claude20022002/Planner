"""Index temporels et relevé des violations du vérificateur."""

from collections import Counter, defaultdict
from dataclasses import dataclass


def feuilles_de(lecon):
    """Retourne les feuilles distinctes d’une leçon, avec le repli du contrat."""
    return set(lecon["feuilles"] or lecon["groupesDirects"])


@dataclass(slots=True)
class Placement:
    lesson: dict
    slot: dict
    room: dict | None

    @property
    def id(self):
        return self.lesson["id"]

    @property
    def day(self):
        return self.slot["jour"]

    @property
    def start(self):
        return self.slot["debut"]

    @property
    def end(self):
        if self.lesson["longueur"] == 2 and self.slot["finAvecSuivant"] is not None:
            return self.slot["finAvecSuivant"]
        return self.slot["fin"]

    @property
    def occupied(self):
        if self.lesson["longueur"] == 2 and self.slot["suivantId"] is not None:
            return self.slot["id"], self.slot["suivantId"]
        return (self.slot["id"],)

    @property
    def leaves(self):
        return feuilles_de(self.lesson)

    @property
    def teachers(self):
        return set(self.lesson["enseignants"])


def chronological(placement):
    """Stabilise le tri chronologique, y compris sur une affectation en conflit."""
    return placement.start, placement.end, placement.id


def situe(placement):
    """Q40 : une séance à distance ne situe personne, même si elle porte une salle."""
    return placement.room is not None and not placement.lesson["distanciel"]


class Facts:
    """Indexe une seule fois les placements valides et les vœux."""

    def __init__(self, problem, slots, rooms, lessons, assignments):
        self.problem, self.slots, self.rooms, self.lessons = problem, slots, rooms, lessons
        self.assignments = defaultdict(list)
        self.placements = {}
        self.by_room = defaultdict(list)
        self.by_teacher = defaultdict(list)
        self.by_group = defaultdict(list)
        self.wishes = Counter()
        for wish in problem["voeux"]:
            self.wishes[wish["type"], wish["enseignantId"], wish["creneauId"]] += 1
        for assignment in assignments:
            self.assignments[assignment["lesson_id"]].append(assignment)
        for lesson_id, values in self.assignments.items():
            if len(values) != 1 or lesson_id not in lessons:
                continue
            assignment = values[0]
            slot = slots.get(assignment["slot_id"])
            room_id = assignment["room_id"]
            if slot is None or room_id is not None and room_id not in rooms:
                continue
            placement = Placement(lessons[lesson_id], slot, rooms.get(room_id))
            self.placements[lesson_id] = placement
            if placement.room is not None:
                self.by_room[room_id, placement.day].append(placement)
            for teacher in placement.teachers:
                self.by_teacher[teacher, placement.day].append(placement)
            for leaf in placement.leaves:
                self.by_group[leaf, placement.day].append(placement)

    def hits(self, wish, teachers, slots):
        return sum(self.wishes[wish, teacher, slot] for teacher in teachers for slot in slots)


class Report:
    """Accumule la valeur brute et jusqu'à 50 identifiants distincts par code."""

    def __init__(self, hard, medium, soft, pinned=()):
        self.levels = {"DUR": dict.fromkeys(hard, 0), "MOYEN": dict.fromkeys(medium, 0), "SOUPLE": dict.fromkeys(soft, 0)}
        self.details = defaultdict(set)
        self.soft_declared_cost = 0
        self.pinned = frozenset(pinned)
        self.inherited = Counter()

    def add(self, code, count, ids, level="DUR", weight=1, *, inherited=None):
        if not count:
            return
        self.levels[level][code] += count
        if level == "DUR" and self.pinned and not code.startswith("c"):
            if inherited is None:
                ids = set(ids)
                inherited = count if ids and ids <= self.pinned else 0
            if inherited:
                self.inherited[code] += inherited
        if level == "SOUPLE" and code.startswith("d_"):
            self.soft_declared_cost += weight * count
        detail = self.details[code]
        detail.update(ids)
        if len(detail) > 50:
            self.details[code] = set(sorted(detail)[:50])
