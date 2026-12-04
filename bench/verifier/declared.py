"""Décompte des quatre familles de contraintes déclarées."""

from collections import defaultdict
from itertools import combinations, product

from .facts import chronological

CODES = {"PLAGE": "d_plage", "PLAFOND": "d_plafond", "REPARTITION": "d_repartition", "ENSEMBLE": "d_ensemble"}


def placed(facts, ids):
    return [facts.placements[key] for key in dict.fromkeys(ids) if key in facts.placements]


def hit(report, constraint, count, values, *, inherited=None):
    report.add(CODES[constraint["famille"]], count, (p.id for p in values),
               constraint["niveau"], constraint.get("poids", 1), inherited=inherited)


def d_plage(facts, constraint, report):
    slots = set(constraint["creneaux"])
    if not slots:
        return
    rooms = set(constraint["salles"])
    values = (
        (p for p in facts.placements.values() if p.room is not None and p.room["id"] in rooms
         and not p.lesson["epinglee"])
        if rooms else placed(facts, constraint["lecons"])
    )
    for p in values:
        hit(report, constraint, len(slots.intersection(p.occupied)), [p])


def d_plafond(facts, constraint, report):
    for pack in constraint["paquets"]:
        groups = defaultdict(list)
        for p in placed(facts, pack["a"]):
            groups[p.day].append(p)
        for values in groups.values():
            limit = constraint["seuil"]
            if constraint["quoi"] == "SEANCES":
                hit(report, constraint, max(0, len(values) - limit), values)
            elif constraint["quoi"] == "HEURES":
                excess = sum(p.end - p.start for p in values) - limit * 60
                hit(report, constraint, max(0, (excess + 59) // 60), values)
            else:
                consecutive(values, constraint, report)


def consecutive(values, constraint, report):
    streak = []
    for p in sorted(values, key=chronological):
        if streak and p.start - streak[-1].end > 30:
            hit(report, constraint, max(0, len(streak) - constraint["seuil"]), streak)
            streak = []
        streak.append(p)
    hit(report, constraint, max(0, len(streak) - constraint["seuil"]), streak)


def d_repartition(facts, constraint, report):
    for pack in constraint["paquets"]:
        for left, right in combinations(placed(facts, pack["a"]), 2):
            if abs(left.day - right.day) < constraint["ecart"]:
                hit(report, constraint, 1, [left, right])


def en_meme_temps(constraint, left, right, report):
    for side, opposite in ((left, right), (right, left)):
        starts = {(p.day, p.start) for p in opposite}
        # Q39 : chaque libre placée en face sert une heure épinglée de ce côté, une libre par heure.
        heures_epinglees = {(p.day, p.start) for p in side if p.id in report.pinned}
        libres = [(q.day, q.start) for q in opposite if q.id not in report.pinned]
        libres_servent = len(set(libres)) == len(libres) and set(libres) <= heures_epinglees
        for p in side:
            if (p.day, p.start) not in starts:
                inherited = p.id in report.pinned and libres_servent
                hit(report, constraint, 1, [p], inherited=int(inherited))


def d_ensemble(facts, constraint, report):
    relation = constraint["relation"]
    for pack in constraint["paquets"]:
        left, right = placed(facts, pack["a"]), placed(facts, pack["b"])
        if relation == "EN_MEME_TEMPS":
            en_meme_temps(constraint, left, right, report)
            continue
        for a, b in product(left, right):
            if a.id != b.id and a.day == b.day and (
                relation == "JAMAIS_LE_MEME_JOUR" or 0 <= max(b.start - a.end, a.start - b.end) <= 30
            ):
                hit(report, constraint, 1, [a, b])


def evaluate(facts, report):
    """Applique les familles déclarées aux niveaux de leur schéma."""
    for constraint in facts.problem.get("contraintesDeclarees", []):
        globals()[CODES[constraint["famille"]]](facts, constraint, report)


def paquets_entiers(facts, pinned):
    """Vérifie que chaque paquet synchrone dur conserve toutes ses leçons libres ou aucune."""
    for constraint in facts.problem.get("contraintesDeclarees", []):
        if constraint["niveau"] != "DUR" or constraint.get("relation") != "EN_MEME_TEMPS":
            continue
        for pack in constraint["paquets"]:
            membres = set(pack["a"]) | set(pack["b"])
            libres = (membres & facts.lessons.keys()) - pinned
            places = libres & facts.placements.keys()
            if places and places != libres:
                return False
    return True
