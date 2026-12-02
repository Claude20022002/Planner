"""Traduction creuse des interactions entre affectations du contrat."""

from collections import defaultdict
from itertools import combinations, product


def buckets(matrix, facts):
    room_days = defaultdict(list)
    resource_days = defaultdict(list)
    for index, choice in matrix.choices.items():
        lesson = facts.lessons[choice.lesson]
        if choice.room is not None:
            room_days[choice.room, choice.day].append(index)
        for resource in set(lesson["enseignants"]):
            resource_days["Enseignant", resource, choice.day].append(index)
        for resource in set(lesson["feuilles"] or lesson["groupesDirects"]):
            resource_days["Groupe", resource, choice.day].append(index)
    return room_days, resource_days


def no_overlap(matrix, indices):
    by_start = defaultdict(list)
    for index in indices:
        by_start[matrix.choices[index].start].append(index)
    active = []
    for start in sorted(by_start):
        active = [i for i in active if matrix.choices[i].end > start]
        active.extend(by_start[start])
        if len({matrix.choices[i].lesson for i in active}) > 1:
            matrix.row([(i, 1) for i in active], upper=1)


def travel_route(parameters, first, second):
    left, right = sorted((first, second), key=lambda x: (type(x).__name__, x))
    return parameters["trajets"].get(f"{left}-{right}", parameters["trajetDefautMinutes"])


def neighbor_constraint(matrix, buckets_at, left, right, column_a, column_b, weight=None):
    """Active une contrainte de paire si aucune leçon avec salle ne la sépare."""
    intermediate = [i for start, indices in buckets_at.items() if left.start < start < right.start
                    for i in indices if matrix.choices[i].lesson not in (left.lesson, right.lesson)]
    terms = [(column_a, 1), (column_b, 1)] + [(i, -1) for i in intermediate]
    if weight is not None:
        penalty = matrix.variable(cost=weight)
        terms.append((penalty, -1))
    matrix.row(terms, upper=1)


def travel(matrix, indices, parameters):
    at = defaultdict(list)
    for i in indices:
        choice = matrix.choices[i]
        if choice.room is not None:
            at[choice.start].append(i)
    if len({matrix.choices[i].campus for values in at.values() for i in values if matrix.choices[i].campus is not None}) <= 1:
        return
    maximum = max(parameters["trajets"].values(), default=parameters["trajetDefautMinutes"])
    maximum = max(maximum, parameters["trajetDefautMinutes"])
    starts = sorted(at)
    for left_at, right_at in combinations(starts, 2):
        if right_at - max(matrix.choices[i].end for i in at[left_at]) >= maximum:
            continue
        for i, j in product(at[left_at], at[right_at]):
            left, right = matrix.choices[i], matrix.choices[j]
            gap = right.start - left.end
            if (left.lesson != right.lesson and left.campus is not None and right.campus is not None
                    and left.campus != right.campus and 0 <= gap < travel_route(parameters, left.campus, right.campus)):
                neighbor_constraint(matrix, at, left, right, i, j)


def hard_constraints(matrix, facts):
    """Applique chevauchements, plafonds journaliers et trajets aux ressources."""
    room_days, resource_days = buckets(matrix, facts)
    parameters = facts.problem["parametres"]
    for indices in room_days.values():
        no_overlap(matrix, indices)
    for (kind, _, _), indices in resource_days.items():
        no_overlap(matrix, indices)
        matrix.row(
            [(i, matrix.choices[i].end - matrix.choices[i].start) for i in indices],
            upper=parameters["maxMinutesJour" + kind],
        )
        travel(matrix, indices, parameters)
    return resource_days


def one_campus(matrix, indices, weight):
    campuses = defaultdict(list)
    for i in indices:
        choice = matrix.choices[i]
        if choice.room is not None:
            campuses[choice.campus].append(i)
    if len(campuses) > 1:
        flags = [matrix.presence(values) for values in campuses.values()]
        any_campus = matrix.presence(flags)
        cost = matrix.variable(upper=len(flags) - 1, cost=weight)
        matrix.row([(i, 1) for i in flags] + [(any_campus, -1), (cost, -1)], lower=0, upper=0)


def gaps(matrix, indices, weight):
    ranks = [matrix.choices[i].rank for i in indices]
    if len(set(ranks)) <= 1:
        return
    horizon = max(matrix.choices[i].rank + matrix.choices[i].length - 1 for i in indices)
    first, last = matrix.variable(horizon), matrix.variable(horizon)
    gap = matrix.variable(horizon, weight)
    for i in indices:
        choice = matrix.choices[i]
        matrix.row([(first, 1), (i, horizon)], upper=horizon + choice.rank)
        matrix.row([(last, 1), (i, -(choice.rank + choice.length - 1))], lower=0)
    present = matrix.presence(indices)
    matrix.row([(last, 1), (first, -1), (present, 1), (gap, -1)]
               + [(i, -matrix.choices[i].length) for i in indices], upper=0)


def room_changes(matrix, indices, facts, weight):
    at = defaultdict(list)
    for i in indices:
        choice = matrix.choices[i]
        if choice.room is not None:
            at[choice.start].append(i)
    starts = sorted(at)
    for left_at, right_at in combinations(starts, 2):
        if right_at - max(matrix.choices[i].end for i in at[left_at]) > 30:
            continue
        for i, j in product(at[left_at], at[right_at]):
            left, right = matrix.choices[i], matrix.choices[j]
            if (left.lesson != right.lesson and 0 <= right.start - left.end <= 30 and left.room != right.room
                    and facts.lessons[left.lesson]["typeSalleRequis"] is None
                    and facts.lessons[right.lesson]["typeSalleRequis"] is None):
                neighbor_constraint(matrix, at, left, right, i, j, weight)


def distinct_days(matrix, lesson_days, facts, weight):
    by_teaching = defaultdict(list)
    for (lesson, day), indices in lesson_days.items():
        by_teaching[facts.lessons[lesson]["enseignementId"], day].append(indices)
    for groups in by_teaching.values():
        n = len(groups)
        if n > 1:
            ids = [i for g in groups for i in g]
            penalty = matrix.variable(n * (n - 1) // 2, weight)
            # Enveloppe de n(n-1)/2 sur les valeurs entières.
            for k in range(1, n):
                matrix.row([(i, k) for i in ids] + [(penalty, -1)], upper=k * (k + 1) // 2)


def cm_first(matrix, by_lesson, facts, weight):
    lecture = defaultdict(list)
    others = defaultdict(list)
    for key, lesson in facts.lessons.items():
        (lecture if lesson["type"] == "CM" else others)[lesson["coursId"]].append(key)
    for course, group in lecture.items():
        for cm, other in product(group, others[course]):
            first, second = facts.lessons[cm], facts.lessons[other]
            if (set(first["groupesDirects"]).isdisjoint(second["groupes"])
                    and set(second["groupesDirects"]).isdisjoint(first["groupes"])):
                continue
            times = defaultdict(list)
            for index in by_lesson[cm]:
                choice = matrix.choices[index]
                times[choice.day, choice.start].append(index)
            for time, indices in times.items():
                before = [i for i in by_lesson[other] if (matrix.choices[i].day, matrix.choices[i].start) < time]
                if before:
                    penalty = matrix.variable(cost=weight)
                    matrix.row([(i, 1) for i in indices + before] + [(penalty, -1)], upper=1)


def soft_constraints(matrix, facts, resource_days, by_lesson, w):
    """Ajoute les coûts non représentables dans une affectation isolée."""
    lesson_days = defaultdict(list)
    if w["s02_distinct_days"]:
        for index, choice in matrix.choices.items():
            lesson_days[choice.lesson, choice.day].append(index)
        distinct_days(matrix, lesson_days, facts, w["s02_distinct_days"])
    if w["s03_cm_first"]:
        cm_first(matrix, by_lesson, facts, w["s03_cm_first"])
    for (kind, _, _), indices in resource_days.items():
        if kind == "Groupe":
            if w["s01_one_campus"]:
                one_campus(matrix, indices, w["s01_one_campus"])
            if w["s04_gaps"]:
                gaps(matrix, indices, w["s04_gaps"])
            if w["s09_room_change"]:
                room_changes(matrix, indices, facts, w["s09_room_change"])
