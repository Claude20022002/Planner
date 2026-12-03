"""Oracle naïf du contrat v1.3 sur une liste de toutes les réunions datées."""

from collections import Counter
from itertools import combinations, product
from typing import NamedTuple


class Meeting(NamedTuple):
    lesson: dict
    slot: dict
    room: dict | None
    week: int

    @property
    def date(self):
        return self.week, self.slot["jour"], self.slot["debut"]

    @property
    def end(self):
        return self.slot["finAvecSuivant"] if len(self.occupied) == 2 else self.slot["fin"]

    @property
    def occupied(self):
        ids = [self.slot["id"]]
        if self.lesson["longueur"] == 2 and self.slot["suivantId"] is not None:
            ids.append(self.slot["suivantId"])
        return ids

    @property
    def duration(self):
        return self.end - self.slot["debut"]

    def attends(self, kind, key):
        if kind == "room":
            return self.room is not None and self.room["id"] == key
        if kind == "teacher":
            return key in self.lesson["enseignants"]
        lesson = self.lesson
        return (key in (lesson["feuilles"] or lesson["groupesDirects"])
                and self.week in lesson.get("semainesParFeuille", {}).get(str(key), [self.week]))


def overlaps(a, b):
    return a.slot["debut"] < b.end and b.slot["debut"] < a.end


def local_terms(p, hard):
    l, s, r, limit, extra = p.lesson, p.slot, p.room, 0, 0
    hard["h07_room_required"] += r is None and not l["distanciel"]
    hard["h08_regime"] += l["regime"] is not None and l["regime"] != s["regime"]
    hard["h09_two_slots"] += l["longueur"] == 2 and len(p.occupied) == 1
    if r is not None:
        limit, extra = limits(r)
        excess = l["effectif"] - limit
        hard["h04_capacity"] += 1 + excess // 10 if excess > 0 else 0
        hard["h05_room_type"] += l["typeSalleRequis"] not in (None, r["type"])
        hard["h06_equipment"] += any(e not in r["equipements"] for e in l["equipementsRequis"])
    return limit, extra


def limits(room):
    tolerance = room.get("tolerance", {})
    bounds = []
    if "relative_pct" in tolerance:
        bounds.append(room["capacite"] * tolerance["relative_pct"] // 100)
    if "places" in tolerance:
        bounds.append(tolerance["places"])
    extra = min(bounds) if bounds else 0
    ceiling = room["capacite"] + extra
    if room.get("hard_cap") is not None:
        ceiling = min(ceiling, room["hard_cap"])
    return ceiling, extra


def resource_scores(problem, all_dates, weeks, hard, soft):
    keys = {
        "room": {r["id"] for r in problem["salles"]},
        "teacher": {t for l in problem["lecons"] for t in l["enseignants"]},
        "group": {g for l in problem["lecons"] for g in l["feuilles"] or l["groupesDirects"]},
    }
    params = problem["parametres"]
    for kind, code, cap in (
        ("room", "h01_room_clash", None),
        ("teacher", "h02_teacher_clash", params["maxMinutesJourEnseignant"]),
        ("group", "h03_group_clash", params["maxMinutesJourGroupe"]),
    ):
        for key, day in product(keys[kind], range(1, 7)):
            clashes, trips, peak = set(), set(), 0
            for week in weeks:
                cases = [p for p in all_dates if p.date[:2] == (week, day) and p.attends(kind, key)]
                for a, b in combinations(cases, 2):
                    if overlaps(a, b):
                        clashes.add(frozenset((a.lesson["id"], b.lesson["id"])))
                if cap is None:
                    continue
                extra = sum(p.duration for p in cases) - cap
                if extra > 0:
                    peak = max(peak, 1 + extra // 60)
                in_room = sorted((p for p in cases if p.room is not None),
                                 key=lambda p: (p.slot["debut"], p.end, p.lesson["id"]))
                for index, a in enumerate(in_room[:-1]):
                    b = in_room[index + 1]
                    gap = b.slot["debut"] - a.end
                    c1, c2 = a.room["campusId"], b.room["campusId"]
                    if c1 is not None and c2 is not None and c1 != c2:
                        route = f"{min(c1, c2)}-{max(c1, c2)}"
                        if 0 <= gap < params["trajets"].get(route, params["trajetDefautMinutes"]):
                            trips.add((a.lesson["id"], b.lesson["id"]))
                    if (kind == "group" and 0 <= gap <= 30 and a.room["id"] != b.room["id"]
                            and a.lesson["typeSalleRequis"] is None and b.lesson["typeSalleRequis"] is None):
                        soft["s09_room_change"] += 1
                if kind == "group" and cases:
                    campuses = {p.room["campusId"] for p in in_room}
                    soft["s01_one_campus"] += max(0, len(campuses) - 1)
                    ranges = [range(p.slot["rang"], p.slot["rang"] + len(p.occupied)) for p in cases]
                    span = max(r.stop for r in ranges) - min(r.start for r in ranges)
                    soft["s04_gaps"] += max(0, span - sum(map(len, ranges)))
            hard[code] += len(clashes)
            hard["h12_travel"] += len(trips)
            hard["h11_daily_minutes"] += peak


def course_scores(placed, dates, ranked, soft):
    cms = [p for p in dates if p.lesson["type"] == "CM"]
    others = [p for p in dates if p.lesson["type"] != "CM"]
    for a, b in combinations(dates, 2):
        if a.date[:2] == b.date[:2] and a.lesson["enseignementId"] == b.lesson["enseignementId"]:
            soft["s02_distinct_days"] += 1
    if not ranked:
        for cm, other in product(cms, others):
            if (cm.lesson["coursId"] == other.lesson["coursId"]
                    and cm.week == other.week and other.date < cm.date
                    and (set(cm.lesson["groupesDirects"]).intersection(other.lesson["groupes"])
                         or set(other.lesson["groupesDirects"]).intersection(cm.lesson["groupes"]))):
                soft["s03_cm_first"] += 1
        return

    def teaching(p):
        return p.lesson["coursId"], p.lesson["enseignementId"]

    cm_members = [p for p in placed if p.lesson["type"] == "CM"]
    other_members = [p for p in placed if p.lesson["type"] != "CM"]
    for left, right in product(set(map(teaching, cm_members)), set(map(teaching, other_members))):
        if left[0] != right[0]:
            continue
        cm_dates = [p for p in cms if teaching(p) == left]
        other_dates = [p for p in others if teaching(p) == right]
        common = set()
        for cm, other in product((p for p in cm_members if teaching(p) == left),
                                 (p for p in other_members if teaching(p) == right)):
            common.update(g for g in cm.lesson["groupesDirects"] if g in other.lesson["groupes"])
            common.update(g for g in other.lesson["groupesDirects"] if g in cm.lesson["groupes"])
        for group in common:
            sides = [sorted(p.date for p in side if group in p.lesson["groupes"] + p.lesson["groupesDirects"])
                     for side in (cm_dates, other_dates)]
            soft["s03_cm_first"] += sum(b < a for a, b in zip(*sides))


def oracle(problem, assignments):
    """Retourne les décomptes bruts, le coût et les diagnostics attendus."""
    calendar = problem["calendrier"]
    weeks = range(1, calendar["semaines"] + 1)
    closed = {(day["semaine"], day["jour"]) for day in calendar.get("joursFermes", [])}
    slots = {s["id"]: s for s in problem["creneaux"]}
    rooms = {r["id"]: r for r in problem["salles"]}
    lessons = {l["id"]: l for l in problem["lecons"]}
    placed = [Meeting(lessons[a["lesson_id"]], slots[a["slot_id"]], rooms.get(a["room_id"]), 0)
              for a in assignments]
    dates = [p._replace(week=w) for w, p in product(weeks, placed)
             if w in p.lesson.get("semaines", weeks) and (w, p.slot["jour"]) not in closed]
    hard, soft = Counter(), Counter()
    resource_scores(problem, dates, weeks, hard, soft)
    course_scores(placed, dates, calendar.get("cmParRang", False), soft)
    rows, avoidable, preferred = [], 0, 0
    for p in placed:
        lesson, room = p.lesson, p.room
        limit, extra = local_terms(p, hard)
        active = [q for q in dates if q.lesson["id"] == lesson["id"]]
        for wish in problem["voeux"]:
            if wish["enseignantId"] not in lesson["enseignants"] or wish["creneauId"] not in p.occupied:
                continue
            repeats = sum(q.week in wish.get("semaines", weeks) for q in active)
            if wish["type"] == "INDISPONIBLE":
                hard["h10_unavailable"] += repeats > 0
            else:
                soft["s05_avoid" if wish["type"] == "EVITER" else "s06_preferred"] += repeats
        options = [Meeting(lesson, s, None, 0).occupied for s in slots.values()
                   if (lesson["regime"] is None or s["regime"] == lesson["regime"])
                   and (lesson["longueur"] == 1 or s["suivantId"] is not None)]
        preferred += max((sum(1 for wish, week in product(problem["voeux"], lesson.get("semaines", weeks))
                              if wish["type"] == "PREFERE" and wish["enseignantId"] in lesson["enseignants"]
                              and week in wish.get("semaines", weeks) and wish["creneauId"] in occupied)
                          for occupied in options), default=0)
        if room is None:
            continue
        capacity, headcount = room["capacite"], lesson["effectif"]
        soft["s07_remote_room"] += len(active) * lesson["distanciel"]
        soft["s08_room_size"] += len(active) * max(0, (capacity - headcount - 1) // 10)
        excess = headcount - capacity
        if excess <= 0:
            continue
        rows.append(dict(lesson_id=lesson["id"], slot_id=p.slot["id"], room_id=room["id"], excess=excess,
                         excess_pct=excess * 100 // max(1, capacity)))
        if headcount <= limit:
            unit_cost = sum(2 if place <= (extra + 2) // 3 else 6 if place <= (2 * extra + 2) // 3 else 18
                            for place in range(1, excess + 1))
            soft["s10_overcapacity"] += len(active) * unit_cost
        if not lesson["epinglee"]:
            for alternative in rooms.values():
                if (alternative["campusId"] != room["campusId"] or limits(alternative)[0] < headcount
                        or alternative["capacite"] < headcount
                        or lesson["typeSalleRequis"] not in (None, alternative["type"])
                        or any(e not in alternative["equipements"] for e in lesson["equipementsRequis"])):
                    continue
                if not any(q.room == alternative and q.date[:2] == a.date[:2] and overlaps(a, q)
                           for a, q in product(active, dates)):
                    avoidable += 1
                    break
    medium = sum((max(0, target["minutes"] - sum(p.duration for p in dates
                 if p.lesson["enseignementId"] == target["enseignementId"])) + 59) // 60
                 for target in problem.get("volumes", []))
    weights = (10, 20, 5, 5, 3, -1, 5, 1, 2, 1)
    cost = preferred + sum(weights[int(code[1:3]) - 1] * count for code, count in soft.items())
    return hard, soft, medium, preferred, sorted(rows, key=lambda row: row["lesson_id"]), avoidable, cost
