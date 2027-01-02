"""Joue des suites de 20 gestes, mesure la grille et écrit le JSONL local."""

import argparse
from collections import Counter, defaultdict
import json
from math import ceil
from pathlib import Path
from random import Random
from time import perf_counter_ns

from bench.generator import generate
from bench.kernel import solve
from bench.kernel.deplacements import NoyauDeplacements

from .gestes import Gestes, NOMBRE_GESTES, SCENARIOS, TYPES, ajouter_voeux_prives, calibration, specification
from .oracle import COULEURS, OracleStratifie

ECHAUFFEMENTS = 30


def _ms(avant):
    return (perf_counter_ns() - avant) / 1_000_000


def _depart(instance, graine):
    record, solution = solve(instance, 30, 1, graine, "full", instance["planted"], stop_first=True)
    if record["status"] != "feasible" or solution is None:
        raise RuntimeError(f"Départ du noyau impossible pour {instance['instance_id']} : {record}")
    return solution


def _grille_mesuree(noyau, lecon):
    debut = perf_counter_ns()
    grille = noyau.grille(lecon)
    return grille, _ms(debut)


def _geste_non_rouge(noyau, gestes):
    for lecon in gestes.ordre_mobile():
        grille, latence = _grille_mesuree(noyau, lecon)
        cible = gestes.cible_non_rouge(lecon, grille)
        if cible is not None:
            return lecon, cible, grille, latence
    raise ValueError("Aucune nouvelle position verte ou orange pour les séances mobiles.")


def _jouer(scenario, graine, profil, oracle, premier_indice):
    instance = generate(specification(scenario, profil), seed=graine)
    if scenario.startswith("private-"):
        instance = ajouter_voeux_prives(instance, graine)
    depart = _depart(instance, graine)
    placements = {a["lesson_id"]: (a["slot_id"], a["room_id"]) for a in depart["assignments"]}
    noyau = NoyauDeplacements(instance, depart)
    gestes = Gestes(instance, placements, noyau.positions, Random(graine))
    premier = gestes.tirer(TYPES[0])
    debut = perf_counter_ns()
    with noyau:
        noyau.grille(premier[0])
        froid = _ms(debut)
        for _ in range(ECHAUFFEMENTS):
            noyau.grille(premier[0])
        for indice in range(NOMBRE_GESTES):
            type_geste = TYPES[indice % len(TYPES)]
            if type_geste == "non_rouge":
                lecon, cible, grille, latence = _geste_non_rouge(noyau, gestes)
            else:
                lecon, cible = premier if indice == 0 else gestes.tirer(type_geste)
                grille, latence = _grille_mesuree(noyau, lecon)
            verdict = grille[cible]
            oracle.relever(premier_indice + indice, instance, depart, placements, lecon, grille)
            accepte = noyau.deplacer(lecon, cible)
            if accepte != (verdict.couleur != "rouge"):
                raise AssertionError(f"Grille et validation divergent pour {lecon}, {cible}.")
            if accepte:
                placements[lecon] = cible
            creneau, salle = cible
            yield dict(
                schema_version="move_record.v1", graine=graine, scenario=scenario, instance=instance["instance_id"],
                geste=indice + 1, type_geste=type_geste, seance=lecon,
                position=dict(creneau=creneau, salle=salle), verdict=verdict.couleur, regles=verdict.regles,
                latence_ms=latence, positions_evaluees=len(grille), accepte=accepte,
                premiere_grille_ms=froid if indice == 0 else None,
            )


def _bilan(lignes):
    latences = sorted(ligne["latence_ms"] for ligne in lignes)
    return dict(gestes=len(lignes), acceptes=sum(ligne["accepte"] for ligne in lignes),
                positions=sum(ligne["positions_evaluees"] for ligne in lignes),
                p95_ms=latences[ceil(0.95 * len(latences)) - 1])


def main(argv=None):
    """Écrit les séries et rend les acceptations et p95 chauds par scénario et type."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profil-prive", type=Path, help="Profil private_higher_ed.v1 préparé.")
    parser.add_argument("--scenario", choices=SCENARIOS, action="append", help="Sélection répétable, tous par défaut.")
    parser.add_argument("--graine", type=int, action="append", required=True, help="Graine de calibration répétable.")
    parser.add_argument("--oracle", type=int, default=0, help="Nombre total de positions à confronter au vérificateur.")
    parser.add_argument("--out", type=Path, required=True, help="Fichier JSONL à créer.")
    args = parser.parse_args(argv)
    scenarios = tuple(dict.fromkeys(args.scenario or SCENARIOS))
    try:
        graines = tuple(dict.fromkeys(calibration(graine) for graine in args.graine))
    except ValueError as erreur:
        parser.error(str(erreur))
    if args.oracle < 0:
        parser.error("Le nombre de positions à tirer doit être positif ou nul.")
    if any(s.startswith("private-") for s in scenarios) and args.profil_prive is None:
        parser.error("--profil-prive est requis pour les scénarios du supérieur privé.")
    profil = json.loads(args.profil_prive.read_text(encoding="utf-8")) if args.profil_prive else None
    oracle = OracleStratifie(args.oracle, Random(graines[0]))
    lignes = []
    mesures, par_type = defaultdict(list), defaultdict(list)
    with args.out.open("x", encoding="utf-8", newline="\n") as sorties:
        for scenario in scenarios:
            for graine in graines:
                lignes.extend(_jouer(scenario, graine, profil, oracle, len(lignes)))
        audits = oracle.verifier()
        total_par_couleur = Counter(dict.fromkeys(COULEURS, 0))
        for indice, ligne in enumerate(lignes):
            couleurs = dict.fromkeys(COULEURS, 0) | audits.get(indice, {})
            total_par_couleur.update(couleurs)
            ligne.update(positions_verifiees=sum(couleurs.values()), oracle_par_couleur=couleurs)
            sorties.write(json.dumps(ligne, allow_nan=False) + "\n")
            mesures[ligne["scenario"]].append(ligne)
            par_type[ligne["type_geste"]].append(ligne)
    for scenario, valeurs in mesures.items():
        print(json.dumps(dict(scenario=scenario, **_bilan(valeurs), par_type={
            type_geste: _bilan([ligne for ligne in valeurs if ligne["type_geste"] == type_geste])
            for type_geste in TYPES
        })))
    for type_geste, valeurs in par_type.items():
        print(json.dumps(dict(type_geste=type_geste, **_bilan(valeurs))))
    print(json.dumps(dict(positions_verifiees=sum(total_par_couleur.values()), ecarts=0,
                          oracle_par_couleur=total_par_couleur, positions_disponibles=oracle.disponibles)))


if __name__ == "__main__":
    main()
