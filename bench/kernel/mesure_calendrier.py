"""Mesure le débit du noyau à budget fixe avec et sans calendrier."""

from argparse import ArgumentParser
from copy import deepcopy
import json
from pathlib import Path
from statistics import median
from subprocess import run

from bench.generator.instance import problem_hash

from . import commande, compiler, lire_resultat
from .export import exporter

SCENARIOS = ("private-300-tight", "private-800-medium")
SEGMENTS = (1, 2, 4, 8, 16)
GRAINE = 201
SEMAINES = 16


def dater(instance, segments):
    """Découpe les 16 semaines avec quatre vœux préférés synthétiques au plus."""
    datee = deepcopy(instance)
    p = datee["problem"]
    p["calendrier"] = dict(semaines=SEMAINES, joursFermes=[], cmParRang=False)
    # Les vœux distinguent les segments sans changer le graphe des conflits.
    enseignants = sorted({t for l in p["lecons"] for t in l["enseignants"]})
    for bit in range(segments.bit_length() - 1):
        dates = [s for s in range(1, SEMAINES + 1) if ((s - 1) % segments) & (1 << bit)]
        p["voeux"].append(dict(enseignantId=enseignants[bit], creneauId=p["creneaux"][0]["id"],
                               type="PREFERE", semaines=dates))
    datee["instance_hash"] = datee["planted"]["instance_hash"] = problem_hash(p)
    return datee


def mesurer(chemin, index, coups, classes):
    cmd = commande(chemin, "--moves", coups, "--seed", GRAINE)
    cmd[cmd.index("-cp") + 1] = str(classes)
    execution = run(cmd, check=True, capture_output=True, text=True, encoding="utf-8", timeout=300)
    resultat, _, effectues = lire_resultat(execution.stdout, index)
    if effectues != coups or resultat["status_claimed"] != "feasible":
        raise RuntimeError("La mesure doit terminer le même budget avec un témoin.")
    temps = resultat["t_search"]
    evaluations = resultat["nodes_or_iterations"]
    return dict(coups=coups, evaluations=evaluations, secondes=temps, debit=evaluations / temps)


def preparer(instance, dossier, scenario):
    entrees = {}
    for nombre in (0, *SEGMENTS):
        datee = dater(instance, nombre) if nombre else instance
        chemin = dossier / f"{scenario}-{nombre}.n1"
        index = exporter(datee, chemin, warm_start=datee["planted"])
        if nombre:
            with chemin.open(encoding="ascii") as entree:
                entete = next(ligne.split() for ligne in entree if ligne.startswith("CALENDRIER "))
            if len(entete) != nombre + 2:
                raise RuntimeError(f"Attendu {nombre} segments, export {entete}.")
        entrees[nombre] = chemin, index
    return entrees


def campagne(args, sortie):
    classes = compiler().name
    for scenario in SCENARIOS:
        chemin = args.instances / f"{scenario}-{GRAINE}.json"
        instance = json.loads(chemin.read_text(encoding="utf-8-sig"))
        entrees = preparer(instance, args.sortie.parent, scenario)
        mesures = {}
        for repetition in range(5):
            ordre = ("base", "sans") if repetition % 2 == 0 else ("sans", "base")
            for nom in ordre:
                resultat = mesurer(*entrees[0], args.moves, args.base_classes if nom == "base" else classes)
                enregistrer(sortie, mesures, scenario, nom, repetition, resultat)
        for repetition in range(args.repetitions):
            ordre = SEGMENTS if repetition % 2 == 0 else reversed(SEGMENTS)
            for nombre in ordre:
                resultat = mesurer(*entrees[nombre], args.moves, classes)
                enregistrer(sortie, mesures, scenario, nombre, repetition, resultat)
        reference = median(mesures[1])
        for variante, debits in mesures.items():
            mediane = median(debits)
            rapport = mediane / (median(mesures["base"]) if variante in ("base", "sans") else reference)
            print(scenario, variante, f"{mediane:.0f} éval/s", f"{rapport:.1%}", flush=True)


def enregistrer(sortie, mesures, scenario, variante, repetition, resultat):
    sortie.write(json.dumps(dict(scenario=scenario, variante=variante, repetition=repetition, **resultat)) + "\n")
    sortie.flush()
    mesures.setdefault(variante, []).append(resultat["debit"])
    print(scenario, variante, repetition + 1, f"{resultat['debit']:.0f} éval/s", flush=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base-classes", type=Path, required=True)
    parser.add_argument("--instances", type=Path, required=True)
    parser.add_argument("--sortie", type=Path, required=True)
    parser.add_argument("--moves", type=int, default=600_000)
    parser.add_argument("--repetitions", type=int, default=3)
    args = parser.parse_args()
    with args.sortie.open("x", encoding="utf-8") as sortie:
        campagne(args, sortie)


if __name__ == "__main__":
    main()
