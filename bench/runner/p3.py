"""Exécute le protocole MOT-14 P3 (CX-36), une partie par cœur réservé."""

import argparse
from hashlib import sha256
from itertools import product
import json
import os
from pathlib import Path
import re
from socket import gethostname
from subprocess import CalledProcessError, TimeoutExpired, check_output, run
from tempfile import TemporaryDirectory
from time import monotonic

from bench import kernel
from bench.adapters.records import initial, read_json, validate_record, write_json
from bench.generator import generate
from bench.runner import e6, p3_rapport
from bench.runner.m0 import PROFILS, partie
from bench.runner.m0_profil import instance_privee, profil_suppose

DEVELOPPEMENT, VERDICT = "developpement", "verdict-p3"
CALIBRAGE, ABLATIONS = "calibrage", "ablations"
AVANT, APRES = "avant", "apres"
REGLAGES = tuple(product((8, 16, 32), (5_000, 20_000, 50_000)))
REGLES = {f"{taille}/{coups}": (taille, coups) for taille, coups in REGLAGES}
SCENARIOS_CALIBRAGE = ("S1-easy", "S2-easy", "S3-easy", *(p[0] for p in PROFILS[:2]))
PRIVES = {nom: (effectif, tension) for nom, effectif, tension in PROFILS}
ITC_IMPAIRES = tuple(f"comp{i:02d}" for i in range(1, 22, 2))


def verifier_graines(jeu, graines):
    plages = {CALIBRAGE: range(1, 100), DEVELOPPEMENT: e6.GRAINES,
              ABLATIONS: e6.GRAINES, VERDICT: e6.GRAINES_VERDICT}
    if not graines or len(set(graines)) != len(graines) or any(
        type(g) is not int or g not in plages[jeu] for g in graines
    ):
        raise ValueError(f"Graines hors du jeu {jeu} ou en double.")


def grille(jeu, graines=None, recette=False):
    """Donne les instances et répétitions sans générer de données ni lancer de solveur."""
    graines = graines if graines is not None else {
        CALIBRAGE: (1, 2) if recette else (), VERDICT: e6.GRAINES_VERDICT,
    }.get(jeu, e6.GRAINES)
    verifier_graines(jeu, graines)
    if recette:
        if jeu == VERDICT:
            raise ValueError("Aucune recette sur le jeu scellé.")
        return [("S1-easy", graine, "core", None, 1) for graine in graines[:2]]
    scenarios = SCENARIOS_CALIBRAGE if jeu == CALIBRAGE else (*e6.SCENARIOS, *PRIVES)
    cas = [(s, g, "core", v, r)
           for s, g in product(scenarios, graines)
           for v in (e6.VARIANTES if s in e6.SCENARIOS and jeu != CALIBRAGE else (None,))
           for r in range(1, 4 if jeu == VERDICT else 2)]
    if jeu != CALIBRAGE:
        public = e6.ITC if jeu == VERDICT else ITC_IMPAIRES
        cas.extend((s, graines[0], "core", None, r) for s in public
                   for r in range(1, 4 if jeu == VERDICT else 2))
    return cas


def bras(jeu, numero):
    ordre = {
        CALIBRAGE: (AVANT, *REGLES),
        ABLATIONS: (AVANT, "F2", "F4", "F2,F4"),
    }.get(jeu, (AVANT, APRES))
    decalage = numero % len(ordre)
    return ordre[decalage:] + ordre[:decalage]


def instance_de(cas, jeu, sources):
    scenario, graine, profil, variante, _ = cas
    verifier_graines(jeu, (graine,))
    if scenario in sources:
        return e6.instance_itc(sources[scenario], profil)
    if scenario in PRIVES:
        return instance_privee(*PRIVES[scenario], graine, profil_suppose())
    if jeu in (DEVELOPPEMENT, ABLATIONS):
        return e6.instance_de(scenario, graine, profil, variante)
    instance = generate(dict(e6.normalize(scenario), rule_profile=profil, variant=variante,
                             pinned_share=e6.PART_EPINGLEE if variante else 0), seed=graine)
    temoin = e6.verify(instance, instance["planted"])
    if not temoin["feasible"] or temoin["inherited_violations"] != instance["meta"].get("planted_inherited_violations", {}):
        raise ValueError(f"Témoin du générateur invalide pour {cas}.")
    return instance


def passages_java(instance, cas, jeu, bras_actif, reglage, budget):
    """Rejoue le banc autonome et confie le recomptage au même juge que kernel.solve."""
    _, graine, profil, _, _ = cas
    compte = initial(instance, "kernel", profil, graine, 1, budget, None)
    options = []
    if bras_actif != AVANT:
        taille, coups = REGLES[bras_actif] if jeu == CALIBRAGE else reglage
        types = "F2,F4" if jeu == CALIBRAGE else bras_actif
        options = ["--lns", "--lns-types", types, "--lns-taille", taille, "--lns-coups", coups]
    kernel.compiler()
    debut = monotonic()
    solution = None
    try:
        with TemporaryDirectory(dir=kernel.TRAVAIL) as dossier:
            chemin = Path(dossier) / "instance.n1"
            index = kernel.exporter(instance, chemin, profil)
            sortie = run(kernel.commande(chemin, "--seconds", budget, "--seed", graine, *options),
                         check=True, capture_output=True, text=True, encoding="utf-8", timeout=budget + 5)
            resultat, brut, _ = kernel.lire_resultat(sortie.stdout, index)
            solution = kernel.rapprocher(compte, resultat, instance, None, brut, kernel._compteurs)
    except TimeoutExpired:
        compte.update(status="timeout")
    except CalledProcessError as erreur:
        detail = erreur.stderr or str(erreur)
        if "IllegalStateException" not in detail and "AssertionError" not in detail:
            raise
        compte.update(status="error", invalid=True, error=detail[:300])
    compte["t_total"] = monotonic() - debut
    fautes = compte["hard_violations"]
    nouvelles = sum(fautes.values()) - sum(compte.get("inherited_violations", {}).values())
    nouvelles -= (compte["n_unplaced"] or 0) + fautes.get("c02_unknown_reference", 0)
    verdict = "invalide" if compte["invalid"] else {
        "feasible": "resolu", "infeasible": "partiel",
    }.get(compte["status"], compte["status"])
    return compte, solution, dict(verdict=verdict, fautes_nouvelles=max(0, nouvelles))


def passage(instance, cas, jeu, bras_actif, reglage, budget, contexte):
    _, graine, profil, variante, repetition = cas
    if jeu in (DEVELOPPEMENT, VERDICT):
        trace = {}
        compte, solution = e6.solve(instance, budget, 1, graine, profil, moteur="noyau", limites="vps",
                                   recherches=1, lns=bras_actif == APRES, image=contexte["image"], telemetrie=trace)
        controle = compte if budget == 60 else dict(compte, campaign="e6-recette")
        cause = e6.anomalie(controle, trace, "noyau", contexte["image"])
    else:
        compte, solution, trace = passages_java(instance, cas, jeu, bras_actif, reglage, budget)
        cause = None
    compte.update(campaign=jeu, git_sha=contexte["revision"], host_id=contexte["hote"])
    validate_record(compte)
    libres = {l["id"] for l in instance["problem"]["lecons"] if not l["epinglee"]}
    places = sum(a["slot_id"] is not None and a["lesson_id"] in libres
                 for a in (solution["assignments"] if solution else ()))
    return dict(cas=cas, bras=bras_actif, lns=bras_actif != AVANT, run_record=compte, variante=variante,
                repetition=repetition, seances_libres_placees=places, execution_invalide=cause, **trace), solution


def git(*arguments):
    return check_output(["git", *arguments], text=True, encoding="utf-8").strip()


def lire_reglage(chemin, recette):
    if chemin is None:
        if recette:
            return 16, 20_000
        raise ValueError("calibrage.json est obligatoire avant la grille ou les ablations.")
    donnees = read_json(chemin)
    reglage = tuple(donnees["reglage"])
    if reglage not in REGLAGES or donnees.get("recette") and not recette:
        raise ValueError("Réglage ou origine du calibrage hors protocole.")
    if not recette:
        relatif = chemin.resolve().relative_to(Path(git("rev-parse", "--show-toplevel")))
        if json.loads(git("show", f"HEAD:{relatif.as_posix()}")) != donnees:
            raise ValueError("Le calibrage doit être commité avant la grille.")
    return reglage


def sources_itc(dossier, cas):
    sources = {}
    for nom in sorted({c[0] for c in cas if c[0].startswith("comp")}):
        fichiers = [dossier / f"{nom}{ext}" for ext in (".ctt", ".ectt")] if dossier else []
        fichiers = [f for f in fichiers if f.is_file()]
        if len(fichiers) != 1:
            raise ValueError(f"{nom} : fournir un unique .ctt ou .ectt via --itc-dossier.")
        sources[nom] = fichiers[0]
    return sources


def contexte(args, reglage, sources, cas):
    if not args.recette:
        if git("status", "--porcelain"):
            raise ValueError("Arbre modifié : utiliser une révision commitée.")
        cpuset = os.environ.get("BENCH_CPUSET", "")
        if not cpuset.isdecimal() or not hasattr(os, "sched_getaffinity") or os.sched_getaffinity(0) != {int(cpuset)}:
            raise ValueError("Réserver un cœur avec taskset et indiquer le même cœur dans BENCH_CPUSET.")
        if args.jeu in (DEVELOPPEMENT, VERDICT):
            lns = kernel.SOURCES / "Lns.java"
            texte = lns.read_text(encoding="utf-8")
            defaut = tuple(int(re.search(rf"\b{nom}\s*=\s*([\d_]+)", texte)[1].replace("_", ""))
                           for nom in ("TAILLE_DEPART", "COUPS_MIN_FENETRE"))
            if defaut != reglage:
                raise ValueError("Le réglage retenu doit être intégré au noyau puis l’image reconstruite.")
    image = e6.image_digest(args.image) if args.jeu in (DEVELOPPEMENT, VERDICT) else None
    return dict(jeu=args.jeu, recette=args.recette, image=image, revision=git("rev-parse", "HEAD"),
                hote=os.environ.get("BENCH_HOST_ID", gethostname()), partie=args.partie, cas=cas, reglage=reglage,
                sources={nom: sha256(fichier.read_bytes()).hexdigest() for nom, fichier in sources.items()})


def executer(args, cas, sources, reglage):
    selection = partie(list(enumerate(cas)), args.partie)
    if not selection:
        raise ValueError("Aucune instance pour cette partie.")
    environnement = contexte(args, reglage, sources, cas)
    args.sortie.mkdir(parents=True, exist_ok=False)
    temoins = args.sortie / "solutions"
    temoins.mkdir()
    write_json(args.sortie / "environnement.json", environnement)
    with (args.sortie / "passages.jsonl").open("x", encoding="utf-8") as sortie:
        for numero, identite in selection:
            instance = instance_de(identite, args.jeu, sources)
            source = sources.get(identite[0])
            if source and sha256(source.read_bytes()).hexdigest() != environnement["sources"][identite[0]]:
                raise ValueError(f"Source ITC modifiée : {source.name}.")
            for numero_bras, bras_actif in enumerate(bras(args.jeu, numero)):
                if args.arret_partage and args.arret_partage.exists():
                    raise SystemExit("Campagne arrêtée par une autre partie.")
                ligne, solution = passage(instance, identite, args.jeu, bras_actif, reglage,
                                          5 if args.recette else 60, environnement)
                if solution is not None:
                    write_json(temoins / f"{numero}-{numero_bras}.json", solution)
                sortie.write(json.dumps(ligne, ensure_ascii=False) + "\n")
                sortie.flush()
                print(identite, bras_actif, ligne["verdict"], flush=True)
                if p3_rapport.non_fiable(ligne):
                    if args.arret_partage:
                        args.arret_partage.touch()
                    write_json(args.sortie / "arret.json", dict(verdict="NON FIABLE", passage=ligne))
                    raise SystemExit("NON FIABLE : campagne arrêtée.")
                if ligne["execution_invalide"]:
                    if args.arret_partage:
                        args.arret_partage.touch()
                    raise SystemExit(f"Exécution invalide : {ligne['execution_invalide']}.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jeu", choices=(CALIBRAGE, DEVELOPPEMENT, ABLATIONS, VERDICT))
    parser.add_argument("--graines", nargs="+", type=int, help="Graines de calibrage, entre 1 et 99.")
    parser.add_argument("--recette", action="store_true")
    parser.add_argument("--estimate", action="store_true")
    parser.add_argument("--partie", default="1/1")
    parser.add_argument("--arret-partage", type=Path, help="Fichier d'arrêt commun aux parties.")
    parser.add_argument("--sortie", type=Path)
    parser.add_argument("--image", default="planner-solver:p3")
    parser.add_argument("--itc-dossier", type=Path)
    parser.add_argument("--calibrage", type=Path)
    parser.add_argument("--accord-chef", action="store_true")
    parser.add_argument("--developpement", nargs="+", type=Path, help="Dossiers bruts du développement.")
    args = parser.parse_args(argv)
    if args.graines is not None and args.jeu != CALIBRAGE:
        parser.error("--graines est réservé au calibrage.")
    try:
        if args.jeu == VERDICT and (args.recette or not args.accord_chef or not args.developpement):
            parser.error("Le jeu scellé exige l’accord du chef et les passages de développement.")
        cas = grille(args.jeu, args.graines, args.recette)
        if args.estimate:
            n = len(partie(cas, args.partie)) * len(bras(args.jeu, 0))
            print(f"{n} calculs, {n * (5 if args.recette else 60) / 3600:.2f} h de budget pur.")
            return 0
        if args.sortie is None:
            parser.error("--sortie est obligatoire.")
        if int(args.partie.split("/")[-1]) > 1 and args.arret_partage is None:
            parser.error("Plusieurs parties exigent un --arret-partage commun.")
        if args.arret_partage and (args.arret_partage.exists() or not args.arret_partage.parent.is_dir()):
            parser.error("Le fichier d'arrêt doit être absent dans un dossier commun existant.")
        reglage = None if args.jeu == CALIBRAGE else lire_reglage(args.calibrage, args.recette)
        if args.jeu == VERDICT:
            lignes, env = p3_rapport.charger(args.developpement)
            verdict = p3_rapport.rapport(lignes, env)
            if (env["jeu"] != DEVELOPPEMENT or env["recette"] or tuple(env["reglage"]) != reglage
                    or verdict["verdict"] != "FAVORABLE" or env["image"] != e6.image_digest(args.image)
                    or env["revision"] != git("rev-parse", "HEAD")):
                parser.error("Le développement doit être favorable, sur la même image, révision et réglage.")
        executer(args, cas, sources_itc(args.itc_dossier, cas), reglage)
    except (ValueError, OSError, CalledProcessError, KeyError) as erreur:
        parser.error(str(erreur))


if __name__ == "__main__":
    raise SystemExit(main())
