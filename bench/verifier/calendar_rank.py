"""Compare les réunions CM et TD/TP de même rang pour les groupes communs."""

from collections import defaultdict


def cm_by_rank(placements, meetings, report):
    """Trie les réunions datées de chaque côté avant de comparer chaque rang."""
    courses = defaultdict(lambda: (defaultdict(list), defaultdict(list)))
    for p in placements:
        other, cm = courses[p.lesson["coursId"]]
        side = cm if p.lesson["type"] == "CM" else other
        side[p.lesson["enseignementId"]].append(p)

    def dated(values):
        direct, linked = set(), set()
        dates = defaultdict(list)
        for p in values:
            lesson_direct = set(p.lesson["groupesDirects"])
            lesson_linked = set(p.lesson["groupes"])
            direct.update(lesson_direct)
            linked.update(lesson_linked)
            for group in lesson_direct | lesson_linked:
                dates[group].extend((week, p.day, p.start, p.id) for week in meetings[p.id])
        for group_dates in dates.values():
            group_dates.sort()
        return direct, linked, dates

    for others, lectures in courses.values():
        cm_sides = [dated(values) for values in lectures.values()]
        other_sides = [dated(values) for values in others.values()]
        for left, left_links, cm_dates in cm_sides:
            for right, right_links, other_dates in other_sides:
                for group in (left & right_links) | (right & left_links):
                    for cm, other in zip(cm_dates[group], other_dates[group]):
                        if other[:3] < cm[:3]:
                            report.add("s03_cm_first", 1, [cm[3], other[3]], "SOUPLE")
