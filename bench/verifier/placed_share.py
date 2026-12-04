"""Compte les minutes nominales placées et compare les parts exactement."""

from collections import defaultdict

from .facts import feuilles_de


def parts_placees(faits):
    """Retourne les parts totale et minimale par feuille, en minutes non réduites."""
    if not faits.slots:
        return dict(total=[0, 0], worst_leaf=[0, 0])
    durees = {}
    for creneau in faits.slots.values():
        simple = creneau["fin"] - creneau["debut"]
        double = creneau["finAvecSuivant"]
        for regime in {None, creneau["regime"]}:
            _garder_minimum(durees, (regime, 1), simple)
            if double is not None:
                _garder_minimum(durees, (regime, 2), double - creneau["debut"])
    minimum_grille = durees[None, 1]
    total = [0, 0]
    par_feuille = defaultdict(lambda: [0, 0])
    for identifiant, lecon in faits.lessons.items():
        longueur = lecon["longueur"]
        minutes = durees.get((lecon["regime"], longueur), longueur * minimum_grille)
        placees = minutes if identifiant in faits.placements else 0
        total[0] += placees
        total[1] += minutes
        for feuille in feuilles_de(lecon):
            part = par_feuille[feuille]
            part[0] += placees
            part[1] += minutes
    pire = None
    for feuille in sorted(par_feuille, key=lambda identifiant: (type(identifiant).__name__, identifiant)):
        part = par_feuille[feuille]
        if pire is None or comparer_fractions(part, pire) < 0:
            pire = part
    return dict(total=total, worst_leaf=pire if pire is not None else total.copy())


def _garder_minimum(durees, cle, minutes):
    durees[cle] = min(durees.get(cle, minutes), minutes)


def comparer_fractions(a, b):
    """Compare deux parts aux dénominateurs positifs par produits croisés."""
    gauche = a[0] * b[1]
    droite = b[0] * a[1]
    return (gauche > droite) - (gauche < droite)
