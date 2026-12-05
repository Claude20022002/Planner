"""API du générateur et des transformations synthétiques."""

from random import Random

from bench.verifier.inputs import WEIGHTS

from .calendar import apply_calendar, normalize_calendar
from .instance import assemble
from .margins import apply_margin
from .pinned import epingler_temoins, greffer_epinglees
from .planting import Planting, add_noise, resources
from .private_higher_ed import generer_prive
from .specs import PINNED_VARIANTS, GenerationError, latin_hypercube, normalize
from .transforms import permute, perturb, relabel, restore_solution
from .variants import make_infeasible


def generate(spec, *, seed=None):
    """Construit une instance et, pour un scénario faisable, son témoin."""
    calendar = normalize_calendar(spec.get("calendar")) if isinstance(spec, dict) else None
    if calendar:
        spec = {key: value for key, value in spec.items() if key != "calendar"}
        if spec.get("n_declared") or spec.get("variant") not in (None, "margin_only"):
            raise GenerationError("calendar requiert un témoin et refuse les contraintes déclarées.")
    instance = generate_week(spec, seed)
    return apply_calendar(instance, calendar) if calendar else instance


def generate_week(spec, seed):
    if isinstance(spec, dict) and spec.get("scenario") == "private_higher_ed":
        if {"rule_profile", "pinned_share"} & spec.keys():
            raise GenerationError("rule_profile et pinned_share sont réservés aux scénarios synthétiques génériques.")
        return generer_prive(spec, seed)
    config = normalize(spec)
    if seed is not None:
        config = normalize(dict(config, seed=seed))
    if "rule_profile" in config:
        poids = {nom: defaut for nom, defaut in WEIGHTS.values()}
        poids.update(config["weights"])
        if config["rule_profile"] == "core":
            poids[WEIGHTS["s09_room_change"][0]] = 0
        config["weights"] = poids
    rng = Random(config["seed"])
    problem = resources(config, rng)
    planting = Planting(config, problem, rng)
    try:
        assignments = planting.run()
    except GenerationError:
        if config["n_campus"] == 1:
            raise
        # Les CM occupent ensemble les feuilles d'une promotion et réduisent
        # la fragmentation des créneaux entre campus à forte tension.
        rng = Random(config["seed"])
        problem = resources(config, rng)
        planting = Planting(config, problem, rng)
        assignments = planting.run(prefer_cm=True)
    add_noise(problem, assignments, planting.teacher_uses, config, rng)
    rng.shuffle(problem["lecons"])
    rng.shuffle(problem["voeux"])
    variant = config["variant"]
    apply_margin(problem, assignments, config.get("margin"), variant)
    if config.get("pinned_share") and assignments:
        epingler_temoins(problem, assignments, config["pinned_share"], config["seed"])
    if variant in PINNED_VARIANTS:
        fautes = greffer_epinglees(problem, assignments, variant)
        instance = assemble(problem, config, assignments, expected="feasible")
        instance["meta"]["planted_inherited_violations"] = fautes
        return instance
    if variant and variant != "margin_only":
        proof = make_infeasible(problem, variant)
        return assemble(problem, config, expected="infeasible", proof=proof)
    return assemble(problem, config, assignments, expected="feasible")


__all__ = ["GenerationError", "generate", "latin_hypercube", "permute", "perturb",
           "relabel", "restore_solution"]
