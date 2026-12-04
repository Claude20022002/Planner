"""Instances courtes et énumération explicite de leurs affectations."""

from itertools import product

from bench.adapters.milp_model import profile_instance
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example


def cases():
    p, _ = example()
    p["lecons"] = p["lecons"][:1]
    p["creneaux"] = p["creneaux"][:2]
    p["salles"] = p["salles"][:1]
    p["voeux"] = [dict(type="PREFERE", enseignantId=1, creneauId=2)]
    yield p

    p, _ = example()
    p["creneaux"] = p["creneaux"][:3]
    p["salles"] = p["salles"][:1]
    p["lecons"][0].update(longueur=2, type="CM")
    p["lecons"][1]["longueur"] = 1
    p["creneaux"][2].update(debut=630, fin=690)
    yield p

    p, _ = example()
    p["creneaux"] = p["creneaux"][:3]
    p["salles"][1].update(campusId=2)
    p["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    p["lecons"][1].update(distanciel=True)
    yield p

    p, _ = example()
    p["creneaux"] = p["creneaux"][:3]
    p["salles"][1]["capacite"] = 50
    p["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    p["lecons"][1].update(epinglee=True, creneau={"id": 3}, salle={"id": 2})
    yield p

    p, _ = example()
    p["creneaux"] = p["creneaux"][:2]
    p["salles"] = p["salles"][:1]
    p["lecons"] = p["lecons"][:1]
    p["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    p["voeux"] = [dict(type="PREFERE", enseignantId=1, creneauId=2),
                  dict(type="INDISPONIBLE", enseignantId=1, creneauId=2)]
    yield p


def costs(problem, profile):
    """Énumère les solutions sans filtrer les choix avec le code de la matrice."""
    slots = [s["id"] for s in problem["creneaux"]]
    rooms = [r["id"] for r in problem["salles"]] + [None]
    ids = [lesson["id"] for lesson in problem["lecons"]]
    feasible = {}
    for choices in product(list(product(slots, rooms)), repeat=len(ids)):
        assignments = [assignment(lesson_id, *choice) for lesson_id, choice in zip(ids, choices)]
        instance, solution = documents(problem, assignments)
        checked = verify(profile_instance(instance, profile), solution)
        if checked["feasible"] and not checked["hard_total"]:
            feasible[choices] = checked["objective"]
    return feasible


def narrow_domains(matrix, domains):
    """Propage les bornes des lignes d'une matrice miniature."""
    while True:
        tightened = False
        for row, lower, upper in matrix.rows:
            bounds = {
                i: (min(c * domains[i][0], c * domains[i][1]),
                    max(c * domains[i][0], c * domains[i][1]))
                for i, c in row.items()
            }
            smallest = sum(value[0] for value in bounds.values())
            largest = sum(value[1] for value in bounds.values())
            if lower is not None and largest < lower or upper is not None and smallest > upper:
                return False
            for i, c in row.items():
                left, right = domains[i]
                minimum = None if lower is None else lower - largest + bounds[i][1]
                maximum = None if upper is None else upper - smallest + bounds[i][0]
                if c < 0:
                    minimum, maximum, c = (None if maximum is None else -maximum,
                                           None if minimum is None else -minimum, -c)
                if minimum is not None:
                    left = max(left, -(-minimum // c))
                if maximum is not None:
                    right = min(right, maximum // c)
                if left > right:
                    return False
                if (left, right) != domains[i]:
                    domains[i] = left, right
                    tightened = True
        if not tightened:
            return True


def fixed_cost(matrix, placements):
    """Cherche le coût exact de la matrice après fixation des affectations."""
    domains = [(0, upper) for upper in matrix.variables]
    for i, choice in matrix.choices.items():
        value = int(placements[choice.lesson] == (choice.slot, choice.room))
        domains[i] = value, value
    best = None

    def search(values):
        nonlocal best
        if not narrow_domains(matrix, values):
            return
        lower = matrix.offset + sum(min(c * values[i][0], c * values[i][1]) for i, c in matrix.cost.items())
        if best is not None and lower >= best:
            return
        remaining = next((i for i, (lo, hi) in enumerate(values) if lo < hi), None)
        if remaining is None:
            best = lower
            return
        lo, hi = values[remaining]
        for option in range(lo, hi + 1):
            branch = values.copy()
            branch[remaining] = option, option
            search(branch)

    search(domains)
    return best
