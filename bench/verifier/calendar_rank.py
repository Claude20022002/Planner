"""Compare les réunions CM et TD/TP de même rang, une fois par couple d'enseignements ayant un groupe en commun (contrat, § 3.7)."""

from collections import defaultdict


def cm_by_rank(placements, meetings, report):
    """Trie les réunions datées de chaque côté avant de comparer chaque rang."""
    courses = defaultdict(lambda: (defaultdict(list), defaultdict(list)))
    for p in placements:
        other, cm = courses[p.lesson["coursId"]]
        side = cm if p.lesson["type"] == "CM" else other
        side[p.lesson["enseignementId"]].append(p)

    def dated(values):
        direct = {g for p in values for g in p.lesson["groupesDirects"]}
        linked = {g for p in values for g in p.lesson["groupes"]}
        return direct, linked, sorted((week, p.day, p.start, p.id) for p in values for week in meetings[p.id])

    for others, lectures in courses.values():
        cm_sides = [dated(values) for values in lectures.values()]
        for right, right_links, other_dates in (dated(values) for values in others.values()):
            for left, left_links, cm_dates in cm_sides:
                if left & right_links or right & left_links:
                    for cm, other in zip(cm_dates, other_dates):
                        if other[:3] < cm[:3]:
                            report.add("s03_cm_first", 1, [cm[3], other[3]], "SOUPLE")
