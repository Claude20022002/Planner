"""Campagnes appariées E6 sur les jeux de développement, scellé ou ITC-2007."""

import argparse
from collections import Counter
from functools import lru_cache
from hashlib import sha256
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
from bench.generator.instance import problem_hash
from bench.generator.specs import PROFILS_REGLES, normalize
from bench.public import cbctt
from bench.runner.cells import Cell
from bench.verifier import WEIGHTS, verify

GRAINES = (201, 202, 203)
GRAINES_SCELLEES = (301, 302, 303)
# Scellées le 23 déc. (chef, étude d'optimisation du noyau, question 7) pour les verdicts de ses pistes :
# aucun jeu de cet outil ne les génère.
GRAINES_VERDICT = (501, 502, 503)
ITC = tuple(f"comp{i:02d}" for i in range(2, 21, 2))
JEUX = {"developpement": "e6", "scelle": "e6-scelle", "itc2007": "e6-itc2007"}
SCENARIOS = ("S3-easy", "S3-tight", "S5-easy", "S5-tight")
VARIANTES = (None, "pinned_healthy", "pinned_room_clash", "pinned_unavailable", "pinned_missing_room")
RECETTE = (
    ("S1-easy", 201, "core", None),
    ("S1-easy", 202, "full", "pinned_healthy"),
    ("S1-easy", 203, "full", "pinned_room_clash"),
)
PART_EPINGLEE = 10


def paires(recette=False, jeu="developpement"):
    """Deux moteurs par instance et répétition, en alternant leur ordre de passage."""
    campagne = "e6-recette" if recette else JEUX[jeu]
    if recette:
        cas = RECETTE
    elif jeu == "itc2007":
        cas = product(ITC, (0,), PROFILS_REGLES, (None,))
    else:
        graines = GRAINES_SCELLEES if jeu == "scelle" else GRAINES
        cas = product(SCENARIOS, graines, PROFILS_REGLES, VARIANTES)
    moteurs = tuple(MOTEURS)
    for numero, (scenario, graine, profil, variante) in enumerate(cas):
        for repetition in range(1, 2 if recette else 4):
            ordre = moteurs if (numero + repetition) % 2 else moteurs[::-1]
            yield tuple(Cell(campagne, scenario, graine, MOTEURS[moteur],
                             time_limit=5 if recette else 60, profile=profil, limits="e6",
                             variant=variante, repeat=repetition) for moteur in ordre)


@lru_cache(maxsize=1)
def instance_de(scenario, graine, profil, variante, *, jeu="developpement"):
    """Construit une entrée appariée et contrôle le témoin du générateur, hors chronométrage."""
    graines, scenarios = {
        "developpement": (GRAINES, (*SCENARIOS, "S1-easy")),
        "scelle": (GRAINES_SCELLEES, SCENARIOS),
    }[jeu]
    if graine in GRAINES_VERDICT:
        raise ValueError(f"Graine {graine} scellée pour les verdicts de l'optimisation du noyau.")
    if graine not in graines or scenario not in scenarios or variante not in VARIANTES:
        raise ValueError(f"Cas hors du jeu E6 {jeu}.")
    instance = generate(dict(normalize(scenario), rule_profile=profil, variant=variante,
                             pinned_share=PART_EPINGLEE if variante else 0), seed=graine)
    rapport = verify(instance, instance["planted"])
    fautes = instance["meta"].get("planted_inherited_violations", {})
    if not rapport["feasible"] or rapport["inherited_violations"] != fautes:
        raise ValueError(f"Témoin E6 incohérent sur {instance['instance_id']}.")
    return instance


def sources_itc(dossier):
    """Sélectionne exactement une source par instance scellée."""
    sources = {}
    for nom in ITC:
        candidats = [dossier / f"{nom}{suffixe}" for suffixe in (".ctt", ".ectt")]
        fichiers = [p for p in candidats if p.is_file()]
        if len(fichiers) != 1:
            raise ValueError(f"{nom} : un seul fichier .ctt ou .ectt est attendu dans {dossier}.")
        sources[nom] = fichiers[0]
    return sources


def instance_itc(source, profil):
    """Applique les poids E6 à la conversion et signale les capacités manifestement insuffisantes."""
    instance = cbctt.convert(source)
    probleme = instance["problem"]
    poids = {nom: defaut for nom, defaut in WEIGHTS.values()}
    if profil == "core":
        poids[WEIGHTS["s09_room_change"][0]] = 0
    probleme["poidsDesRegles"] = poids
    instance["instance_hash"] = problem_hash(probleme)

    # Un cours ne peut donner qu’une séance par créneau, même après écrêtage des effectifs.
    demandes = Counter(lecon["enseignants"][-1] for lecon in probleme["lecons"])
    interdits = Counter(enseignant for enseignant, _ in {
        (voeu["enseignantId"], voeu["creneauId"]) for voeu in probleme["voeux"]
    })
    creneaux = len(probleme["creneaux"])
    raisons = []
    if len(probleme["lecons"]) > creneaux * len(probleme["salles"]):
        raisons.append("Nombre total de séances supérieur aux places salle × créneau.")
    if any(nombre > creneaux - interdits[cours] for cours, nombre in demandes.items()):
        raisons.append("Au moins un cours demande plus de séances que ses créneaux disponibles.")
    for effectif in {lecon["effectif"] for lecon in probleme["lecons"]}:
        demande = sum(lecon["effectif"] >= effectif for lecon in probleme["lecons"])
        offre = creneaux * sum(salle["capacite"] >= effectif for salle in probleme["salles"])
        if demande > offre:
            raisons.append(f"Capacité cumulée insuffisante pour les séances de {effectif} places ou plus.")
    if raisons:
        instance["expected_feasibility"] = "infeasible"
    instance["meta"]["spec"]["infaisabilite"] = raisons
    return instance


def repere_itc(source, instance, compte, solution):
    """Recalcule UD2 si les affectations sont lisibles et renseigne les références publiées."""
    borne, meilleur = cbctt.KNOWN[source.stem]
    cout = None
    if solution is not None and compte.get("n_unplaced") is not None and not compte["hard_violations"].get(
        "c02_unknown_reference", 0
    ):
        placees = [a for a in solution["assignments"] if a["slot_id"] is not None]
        if placees and all(a["room_id"] is not None for a in placees):
            cout = cbctt.itc_cost(source, {"assignments": placees})["total"]
    spec = instance["meta"]["spec"]
    return dict(cout_itc=cout, itc_borne=borne, itc_meilleur=meilleur,
                itc_complet=compte.get("n_unplaced") == 0, itc_ecretes=spec["clipped"],
                itc_infaisabilite_conversion=spec["infaisabilite"])


def anomalie(compte, trace, demande, image):
    """Détecte une comparaison inexploitable tout en gardant sa ligne brute."""
    code_http = trace.get("http_code") or 0
    if trace["verdict"] == "incident_http" or (code_http and not 400 <= code_http < 500):
        return "incident de transport ou du service HTTP"
    sans_reponse = 400 <= code_http < 500 or trace.get("arret_externe") or compte["oom"]
    if compte["image_digest"] != image or (
        trace.get("budget_accepte", compte["time_limit"] if sans_reponse else None) != compte["time_limit"]
    ):
        return "image ou budget différent du protocole"
    moteur = trace["moteur"]
    if moteur is None and not sans_reponse:
        return "moteur absent de la réponse"
    moteurs_admis = ("noyau", "timefold") if demande == "noyau" else ("timefold",)
    if moteur is not None and (not isinstance(moteur, dict) or moteur.get("demande") != demande
                              or moteur.get("utilise") not in moteurs_admis):
        return "moteur de la réponse incohérent avec la demande"
    if compte["campaign"] != "e6-recette" and compte["peak_rss_mb"] is None and not compte["oom"]:
        return "pic mémoire du cgroup indisponible"
    return None


def executer(paires_e6, destination, image, jeu="developpement", sources=None):
    """Écrit une ligne par calcul et le témoin rendu, avec un identifiant d'image immuable."""
    identifiant = image_digest(image)
    if not identifiant.startswith("sha256:") or len(identifiant) != 71:
        raise ValueError(f"Identifiant Docker illisible pour {image}.")
    git = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    sale = subprocess.run(["git", "status", "--porcelain", "--", "bench"], capture_output=True, text=True,
                          check=True).stdout.strip()
    campagne = paires_e6[0][0].experiment
    if sale and campagne != "e6-recette":
        raise ValueError("Le banc doit correspondre à la révision gelée avant la campagne E6.")
    empreintes = {nom: sha256(path.read_bytes()).hexdigest() for nom, path in (sources or {}).items()}
    instances_itc = {(nom, profil): instance_itc(path, profil)
                     for nom, path in (sources or {}).items() for profil in PROFILS_REGLES}
    destination.mkdir(parents=True, exist_ok=False)
    (destination / "solutions").mkdir()
    hote = os.environ.get("BENCH_HOST_ID", "poste-1")
    write_json(destination / "environnement.json", {
        "git_sha": git, "git_dirty": bool(sale), "image": identifiant, "systeme": platform.platform(),
        "python": platform.python_version(), "cpu": platform.processor(), "coeurs": psutil.cpu_count(),
        "cpuset": os.environ.get("BENCH_CPUSET"), "memoire_octets": psutil.virtual_memory().total,
        "charge_depart_pct": psutil.cpu_percent(interval=1), "host_id": hote, "calculs": 2 * len(paires_e6),
        "campagne": campagne, "sources_itc": empreintes,
    })
    modes = {solveur: moteur for moteur, solveur in MOTEURS.items()}
    with (destination / "passages.jsonl").open("x", encoding="utf-8", newline="\n") as sortie:
        for paire in paires_e6:
            for cellule in paire:
                if psutil.virtual_memory().available < 900 * 2**20:
                    raise RuntimeError("Exécution interrompue : moins de 900 Mio libres sur l'hôte.")
                source = sources[cellule.spec] if sources else None
                if source:
                    if sha256(source.read_bytes()).hexdigest() != empreintes[cellule.spec]:
                        raise RuntimeError(f"Source ITC modifiée pendant la campagne : {source.name}.")
                    instance = instances_itc[cellule.spec, cellule.profile]
                else:
                    instance = instance_de(cellule.spec, cellule.seed, cellule.profile, cellule.variant, jeu=jeu)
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
                if campagne in (JEUX["scelle"], JEUX["itc2007"]):
                    libres = {lecon["id"] for lecon in instance["problem"]["lecons"] if not lecon["epinglee"]}
                    ligne["seances_libres_placees"] = sum(
                        a["slot_id"] is not None and a["lesson_id"] in libres
                        for a in (solution["assignments"] if solution else ())
                    )
                if source:
                    ligne.update(repere_itc(source, instance, compte, solution))
                sortie.write(json.dumps(ligne, ensure_ascii=False) + "\n")
                sortie.flush()
                print(f"{cellule.spec} {cellule.seed} {cellule.profile} {cellule.variant} n°{cellule.repeat} "
                      f"{cellule.solver} : {trace['verdict']}", flush=True)
                if cause:
                    raise RuntimeError(f"Exécution invalide après {cellule.key()} : {cause}.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recette", action="store_true", help="Trois instances de développement, deux moteurs.")
    parser.add_argument("--jeu", choices=JEUX, default="developpement")
    parser.add_argument("--itc-dossier", type=Path, help="Dossier des sources ITC-2007 paires.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--estimate", action="store_true", help="Compte les passages sans générer ni calculer.")
    mode.add_argument("--verifier-jeu", action="store_true", help="Génère et contrôle les témoins sans solveur.")
    parser.add_argument("--image", default=IMAGE_E6)
    parser.add_argument("--sortie", type=Path, help="Nouveau dossier de résultats, obligatoire pour une mesure.")
    args = parser.parse_args(argv)
    if args.recette and args.jeu != "developpement":
        parser.error("--recette est réservée au jeu de développement.")
    if args.itc_dossier and args.jeu != "itc2007":
        parser.error("--itc-dossier exige --jeu itc2007.")
    grille = list(paires(args.recette, args.jeu))
    if args.estimate:
        enveloppe = sum(c.time_limit + GARDE_HTTP for paire in grille for c in paire)
        print(f"{2 * len(grille)} calculs, {enveloppe} s d'enveloppe HTTP hors conteneurs, chauffe et vérification.")
        return 0
    sources = None
    if args.jeu == "itc2007":
        if args.itc_dossier is None:
            parser.error("--itc-dossier est obligatoire pour lire les instances ITC-2007.")
        sources = sources_itc(args.itc_dossier)
    if args.verifier_jeu and sources:
        for nom, source in sources.items():
            spec = instance_itc(source, "full")["meta"]["spec"]
            print(f"{nom} : {len(spec['clipped'])} cours écrêtés, "
                  f"{'; '.join(spec['infaisabilite']) or 'aucune preuve locale d’infaisabilité'}")
    elif args.verifier_jeu:
        cas = {(c.spec, c.seed, c.profile, c.variant) for paire in grille for c in paire}
        for scenario, graine, profil, variante in cas:
            instance_de(scenario, graine, profil, variante, jeu=args.jeu)
        print(f"{len(cas)}/{len(cas)} témoins valides, aucun appel au solveur.")
    else:
        if args.sortie is None:
            parser.error("--sortie est obligatoire pour une mesure.")
        executer(grille, args.sortie, args.image, args.jeu, sources)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
