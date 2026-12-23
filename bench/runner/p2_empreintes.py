"""P2 (MOT-14, index par position), § 9.2 (1) : empreintes du noyau avant et après, à coups égaux.

Avant : le noyau de `solver/` à une révision donnée (le départ de P2 par défaut) ; après : le noyau de l'arbre.
Mêmes outils Java du banc, même commande mono-fil, même graine, même budget de coups. L'empreinte couvre les coups,
les évaluations, les coûts, les placements et les compteurs (horodatages exclus). Une seule différence = refus de P2.
Aucune durée n'est mesurée : l'outil peut tourner sur un poste partagé.

    python -m bench.runner.p2_empreintes --sortie DOSSIER [--avant 71a07faf] [--coups 500000] [--profil-prive PROFIL]
    python -m bench.runner.p2_empreintes --reel SEMAINES --sortie DOSSIER [--avant 71a07faf] [--coups 500000]

Sans `--profil-prive`, le supérieur privé est généré avec le profil supposé (hypothèses du banc, sans donnée
terrain) : l'identité avant/après ne dépend pas du réalisme des instances.

`--reel` remplace le jeu fictif par les semaines d'une école (`instance-wNN.json`, format du cas réel de CX-33),
lues hors du dépôt et validées par `bench.reel.charger`, exportées en profil `full` et sans départ, comme en
production. Réservé au chef, sur ses données : le journal ne garde que des empreintes, des comptes et des coûts,
jamais un libellé ni un placement. Sortie à écrire hors du dépôt.
"""

from argparse import ArgumentParser
import json
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from bench.kernel import OUTILS, SOURCES, commande, compiler
from bench.kernel.export import exporter
from bench.kernel.mesure_calendrier import DATES, VOEUX, empreinte, preparer
from bench.reel.charger import charger_instance
from bench.runner.e6 import instance_de
from bench.runner.m0_profil import charger_profil, instance_privee

AVANT = "71a07faf"
STRATEGIES = ("base", "guide", "filtre", "etalonnage", "descente", "oscille", "kempe")
GRAINE_E6 = 201
GRAINE_RECHERCHE = 1
E6 = (*((s, None) for s in ("S1-easy", "S3-easy", "S3-tight", "S5-easy", "S5-tight")),
      *((s, "pinned_healthy") for s in ("S3-easy", "S3-tight", "S5-easy", "S5-tight")))
PRIVES = (("private-300-tight", 300, "tight"), ("private-800-medium", 800, "medium"))


def entrees(dossier, profil):
    """Exports N1 : 11 instances sans calendrier (sans départ, comme en production), 10 variantes datées."""
    cas = []
    for scenario, variante in E6:
        nom = f"{scenario}-{variante or 'libre'}-{GRAINE_E6}"
        chemin = dossier / f"{nom}.n1"
        cas.append((nom, chemin, exporter(instance_de(scenario, GRAINE_E6, "core", variante), chemin, "core")))
    for nom, etudiants, tension in PRIVES:
        instance = instance_privee(etudiants, tension, GRAINE_E6, profil)
        chemin = dossier / f"{nom}.n1"
        cas.append((nom, chemin, exporter(instance, chemin, "core")))
        for variante, (chemin_date, index) in preparer(instance, dossier, nom).items():
            if variante in (*DATES, VOEUX):
                cas.append((f"{nom}-date-{variante}", chemin_date, index))
    return cas


def entrees_reelles(semaines, dossier):
    """Exports N1 des semaines réelles, sans départ ; refuse un dossier sans semaine."""
    cas = []
    for source in sorted(semaines.glob("instance-w*.json")):
        nom = source.stem.replace("instance-", "reel-")
        chemin = dossier / f"{nom}.n1"
        cas.append((nom, chemin, exporter(charger_instance(source), chemin, "full")))
    if not cas:
        raise SystemExit(f"Aucune semaine instance-wNN.json dans {semaines}.")
    return cas


def classes_a(revision, dossier):
    """Compile le noyau de `solver/` à la révision donnée, avec les outils Java de l'arbre."""
    racine = Path(run(["git", "-C", SOURCES, "rev-parse", "--show-toplevel"], check=True, capture_output=True,
                      text=True).stdout.strip())
    relatif = SOURCES.resolve().relative_to(racine.resolve()).as_posix()
    noms = run(["git", "-C", racine, "ls-tree", "--name-only", f"{revision}:{relatif}"], check=True,
               capture_output=True, text=True).stdout.split()
    sources = dossier / "sources"
    sources.mkdir()
    for nom in noms:
        texte = run(["git", "-C", racine, "show", f"{revision}:{relatif}/{nom}"], check=True,
                    capture_output=True).stdout
        (sources / nom).write_bytes(texte)
    classes = dossier / "classes"
    run(["javac", "-encoding", "UTF-8", "--release", "17", "-d", classes, *sorted(map(str, sources.glob("*.java"))),
         *sorted(map(str, OUTILS.glob("*.java")))], check=True, capture_output=True, text=True, timeout=120)
    return classes


def jouer(chemin, strategie, coups, classes):
    cmd = commande(chemin, "--moves", coups, "--seed", GRAINE_RECHERCHE, "--ablation", strategie, "--stats")
    cmd[cmd.index("-cp") + 1] = str(classes)
    sortie = run(cmd, check=True, capture_output=True, text=True, encoding="utf-8", timeout=600).stdout
    entete = sortie.split("\n", 1)[0].split()
    return dict(empreinte=empreinte(sortie), coups=int(entete[1]), evaluations=int(entete[2]), cout=int(entete[4]))


def main(argv=None):
    parser = ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--sortie", type=Path, required=True)
    parser.add_argument("--avant", default=AVANT)
    parser.add_argument("--coups", type=int, default=500_000)
    parser.add_argument("--profil-prive", type=Path, help="profil préparé du supérieur privé, hors du dépôt")
    parser.add_argument("--reel", type=Path, help="semaines réelles d'une école (instance-wNN.json), hors du dépôt")
    args = parser.parse_args(argv)
    args.sortie.mkdir(parents=True)
    differences = total = 0
    with TemporaryDirectory(prefix="p2-") as temporaire, \
            (args.sortie / "empreintes.jsonl").open("x", encoding="utf-8") as journal:
        avant, apres = classes_a(args.avant, Path(temporaire)), Path(compiler().name)
        cas = entrees_reelles(args.reel, Path(temporaire)) if args.reel else \
            entrees(Path(temporaire), charger_profil(args.profil_prive))
        for nom, chemin, _ in cas:
            for strategie in STRATEGIES:
                a, b = jouer(chemin, strategie, args.coups, avant), jouer(chemin, strategie, args.coups, apres)
                identique = a == b
                differences += not identique
                total += 1
                journal.write(json.dumps(dict(cas=nom, strategie=strategie, identique=identique, avant=a, apres=b)) + "\n")
                journal.flush()
                print(nom, strategie, "identique" if identique else "DIFFÉRENTE", a["evaluations"], flush=True)
    bilan = dict(avant=args.avant, coups=args.coups, executions=total, differences=differences,
                 jeu="reel" if args.reel else "fictif",
                 profil_prive=None if args.reel else "suppose" if args.profil_prive is None else "fourni")
    (args.sortie / "bilan.json").write_text(json.dumps(bilan, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(bilan), flush=True)
    return 1 if differences else 0


if __name__ == "__main__":
    raise SystemExit(main())
