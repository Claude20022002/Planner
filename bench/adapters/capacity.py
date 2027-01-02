"""Coefficients de capacité communs aux formulations CP-SAT et MILP."""


def room_terms(room):
    """Prépare la limite et les deux seuils une fois par salle."""
    capacity = room["capacite"]
    tolerance = room.get("tolerance", {})
    percent = tolerance.get("relative_pct")
    seats = tolerance.get("places")
    maximum = capacity * percent // 100 if percent is not None else seats or 0
    if seats is not None:
        maximum = min(maximum, seats)
    hard_cap = room.get("hard_cap")
    limit = capacity + maximum
    if hard_cap is not None:
        limit = min(limit, hard_cap)
    return limit, -(-maximum // 3), -(-(2 * maximum) // 3)


def overcapacity_cost(headcount, room, thresholds):
    excess = headcount - room["capacite"]
    if excess <= 0:
        return 0
    first, second = thresholds
    # À chaque seuil franchi, le coût marginal augmente.
    return 2 * excess + 4 * max(0, excess - first) + 12 * max(0, excess - second)


def room_cost(lesson, room, weights, terms):
    """Coût d'un choix de salle déjà admissible."""
    if room is None:
        return 0
    headcount = lesson["effectif"]
    size = max(0, (room["capacite"] - headcount - 1) // 10)
    return (weights["s07_remote_room"] * lesson["distanciel"] + weights["s08_room_size"] * size
            + overcapacity_cost(headcount, room, terms[room["id"]][1:]))
