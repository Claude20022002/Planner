"""Mesure le débit du noyau à budget fixe avec et sans calendrier."""

from argparse import ArgumentParser
from collections import Counter
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
from random import Random
from statistics import median
from subprocess import run

from bench.generator.instance import problem_hash

from . import commande, compiler, lire_resultat
from .export import exporter

SCENARIOS = ("private-300-tight", "private-800-medium")
DATES = (1, 2, 4, 8)
VOEUX = "voeux-16"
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


def dater_groupes(instance, nombre):
    """Répartit les séances de chaque filière dans des séries de semaines distinctes."""
    datee = deepcopy(instance)
    p = datee["problem"]
    p["calendrier"] = dict(semaines=SEMAINES, joursFermes=[], cmParRang=False)
    promotions = {promo["id"]: promo["filiere"] for promo in instance["meta"]["context"]["promotions"]}
    rng = Random(instance["meta"]["seed"])
    calendriers = {}
    for filiere in sorted(set(promotions.values())):
        semaines = list(range(1, SEMAINES + 1))
        rng.shuffle(semaines)
        calendriers[filiere] = [sorted(semaines[i::nombre]) for i in range(nombre)]

    compte = Counter()
    for lecon in sorted(p["lecons"], key=lambda l: l["id"]):
        filieres = {promotions[g] for g in lecon["groupes"] if g in promotions}
        # Un tronc commun à plusieurs filières garde ses séances sur toutes les semaines.
        if len(filieres) == 1:
            filiere = next(iter(filieres))
            lecon["semaines"] = calendriers[filiere][compte[filiere] % nombre]
            compte[filiere] += 1
    if any(compte[filiere] < nombre for filiere in calendriers):
        raise ValueError("Une filière ne comporte pas assez de séances pour toutes ses dates.")
    datee["instance_hash"] = datee["planted"]["instance_hash"] = problem_hash(p)
    return datee


def empreinte(texte):
    lignes = []
    for ligne in texte.splitlines():
        champs = ligne.split()
        if champs[0] == "RESULT":
            del champs[5]
            del champs[3]
        elif champs[0] == "TRACE":
            del champs[1]
        lignes.append(" ".join(champs))
    return sha256("\n".join(lignes).encode("ascii")).hexdigest()


def mesurer(chemin, index, coups, classes):
    cmd = commande(chemin, "--moves", coups, "--seed", GRAINE, "--stats")
    cmd[cmd.index("-cp") + 1] = str(classes)
    execution = run(cmd, check=True, capture_output=True, text=True, encoding="utf-8", timeout=300)
    resultat, _, effectues = lire_resultat(execution.stdout, index)
    if effectues != coups or resultat["status_claimed"] != "feasible":
        raise RuntimeError("La mesure doit terminer le même budget avec un témoin.")
    temps = resultat["t_search"]
    evaluations = resultat["nodes_or_iterations"]
    return dict(coups=coups, evaluations=evaluations, secondes=temps, debit=evaluations / temps,
                empreinte=empreinte(execution.stdout))


def preparer(instance, dossier, scenario):
    cas = {0: instance, **{n: dater_groupes(instance, n) for n in DATES}, VOEUX: dater(instance, 16)}
    entrees = {}
    for nom, datee in cas.items():
        chemin = dossier / f"{scenario}-{nom}.n1"
        entrees[nom] = chemin, exporter(datee, chemin, warm_start=datee["planted"])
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
            empreintes = set()
            for nom in ordre:
                resultat = mesurer(*entrees[0], args.moves, args.base_classes if nom == "base" else classes)
                empreintes.add(resultat["empreinte"])
                enregistrer(sortie, mesures, scenario, nom, repetition, resultat)
            if len(empreintes) != 1:
                raise RuntimeError(f"Trajectoires sans calendrier différentes pour {scenario}, paire {repetition + 1}.")
        for repetition in range(args.repetitions):
            variantes = (*DATES, VOEUX)
            ordre = variantes if repetition % 2 == 0 else reversed(variantes)
            for nombre in ordre:
                resultat = mesurer(*entrees[nombre], args.moves, classes)
                enregistrer(sortie, mesures, scenario, nombre, repetition, resultat)
        rapports = [courant / base for courant, base in zip(mesures["sans"], mesures["base"])]
        print(scenario, "médiane des rapports sans calendrier", f"{median(rapports):.1%}", flush=True)
        for variante, debits in mesures.items():
            mediane = median(debits)
            reference = mesures["base"] if variante in ("base", "sans") else mesures[1]
            rapport = mediane / median(reference)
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
    parser.add_argument("--repetitions", type=int, default=5)
    args = parser.parse_args()
    with args.sortie.open("x", encoding="utf-8") as sortie:
        campagne(args, sortie)


if __name__ == "__main__":
    main()
