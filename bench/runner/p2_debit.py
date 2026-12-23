"""P2 (MOT-14, index par position), § 9.2 (2) : débit avant et après, à coups égaux, en blocs appariés.

Protocole de CX-17 § 1 septies : 15 blocs de 3 000 000 coups, départ planté, graine 201, bras voisins dans le temps
et ordre alterné. Critère (question 9, visé le 23 déc.) : médiane appariée des coups/s après/avant ≥ 1,03 sur
privé 800 moyen, et aucun scénario sous 0,98. Chaque bloc vérifie aussi que les deux empreintes sont identiques.
À lancer sur le serveur seulement, cœur réservé (ce n'est pas une mesure de poste partagé).

    python -m bench.runner.p2_debit mesurer --profil-prive PROFIL --sortie DOSSIER [--avant 71a07faf] [--blocs 15]
    python -m bench.runner.p2_debit rapport DOSSIER
"""

from argparse import ArgumentParser
from hashlib import sha256
import json
import os
from pathlib import Path
from random import Random
from statistics import median
from subprocess import run
from tempfile import TemporaryDirectory

from bench.kernel import commande, compiler, lire_resultat
from bench.kernel.export import exporter
from bench.kernel.mesure_calendrier import empreinte
from bench.runner.m0 import PROFILS
from bench.runner.m0_profil import charger_profil, instance_privee
from bench.runner.p2_empreintes import AVANT, classes_a

COUPS, GRAINE, CIBLE, SEUIL, PLANCHER = 3_000_000, 201, "private-800-medium", 1.03, 0.98


def jouer(chemin, index, classes):
    cmd = commande(chemin, "--moves", COUPS, "--seed", GRAINE, "--stats")
    cmd[cmd.index("-cp") + 1] = str(classes)
    sortie = run(cmd, check=True, capture_output=True, text=True, encoding="utf-8", timeout=900).stdout
    resultat, _, effectues = lire_resultat(sortie, index)
    if effectues != COUPS:
        raise RuntimeError("Le bloc doit terminer le même budget de coups.")
    return dict(coups=effectues, evaluations=resultat["nodes_or_iterations"], secondes=resultat["t_search"],
                empreinte=empreinte(sortie))


def mesurer(sortie, avant_revision, blocs, profil_prive):
    sortie.mkdir(parents=True)
    tete = run(["git", "rev-parse", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()
    propre = not run(["git", "status", "--porcelain"], check=True, capture_output=True, text=True).stdout.strip()
    (sortie / "environnement.json").write_text(json.dumps(dict(
        revision=tete, arbre_propre=propre, avant=avant_revision, coups=COUPS, graine=GRAINE, blocs=blocs,
        hote=os.environ.get("BENCH_HOST_ID"), coeurs=os.environ.get("BENCH_CPUSET"),
        profil_prive=sha256(profil_prive.read_bytes()).hexdigest())) + "\n", encoding="utf-8")
    profil = charger_profil(profil_prive)
    with TemporaryDirectory(prefix="p2-debit-") as temporaire, \
            (sortie / "blocs.jsonl").open("x", encoding="utf-8") as journal:
        dossier = Path(temporaire)
        bras = dict(avant=classes_a(avant_revision, dossier), apres=Path(compiler().name))
        for scenario, etudiants, tension in PROFILS:
            instance = instance_privee(etudiants, tension, GRAINE, profil)
            chemin = dossier / f"{scenario}.n1"
            index = exporter(instance, chemin, "core", warm_start=instance["planted"])
            for bloc in range(blocs):
                ordre = ("avant", "apres") if bloc % 2 == 0 else ("apres", "avant")
                mesures = {nom: jouer(chemin, index, bras[nom]) for nom in ordre}
                if mesures["avant"]["empreinte"] != mesures["apres"]["empreinte"]:
                    raise RuntimeError(f"Empreintes différentes : {scenario}, bloc {bloc + 1}. P2 refusée.")
                for nom in ordre:
                    journal.write(json.dumps(dict(scenario=scenario, bloc=bloc, bras=nom, rang=ordre.index(nom),
                                                  **mesures[nom])) + "\n")
                journal.flush()
                print(scenario, bloc + 1, flush=True)


def rapports(paires, mesure):
    cle = "coups" if mesure == "coups/s" else "evaluations"
    return median(b[cle] / b["secondes"] / (a[cle] / a["secondes"]) for a, b in paires)


def rapport(dossier):
    par_scenario = {}
    for ligne in (dossier / "blocs.jsonl").open(encoding="utf-8"):
        r = json.loads(ligne)
        par_scenario.setdefault(r["scenario"], {}).setdefault(r["bloc"], {})[r["bras"]] = r
    hasard, tableau = Random(1), {}
    for scenario, blocs in par_scenario.items():
        paires = [(b["avant"], b["apres"]) for _, b in sorted(blocs.items()) if len(b) == 2]
        tableau[scenario] = {}
        for mesure in ("coups/s", "éval./s"):
            tirages = sorted(rapports(hasard.choices(paires, k=len(paires)), mesure) for _ in range(10_000))
            tableau[scenario][mesure] = dict(mediane_appariee=round(rapports(paires, mesure), 4), blocs=len(paires),
                                             ic95=[round(tirages[249], 4), round(tirages[9749], 4)])
    coups = {s: t["coups/s"]["mediane_appariee"] for s, t in tableau.items()}
    verdict = dict(cible=CIBLE, seuil=SEUIL, plancher=PLANCHER,
                   tenu=coups.get(CIBLE, 0) >= SEUIL and all(v >= PLANCHER for v in coups.values()))
    texte = json.dumps(dict(scenarios=tableau, verdict=verdict), ensure_ascii=False, indent=1)
    (dossier / "rapport.json").write_text(texte + "\n", encoding="utf-8")
    print(texte)
    return 0 if verdict["tenu"] else 1


def main(argv=None):
    parser = ArgumentParser(description=__doc__.splitlines()[0])
    sous = parser.add_subparsers(dest="action", required=True)
    m = sous.add_parser("mesurer")
    m.add_argument("--sortie", type=Path, required=True)
    m.add_argument("--avant", default=AVANT)
    m.add_argument("--blocs", type=int, default=15)
    m.add_argument("--profil-prive", type=Path, required=True, help="profil préparé du supérieur privé (CX-17)")
    r = sous.add_parser("rapport")
    r.add_argument("dossier", type=Path)
    args = parser.parse_args(argv)
    if args.action == "mesurer":
        return mesurer(args.sortie, args.avant, args.blocs, args.profil_prive)
    return rapport(args.dossier)


if __name__ == "__main__":
    raise SystemExit(main())
