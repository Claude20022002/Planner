"""Assemblage des instances, solution plantée, tension et bornes du service."""

from collections import Counter
from hashlib import sha256
import json

from .specs import GenerationError

MAX_LESSONS = 5000


def canonical(value):
    """Encode un objet sous la forme canonique du banc."""
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)


def problem_hash(problem):
    """Calcule l'empreinte du corps, hors durée d'exécution."""
    return sha256(canonical({k: v for k, v in problem.items() if k != "dureeSecondes"}).encode("utf-8")).hexdigest()


def load_counts(problem, week=None):
    """Compte demande et offre en créneaux par type de ressource."""
    closed = {row["jour"] for row in problem.get("calendrier", {}).get("joursFermes", ())
              if row["semaine"] == week}
    slots = {slot["id"] for slot in problem["creneaux"] if slot["jour"] not in closed}
    teachers = {r["id"] for r in problem["ressources"] if r["nature"] == "ENSEIGNANT"}
    groups = {r["id"] for r in problem["ressources"] if r["nature"] == "GROUPE"}
    unavailable = {
        (w["enseignantId"], w["creneauId"]) for w in problem["voeux"]
        if w["type"] == "INDISPONIBLE" and w["enseignantId"] in teachers and w["creneauId"] in slots
        and (week is None or "semaines" not in w or week in w["semaines"])
    }
    demand = Counter()
    for lesson in problem["lecons"]:
        if week is not None and "semaines" in lesson and week not in lesson["semaines"]:
            continue
        length = lesson["longueur"]
        demand["rooms"] += length * (not lesson["distanciel"])
        demand["teachers"] += length * len(set(lesson["enseignants"]))
        leaves = set(lesson["feuilles"] or lesson["groupesDirects"])
        masks = lesson.get("semainesParFeuille", {}) if week is not None else {}
        demand["groups"] += length * sum(str(leaf) not in masks or week in masks[str(leaf)] for leaf in leaves)
    supply = dict(rooms=len(problem["salles"]) * len(slots),
                  teachers=len(teachers) * len(slots) - len(unavailable),
                  groups=len(groups) * len(slots))
    return demand, supply


def tensions(problem):
    """Recalcule les trois tensions à partir du problème transmis."""
    weeks = range(1, problem["calendrier"]["semaines"] + 1) if "calendrier" in problem else (None,)
    ratios = dict.fromkeys(("rho_rooms", "rho_teachers", "rho_groups"), 0)
    for week in weeks:
        demand, supply = load_counts(problem, week)
        for kind, cap in supply.items():
            if cap:
                key = f"rho_{kind}"
                ratios[key] = max(ratios[key], demand[kind] / cap)
    return ratios


def assemble(problem, spec, assignments=None, expected="unknown", proof=None):
    """Produit une enveloppe versionnée et actualise sa solution plantée."""
    for key, bound in {"lecons": MAX_LESSONS, "creneaux": 500, "salles": 2000,
                       "voeux": 200_000, "contraintesDeclarees": 2000}.items():
        if len(problem.get(key, ())) > bound:
            raise GenerationError(f"Le nombre de {key} dépasse {bound}.")
    if len(canonical(problem).encode("utf-8")) > 5_242_880:
        raise GenerationError("Le corps dépasse 5 242 880 octets.")
    digest = problem_hash(problem)
    instance_id = f"{spec['scenario']}-{spec['tension']}-{spec['seed']}-{digest[:12]}"
    ratios = tensions(problem)
    resources = Counter(r["nature"] for r in problem["ressources"])
    return dict(
        schema_version="instance.v1", instance_id=instance_id, instance_hash=digest,
        meta=dict(
            scenario=spec["scenario"], tension=spec["tension"], seed=spec["seed"],
            generator_version="1.1", spec=spec, rho=max(ratios.values()), **ratios,
            n_lessons=len(problem["lecons"]), n_slots=len(problem["creneaux"]),
            n_rooms=len(problem["salles"]), n_teachers=resources["ENSEIGNANT"],
            n_leaf_groups=resources["GROUPE"], n_students=spec["students"],
            n_subjects=spec["subjects"], variant=spec["variant"], infeasibility_proof=proof,
        ),
        problem=problem, expected_feasibility=expected,
        planted=None if assignments is None else dict(
            schema_version="solution.v1", instance_hash=digest, solver="planted",
            assignments=assignments,
        ),
    )
