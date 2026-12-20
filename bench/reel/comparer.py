"""Calcule les critères MOT-14 d’un planning hebdomadaire."""

import argparse
from collections import Counter, defaultdict
from itertools import combinations, groupby, pairwise
from pathlib import Path

from bench.adapters.records import canonical
from bench.reel.charger import charger_semaine
from bench.reel.surveillances import verifier_semaine
from bench.verifier.capacity import capacity_limit
from bench.verifier.facts import Facts, chronological, feuilles_de, situe
from bench.verifier.inputs import parse


def minutes_union(plages):
    """Compte une minute au plus une fois, y compris entre régimes superposés."""
    total = fin = 0
    for debut, borne in sorted(plages):
        total += max(0, borne - max(debut, fin))
        fin = max(fin, borne)
    return total


def groupes(faits):
    """Compte les leçons par feuille, les faux conflits et les samedis par classe."""
    feuilles = set().union(*(feuilles_de(lecon) for lecon in faits.lessons.values()))
    racines = {identifiant: set(lecon["groupes"]) - feuilles
               for identifiant, lecon in faits.lessons.items()}
    sous_groupes = set().union(*(feuilles_de(lecon) for identifiant, lecon in faits.lessons.items()
                                if racines[identifiant] and len(feuilles_de(lecon)) == 1))
    inscrites, placees, samedis = Counter(), Counter(), Counter()
    for identifiant, lecon in faits.lessons.items():
        membres = feuilles_de(lecon)
        inscrites.update(membres)
        if identifiant in faits.placements:
            placees.update(membres)
            if faits.placements[identifiant].day == 6:
                classes_sans_sous_groupe = (membres & set(lecon["groupesDirects"])) - sous_groupes
                samedis.update(racines[identifiant] | classes_sans_sous_groupe)

    faux = 0
    par_jour = groupby(sorted(faits.placements.values(), key=lambda p: p.day), key=lambda p: p.day)
    for _, placements in par_jour:
        for a, b in combinations(placements, 2):
            if (a.start < b.end and b.start < a.end and racines[a.id] & racines[b.id]
                    and a.leaves and b.leaves and a.leaves.isdisjoint(b.leaves)):
                faux += 1
    return faux, {str(f): [placees[f], n] for f, n in inscrites.items()}, {str(k): v for k, v in samedis.items()}


def volumes(faits):
    """Compare les minutes réelles placées aux minutes dues, par identifiant de module."""
    durees, enseignements = {}, defaultdict(Counter)
    for creneau in faits.slots.values():
        duree = creneau["fin"] - creneau["debut"]
        for regime in (None, creneau["regime"]):
            durees[regime] = min(durees.get(regime, duree), duree)
    attendues = {v["enseignementId"]: v["minutes"] for v in faits.problem.get("volumes", [])}
    for identifiant, lecon in faits.lessons.items():
        enseignement, module = lecon["enseignementId"], lecon["coursId"]
        enseignements[enseignement][module] += durees.get(lecon["regime"], durees.get(None, 0)) * lecon["longueur"]

    dues, placees = Counter(), Counter()
    for enseignement, repartition in enseignements.items():
        if enseignement in attendues and len(repartition) == 1:
            dues[next(iter(repartition))] += attendues[enseignement]
        else:
            dues.update(repartition)
    for p in faits.placements.values():
        placees[p.lesson["coursId"]] += p.end - p.start
    return {str(k): {"dues": dues[k], "placees": placees[k], "ecart": dues[k] - placees[k]}
            for k in dues.keys() | placees.keys() if k is not None}


def salles(faits):
    """Mesure les créneaux occupés, les capacités et les changements de campus."""
    grille = defaultdict(list)
    for creneau in faits.slots.values():
        grille[creneau["jour"]].append((creneau["debut"], creneau["fin"]))
    minutes_disponibles = sum(map(minutes_union, grille.values())) * len(faits.rooms)
    minutes_occupees = sum(minutes_union((p.start, p.end) for p in lecons) for lecons in faits.by_room.values())
    avec_salle = [p for p in faits.placements.values() if p.room is not None]
    au_dela = sum(p.lesson["effectif"] > p.room["capacite"] for p in avec_salle)
    au_dela_limite = sum(p.lesson["effectif"] > capacity_limit(p.room)[1] for p in avec_salle)
    changements = 0
    for lecons in faits.by_group.values():
        situees = sorted((p for p in lecons if situe(p) and p.room["campusId"] is not None), key=chronological)
        changements += sum(a.room["campusId"] != b.room["campusId"] for a, b in pairwise(situees))
    return dict(avec_salle=len(avec_salle), sans_salle=len(faits.placements) - len(avec_salle),
                depassements_capacite=au_dela, depassements_limite=au_dela_limite,
                occupation=[minutes_occupees, minutes_disponibles], changements_campus=changements)


def trous(faits):
    """Mesure les minutes entre les intervalles de cours de chaque feuille et jour."""
    par_feuille = defaultdict(dict)
    for (feuille, jour), lecons in faits.by_group.items():
        plages = [(p.start, p.end) for p in lecons]
        amplitude = max(fin for _, fin in plages) - min(debut for debut, _ in plages)
        par_feuille[str(feuille)][str(jour)] = amplitude - minutes_union(plages)
    return dict(par_feuille)


def comparer(instance, solution, *, annonce_faisable=False, t_premier=None, t_meilleur=None):
    """Produit des compteurs et identifiants, sans transférer les libellés ou la réponse brute."""
    rapport = verifier_semaine(instance, solution)
    faits = Facts(*parse(instance, solution), solution["assignments"])
    faux, par_feuille, samedis = groupes(faits)
    return dict(faisable=rapport["feasible"], partiel=rapport["partial"],
                non_fiable=bool(annonce_faisable and not rapport["feasible"]),
                fautes_dures=rapport["hard"], fautes_heritees=rapport["inherited_violations"],
                fautes_souples=rapport["soft"], penalites_moyennes=rapport["medium"],
                conflits_groupes_disjoints=faux,
                seances_placees=dict(total=[len(faits.placements), len(faits.lessons)], feuilles=par_feuille),
                volumes=volumes(faits), trous=trous(faits), samedis=samedis, salles=salles(faits),
                temps=dict(premier_complet=t_premier, meilleur=t_meilleur))


def main(argv=None):
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument("instance", type=Path)
    analyseur.add_argument("solution", type=Path)
    args = analyseur.parse_args(argv)
    print(canonical(comparer(*charger_semaine(args.instance, args.solution))))


if __name__ == "__main__":
    main()
