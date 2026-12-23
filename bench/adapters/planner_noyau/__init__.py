"""Compare les deux moteurs du même service sans créditer un relais au noyau."""

from fractions import Fraction
from time import perf_counter

from bench.adapters.milp_model import profile_instance
from bench.adapters.records import gap, initial, reporter_part_placee, solution_digest, validate_record
from bench.adapters.timefold.engine import _warm_jvm, to_solution, warm
from bench.adapters.timefold.service import ServiceError, SolverService, image_digest, phases
from bench.verifier import InputError, verify

MOTEURS = {"timefold": "timefold", "noyau": "planner-noyau"}
GARDE_HTTP = 2
IMAGE_E6 = "planner-solver:cx27"


class Suivi:
    """Date la première solution complète et la dernière amélioration vérifiées."""

    def __init__(self, instance, solveur, moteur):
        self.instance, self.solveur, self.moteur = instance, solveur, moteur
        self.premier = self.meilleur = self.qualite = None

    def __call__(self, instant, etat):
        identite = etat.get("moteur")
        if not etat.get("lecons") or not isinstance(identite, dict) or identite.get("utilise") != self.moteur:
            return
        try:
            rapport = verify(self.instance, to_solution(self.instance, etat, self.solveur))
        except (InputError, KeyError, TypeError):
            return  # Le témoin final sera contrôlé et consigné, même si une lecture de progrès est inexploitable.
        self.observer(instant, rapport)

    def observer(self, instant, rapport):
        if rapport["feasible"]:
            qualite = (1, -rapport["medium_total"], -rapport["objective"])
            if self.premier is None:
                self.premier = instant
        elif rapport["partial"] and all(rapport["placed_share"][cle][1] for cle in ("worst_leaf", "total")):
            parts = rapport["placed_share"]
            qualite = (0, Fraction(*parts["worst_leaf"]), Fraction(*parts["total"]), -rapport["objective_placed"])
        else:
            return
        if self.qualite is None or qualite > self.qualite:
            self.qualite, self.meilleur = qualite, instant


def juger(compte, mesure, instance, suivi, trace, moteur):
    """Le vérificateur juge les affectations. Le verdict E6 juge aussi leur provenance."""
    etat = mesure["state"] or {}
    trace.update(moteur=etat.get("moteur"), fautesHeritees=etat.get("fautesHeritees"),
                 arret_externe=mesure["killed"], budget_accepte=mesure["requested"])
    identite = trace["moteur"] if isinstance(trace["moteur"], dict) else {}
    relais = moteur == "noyau" and identite.get("demande") == "noyau" and identite.get("utilise") == "timefold"
    provenance = identite.get("demande") == moteur and identite.get("utilise") == moteur
    compte["status_claimed"] = f"{etat.get('statut')} {etat.get('score')}" if etat else None
    if etat.get("statut") == "ECHEC":
        compte.update(status="error", error=str(etat.get("erreur") or "Échec du service")[:300])
        trace["verdict"] = "relais" if relais else "erreur"
        return None
    if not etat.get("lecons"):
        compte["status"] = "timeout" if mesure["killed"] else "unknown"
        trace["verdict"] = "relais" if relais else compte["status"]
        return None

    debut = perf_counter()
    try:
        solution = to_solution(instance, etat, compte["solver"])
        rapport = verify(instance, solution)
    except (InputError, KeyError, TypeError) as erreur:
        compte.update(status="error", invalid=True, error=str(erreur)[:300])
        trace["verdict"] = "relais" if relais else "invalide"
        return None
    non_placees = rapport["n_unplaced"]
    references = rapport["hard"]["c02_unknown_reference"]
    nouvelles = rapport["hard_total"] - non_placees - references - sum(rapport["inherited_violations"].values())
    annonce_complete = etat.get("valide", etat.get("dur") == 0 and non_placees == 0)
    compte.update(t_verify=perf_counter() - debut, hard_violations=rapport["hard"], medium_penalties=rapport["medium"],
                  soft_penalties=rapport["soft"], inherited_violations=rapport["inherited_violations"],
                  n_unplaced=non_placees, invalid=bool(annonce_complete and not rapport["feasible"]))
    reporter_part_placee(compte, rapport)
    trace.update(fautes_nouvelles=nouvelles, cout_partiel=rapport.get("objective_placed"))
    if rapport["feasible"]:
        cout = rapport["objective"]
        compte.update(status="feasible", objective=cout, gap_unified=gap(cout, None),
                      solution_sha256=solution_digest(solution))
    elif mesure["killed"] and not rapport["partial"]:
        compte["status"] = "timeout"
    if provenance:
        suivi.observer(mesure["total"], rapport)
        compte.update(t_first=suivi.premier, t_best=suivi.meilleur)
    if relais:
        verdict = "relais"
    elif not provenance or nouvelles or references or compte["invalid"]:
        verdict = "invalide"
    elif mesure["killed"]:
        verdict = "timeout"
    else:
        verdict = "resolu" if rapport["feasible"] else "partiel" if rapport["partial"] else "unknown"
    trace["verdict"] = verdict
    return solution


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None, *,
          moteur="noyau", image=IMAGE_E6, telemetrie=None, poll=0.2, limites="e6", recherches=None, lns=None):
    """API du banc. E6 ajoute les champs de réponse dans la télémétrie, à côté de run_record.v1.

    `limites` : profil de conteneur du service (`e6` pour E6 ; `vps`, celui de la production, pour M0).
    `recherches` : `SOLVER_RECHERCHES` du service (P1) ; `lns` : `SOLVER_LNS` (P3), booléen.
    Absents, le défaut du service (1 recherche, pas de LNS) : E6 et M0 inchangés."""
    if lns is not None and type(lns) is not bool:
        raise ValueError("lns doit être True, False ou None.")
    if moteur not in MOTEURS or threads != 1 or type(time_limit) is not int or not 5 <= time_limit <= 600:
        raise ValueError("E6 exige un moteur connu, un fil de recherche et un budget entier de 5 à 600 secondes.")
    solveur = MOTEURS[moteur]
    compte = initial(instance, solveur, profile, seed, threads, time_limit, warm_start)
    trace = dict(moteur=None, fautesHeritees=None, verdict="erreur")
    instance = profile_instance(instance, profile)
    probleme = warm(instance["problem"], warm_start) if warm_start is not None else instance["problem"]
    suivi = Suivi(instance, solveur, moteur)
    debut = perf_counter()
    solution = None
    env = {"SOLVER_MOTEUR": moteur}
    if recherches is not None:
        env["SOLVER_RECHERCHES"] = str(recherches)
    if lns is not None:
        env["SOLVER_LNS"] = "oui" if lns else "non"
    with SolverService(limits=limites, image=image, env=env) as service:
        _warm_jvm(service)
        before, known = service.cpu_seconds(), len(phases(service.logs()))
        compte.update(image_digest=image_digest(image), t_prepare=perf_counter() - debut)
        try:
            mesure = service.solve(probleme, time_limit, poll=poll, guard=GARDE_HTTP, on_state=suivi, borner_http=True)
        except ServiceError as erreur:
            compte.update(status="error", error=str(erreur)[:300], status_claimed=f"HTTP {erreur.status}")
            trace["http_code"] = erreur.status
        except OSError as erreur:
            delai = isinstance(getattr(erreur, "reason", erreur), TimeoutError)
            compte.update(status="timeout" if delai else "error", error=str(erreur)[:300])
            trace.update(arret_externe=delai, verdict="timeout" if delai else "incident_http")
        else:
            compte.update(t_total=mesure["total"], t_build=mesure["post"], trajectory=mesure["trajectory"])
            solution = juger(compte, mesure, instance, suivi, trace, moteur)
        after, etapes = service.cpu_seconds(), phases(service.logs())[known:]
        compte.update(peak_rss_mb=service.peak_mb(), oom=service.oom_killed(),
                      cpu_time=after - before if after is not None and before is not None else None)
        if compte["oom"] and trace["verdict"] != "relais":
            trace["verdict"] = "oom"
        if etapes and moteur == "timefold":
            compte.update(t_search=etapes[-1]["ms"] / 1000, nodes_or_iterations=sum(p["steps"] for p in etapes))
    validate_record(compte)
    if telemetrie is not None:
        telemetrie.update(trace)
    return compte, solution
