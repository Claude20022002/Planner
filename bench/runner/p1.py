"""Mesure le portefeuille de graines de MOT-14 P1 et son repli sous charge (CX-35)."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from itertools import product
import json
from math import isfinite
import os
from pathlib import Path
import re
from socket import gethostname
from subprocess import CalledProcessError, check_output
from threading import Barrier

from bench.adapters.milp_model import profile_instance
from bench.adapters.planner_noyau import GARDE_HTTP, MOTEURS, Suivi, juger
from bench.adapters.records import initial, read_json, validate_record, write_json
from bench.adapters.timefold.engine import _warm_jvm
from bench.adapters.timefold.service import SolverService
from bench.runner import e6, p1_rapport
from bench.runner.e6_rapport import utilisable
from bench.runner.m0 import partie

DEVELOPPEMENT, VERDICT, CHARGE = "developpement", "verdict-p1", "charge"
AVANT, APRES = "avant", "apres"
RECHERCHES = {AVANT: 1, APRES: 2}
LIMITE_MIO = 640
PAIRES_CHARGE = 10


def budget_charge(recette):
    """Recette courte de l'épreuve de charge : une paire à 5 s ; sinon dix paires à 60 s."""
    return (1, 5) if recette else (PAIRES_CHARGE, 60)
JOURNAL_RECHERCHES = re.compile(r"\bCalcul noyau (\S+) : (\d+) recherche\(s\)\s*$", re.MULTILINE)


def grille(jeu, graines=None, recette=False):
    """Construit les cas synthétiques dans l'ordre de développement d'E6."""
    permises = {DEVELOPPEMENT: e6.GRAINES, VERDICT: e6.GRAINES_VERDICT}[jeu]
    graines = tuple(graines) if graines is not None else permises
    if not graines or len(set(graines)) != len(graines) or any(type(g) is not int or g not in permises for g in graines):
        raise ValueError(f"Graines hors du jeu {jeu} ou en double.")
    if recette:
        if jeu == VERDICT:
            raise ValueError("Le jeu scellé est réservé à la confirmation.")
        return [("S1-easy", g, "core", None, 1) for g in graines[:2]]
    return [(s, g, "core", v, 1) for s, g, v in product(e6.SCENARIOS, graines, e6.VARIANTES)]


def bras(numero):
    """Alterne l'ordre des deux bras selon l'indice dans la grille entière."""
    return (APRES, AVANT) if numero % 2 else (AVANT, APRES)


def instance_de(cas, jeu, recette=False):
    """Génère une instance autorisée et vérifie son témoin planté hors chronométrage."""
    scenario, graine, profil, variante, _ = cas
    if cas not in grille(jeu, recette=recette):
        raise ValueError(f"Cas hors du jeu {jeu}.")
    if jeu == DEVELOPPEMENT:
        return e6.instance_de(scenario, graine, profil, variante)
    instance = e6.generate(dict(e6.normalize(scenario), rule_profile=profil, variant=variante,
                                pinned_share=e6.PART_EPINGLEE if variante else 0), seed=graine)
    temoin = e6.verify(instance, instance["planted"])
    if not temoin["feasible"] or temoin["inherited_violations"] != instance["meta"].get("planted_inherited_violations", {}):
        raise ValueError(f"Témoin du générateur invalide pour {cas}.")
    return instance


def lire_prediction(chemin, recette):
    """Charge les deux valeurs de M0 et réserve les prédictions fictives à la recette."""
    if chemin is None or not chemin.is_file():
        raise ValueError("prediction.json est obligatoire avant le premier passage.")
    donnees = read_json(chemin)
    if not isinstance(donnees, dict) or donnees.get("recette", False) is not recette:
        raise ValueError("La prédiction fictive doit porter recette=true et rester réservée à la recette.")
    mediane, q75 = (donnees.get(cle) for cle in ("mediane", "q75"))
    if not all(type(v) in (float, int) and 0 < v <= 1 and isfinite(v) for v in (mediane, q75)) or mediane > q75:
        raise ValueError("La médiane et le q75 de meilleur_de_2 doivent être des ratios ordonnés dans ]0, 1].")
    return dict(mediane=mediane, q75=q75, recette=recette)


def git(*arguments):
    return check_output(["git", *arguments], text=True, encoding="utf-8").strip()


def contexte(args, cas, prediction):
    if not args.recette:
        if git("status", "--porcelain"):
            raise ValueError("Arbre modifié. Utilisez une révision commitée.")
        cpuset = os.environ.get("BENCH_CPUSET", "").split(",")
        nombre = 2 if args.jeu == CHARGE else 1
        if (len(cpuset) != nombre or not all(c.isdecimal() for c in cpuset)
                or not hasattr(os, "sched_getaffinity")
                or len(set(map(int, cpuset))) != nombre or os.sched_getaffinity(0) != set(map(int, cpuset))):
            raise ValueError(f"Réservez {nombre} cœur(s) avec taskset et indiquez les mêmes dans BENCH_CPUSET.")
    return dict(jeu=args.jeu, recette=args.recette, image=e6.image_digest(args.image),
                revision=git("rev-parse", "HEAD"), hote=os.environ.get("BENCH_HOST_ID", gethostname()),
                partie=args.partie, cas=cas, prediction=prediction,
                arret_partage=str(args.arret_partage.resolve()) if args.arret_partage else None)


def ligne_de(instance, cas, bras_actif, compte, solution, trace, env):
    _, _, _, variante, repetition = cas
    controle = dict(compte, campaign="e6-recette") if env["recette"] else compte
    cause = e6.anomalie(controle, trace, "noyau", env["image"])
    compte.update(campaign=env["jeu"], git_sha=env["revision"], host_id=env["hote"])
    validate_record(compte)
    libres = {l["id"] for l in instance["problem"]["lecons"] if not l["epinglee"]}
    places = sum(a["slot_id"] is not None and a["lesson_id"] in libres
                 for a in (solution["assignments"] if solution else ()))
    return dict(cas=cas, bras=bras_actif, recherches=RECHERCHES[bras_actif], run_record=compte,
                variante=variante, repetition=repetition, seances_libres_placees=places,
                execution_invalide=cause, **trace)


def passage(instance, cas, bras_actif, env):
    """Soumet le même problème au même service, avec le nombre de recherches du bras."""
    _, graine, profil, _, _ = cas
    trace = {}
    compte, solution = e6.solve(instance, 5 if env["recette"] else 60, 1, graine, profil, moteur="noyau",
                               limites="vps", recherches=RECHERCHES[bras_actif], image=env["image"], telemetrie=trace)
    return ligne_de(instance, cas, bras_actif, compte, solution, trace, env), solution


def arreter(dossier, partage, message, **details):
    if partage:
        partage.touch()
    write_json(dossier / "arret.json", dict(verdict=message, **details))
    raise SystemExit(message)


def executer(args, env):
    """Écrit la partie et signale un incident à l'autre processus avant de quitter."""
    selection = partie(list(enumerate(env["cas"])), args.partie)
    args.sortie.mkdir(parents=True, exist_ok=False)
    temoins = args.sortie / "solutions"
    partage = args.arret_partage
    try:
        temoins.mkdir()
        write_json(args.sortie / "environnement.json", env)
        with (args.sortie / "passages.jsonl").open("x", encoding="utf-8") as sortie:
            for numero, cas in selection:
                if partage and partage.exists():
                    raise SystemExit("Campagne arrêtée par une autre partie.")
                instance = instance_de(cas, args.jeu, args.recette)
                for bras_actif in bras(numero):
                    if partage and partage.exists():
                        raise SystemExit("Campagne arrêtée par une autre partie.")
                    ligne, solution = passage(instance, cas, bras_actif, env)
                    sortie.write(json.dumps(ligne, ensure_ascii=False) + "\n")
                    sortie.flush()
                    if p1_rapport.non_fiable(ligne):
                        arreter(args.sortie, partage, "NON FIABLE", passage=ligne)
                    if ligne["execution_invalide"]:
                        arreter(args.sortie, partage, "Exécution invalide", passage=ligne)
                    if solution is not None:
                        write_json(temoins / f"{numero}-{bras_actif}.json", solution)
                    print(cas, bras_actif, ligne["verdict"], flush=True)
    except (OSError, RuntimeError, ValueError, CalledProcessError, KeyError, TypeError) as erreur:
        arreter(args.sortie, partage, "Exécution invalide", erreur=str(erreur))


def recherches_journal(journal, identifiants):
    """Relève les recherches des deux identifiants HTTP, en ignorant la chauffe et les autres paires."""
    nombres = {identifiant: [] for identifiant in identifiants}
    for identifiant, nombre in JOURNAL_RECHERCHES.findall(journal):
        if identifiant in nombres:
            nombres[identifiant].append(int(nombre))
    return [valeurs[0] if len(valeurs) == 1 else None for valeurs in nombres.values()]


def calcul_charge(service, instance, barriere, secondes):
    solveur = MOTEURS["noyau"]
    suivi = Suivi(instance, solveur, "noyau")
    barriere.wait()
    return service.solve(instance["problem"], secondes, poll=0.2, guard=GARDE_HTTP, on_state=suivi,
                         borner_http=True), suivi


def paire_charge(service, instances, env, numero):
    """Lance les deux requêtes ensemble, puis contrôle les réponses et le cgroup commun."""
    secondes = budget_charge(env["recette"])[1]
    with ThreadPoolExecutor(max_workers=2) as fils:
        barriere = Barrier(2)
        calculs = [fils.submit(calcul_charge, service, instance, barriere, secondes) for instance in instances]
        mesures = [calcul.result() for calcul in calculs]
    pic, oom = service.peak_mb(), service.oom_killed()
    ids = [mesure["id"] for mesure, _ in mesures]
    recherches = recherches_journal(service.logs(), ids)
    lignes = []
    for cas, instance, (mesure, suivi) in zip(env["cas"], instances, mesures):
        compte = initial(instance, MOTEURS["noyau"], cas[2], cas[1], 1, secondes, None)
        compte.update(t_total=mesure["total"], t_build=mesure["post"], trajectory=mesure["trajectory"],
                      image_digest=env["image"], peak_rss_mb=pic, oom=oom)
        trace = {}
        solution = juger(compte, mesure, instance, suivi, trace, "noyau")
        lignes.append(ligne_de(instance, cas, APRES, compte, solution, trace, env))
    criteres = dict(sans_oom=not oom, sous_limite=pic is not None and pic < LIMITE_MIO,
                    sans_relais=all(l["verdict"] != "relais" for l in lignes),
                    plannings=all(map(utilisable, lignes)),
                    repli=recherches in ([1, 2], [2, 1]))
    return dict(paire=numero, ids=ids, recherches=recherches, pic_mio=pic, criteres=criteres, passages=lignes)


def charge(args, env):
    """Exécute dix paires dans un seul conteneur et conserve chaque observation."""
    instances = [profile_instance(instance_de(cas, DEVELOPPEMENT), cas[2]) for cas in env["cas"]]
    args.sortie.mkdir(parents=True, exist_ok=False)
    write_json(args.sortie / "environnement.json", env)
    resultats = []
    with SolverService(limits="vps", image=env["image"], env={"SOLVER_MOTEUR": "noyau", "SOLVER_RECHERCHES": "2"}) as service:
        _warm_jvm(service)
        nombre = budget_charge(env["recette"])[0]
        for numero in range(1, nombre + 1):
            try:
                paire = paire_charge(service, instances, env, numero)
            except (OSError, RuntimeError, ValueError, KeyError, TypeError) as erreur:
                arreter(args.sortie, None, "Exécution invalide", paire=numero, erreur=str(erreur),
                        oom=service.oom_killed(), pic_mio=service.peak_mb())
            resultats.append(paire)
            write_json(args.sortie / "charge.json", resultats)
            if any(p1_rapport.non_fiable(l) for l in paire["passages"]):
                arreter(args.sortie, None, "NON FIABLE", paire=numero)
            if any(l["execution_invalide"] for l in paire["passages"]):
                arreter(args.sortie, None, "Exécution invalide", paire=numero)
            print(f"Paire {numero}/{nombre}", paire["criteres"], flush=True)
    return int(not all(tenu for paire in resultats for tenu in paire["criteres"].values()))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jeu", choices=(DEVELOPPEMENT, VERDICT, CHARGE))
    parser.add_argument("--prediction", type=Path)
    parser.add_argument("--recette", action="store_true")
    parser.add_argument("--estimate", action="store_true")
    parser.add_argument("--partie", choices=("1/1", "1/2", "2/2"), default="1/1")
    parser.add_argument("--arret-partage", type=Path)
    parser.add_argument("--sortie", type=Path)
    parser.add_argument("--image", default="planner-solver:p1")
    parser.add_argument("--accord-chef", action="store_true")
    parser.add_argument("--developpement", nargs="+", type=Path)
    args = parser.parse_args(argv)
    try:
        if args.jeu == VERDICT and (args.recette or not args.accord_chef or not args.developpement):
            parser.error("Le jeu scellé exige l’accord du chef et les passages de développement.")
        if args.jeu == CHARGE and (args.partie != "1/1" or args.arret_partage):
            parser.error("L’épreuve de charge utilise un seul service et deux cœurs réservés.")
        cas = ([("S5-tight", g, "core", None, 1) for g in e6.GRAINES[:2]] if args.jeu == CHARGE
               else grille(args.jeu, recette=args.recette))
        if args.estimate:
            n = 2 * (budget_charge(args.recette)[0] if args.jeu == CHARGE else len(partie(cas, args.partie)))
            print(f"{n} calculs avec un budget de {5 if args.recette else 60} s chacun.")
            return 0
        prediction = lire_prediction(args.prediction, args.recette)
        if args.sortie is None:
            parser.error("--sortie est obligatoire.")
        if args.partie != "1/1" and args.arret_partage is None:
            parser.error("Deux parties exigent un --arret-partage commun.")
        if args.arret_partage and (args.arret_partage.exists() or not args.arret_partage.parent.is_dir()):
            parser.error("Le fichier d’arrêt doit être absent dans un dossier commun existant.")
        env = contexte(args, cas, prediction)
        if args.jeu == VERDICT:
            lignes, dev = p1_rapport.charger(args.developpement)
            if (dev["jeu"] != DEVELOPPEMENT or dev["recette"]
                    or any(dev[c] != env[c] for c in ("image", "revision", "prediction"))
                    or p1_rapport.rapport(lignes, dev)["verdict"] != "FAVORABLE"):
                parser.error("Le développement doit être favorable, avec la même image, révision et prédiction.")
        if args.jeu == CHARGE:
            return charge(args, env)
        return executer(args, env)
    except (ValueError, OSError, RuntimeError, CalledProcessError, KeyError, TypeError) as erreur:
        parser.error(str(erreur))


if __name__ == "__main__":
    raise SystemExit(main())
