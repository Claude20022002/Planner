"""Compare les verdicts locaux au recalcul indépendant sur des positions tirées."""

from bench.verifier import verify

from bench.kernel.deplacements import Verdict


def solution_avec(depart, placements):
    """Recompose le format du vérificateur à partir des placements courants."""
    solution = {cle: valeur for cle, valeur in depart.items() if cle not in ("overcapacity", "assignments")}
    return dict(solution, assignments=[dict(lesson_id=l, slot_id=c, room_id=s) for l, (c, s) in placements.items()])


def verdict_oracle(avant, apres):
    """Interprète la hausse de chaque compteur et la perte de vœux préférés."""
    def aggravees(niveau):
        return {code for code, valeur in apres[niveau].items()
                if (valeur < avant[niveau][code] if code == "s06_preferred" else valeur > avant[niveau][code])}

    dures = aggravees("hard")
    regles = tuple(sorted(dures | aggravees("medium") | aggravees("soft")))
    return Verdict("rouge" if dures else "orange" if regles else "vert", regles)


def verifier_positions(instance, depart, placements, lecon, grille, nombre, hasard):
    """Vérifie couleur et liste exacte des règles sur le tirage uniforme."""
    if nombre == 0:
        return
    avant = verify(instance, solution_avec(depart, placements))
    if not avant["feasible"]:
        raise AssertionError("Le planning courant a perdu sa faisabilité.")
    for position in hasard.sample(tuple(grille), nombre):
        apres = verify(instance, solution_avec(depart, placements | {lecon: position}))
        attendu = verdict_oracle(avant, apres)
        if grille[position] != attendu:
            raise AssertionError(f"{instance['instance_id']}, séance {lecon}, position {position} : "
                                 f"noyau {grille[position]}, vérificateur {attendu}.")
