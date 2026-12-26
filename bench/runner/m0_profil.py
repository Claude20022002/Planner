"""M0, expérience `profil` : où le noyau passe son temps, sans calendrier, sur le supérieur privé simulé.

Le noyau tourne en ligne de commande (un fil), sans départ fourni, comme en production (`LeconsN1` n'envoie
aucun départ). JFR échantillonne la pile ; on rapporte la part des échantillons par méthode, en cadre du haut
(« propre ») et en présence dans la pile (« incluse »). Les durées de ces passages ne sont pas des mesures de débit.
"""

from collections import Counter
import json
from pathlib import Path
import re
from subprocess import run

from bench.field.parameters import VERSION, hypotheses
from bench.generator import generate
from bench.kernel import commande, lire_resultat
from bench.kernel.export import exporter

NOYAU = "ma.hestim.solver.noyau."
CADRE = re.compile(r"^\s+([\w.$<>]+)\(.*?line: (\d+)", re.M)


def profil_suppose():
    """Profil du supérieur privé fait des seules hypothèses du banc (aucune donnée terrain) : contrôles seulement."""
    parametres, _ = hypotheses()
    parametres["seances_par_cours"] = dict(low=1, mode=2, high=4, unit="seance", n_obs=0, provenance="assumed")
    return dict(schema_version=VERSION, context="private_higher_ed", parameters=parametres)


def charger_profil(chemin):
    """Profil préparé du supérieur privé, lu hors du dépôt ; sans chemin, le profil supposé."""
    return profil_suppose() if chemin is None else json.loads(Path(chemin).read_text(encoding="utf-8"))


def instance_privee(etudiants, tension, graine, profil):
    return generate(dict(scenario="private_higher_ed", students=etudiants, tension=tension, profile=profil),
                    seed=graine)


def analyser(texte, methodes):
    """Parts propres et incluses des échantillons JFR qui passent par le noyau."""
    propres, incluses, total = Counter(), Counter(), 0
    for evenement in texte.split("jdk.ExecutionSample")[1:]:
        cadres = [nom for nom, _ in CADRE.findall(evenement)]
        if not any(nom.startswith(NOYAU) for nom in cadres):
            continue
        total += 1
        propres[cadres[0].removeprefix(NOYAU)] += 1
        for nom in {c.removeprefix(NOYAU) for c in cadres if c.startswith(NOYAU)}:
            incluses[nom] += 1
    part = lambda n: round(100 * n / total, 1) if total else 0.0  # noqa: E731
    return dict(echantillons=total,
                propres_pct=[[nom, part(n)] for nom, n in propres.most_common(20)],
                incluses_pct={m: part(incluses[m]) for m in methodes})


def profiler(dossier, jfr, profil_prive, recette=False):
    from bench.runner.m0 import COUPS_PROFIL, GRAINE_PROFIL, METHODES, PROFILS
    profils = PROFILS[:1] if recette else PROFILS
    coups = 200_000 if recette else COUPS_PROFIL
    profil = charger_profil(profil_prive)
    resultats = {}
    for nom, etudiants, tension in profils:
        instance = instance_privee(etudiants, tension, GRAINE_PROFIL, profil)
        chemin = Path(dossier) / f"{nom}.n1"
        index = exporter(instance, chemin, "core")
        enregistrement = Path(dossier) / f"{nom}.jfr"
        cmd = commande(chemin, "--moves", coups, "--seed", GRAINE_PROFIL, "--stats")
        cmd.insert(1, f"-XX:StartFlightRecording=filename={enregistrement},settings=profile")
        sortie = run(cmd, check=True, capture_output=True, text=True, encoding="utf-8", timeout=1800)
        # JFR annonce l'enregistrement sur la sortie standard, avant la ligne RESULT du noyau.
        resultat, _, effectues = lire_resultat(sortie.stdout[sortie.stdout.index("RESULT "):], index)
        texte = run([jfr, "print", "--events", "jdk.ExecutionSample", "--stack-depth", "64", str(enregistrement)],
                    check=True, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
        resultats[nom] = dict(lecons=len(instance["problem"]["lecons"]), coups=effectues,
                              evaluations=resultat["nodes_or_iterations"], secondes=resultat["t_search"],
                              statut=resultat["status_claimed"], **analyser(texte, METHODES))
        print(nom, resultats[nom]["echantillons"], "échantillons", flush=True)
    (Path(dossier) / "profil.json").write_text(json.dumps(resultats, ensure_ascii=False, indent=1), encoding="utf-8")
    return resultats
