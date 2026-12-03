"""Joue des suites de 20 gestes, mesure la grille et écrit le JSONL local."""

import argparse
from collections import defaultdict
import json
from math import ceil
from pathlib import Path
from random import Random
from time import perf_counter_ns

from bench.generator import generate
from bench.kernel import solve
from bench.kernel.deplacements import NoyauDeplacements

from .gestes import Gestes, NOMBRE_GESTES, SCENARIOS, TYPES, ajouter_voeux_prives, calibration, specification
from .oracle import verifier_positions

ECHAUFFEMENTS = 30


def _ms(avant):
    return (perf_counter_ns() - avant) / 1_000_000


def _depart(instance, graine):
    record, solution = solve(instance, 30, 1, graine, "full", instance["planted"], stop_first=True)
    if record["status"] != "feasible" or solution is None:
        raise RuntimeError(f"Départ du noyau impossible pour {instance['instance_id']} : {record}")
    return solution


def _jouer(scenario, graine, profil, sorties, audit, hasard_oracle):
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
        for indice, nombre in enumerate(audit):
            type_geste = TYPES[indice % len(TYPES)]
            lecon, cible = premier if indice == 0 else gestes.tirer(type_geste)
            debut = perf_counter_ns()
            grille = noyau.grille(lecon)
            latence = _ms(debut)
            verdict = grille[cible]
            verifier_positions(instance, depart, placements, lecon, grille, nombre, hasard_oracle)
            accepte = noyau.deplacer(lecon, cible)
            if accepte != (verdict.couleur != "rouge"):
                raise AssertionError(f"Grille et validation divergent pour {lecon}, {cible}.")
            if accepte:
                placements[lecon] = cible
            creneau, salle = cible
            sorties.write(json.dumps(dict(
                schema_version="move_record.v1", graine=graine, scenario=scenario, instance=instance["instance_id"],
                geste=indice + 1, type_geste=type_geste, seance=lecon,
                position=dict(creneau=creneau, salle=salle), verdict=verdict.couleur, regles=verdict.regles,
                latence_ms=latence, positions_evaluees=len(grille), accepte=accepte,
                premiere_grille_ms=froid if indice == 0 else None, positions_verifiees=nombre,
            ), allow_nan=False) + "\n")
            yield latence, len(grille)


def main(argv=None):
    """Écrit une série par scénario et graine et rend le p95 chaud par scénario."""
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
    total = len(graines) * len(scenarios) * NOMBRE_GESTES
    quotient, reste = divmod(args.oracle, total)
    audit = iter(quotient + (i < reste) for i in range(total))
    mesures = defaultdict(list)
    hasard_oracle = Random(graines[0])
    with args.out.open("x", encoding="utf-8", newline="\n") as sorties:
        for scenario in scenarios:
            for graine in graines:
                mesures[scenario].extend(_jouer(scenario, graine, profil, sorties,
                                               (next(audit) for _ in range(NOMBRE_GESTES)), hasard_oracle))
    for scenario, valeurs in mesures.items():
        latences = sorted(latence for latence, _ in valeurs)
        print(json.dumps(dict(scenario=scenario, gestes=len(valeurs),
                              positions=sum(nombre for _, nombre in valeurs),
                              p95_ms=latences[ceil(0.95 * len(latences)) - 1])))
    print(json.dumps(dict(positions_verifiees=args.oracle, ecarts=0)))


if __name__ == "__main__":
    main()
