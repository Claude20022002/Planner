"""Paramètres des scénarios et échantillonnage latin hypercube."""

from math import ceil, isfinite
from re import fullmatch

SCALES = ((5, 5), (15, 10), (30, 20), (50, 30), (100, 60), (200, 120))
TENSIONS = {"easy": 0.45, "medium": 0.65, "tight": 0.85}
TOLERANCE = 0.03
WEIGHTS = (
    "Un seul campus par jour pour un groupe",
    "Séances d'un enseignement sur des jours différents",
    "CM avant TD et TP du même module",
    "Journées sans trous",
    "Vœu : créneau à éviter",
    "Vœu : créneau préféré",
    "Pas de salle en distanciel",
    "Salle à la taille du groupe",
    "Même salle pour deux cours qui se suivent",
)
PROFILS_REGLES = ("core", "full")
HARD_VARIANTS = ("clique", "half_day", "travel", "daily_cap", "windows")
PINNED_VARIANTS = (
    "pinned_healthy", "pinned_room_clash", "pinned_alternating", "pinned_unavailable",
    "pinned_missing_room", "pinned_daily", "pinned_travel",
)
VARIANTS = ("pigeonhole", "teacher_blocked", "room_capacity", "no_room") + HARD_VARIANTS + ("margin_only",) + PINNED_VARIANTS


class GenerationError(ValueError):
    """Signale une spécification invalide ou une tension non atteinte."""


def normalize_margin(margin):
    """Valide une option de génération qui reprend les champs de salle."""
    if margin is None:
        return None
    if not isinstance(margin, dict) or margin.keys() - {"tolerance", "hard_cap"}:
        raise GenerationError("margin doit contenir tolerance et/ou hard_cap.")
    tolerance = margin.get("tolerance", {})
    if not isinstance(tolerance, dict) or tolerance.keys() - {"relative_pct", "places"} or any(
        type(value) is not int or value < 0 for value in tolerance.values()
    ) or tolerance.get("relative_pct", 0) > 100:
        raise GenerationError("Tolérance de génération invalide.")
    ceiling = margin.get("hard_cap")
    if ceiling is not None and (type(ceiling) is not int or ceiling < 0):
        raise GenerationError("Plafond de capacité de génération invalide.")
    return {key: dict(value) if key == "tolerance" else value for key, value in margin.items()}


def normalize(spec):
    """Développe les scénarios nommés et valide les bornes communes."""
    if isinstance(spec, str):
        match = fullmatch(r"S([1-6])-(easy|medium|tight)", spec)
        if not match:
            raise GenerationError(f"Scénario inconnu : {spec}")
        scale, tension = match.groups()
        teachers, rooms = SCALES[int(scale) - 1]
        spec = dict(
            teachers=teachers, rooms=rooms, students=ceil(1000 * teachers / 50),
            subjects=ceil(20 * teachers / 50), rho=TENSIONS[tension],
            scenario=f"S{scale}", tension=tension,
        )
    if not isinstance(spec, dict):
        raise GenerationError("La spécification doit être un nom ou un dictionnaire.")
    config = dict(days=5, slots_per_day=8, unavailability=0.05, wish_density=0.10,
                  n_campus=1, n_declared=0, weights={}, seed=1,
                  variant=None, scenario="custom", tension="custom")
    config.update(spec)
    for field, bounds in {
        "teachers": (1, 200_000), "rooms": (3, 2000), "days": (1, 6),
        "slots_per_day": (2, 16), "students": (1, 200_000),
        "subjects": (1, 200_000), "n_campus": (1, config.get("rooms", 0)),
        "n_declared": (0, 2000), "seed": (0, 2**64 - 1),
    }.items():
        value = config.get(field)
        if type(value) is not int or type(bounds[1]) is not int or not bounds[0] <= value <= bounds[1]:
            raise GenerationError(f"Valeur hors limites : {field}.")
    for field in ("rho", "unavailability", "wish_density"):
        value = config.get(field)
        if type(value) not in (float, int) or not isfinite(value) or not 0 <= value <= 1:
            raise GenerationError(f"Valeur hors limites : {field}.")
    weights = config["weights"]
    if not isinstance(weights, dict) or any(
        key not in WEIGHTS or type(weight) is not int or not 0 <= weight <= 1000
        for key, weight in weights.items()
    ):
        raise GenerationError("Poids de règle inconnus ou hors limites.")
    if config["variant"] is not None and config["variant"] not in VARIANTS:
        raise GenerationError(f"Variante inconnue : {config['variant']}")
    if "rule_profile" in config and config["rule_profile"] not in PROFILS_REGLES:
        raise GenerationError("rule_profile doit valoir core ou full.")
    if "pinned_share" in config:
        part = config["pinned_share"]
        if type(part) is not int or not 0 <= part <= 100:
            raise GenerationError("pinned_share doit être un pourcentage entier entre 0 et 100.")
        if part and config["variant"] not in (None, "margin_only", *PINNED_VARIANTS):
            raise GenerationError("pinned_share exige une variante avec témoin planté.")
    if "margin" in config:
        config["margin"] = normalize_margin(config["margin"])
    return config


def latin_hypercube(n, seed):
    """Tire n configurations à partir de strates uniformes."""
    if type(n) is not int or n < 1:
        raise GenerationError("Il faut au moins une spécification.")
    from scipy.stats import qmc

    specs = []
    for row in qmc.LatinHypercube(d=8, rng=seed).random(n):
        t, r, d, s, rho, unavailable, wishes, campus = map(float, row)
        teachers = 5 + int(t * 196)
        rooms = 5 + int(r * 116)
        specs.append(dict(
            teachers=teachers, rooms=rooms, days=4 + int(d * 3),
            slots_per_day=6 + 2 * int(s * 3), students=20 * teachers,
            subjects=ceil(20 * teachers / 50), rho=0.45 + 0.40 * rho,
            unavailability=0.15 * unavailable, wish_density=0.30 * wishes,
            n_campus=min(rooms, 1 + int(campus * 3)), n_declared=0, weights={}, seed=seed,
        ))
    return specs
