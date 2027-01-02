"""Recalcule les violations et l'objectif à partir du contrat MOT-14."""

from . import calendar, capacity, declared, hard, soft
from .calendar_inputs import validate as validate_calendar
from .facts import Facts, Report
from .inputs import InputError, WEIGHTS, parse
from .placed_share import comparer_fractions, parts_placees

HARD_CODES = (
    "c01_unassigned_slot", "c02_unknown_reference", "h01_room_clash", "h02_teacher_clash",
    "h03_group_clash", "h04_capacity", "h05_room_type", "h06_equipment", "h07_room_required",
    "h08_regime", "h09_two_slots", "h10_unavailable", "h11_daily_minutes", "h12_travel",
)
DECLARED_CODES = tuple(declared.CODES.values())


def verify(instance, solution, *, conflits_enseignants=None):
    """Retourne les compteurs bruts, les détails bornés et le coût décalé."""
    try:
        problem, slots, rooms, lessons = parse(instance, solution)
        dated = "calendrier" in problem
        if dated:
            validate_calendar(problem, lessons)
    except (AttributeError, KeyError, TypeError) as error:
        raise InputError(f"Structure d’entrée invalide : {error}.") from error
    facts = Facts(problem, slots, rooms, lessons, solution["assignments"])
    pinned = {key for key, lesson in lessons.items() if lesson["epinglee"]}
    medium_codes = DECLARED_CODES + (("m01_missing",) if dated else ())
    report = Report(HARD_CODES + DECLARED_CODES, medium_codes,
                    tuple(WEIGHTS) + ("s10_overcapacity",) + DECLARED_CODES, pinned)
    if dated:
        preferred, unplaced_preferred, overcapacity, avoidable = calendar.evaluate(facts, report)
    else:
        for code in HARD_CODES:
            regle = (conflits_enseignants if code == "h02_teacher_clash" and conflits_enseignants is not None
                     else getattr(hard, code))
            regle(facts, report)
        for code in WEIGHTS:
            getattr(soft, code)(facts, report)
        overcapacity, avoidable = capacity.evaluate(facts, report)
        declared.evaluate(facts, report)
        preferred, unplaced_preferred = soft.preferred_bounds(facts)
    mismatch = "overcapacity" in solution and overcapacity != sorted(
        solution["overcapacity"], key=lambda row: row["lesson_id"]
    )
    hard_counts = report.levels["DUR"]
    medium_counts = report.levels["MOYEN"]
    soft_counts = report.levels["SOUPLE"]
    n_unplaced = hard_counts[HARD_CODES[0]]
    unknown_references = hard_counts[HARD_CODES[1]]
    complete = not (n_unplaced or unknown_references)
    hard_total = sum(hard_counts.values())
    weights = problem.get("poidsDesRegles", {})
    objective = report.soft_declared_cost + soft_counts["s10_overcapacity"]
    for code, (name, default) in WEIGHTS.items():
        raw = preferred - soft_counts[code] if code == "s06_preferred" else soft_counts[code]
        objective += weights.get(name, default) * raw
    new_hard = hard_total - n_unplaced - unknown_references - sum(report.inherited.values())
    valid_placed = not (unknown_references or new_hard or mismatch)
    feasible = complete and valid_placed
    partial = bool(n_unplaced and valid_placed and pinned <= facts.placements.keys()
                   and declared.paquets_entiers(facts, pinned))
    result = dict(
        feasible=feasible, complete=complete, hard=hard_counts, medium=medium_counts, soft=soft_counts,
        hard_total=hard_total, medium_total=sum(medium_counts.values()),
        status="feasible" if feasible else "unknown", partial=partial, n_unplaced=n_unplaced,
        inherited_violations=dict(report.inherited), placed_share=parts_placees(facts),
        objective=objective if feasible else None, preferred_max=preferred,
        overcapacity=overcapacity, avoidable=avoidable, overcapacity_mismatch=mismatch,
        details={code: sorted(ids) for code, ids in sorted(report.details.items())},
    )
    if partial:
        preference_weight, default = WEIGHTS["s06_preferred"]
        result["objective_placed"] = objective - weights.get(preference_weight, default) * unplaced_preferred
    return result


def compare_partials(a, b):
    """Compare deux couples (instance, solution) partiels. Rend 1 si a gagne, -1 si b gagne, 0 à égalité."""
    rapport_a, rapport_b = verify(*a), verify(*b)
    if not (rapport_a["partial"] and rapport_b["partial"]):
        raise InputError("La comparaison exige deux plannings partiels valides.")
    parts_a, parts_b = rapport_a["placed_share"], rapport_b["placed_share"]
    if not (parts_a["total"][1] and parts_b["total"][1]):
        raise InputError("La comparaison exige des grilles dont les leçons ont une durée nominale.")
    for cle in ("worst_leaf", "total"):
        ordre = comparer_fractions(parts_a[cle], parts_b[cle])
        if ordre:
            return ordre
    cout_a, cout_b = rapport_a["objective_placed"], rapport_b["objective_placed"]
    return (cout_b > cout_a) - (cout_b < cout_a)


__all__ = ["InputError", "compare_partials", "verify"]
