"""Mesure deux moteurs du service sur les mêmes semaines au budget E6."""

import argparse
import os
from pathlib import Path
import re
import subprocess

from bench.adapters.planner_noyau import IMAGE_E6, MOTEURS, solve
from bench.adapters.records import canonical, validate_record, write_json
from bench.adapters.timefold.service import image_digest
from bench.reel.agreger import agreger
from bench.reel.charger import charger_semaine
from bench.reel.comparer import comparer
from bench.runner.e6 import anomalie

SEMAINES = tuple(range(1, 19))
REPETITIONS = (1, 2, 3)
BUDGET = 60
PROFIL = "full"


def charger(dossier, numeros=SEMAINES):
    """Valide la campagne entière avant la création d’un résultat ou d’un conteneur."""
    attendus = {f"instance-w{numero:02}.json" for numero in numeros}
    if {chemin.name for chemin in dossier.glob("instance-w*.json")} != attendus:
        raise ValueError("Le dossier ne contient pas exactement les instances hebdomadaires attendues.")
    semaines = []
    for n in numeros:
        reference = dossier / f"reference-w{n:02}.json"
        semaines.append((n, *charger_semaine(dossier / f"instance-w{n:02}.json", reference if reference.exists() else None)))
    return semaines


def ecrire(sortie, objet):
    sortie.write(canonical(objet) + "\n")
    sortie.flush()


def executer(semaines, destination, image):
    """Consigne chaque calcul avant de poursuivre et publie la synthèse à la fin."""
    identifiant = image_digest(image)
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", identifiant):
        raise ValueError("Identifiant Docker immuable illisible.")
    revision = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    destination.mkdir(parents=True, exist_ok=False)
    lignes = []
    ordre_initial = ("noyau", "timefold")
    hote = os.environ.get("BENCH_HOST_ID", "poste-1")
    numero_paire = 0
    with ((destination / "passages.jsonl").open("x", encoding="utf-8", newline="\n") as passages,
          (destination / "comparaisons.jsonl").open("x", encoding="utf-8", newline="\n") as comparaisons):
        for semaine, instance, reference in semaines:
            ligne = dict(semaine=semaine, moteur="reference", repetition=0, verdict="reference",
                         mesures=comparer(instance, reference))
            lignes.append(ligne)
            ecrire(comparaisons, ligne)
            for repetition in REPETITIONS:
                ordre = ordre_initial if numero_paire % 2 == 0 else ordre_initial[::-1]
                numero_paire += 1
                for moteur in ordre:
                    trace = {}
                    compte, solution = solve(instance, BUDGET, 1, instance["meta"]["seed"], PROFIL,
                                             moteur=moteur, image=identifiant, telemetrie=trace)
                    cle = f"w{semaine:02}-{MOTEURS[moteur]}-{repetition}"
                    compte.update(run_id=cle, campaign="cas-reel", git_sha=revision, host_id=hote)
                    validate_record(compte)
                    cause = anomalie(compte, trace, moteur, identifiant)
                    if compte["instance_hash"] != instance["instance_hash"] or compte["time_limit"] != BUDGET:
                        cause = "empreinte ou budget différent de la paire"
                    ecrire(passages, dict(semaine=semaine, repetition=repetition, run_record=compte,
                                         variante=None, execution_invalide=cause, **trace))
                    mesures = None if solution is None else comparer(
                        instance, solution, annonce_faisable=compte["invalid"],
                        t_premier=compte["t_first"], t_meilleur=compte["t_best"])
                    ligne = dict(semaine=semaine, moteur=moteur, repetition=repetition, run_id=cle,
                                 verdict=trace["verdict"], mesures=mesures)
                    lignes.append(ligne)
                    ecrire(comparaisons, ligne)
                    print(f"Semaine {semaine:02} · {moteur} · répétition {repetition} · {trace['verdict']}", flush=True)
                    if cause:
                        raise RuntimeError(f"Exécution invalide après {cle} ({cause}).")
    write_json(destination / "synthese.json", agreger(lignes))


def main(argv=None):
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument("--instances", type=Path, required=True, help="Dossier des 18 paires hebdomadaires.")
    analyseur.add_argument("--sortie", type=Path, required=True, help="Nouveau dossier de résultats, hors dépôt.")
    analyseur.add_argument("--image", default=IMAGE_E6)
    args = analyseur.parse_args(argv)
    racine = Path(__file__).resolve().parents[2]
    if any(chemin.resolve().is_relative_to(racine) for chemin in (args.instances, args.sortie)):
        analyseur.error("Les instances et les résultats doivent être hors du dépôt.")
    executer(charger(args.instances), args.sortie, args.image)


if __name__ == "__main__":
    main()
