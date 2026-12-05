"""Campagne E6 sur des instances synthétiques de développement, hors jeux scellés."""

import argparse
from functools import lru_cache
from itertools import product
import json
import os
from pathlib import Path
import platform
import subprocess

import psutil

from bench.adapters.planner_noyau import GARDE_HTTP, IMAGE_E6, MOTEURS, solve
from bench.adapters.records import validate_record, write_json
from bench.adapters.timefold.service import image_digest
from bench.generator import generate
from bench.generator.specs import PROFILS_REGLES, normalize
from bench.runner.cells import Cell
from bench.verifier import verify

GRAINES = (201, 202, 203)
SCENARIOS = ("S3-easy", "S3-tight", "S5-easy", "S5-tight")
VARIANTES = (None, "pinned_healthy", "pinned_room_clash", "pinned_unavailable", "pinned_missing_room")
RECETTE = (
    ("S1-easy", 201, "core", None),
    ("S1-easy", 202, "full", "pinned_healthy"),
    ("S1-easy", 203, "full", "pinned_room_clash"),
)
PART_EPINGLEE = 10


def paires(recette=False):
    """Deux moteurs par instance et répétition, en alternant leur ordre de passage."""
    cas = RECETTE if recette else product(SCENARIOS, GRAINES, PROFILS_REGLES, VARIANTES)
    moteurs = tuple(MOTEURS)
    for numero, (scenario, graine, profil, variante) in enumerate(cas):
        for repetition in range(1, 2 if recette else 4):
            ordre = moteurs if (numero + repetition) % 2 else moteurs[::-1]
            yield tuple(Cell("e6-recette" if recette else "e6", scenario, graine, MOTEURS[moteur],
                             time_limit=5 if recette else 60, profile=profil, limits="e6",
                             variant=variante, repeat=repetition) for moteur in ordre)


@lru_cache(maxsize=1)
def instance_de(scenario, graine, profil, variante):
    """Construit une entrée appariée et contrôle le témoin du générateur, hors chronométrage."""
    if graine not in GRAINES or scenario not in (*SCENARIOS, "S1-easy") or variante not in VARIANTES:
        raise ValueError("Cas hors du jeu E6 de développement.")
    instance = generate(dict(normalize(scenario), rule_profile=profil, variant=variante,
                             pinned_share=PART_EPINGLEE if variante else 0), seed=graine)
    rapport = verify(instance, instance["planted"])
    fautes = instance["meta"].get("planted_inherited_violations", {})
    if not rapport["feasible"] or rapport["inherited_violations"] != fautes:
        raise ValueError(f"Témoin E6 incohérent sur {instance['instance_id']}.")
    return instance


def anomalie(compte, trace, demande, image):
    """Détecte une comparaison inexploitable tout en gardant sa ligne brute."""
    if compte["image_digest"] != image or trace.get("budget_accepte", compte["time_limit"]) != compte["time_limit"]:
        return "image ou budget différent du protocole"
    if trace["verdict"] == "incident_http" or trace.get("http_code", 0) >= 500:
        return "incident de transport ou du service HTTP"
    moteur = trace["moteur"]
    sans_reponse = trace.get("http_code") is not None or trace.get("arret_externe") or compte["oom"]
    if moteur is None and not sans_reponse:
        return "moteur absent de la réponse"
    moteurs_admis = ("noyau", "timefold") if demande == "noyau" else ("timefold",)
    if moteur is not None and (not isinstance(moteur, dict) or moteur.get("demande") != demande
                              or moteur.get("utilise") not in moteurs_admis):
        return "moteur de la réponse incohérent avec la demande"
    if compte["campaign"] == "e6" and compte["peak_rss_mb"] is None and not compte["oom"]:
        return "pic mémoire du cgroup indisponible"
    return None


def executer(paires_e6, destination, image):
    """Écrit une ligne par calcul et le témoin rendu, avec un identifiant d'image immuable."""
    identifiant = image_digest(image)
    if not identifiant.startswith("sha256:") or len(identifiant) != 71:
        raise ValueError(f"Identifiant Docker illisible pour {image}.")
    git = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    sale = subprocess.run(["git", "status", "--porcelain", "--", "bench"], capture_output=True, text=True,
                          check=True).stdout.strip()
    if sale and paires_e6[0][0].experiment == "e6":
        raise ValueError("Le banc doit correspondre à la révision gelée avant E6b.")
    destination.mkdir(parents=True, exist_ok=False)
    (destination / "solutions").mkdir()
    hote = os.environ.get("BENCH_HOST_ID", "poste-1")
    write_json(destination / "environnement.json", {
        "git_sha": git, "git_dirty": bool(sale), "image": identifiant, "systeme": platform.platform(),
        "python": platform.python_version(), "cpu": platform.processor(), "coeurs": psutil.cpu_count(),
        "cpuset": os.environ.get("BENCH_CPUSET"), "memoire_octets": psutil.virtual_memory().total,
        "charge_depart_pct": psutil.cpu_percent(interval=1), "host_id": hote, "calculs": 2 * len(paires_e6),
    })
    modes = {solveur: moteur for moteur, solveur in MOTEURS.items()}
    with (destination / "passages.jsonl").open("x", encoding="utf-8", newline="\n") as sortie:
        for paire in paires_e6:
            for cellule in paire:
                if psutil.virtual_memory().available < 900 * 2**20:
                    raise RuntimeError("Exécution interrompue : moins de 900 Mio libres sur l'hôte.")
                instance = instance_de(cellule.spec, cellule.seed, cellule.profile, cellule.variant)
                trace = {}
                demande = modes[cellule.solver]
                compte, solution = solve(instance, cellule.time_limit, cellule.threads, cellule.seed, cellule.profile,
                                         moteur=demande, image=identifiant, telemetrie=trace)
                compte.update(run_id=cellule.key(), host_id=hote, campaign=cellule.experiment, git_sha=git)
                validate_record(compte)
                if solution is not None:
                    write_json(destination / "solutions" / f"{cellule.key()}.json", solution)
                cause = anomalie(compte, trace, demande, identifiant)
                ligne = dict(run_record=compte, repetition=cellule.repeat, variante=cellule.variant,
                             execution_invalide=cause, **trace)
                sortie.write(json.dumps(ligne, ensure_ascii=False) + "\n")
                sortie.flush()
                print(f"{cellule.spec} {cellule.seed} {cellule.profile} {cellule.variant} n°{cellule.repeat} "
                      f"{cellule.solver} : {trace['verdict']}", flush=True)
                if cause:
                    raise RuntimeError(f"Exécution invalide après {cellule.key()} : {cause}.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recette", action="store_true", help="Trois instances de développement, deux moteurs.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--estimate", action="store_true", help="Compte les passages sans générer ni calculer.")
    mode.add_argument("--verifier-jeu", action="store_true", help="Génère et contrôle les témoins sans solveur.")
    parser.add_argument("--image", default=IMAGE_E6)
    parser.add_argument("--sortie", type=Path, help="Nouveau dossier de résultats, obligatoire pour une mesure.")
    args = parser.parse_args(argv)
    grille = list(paires(args.recette))
    if args.estimate:
        enveloppe = sum(c.time_limit + GARDE_HTTP for paire in grille for c in paire)
        print(f"{2 * len(grille)} calculs, {enveloppe} s d'enveloppe HTTP hors conteneurs, chauffe et vérification.")
    elif args.verifier_jeu:
        cas = {(c.spec, c.seed, c.profile, c.variant) for paire in grille for c in paire}
        for scenario, graine, profil, variante in cas:
            instance_de(scenario, graine, profil, variante)
        print(f"{len(cas)}/{len(cas)} témoins valides, aucun appel au solveur.")
    else:
        if args.sortie is None:
            parser.error("--sortie est obligatoire pour une mesure.")
        executer(grille, args.sortie, args.image)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
