"""Marge de capacité (contrat v1.2, § 3.6) : bornes d'une salle, coût d'un dépassement, liste des dépassements d'une solution.

Sert aux adaptateurs et au noyau. Le vérificateur n'importe pas ce module : il est écrit d'après le contrat seul.
"""
from __future__ import annotations

SLOPES = (2, 6, 18)


def bounds(room: dict) -> tuple[int, int, int]:
    """(limite, a, b) : effectif maximal admis, fins du premier et du deuxième tiers de la marge."""
    seats, tolerance, cap = room["capacite"], room.get("tolerance") or {}, room.get("hard_cap")
    given = [seats * tolerance["relative_pct"] // 100] if tolerance.get("relative_pct") is not None else []
    given += [tolerance["places"]] if tolerance.get("places") is not None else []
    slack = min(given, default=0)
    limit = seats + slack
    return (limit if cap is None else min(limit, cap)), -(-slack // 3), -(-2 * slack // 3)


def cost(excess: int, a: int, b: int) -> int:
    return SLOPES[0] * min(excess, a) + SLOPES[1] * max(0, min(excess, b) - a) + SLOPES[2] * max(0, excess - b)


def overcapacity(problem: dict, assignments: list[dict]) -> list[dict]:
    """Une ligne par leçon placée dans une salle plus petite que son effectif."""
    rooms, lessons = {r["id"]: r for r in problem["salles"]}, {x["id"]: x for x in problem["lecons"]}
    lines = []
    for item in assignments:
        room = rooms.get(item["room_id"])
        if room is None or item["slot_id"] is None:
            continue
        excess = lessons[item["lesson_id"]]["effectif"] - room["capacite"]
        if excess > 0:
            lines.append({"lesson_id": item["lesson_id"], "slot_id": item["slot_id"], "room_id": item["room_id"], "excess": excess,
                          "excess_pct": 100 * excess // max(1, room["capacite"])})
    return lines
