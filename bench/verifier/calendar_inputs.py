"""Validation des champs facultatifs ajoutés par le contrat v1.3."""

from .inputs import InputError, integer, natural, records


def validate(problem, lessons):
    """Refuse tout calendrier dont les dates ou les masques sont incohérents."""
    calendar = problem["calendrier"]
    if (not isinstance(calendar, dict) or calendar.keys() - {"semaines", "joursFermes", "cmParRang"}
            or not integer(calendar.get("semaines")) or not 1 <= calendar["semaines"] <= 62
            or type(calendar.get("cmParRang", False)) is not bool):
        raise InputError("Calendrier invalide : 1 à 62 semaines et cmParRang booléen attendus.")
    if "contraintesDeclarees" in problem:
        raise InputError("Le calendrier v1.3 refuse les contraintes déclarées.")
    weeks = set(range(1, calendar["semaines"] + 1))
    closed = set()
    for row in records({"joursFermes": calendar.get("joursFermes", [])}, "joursFermes"):
        week, day = row.get("semaine"), row.get("jour")
        if (row.keys() != {"semaine", "jour"} or not integer(week) or week not in weeks
                or not integer(day) or not 1 <= day <= 6 or (week, day) in closed):
            raise InputError("Jour fermé hors calendrier ou dupliqué.")
        closed.add((week, day))

    def mask(value, available, context):
        if (not isinstance(value, list) or not value
                or any(not integer(week) or week not in available for week in value)
                or len(set(value)) != len(value)):
            raise InputError(f"Masque de semaines invalide dans {context}.")
        return set(value)

    for lesson in lessons.values():
        active = mask(lesson["semaines"], weeks, lesson["id"]) if "semaines" in lesson else weeks
        by_leaf = lesson.get("semainesParFeuille", {})
        leaves = {str(leaf) for leaf in (lesson["feuilles"] or lesson["groupesDirects"])}
        if not isinstance(by_leaf, dict) or by_leaf.keys() - leaves:
            raise InputError(f"Feuille inconnue ou masque invalide dans {lesson['id']}.")
        for leaf, value in by_leaf.items():
            mask(value, active, f"{lesson['id']}/{leaf}")
    for wish in problem["voeux"]:
        if "semaines" in wish:
            mask(wish["semaines"], weeks, "voeux")
    teachings = set()
    for row in records({"volumes": problem.get("volumes", [])}, "volumes"):
        teaching = row.get("enseignementId")
        if (row.keys() != {"enseignementId", "minutes"} or not integer(teaching)
                or not natural(row.get("minutes")) or teaching in teachings):
            raise InputError("Volume invalide ou enseignement dupliqué.")
        teachings.add(teaching)
