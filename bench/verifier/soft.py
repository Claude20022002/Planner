"""Pénalités souples du profil et borne des préférences."""

from collections import defaultdict
from functools import lru_cache
from itertools import pairwise

from .facts import chronological, situe


def s01_one_campus(facts, report):
    for values in facts.by_group.values():
        housed = [p for p in values if situe(p)]
        count = max(0, len({p.room["campusId"] for p in housed}) - 1)
        report.add("s01_one_campus", count, (p.id for p in housed), "SOUPLE")


def s02_distinct_days(facts, report):
    buckets = defaultdict(list)
    for p in facts.placements.values():
        buckets[p.lesson["enseignementId"], p.day].append(p.id)
    for ids in buckets.values():
        report.add("s02_distinct_days", len(ids) * (len(ids) - 1) // 2, ids, "SOUPLE")


def s03_cm_first(facts, report):
    lectures = defaultdict(list)
    others = defaultdict(list)
    for p in facts.placements.values():
        destination = lectures if p.lesson["type"] == "CM" else others
        destination[p.lesson["coursId"]].append(
            (p, set(p.lesson["groupesDirects"]), set(p.lesson["groupes"]))
        )
    for course, cases in lectures.items():
        for cm, direct, groups in cases:
            for other, other_direct, other_groups in others[course]:
                if (other.day, other.start) < (cm.day, cm.start) and (
                    not direct.isdisjoint(other_groups) or not other_direct.isdisjoint(groups)
                ):
                    report.add("s03_cm_first", 1, [cm.id, other.id], "SOUPLE")


def s04_gaps(facts, report):
    for values in facts.by_group.values():
        first = min(p.slot["rang"] for p in values)
        last = max(p.slot["rang"] + len(p.occupied) - 1 for p in values)
        count = max(0, last - first + 1 - sum(len(p.occupied) for p in values))
        report.add("s04_gaps", count, (p.id for p in values), "SOUPLE")


def s05_avoid(facts, report):
    for p in facts.placements.values():
        report.add("s05_avoid", facts.hits("EVITER", p.teachers, p.occupied), [p.id], "SOUPLE")


def s06_preferred(facts, report):
    for p in facts.placements.values():
        report.add("s06_preferred", facts.hits("PREFERE", p.teachers, p.occupied), [p.id], "SOUPLE")


def s07_remote_room(facts, report):
    for p in facts.placements.values():
        if p.lesson["distanciel"] and p.room is not None:
            report.add("s07_remote_room", 1, [p.id], "SOUPLE")


def s08_room_size(facts, report):
    for p in facts.placements.values():
        if p.room is not None:
            count = max(0, (p.room["capacite"] - p.lesson["effectif"] - 1) // 10)
            report.add("s08_room_size", count, [p.id], "SOUPLE")


def s09_room_change(facts, report):
    for values in facts.by_group.values():
        if len(values) < 2:
            continue
        housed = sorted((p for p in values if situe(p)), key=chronological)
        for first, second in pairwise(housed):
            if (0 <= second.start - first.end <= 30 and first.room["id"] != second.room["id"]
                    and first.lesson["typeSalleRequis"] is None
                    and second.lesson["typeSalleRequis"] is None):
                report.add("s09_room_change", 1, [first.id, second.id], "SOUPLE")


def preferred_max(facts):
    """Retourne la borne totale des préférences pour les modèles du banc."""
    return preferred_bounds(facts)[0]


def preferred_bounds(facts):
    """Retourne la borne des préférences totale et celle des leçons absentes."""
    if not any(wish == "PREFERE" for wish, _, _ in facts.wishes):
        return 0, 0

    @lru_cache(maxsize=None)
    def maximum(regime, length, teachers):
        best = 0
        for slot in facts.slots.values():
            if regime is not None and regime != slot["regime"]:
                continue
            ids = (slot["id"],)
            if length == 2:
                if slot["suivantId"] is None:
                    continue
                ids += (slot["suivantId"],)
            best = max(best, facts.hits("PREFERE", teachers, ids))
        return best

    total, unplaced = 0, 0
    for key, lesson in facts.lessons.items():
        best = maximum(lesson["regime"], lesson["longueur"], frozenset(lesson["enseignants"]))
        total += best
        if key not in facts.placements:
            unplaced += best
    return total, unplaced
