"""Recalcule les violations et l'objectif à partir du contrat MOT-14."""

from . import calendar, capacity, declared, hard, soft
from .calendar_inputs import validate as validate_calendar
from .facts import Facts, Report
from .inputs import InputError, WEIGHTS, parse

HARD_CODES = (
    "c01_unassigned_slot", "c02_unknown_reference", "h01_room_clash", "h02_teacher_clash",
    "h03_group_clash", "h04_capacity", "h05_room_type", "h06_equipment", "h07_room_required",
    "h08_regime", "h09_two_slots", "h10_unavailable", "h11_daily_minutes", "h12_travel",
)
DECLARED_CODES = tuple(declared.CODES.values())


def verify(instance, solution):
    """Retourne les compteurs bruts, les détails bornés et le coût décalé."""
    try:
        problem, slots, rooms, lessons = parse(instance, solution)
        dated = "calendrier" in problem
        if dated:
            validate_calendar(problem, lessons)
    except (AttributeError, KeyError, TypeError) as error:
        raise InputError(f"Structure d’entrée invalide : {error}.") from error
    facts = Facts(problem, slots, rooms, lessons, solution["assignments"])
    medium_codes = DECLARED_CODES + (("m01_missing",) if dated else ())
    report = Report(HARD_CODES + DECLARED_CODES, medium_codes,
                    tuple(WEIGHTS) + ("s10_overcapacity",) + DECLARED_CODES)
    if dated:
        preferred, overcapacity, avoidable = calendar.evaluate(facts, report)
    else:
        for code in HARD_CODES:
            getattr(hard, code)(facts, report)
        for code in WEIGHTS:
            getattr(soft, code)(facts, report)
        overcapacity, avoidable = capacity.evaluate(facts, report)
        declared.evaluate(facts, report)
        preferred = soft.preferred_max(facts)
    mismatch = "overcapacity" in solution and overcapacity != sorted(
        solution["overcapacity"], key=lambda row: row["lesson_id"]
    )
    hard_counts = report.levels["DUR"]
    medium_counts = report.levels["MOYEN"]
    soft_counts = report.levels["SOUPLE"]
    complete = not (hard_counts[HARD_CODES[0]] or hard_counts[HARD_CODES[1]])
    hard_total = sum(hard_counts.values())
    weights = problem.get("poidsDesRegles", {})
    objective = report.soft_declared_cost + soft_counts["s10_overcapacity"]
    for code, (name, default) in WEIGHTS.items():
        raw = preferred - soft_counts[code] if code == "s06_preferred" else soft_counts[code]
        objective += weights.get(name, default) * raw
    feasible = complete and hard_total == 0 and not mismatch
    return dict(
        feasible=feasible, complete=complete, hard=hard_counts, medium=medium_counts, soft=soft_counts,
        hard_total=hard_total, medium_total=sum(medium_counts.values()),
        objective=objective if feasible else None, preferred_max=preferred,
        overcapacity=overcapacity, avoidable=avoidable, overcapacity_mismatch=mismatch,
        details={code: sorted(ids) for code, ids in sorted(report.details.items())},
    )


__all__ = ["InputError", "verify"]
