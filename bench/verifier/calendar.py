"""Évalue le calendrier semaine par semaine et agrège les compteurs du contrat."""

from collections import Counter, defaultdict
from functools import lru_cache
from types import SimpleNamespace

from . import capacity, hard, soft
from .calendar_rank import cm_by_rank
from .facts import chronological

CLASH_CODES = ("h01_room_clash", "h02_teacher_clash", "h03_group_clash")
LOCAL_RULES = (hard.c01_unassigned_slot, hard.c02_unknown_reference, hard.h04_capacity,
               hard.h05_room_type, hard.h06_equipment, hard.h07_room_required,
               hard.h08_regime, hard.h09_two_slots)


def weekly_agenda(placements, week):
    """Indexe les présences de chaque ressource pour une seule semaine."""
    rooms, teachers, groups = defaultdict(list), defaultdict(list), defaultdict(list)
    for p in placements.values():
        if p.room is not None:
            rooms[p.room["id"], p.day].append(p)
        for teacher in p.teachers:
            teachers[teacher, p.day].append(p)
        masks = p.lesson.get("semainesParFeuille", {})
        for leaf in p.leaves:
            if str(leaf) not in masks or week in masks[str(leaf)]:
                groups[leaf, p.day].append(p)
    return SimpleNamespace(by_room=rooms, by_teacher=teachers, by_group=groups, placements=placements)


def clashes(values):
    """Énumère les paires en conflit, triées par heure de début."""
    active = []
    for p in sorted(values, key=chronological):
        active = [previous for previous in active if p.start < previous.end]
        for previous in active:
            yield previous.id, p.id
        active.append(p)


def weekly_hard(agenda, params, pairs, peaks):
    for code, groups in zip(CLASH_CODES, (agenda.by_room, agenda.by_teacher, agenda.by_group)):
        for key, values in groups.items():
            pairs[code, key].update(clashes(values))
    for kind, groups in (("Groupe", agenda.by_group), ("Enseignant", agenda.by_teacher)):
        limit = params["maxMinutesJour" + kind]
        for key, values in groups.items():
            excess = sum(p.end - p.start for p in values) - limit
            if excess > 0:
                count = 1 + excess // 60
                old_count, ids = peaks.get((kind, key), (0, set()))
                if count >= old_count:
                    current = {p.id for p in values}
                    peaks[kind, key] = count, ids | current if count == old_count else current
            pairs["h12_travel", (kind, key)].update(hard.short_trips(values, params))


def wish_rules(facts, report, weeks, active, meetings):
    by_key = defaultdict(list)
    for wish in facts.problem["voeux"]:
        key = wish["type"], wish["enseignantId"], wish["creneauId"]
        by_key[key].append(frozenset(wish.get("semaines", weeks)))

    def hits(kind, teachers, slots, dates):
        for teacher in teachers:
            for slot in slots:
                for wish_weeks in by_key.get((kind, teacher, slot), ()):
                    yield len(dates & wish_weeks)

    for p in facts.placements.values():
        dates = meetings[p.id]
        report.add("h10_unavailable", sum(n > 0 for n in hits("INDISPONIBLE", p.teachers, p.occupied, dates)), [p.id])
        for kind, code in (("EVITER", "s05_avoid"), ("PREFERE", "s06_preferred")):
            report.add(code, sum(hits(kind, p.teachers, p.occupied, dates)), [p.id], "SOUPLE")

    @lru_cache(maxsize=None)
    def maximum(regime, length, teachers, dates):
        best = 0
        for slot in facts.slots.values():
            if regime is not None and regime != slot["regime"]:
                continue
            occupied = (slot["id"],)
            if length == 2:
                if slot["suivantId"] is None:
                    continue
                occupied += (slot["suivantId"],)
            best = max(best, sum(hits("PREFERE", teachers, occupied, dates)))
        return best

    if not any(kind == "PREFERE" for kind, _, _ in by_key):
        return 0, 0
    total, unplaced = 0, 0
    for key, lesson in facts.lessons.items():
        best = maximum(lesson["regime"], lesson["longueur"], frozenset(lesson["enseignants"]), active[key])
        total += best
        if key not in facts.placements:
            unplaced += best
    return total, unplaced


def evaluate(facts, report):
    """Calcule les règles v1.3 et retourne la borne des préférences et les diagnostics."""
    calendar = facts.problem["calendrier"]
    weeks = range(1, calendar["semaines"] + 1)
    closed = {(row["semaine"], row["jour"]) for row in calendar.get("joursFermes", ())}
    active = {key: frozenset(l.get("semaines", weeks)) for key, l in facts.lessons.items()}
    meetings = {key: set() for key in facts.placements}
    pairs, peaks, actual, involved = defaultdict(set), {}, Counter(), defaultdict(set)
    for rule in LOCAL_RULES:
        rule(facts, report)
    for week in weeks:
        placed = {key: p for key, p in facts.placements.items()
                  if week in active[key] and (week, p.day) not in closed}
        agenda = weekly_agenda(placed, week)
        weekly_hard(agenda, facts.problem["parametres"], pairs, peaks)
        for rule in (soft.s01_one_campus, soft.s02_distinct_days, soft.s04_gaps,
                     soft.s07_remote_room, soft.s08_room_size, soft.s09_room_change):
            rule(agenda, report)
        if not calendar.get("cmParRang", False):
            soft.s03_cm_first(agenda, report)
        for key, p in placed.items():
            teaching = p.lesson["enseignementId"]
            meetings[key].add(week)
            actual[teaching] += p.end - p.start
            involved[teaching].add(key)

    for (code, _), distinct in pairs.items():
        inherited = sum(a in report.pinned and b in report.pinned for a, b in distinct) if report.pinned else 0
        report.add(code, len(distinct), (key for pair in distinct for key in pair), inherited=inherited)
    for count, ids in peaks.values():
        report.add("h11_daily_minutes", count, ids)
    if calendar.get("cmParRang", False):
        cm_by_rank(facts.placements.values(), meetings, report)
    for target in facts.problem.get("volumes", ()):
        teaching = target["enseignementId"]
        missing = max(0, target["minutes"] - actual[teaching])
        report.add("m01_missing", (missing + 59) // 60, involved[teaching], "MOYEN")
    preferred, unplaced_preferred = wish_rules(facts, report, weeks, active, meetings)
    rows, avoidable = capacity.evaluate(facts, report, meetings)
    return preferred, unplaced_preferred, rows, avoidable
