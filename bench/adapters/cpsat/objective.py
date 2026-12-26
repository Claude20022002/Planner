"""Coûts CP-SAT du profil, bornés par les domaines des leçons."""

from collections import defaultdict
from itertools import product

from .agenda import days_for
from .neighbors import all_of, lieux, reify, room_changes


def distinct_days(model, decisions):
    """Compte les paires d'un enseignement placées le même jour."""
    teachings = defaultdict(list)
    for decision in decisions.values():
        teachings[decision.lesson["enseignementId"]].append(decision)
    for group in teachings.values():
        by_day = defaultdict(list)
        for decision in group:
            for day, flag in decision.days.items():
                by_day[day].append(flag)
        penalties = []
        for flags in by_day.values():
            n = len(flags)
            if n == 1:
                continue
            count = model.new_int_var(0, n, "teaching_count")
            penalty = model.new_int_var(0, n * (n - 1) // 2, "same_day_pairs")
            model.add(count == sum(flags))
            model.add_element(count, [k * (k - 1) // 2 for k in range(n + 1)], penalty)
            for k in range(1, n):
                model.add(penalty >= k * count - k * (k + 1) // 2)
            penalties.append(penalty)
        if penalties:
            quotient, remainder = divmod(len(group), len(by_day))
            unavoidable = len(by_day) * quotient * (quotient - 1) // 2 + remainder * quotient
            if unavoidable:
                model.add(sum(penalties) >= unavoidable)
            yield sum(penalties)


def shares_resource(left, right):
    for field in ("enseignants", "feuilles"):
        first = left[field] or (left["groupesDirects"] if field == "feuilles" else [])
        second = right[field] or (right["groupesDirects"] if field == "feuilles" else [])
        if not set(first).isdisjoint(second):
            return True
    return False


def cm_first(model, decisions):
    """Compte les TD et TP précédant un CM qui concerne leur groupe."""
    lectures, others = defaultdict(list), defaultdict(list)
    for decision in decisions.values():
        lesson = decision.lesson
        (lectures if lesson["type"] == "CM" else others)[lesson["coursId"]].append(decision)
    for course, group in lectures.items():
        for cm, other in product(group, others[course]):
            first, second = cm.lesson, other.lesson
            if (set(first["groupesDirects"]).isdisjoint(second["groupes"])
                    and set(second["groupesDirects"]).isdisjoint(first["groupes"])):
                continue
            if max(t.start for t in cm.times) <= min(t.start for t in other.times):
                continue
            if min(t.start for t in cm.times) > max(t.start for t in other.times):
                yield 1
                continue
            if shares_resource(first, second):
                penalty = reify(model, other.end <= cm.start, cm.end <= other.start, "cm_delayed")
            else:
                penalty = reify(model, other.start < cm.start, cm.start <= other.start, "cm_delayed")
            yield penalty


def group_gaps(model, entries):
    """Compte les rangs vides à l'intérieur du premier et du dernier rang."""
    if len(entries) < 2:
        return 0
    ranks = defaultdict(list)
    for decision, times in entries:
        for time in times:
            for rank in range(time.rank, time.rank + decision.lesson["longueur"]):
                ranks[rank].append((decision.y[time.slot], time.start, time.end))
    lo, hi = min(ranks), max(ranks)
    if hi - lo < 2:
        return 0
    occupied = {}
    collisions = False
    for rank, choices in ranks.items():
        if len(choices) == 1:
            occupied[rank] = choices[0][0]
            continue
        flag = model.new_bool_var("rank_occupied")
        selectors = [y for y, _, _ in choices]
        if max(start for _, start, _ in choices) < min(end for _, _, end in choices):
            model.add(flag == sum(selectors))
        else:
            model.add_max_equality(flag, selectors)
            collisions = True
        occupied[rank] = flag
    first = model.new_int_var(lo, hi + 1, "first_rank")
    last = model.new_int_var(lo - 1, hi, "last_rank")
    model.add_min_equality(first, [hi + 1 - (hi + 1 - r) * flag for r, flag in occupied.items()])
    model.add_max_equality(last, [lo - 1 + (r - lo + 1) * flag for r, flag in occupied.items()])
    used = sum(occupied.values())
    if collisions:
        # Des grilles différentes peuvent utiliser le même rang sans se chevaucher.
        used = sum(d.lesson["longueur"] * d.y[t.slot] for d, times in entries for t in times)
    delta = model.new_int_var(lo - hi - 1 - sum(d.lesson["longueur"] for d, _ in entries), hi - lo - 1, "gap_delta")
    model.add(delta == last - first + 1 - used)
    gap = model.new_int_var(0, hi - lo - 1, "gaps")
    model.add_max_equality(gap, [0, delta])
    return gap


def one_campus(model, day, entries):
    """Compte les campus supplémentaires dans la journée d'une feuille."""
    by_campus = defaultdict(list)
    for decision, _ in entries:
        for campus, flag in lieux(decision).items():
            by_campus[campus].append((decision.days[day], flag))
    if len(by_campus) < 2:
        return 0
    active = []
    for candidates in by_campus.values():
        visits = [all_of(model, [on_day, in_campus], "campus_day") for on_day, in_campus in candidates]
        present = model.new_bool_var("campus_visited")
        model.add_max_equality(present, visits)
        active.append(present)
    any_campus = model.new_bool_var("any_campus")
    model.add_max_equality(any_campus, active)
    return sum(active) - any_campus


def add_soft_rules(model, groups, decisions, weights):
    """Compose les règles souples qui lient plusieurs leçons."""
    if weight := weights["s02_distinct_days"]:
        yield weight * sum(distinct_days(model, decisions))
    if weight := weights["s03_cm_first"]:
        yield weight * sum(cm_first(model, decisions))
    for group in groups.values():
        for day, entries in days_for(group).items():
            if weight := weights["s01_one_campus"]:
                yield weight * one_campus(model, day, entries)
            if weight := weights["s04_gaps"]:
                yield weight * group_gaps(model, entries)
            if weight := weights["s09_room_change"]:
                yield weight * sum(room_changes(model, day, entries))
