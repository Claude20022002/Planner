"""M0 (MOT-14, CX-34) : mesures préalables à l'optimisation du noyau, rapportées sans seuil.

Quatre expériences (étude `docs/conception/moteur-planification/mot-14-optimisation-noyau.md`, § 9) :
  profil   profil JFR du noyau en ligne de commande, sans calendrier, à 20 000 000 coups ;
  graines  dispersion du coût entre cinq graines de recherche, grille de développement d'E6 en `core` ;
  sondage  effet du sondage du service (2 s contre 0,2 s), aux limites de production (1,5 CPU, 640 Mio) ;
  temps    coût du vérificateur à 15, 30 et 60 s, graine fixe, sans arrêt sans progrès.

    python -m bench.runner.m0 <expérience> --sortie DOSSIER [--partie 1/2] [--image planner-solver:m0] [--recette]
    python -m bench.runner.m0 profil --profil-prive PROFIL.json --jfr JFR --sortie DOSSIER
    python -m bench.runner.m0 --estimate
"""

import argparse
import hashlib
from itertools import product
import json
import os
from pathlib import Path
import platform
import subprocess

from bench.runner import e6

EXPERIENCES = ("profil", "graines", "sondage", "temps")
GRAINES_RECHERCHE = (1, 2, 3, 4, 5)
REDUITS = (("S3-tight", "S5-tight"), (201, 202))
BUDGETS_TEMPS = (15, 30, 60)
SONDAGES = (2.0, 0.2)
SANS_PROGRES = 20  # comme en production pour un budget de 60 s (Moteur.Duree.de)
PROFILS = (("private-300-tight", 300, "tight"), ("private-800-medium", 800, "medium"),
           ("private-2000-tight", 2000, "tight"))
COUPS_PROFIL, GRAINE_PROFIL = 20_000_000, 201
METHODES = ("Voisinages.kempe", "Voisinages.reaffecter", "Voisinages.proposer", "Coup.collisionAvantPose",
            "Etat.modifier", "Etat.poser", "Etat.retirer", "Couplage.reaffecter", "Recuit.essayer",
            "Construction.construire", "MeilleurPartiel.conserver", "Marge.retirerEvitables")
INTERDITES = set(e6.GRAINES_SCELLEES) | set(e6.GRAINES_VERDICT)


def cas_graines(recette=False):
    """Instance (scénario, graine, profil, variante) × graine de recherche, dans un ordre tournant."""
    instances = [("S1-easy", 201, "core", None)] if recette else list(product(e6.SCENARIOS, e6.GRAINES, ("core",), e6.VARIANTES))
    graines = GRAINES_RECHERCHE[:2] if recette else GRAINES_RECHERCHE
    for numero, cas in enumerate(instances):
        decalage = numero % len(graines)
        for graine in graines[decalage:] + graines[:decalage]:
            yield cas, graine


def cas_reduits(recette=False):
    """Les 20 instances communes à `sondage` et `temps` : S3 et S5 serrés, graines 201 et 202, cinq variantes."""
    if recette:
        return [("S1-easy", 201, "core", None)]
    scenarios, graines = REDUITS
    return list(product(scenarios, graines, ("core",), e6.VARIANTES))


def cas_sondage(recette=False):
    for numero, cas in enumerate(cas_reduits(recette)):
        for sondage in SONDAGES if numero % 2 == 0 else SONDAGES[::-1]:
            yield cas, sondage


def cas_temps(recette=False):
    budgets = (5, 10) if recette else BUDGETS_TEMPS
    for numero, cas in enumerate(cas_reduits(recette)):
        decalage = numero % len(budgets)
        for budget in budgets[decalage:] + budgets[:decalage]:
            yield cas, budget


def partie(cas, texte):
    """Garde la part `i/n` d'une liste de cas, en tranches alternées (une partie par cœur réservé)."""
    i, n = map(int, texte.split("/"))
    if not 1 <= i <= n:
        raise ValueError("Partie attendue sous la forme i/n, avec 1 ≤ i ≤ n.")
    return [c for k, c in enumerate(cas) if k % n == i - 1]


def verifier_graines(cas):
    for (_, graine, _, _), *_ in cas:
        if graine in INTERDITES:
            raise ValueError(f"Graine {graine} scellée : M0 ne la génère pas.")


def estimer():
    """Nombre de calculs et durée de calcul pure, en heures, par expérience."""
    graines = list(cas_graines())
    temps = list(cas_temps())
    return dict(profil=dict(calculs=len(PROFILS), heures=None),
                graines=dict(calculs=len(graines), heures=round(len(graines) * 60 / 3600, 2)),
                sondage=dict(calculs=len(list(cas_sondage())), heures=round(len(list(cas_sondage())) * 70 / 3600, 2)),
                temps=dict(calculs=len(temps), heures=round(sum(b for _, b in temps) / 3600, 2)))


def ligne(cas, record, **extra):
    scenario, graine, profil, variante = cas
    medium = sum((record.get("medium_penalties") or {}).values())
    return dict(scenario=scenario, graine=graine, profil=profil, variante=variante, instance_id=record["instance_id"],
                status=record["status"], objective=record.get("objective"), medium=medium,
                n_unplaced=record.get("n_unplaced"), t_first=record.get("t_first"), t_best=record.get("t_best"),
                t_total=record.get("t_total"), cpu_time=record.get("cpu_time"), peak_rss_mb=record.get("peak_rss_mb"),
                error=record.get("error"), **extra)


def jouer_graines(cas, sortie, recette):
    from bench.kernel import solve
    budget = 5 if recette else 60
    for (instance_cas, graine) in cas:
        record, _ = solve(e6.instance_de(*instance_cas), budget, 1, graine, instance_cas[2], idle_seconds=SANS_PROGRES)
        ecrire(sortie, ligne(instance_cas, record, experience="graines", graine_recherche=graine, budget=budget))


def jouer_temps(cas, sortie, recette):
    from bench.kernel import solve
    for (instance_cas, budget) in cas:
        record, _ = solve(e6.instance_de(*instance_cas), budget, 1, 1, instance_cas[2])
        ecrire(sortie, ligne(instance_cas, record, experience="temps", budget=budget))


def jouer_sondage(cas, sortie, recette, image):
    from bench.adapters.planner_noyau import solve
    budget = 5 if recette else 60
    for (instance_cas, sondage) in cas:
        trace = {}
        record, _ = solve(e6.instance_de(*instance_cas), budget, 1, instance_cas[1], instance_cas[2],
                          moteur="noyau", image=image, telemetrie=trace, poll=sondage, limites="vps")
        ecrire(sortie, ligne(instance_cas, record, experience="sondage", sondage=sondage, budget=budget,
                             verdict=trace.get("verdict"), utilise=(trace.get("moteur") or {}).get("utilise")))


def ecrire(sortie, donnees):
    sortie.write(json.dumps(donnees, ensure_ascii=False) + "\n")
    sortie.flush()
    print(donnees["experience"], donnees["scenario"], donnees["graine"], donnees["variante"], donnees["status"],
          donnees["objective"], flush=True)


def environnement(args):
    revision = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    sale = subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], capture_output=True, text=True).stdout
    if sale.strip() and not args.recette:
        raise SystemExit("Arbre modifié : M0 se mesure sur une révision commitée.")
    return dict(revision=revision, arbre_modifie=bool(sale.strip()), hote=os.environ.get("BENCH_HOST_ID", platform.node()),
                cpuset=os.environ.get("BENCH_CPUSET"), experience=args.experience, partie=args.partie,
                image=args.image, recette=args.recette, python=platform.python_version(),
                profil_prive=profil_prive(args))


def profil_prive(args):
    """Empreinte du profil préparé (jamais son contenu) ; « supposé » sans chemin."""
    chemin = getattr(args, "profil_prive", None)
    return "suppose" if chemin is None else hashlib.sha256(Path(chemin).read_bytes()).hexdigest()


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("experience", nargs="?", choices=EXPERIENCES)
    parser.add_argument("--sortie", type=Path)
    parser.add_argument("--partie", default="1/1")
    parser.add_argument("--image", default="planner-solver:m0")
    parser.add_argument("--jfr", default="jfr", help="outil jfr du JDK (profil seulement)")
    parser.add_argument("--profil-prive", type=Path,
                        help="profil préparé du supérieur privé, hors du dépôt (profil seulement ; requis hors recette)")
    parser.add_argument("--recette", action="store_true", help="budgets de 5 s, cas minimaux : contrôle, pas mesure")
    parser.add_argument("--estimate", action="store_true")
    args = parser.parse_args(argv)
    if args.estimate:
        print(json.dumps(estimer(), ensure_ascii=False, indent=1))
        return 0
    if args.experience is None or args.sortie is None:
        parser.error("indiquer une expérience et --sortie")
    if args.experience == "profil" and args.profil_prive is None and not args.recette:
        parser.error("profil : indiquer --profil-prive (le profil préparé du supérieur privé, hors du dépôt)")
    args.sortie.mkdir(parents=True, exist_ok=True)
    suffixe = args.partie.replace("/", "-sur-")
    (args.sortie / f"environnement-{args.experience}-{suffixe}.json").write_text(
        json.dumps(environnement(args), ensure_ascii=False, indent=1), encoding="utf-8")
    if args.experience == "profil":
        from bench.runner.m0_profil import profiler
        profiler(args.sortie, args.jfr, args.profil_prive, args.recette)
        return 0
    cas = dict(graines=cas_graines, sondage=cas_sondage, temps=cas_temps)[args.experience](args.recette)
    cas = partie(list(cas), args.partie)
    verifier_graines(cas)
    with (args.sortie / f"passages-{args.experience}-{suffixe}.jsonl").open("x", encoding="utf-8") as sortie:
        if args.experience == "graines":
            jouer_graines(cas, sortie, args.recette)
        elif args.experience == "temps":
            jouer_temps(cas, sortie, args.recette)
        else:
            jouer_sondage(cas, sortie, args.recette, args.image)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
