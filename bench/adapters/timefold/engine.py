"""Calcul par le solveur de Planner : un conteneur neuf par calcul, statut décidé par le vérificateur (contrat, § 5 et § 7)."""
from __future__ import annotations

import copy
from time import perf_counter

from bench.adapters.milp_model import profile_instance
from bench.adapters.pinned import REFUS_EPINGLEES, refus_epinglees
from bench.adapters.records import changed_assignments, gap, initial, reporter_part_placee, solution_digest, validate_record
from bench.verifier import verify

from .service import ServiceError, SolverService, image_digest, phases


def to_solution(instance: dict, state: dict, solver: str) -> dict:
    """Réponse du service au format solution.v1."""
    return {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": solver,
            "assignments": [{"lesson_id": x["id"], "slot_id": x.get("creneauId"), "room_id": x.get("salleId")} for x in state["lecons"]]}


def warm(problem: dict, solution: dict) -> dict:
    """Problème dont les leçons partent de la solution donnée (non épinglées)."""
    placed = {a["lesson_id"]: a for a in solution["assignments"]}
    problem = copy.deepcopy(problem)
    for lesson in problem["lecons"]:
        old = placed.get(lesson["id"])
        if old and not lesson["epinglee"]:
            lesson["creneau"] = {"id": old["slot_id"]} if old["slot_id"] is not None else None
            lesson["salle"] = {"id": old["room_id"]} if old["room_id"] is not None else None
    return problem


def _warm_jvm(service: SolverService) -> None:
    """Chauffe écartée : un calcul minimal, pour ne pas mesurer le chargement des classes."""
    slot = {"id": 1, "jour": 1, "debut": 480, "fin": 540, "rang": 1, "regime": "initiale", "suivantId": None, "finAvecSuivant": None}
    lesson = {"id": "w", "enseignementId": 1, "coursId": 1, "type": "TD", "regime": "initiale", "longueur": 1, "enseignants": [1], "groupes": [1],
              "groupesDirects": [1], "feuilles": [1], "effectif": 1, "equipementsRequis": [], "distanciel": False, "epinglee": False}
    service.solve({"creneaux": [slot], "voeux": [], "ressources": [], "lecons": [lesson], "parametres": {},
                   "salles": [{"id": 1, "nom": "w", "capacite": 9, "type": "salle", "equipements": [], "campusId": 1}]}, 5)


class _Watcher:
    """Première solution vérifiée faisable et dernière amélioration, vues au rythme des lectures."""

    def __init__(self, prepared: dict, instance: dict, solver: str):
        self.prepared, self.instance, self.solver = prepared, instance, solver
        self.first = self.best_at = self.best = None

    def __call__(self, moment: float, state: dict) -> None:
        if state.get("score") is None:
            return
        key = (state["dur"], state["moyen"], state["souple"])
        if self.best is None or key > self.best:
            self.best, self.best_at = key, moment
        if self.first is None and state["dur"] == 0:
            if verify(self.prepared, to_solution(self.instance, state, self.solver))["feasible"]:
                self.first = moment


def _judge(record: dict, result: dict, prepared: dict, instance: dict, watcher: _Watcher, solver: str, warm_start) -> dict | None:
    """Statut et mesures de qualité : le vérificateur décide, l'annonce du service est seulement consignée."""
    state = result["state"]
    record["status_claimed"] = f"{state['statut']} {state.get('score')}"
    if state["statut"] == "ECHEC":
        record.update(status="error", error=((state.get("erreur") or "échec sans message").splitlines()[0])[:300])
        return None
    began = perf_counter()
    solution = to_solution(instance, state, solver)
    report = verify(prepared, solution)
    record.update(t_verify=perf_counter() - began, hard_violations=report["hard"], medium_penalties=report["medium"],
                  soft_penalties=report["soft"], t_best=watcher.best_at, invalid=bool(state.get("dur") == 0 and not report["feasible"]))
    reporter_part_placee(record, report)
    if report["inherited_violations"]:
        record.update(status="error", error=REFUS_EPINGLEES, t_best=None)
        return None
    if not report["feasible"]:
        record["status"] = "timeout" if result["killed"] else "unknown"
        return solution
    record.update(status="feasible", objective=report["objective"], gap_unified=gap(report["objective"], None),
                  solution_sha256=solution_digest(solution), t_first=watcher.first if watcher.first is not None else result["total"])
    if warm_start is not None:
        record["assignments_changed"] = changed_assignments(solution, warm_start)
    return solution


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None, *, image=None, limits="vps", solver="planner", poll=0.2):
    """Rend (run_record, solution). Le solveur n'a qu'un fil et une graine fixe : `threads` n'est pas transmis."""
    record = initial(instance, solver, profile, seed, 1, time_limit, warm_start)
    error = ("Cet adaptateur Timefold ne prend pas en charge le calendrier v1.3."
             if "calendrier" in instance["problem"] else refus_epinglees(instance))
    if error:
        record.update(status="error", error=error)
        validate_record(record)
        return record, None
    prepared = profile_instance(instance, profile)
    problem = warm(prepared["problem"], warm_start) if warm_start else prepared["problem"]
    watcher, solution, began = _Watcher(prepared, instance, solver), None, perf_counter()
    with SolverService(limits=limits, image=image) as service:
        _warm_jvm(service)
        before, known = service.cpu_seconds(), len(phases(service.logs()))
        record.update(image_digest=image_digest(image), solver_version="planner-timefold-1.35.0", t_prepare=perf_counter() - began)
        try:
            result = service.solve(problem, max(5, int(time_limit)), poll=poll, on_state=watcher)
        except ServiceError as error:
            record.update(status="error", error=str(error)[:300], status_claimed=f"HTTP {error.status}")
        else:
            after, steps = service.cpu_seconds(), phases(service.logs())[known:]
            record.update(peak_rss_mb=service.peak_mb(), oom=service.oom_killed(), t_total=result["total"], t_build=result["post"],
                          t_search=steps[-1]["ms"] / 1000 if steps else None, trajectory=result["trajectory"],
                          nodes_or_iterations=sum(p["steps"] for p in steps) if steps else None,
                          cpu_time=after - before if after is not None and before is not None else None)
            solution = _judge(record, result, prepared, instance, watcher, solver, warm_start)
    validate_record(record)
    return record, solution
