"""Calcule la capacité dure, la pénalité et les diagnostics de dépassement."""

def capacity_limit(room):
    margin = room.get("tolerance", {})
    allowances = []
    if "relative_pct" in margin:
        allowances.append(room["capacite"] * margin["relative_pct"] // 100)
    if "places" in margin:
        allowances.append(margin["places"])
    maximum = min(allowances, default=0)
    limit = room["capacite"] + maximum
    if room.get("hard_cap") is not None:
        limit = min(limit, room["hard_cap"])
    return maximum, limit


def excess_cost(excess, maximum):
    first = (maximum + 2) // 3
    second = (2 * maximum + 2) // 3
    return (2 * min(excess, first)
            + 6 * max(0, min(excess, second) - first)
            + 18 * max(0, excess - second))


def excess_percentage(excess, capacity):
    return 100 * excess // max(1, capacity)


def has_alternative(facts, placement, meetings=None):
    lesson = placement.lesson
    required_type = lesson["typeSalleRequis"]
    equipment = set(lesson["equipementsRequis"])
    for room in facts.rooms.values():
        if (room["campusId"] != placement.room["campusId"]
                or room["capacite"] < lesson["effectif"]
                or capacity_limit(room)[1] < lesson["effectif"]
                or required_type is not None and room["type"] != required_type
                or not equipment.issubset(room["equipements"])):
            continue
        occupied = facts.by_room.get((room["id"], placement.day), ())
        if not any(placement.start < other.end and other.start < placement.end
                   and (meetings is None or not meetings[placement.id].isdisjoint(meetings[other.id]))
                   for other in occupied):
            return True
    return False


def evaluate(facts, report, meetings=None):
    """Évalue toutes les leçons en salle et retourne les diagnostics hors score."""
    rows = []
    avoidable = 0
    for placement in facts.placements.values():
        if placement.room is None:
            continue
        maximum, limit = capacity_limit(placement.room)
        capacity = placement.room["capacite"]
        effectif = placement.lesson["effectif"]
        if effectif <= capacity:
            continue
        excess = effectif - capacity
        if effectif <= limit:
            repeats = 1 if meetings is None else len(meetings[placement.id])
            report.add("s10_overcapacity", repeats * excess_cost(excess, maximum), [placement.id], "SOUPLE")
        rows.append(dict(lesson_id=placement.id, slot_id=placement.slot["id"],
                         room_id=placement.room["id"], excess=excess, excess_pct=excess_percentage(excess, capacity)))
        if not placement.lesson["epinglee"] and has_alternative(facts, placement, meetings):
            avoidable += 1
    return sorted(rows, key=lambda row: row["lesson_id"]), avoidable
