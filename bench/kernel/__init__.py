"""Adaptateur mono-fil du noyau Java pour le banc MOT-14."""

from functools import cache
from pathlib import Path
from subprocess import CalledProcessError, TimeoutExpired, run
from tempfile import TemporaryDirectory
from time import monotonic

from bench.adapters.common import reconcile, validate_options
from bench.adapters.milp_model import profile_instance
from bench.adapters.records import initial, validate_record
from bench.verifier import DECLARED_CODES, HARD_CODES, verify
from bench.verifier.inputs import InputError, WEIGHTS

from bench.margin import overcapacity

from .export import exporter

SOURCES = Path(__file__).with_name("java")
TRAVAIL = SOURCES.parents[1] / ".local" / "kernel"
CODES = (*HARD_CODES, *WEIGHTS)


def _compteurs(rapport):
    dur, moyen, souple = (rapport[niveau] for niveau in ("hard", "medium", "soft"))
    return [*(dur[c] for c in HARD_CODES), *(souple[c] for c in WEIGHTS),
            *(niveau[c] for niveau in (dur, moyen, souple) for c in DECLARED_CODES)]


@cache
def compiler():
    """Compile une fois par processus Python, dans un dossier isolé."""
    TRAVAIL.mkdir(parents=True, exist_ok=True)
    dossier = TemporaryDirectory(prefix="java-", dir=TRAVAIL)
    try:
        run(["javac", "-encoding", "UTF-8", "--release", "17", "-d", dossier.name,
             *sorted(map(str, SOURCES.glob("*.java")))], check=True, capture_output=True, text=True, timeout=60)
    except BaseException:
        dossier.cleanup()
        raise
    return dossier


def commande(chemin, *options):
    """Construit la commande Java mono-fil à partir d'un export N1."""
    return ["java", "-XX:+UseSerialGC", "-XX:ActiveProcessorCount=1", "-cp",
            compiler().name, "Noyau", str(chemin), *map(str, options)]


def lire_resultat(texte, index):
    """Découpe le témoin, la trajectoire et les compteurs produits par Java."""
    entete, *lignes = texte.splitlines()
    formatage, coups, evaluations, temps, cout, preparation, restantes = entete.split()
    if formatage != "RESULT":
        raise ValueError(f"Résultat Java illisible : {entete}.")
    placements, trace, brut, surplus, acceptations = [], [], None, 0, None
    partiel = False
    for ligne in lignes:
        code, *champs = ligne.split()
        if code == "TRACE":
            trace.append([float(champs[0]), int(champs[1]), None])
        elif code == "SCORE":
            compteurs = list(map(int, champs))
            if len(compteurs) == 2 + len(CODES) + 3 * len(DECLARED_CODES) + 3:
                volume = compteurs.pop()
            else:
                volume = 0
            *brut, _, surplus = compteurs
        elif code == "PARTIEL":
            partiel = True
        elif code == "HERITEES":
            continue
        elif code == "ACCEPTES":
            acceptations = tuple(map(int, champs))
        else:
            placements.append(tuple(map(int, (code, *champs))))
    resultat = dict(t_search=float(temps), t_build=float(preparation), nodes_or_iterations=int(evaluations),
                    trajectory=trace, solver_version="kernel-cx10", status_claimed="unknown" if brut is None or partiel else "feasible")
    if acceptations is not None:
        resultat["acceptations"], resultat["coups_recuit"] = acceptations
    if brut is None:
        resultat["error"] = f"Construction incomplète. Leçons restant à placer au meilleur essai : {restantes}."
    if brut is not None:
        resultat.update(assignments=index.affectations(placements), native_objective=int(cout),
                        overcapacity_cost=surplus, missing_hours=volume)
        if trace:
            resultat.update(t_first=trace[0][0], t_best=trace[-1][0])
    if partiel:
        resultat["error"] = f"Construction incomplète. Leçons restant à placer au meilleur essai : {restantes}."
    return resultat, brut, int(coups)


def _comparer(instance, solution, profile, resultat, brut):
    releve = verify(profile_instance(instance, profile), solution)
    attendu = [releve["objective"], releve["preferred_max"], *_compteurs(releve)]
    return (brut == attendu and resultat["native_objective"] == attendu[0]
            and resultat["overcapacity_cost"] == releve["soft"].get("s10_overcapacity", 0)
            and resultat["missing_hours"] == releve["medium"].get("m01_missing", 0))


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None, stop_first=False, *, _ablation=None):
    """Calcule un témoin et donne le statut à partir du vérificateur indépendant."""
    validate_options(profile, time_limit, threads, seed)
    record = initial(instance, "kernel", profile, seed, threads, time_limit, warm_start)
    if threads != 1:
        record.update(status="error", t_total=0, error="Le noyau accepte un seul fil de calcul.")
        validate_record(record)
        return record, None
    solution = None
    debut = monotonic()
    try:
        compiler()
        # La compilation du binaire est préalable à la mesure de recherche.
        debut = monotonic()
        with TemporaryDirectory(prefix="run-", dir=TRAVAIL) as dossier:
            chemin = Path(dossier) / "instance.n1"
            index = exporter(instance, chemin, profile, warm_start)
            record["t_prepare"] = monotonic() - debut
            restant = time_limit - record["t_prepare"]
            marge = min(0.7, restant * 0.35)
            if restant <= 0:
                raise TimeoutExpired("Noyau", time_limit)
            options = ["--feasibility"] if stop_first else []
            if _ablation:
                options.extend(["--ablation", _ablation])
            sortie = run(commande(chemin, "--seconds", restant - marge, "--seed", seed, *options), check=True,
                         capture_output=True, text=True, encoding="utf-8", timeout=restant)
            resultat, brut, _ = lire_resultat(sortie.stdout, index)
            if "calendrier" in instance["problem"]:
                resultat["solver_version"] = "kernel-cx17"
            record["t_build"] = resultat["t_build"]
            decalage = record["t_prepare"] + record["t_build"]
            for point in resultat["trajectory"]:
                point[0] += decalage
            for instant in ("t_first", "t_best"):
                if instant in resultat:
                    resultat[instant] += decalage
            solution = reconcile(record, resultat, instance, warm_start, False)
            depassements = overcapacity(instance["problem"], solution["assignments"]) if solution is not None else []
            if solution is not None and not _comparer(instance, solution, profile, resultat, brut):
                record.update(status="error", invalid=True, error="Le décompte Java diffère du vérificateur.",
                              objective=None, solution_sha256=None, t_first=None, t_best=None, gap_unified=None)
                solution = None
            if solution is not None and depassements:
                solution["overcapacity"] = depassements
    except TimeoutExpired as erreur:
        if erreur.cmd == "Noyau" or Path(erreur.cmd[0]).stem.lower() == "java":
            record.update(status="timeout")
        else:
            record.update(status="error", error="Délai de compilation Java dépassé.")
    except CalledProcessError as erreur:
        detail = erreur.stderr
        if isinstance(detail, bytes):
            detail = detail.decode("utf-8", errors="replace")
        record.update(status="error", error=(detail or str(erreur)).strip())
    except (OSError, ValueError, InputError) as erreur:
        record.update(status="error", error=str(erreur))
    record["t_total"] = monotonic() - debut
    validate_record(record)
    return record, solution


__all__ = ["solve"]
