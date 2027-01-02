"""Création et validation du compte rendu commun des adaptateurs."""

from datetime import datetime, timezone
from hashlib import sha256
import json
import math
from pathlib import Path
from socket import gethostname
from uuid import uuid4

SCHEMA = Path(__file__).resolve().parents[1] / "schemas" / "run_record.v1.json"


def canonical(value):
    """Encode les échanges indépendamment de la machine."""
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)


def read_json(path):
    """Lit un document de travail ou un résultat."""
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    """Publie un résultat complet en une opération de renommage."""
    pending = path.with_suffix(".tmp")
    pending.write_text(canonical(data), encoding="utf-8")
    pending.replace(path)


def initial(instance, solver, profile, seed, threads, time_limit, warm_start):
    """Renseigne les champs communs du schéma avant le calcul."""
    record = dict.fromkeys(read_json(SCHEMA)["required"])
    record.update(
        schema_version="run_record.v1", run_id=str(uuid4()), campaign="standalone",
        scenario=instance["meta"]["scenario"], tension=instance["meta"].get("tension"),
        instance_id=instance["instance_id"], instance_hash=instance["instance_hash"],
        seed=seed, profile=profile, solver=solver, solver_version="inconnue",
        started_at=datetime.now(timezone.utc).isoformat(), host_id=gethostname(), threads=threads,
        time_limit=time_limit, status="unknown", invalid=False, hard_violations={},
        medium_penalties={}, soft_penalties={}, oom=False, horizon=len(instance["problem"]["creneaux"]),
        n_objectives=1, tightness=instance["meta"].get("rho", 0), warm_start=warm_start is not None,
        trajectory=[], expected_feasibility=instance["expected_feasibility"],
    )
    return record


def gap(objective, bound):
    """Calcule le gap unifié en pourcentage."""
    if objective == 0:
        return 0
    if objective is None or bound is None:
        return None
    return 100 * abs(objective - bound) / max(abs(objective), 1e-9)


def solution_digest(solution):
    """Calcule le SHA-256 de la solution JSON canonique."""
    return sha256(canonical(solution).encode("utf-8")).hexdigest()


def changed_assignments(solution, previous):
    """Compte les anciennes leçons dont le créneau ou la salle change."""
    old = {a["lesson_id"]: (a["slot_id"], a["room_id"]) for a in previous["assignments"]}
    new = {a["lesson_id"]: (a["slot_id"], a["room_id"]) for a in solution["assignments"]}
    return sum(placement != new.get(lesson) for lesson, placement in old.items())


def validate_record(record):
    """Valide le schéma livré, y compris si le moteur JSON Schema est inaccessible."""
    schema = read_json(SCHEMA)
    try:
        from jsonschema import Draft202012Validator
    except (ImportError, OSError):
        validate_fields(record, schema)
    else:
        Draft202012Validator(schema).validate(record)


def reporter_part_placee(record, rapport):
    """Transmet la part placée si le vérificateur l’a fournie."""
    if "placed_share" in rapport:
        record["placed_share"] = rapport["placed_share"]


def validate_fields(value, schema):
    """Contrôle les mots-clés utilisés par run_record.v1."""
    checks = {
        "null": lambda x: x is None, "object": lambda x: isinstance(x, dict),
        "array": lambda x: isinstance(x, list), "boolean": lambda x: type(x) is bool,
        "string": lambda x: isinstance(x, str), "integer": lambda x: type(x) is int,
        "number": lambda x: type(x) in (int, float) and math.isfinite(x),
    }
    types = schema.get("type", list(checks))
    if isinstance(types, str):
        types = [types]
    if not any(checks[t](value) for t in types):
        raise ValueError(f"Type incompatible avec run_record.v1 : {value!r}.")
    if "const" in schema and value != schema["const"] or "enum" in schema and value not in schema["enum"]:
        raise ValueError(f"Valeur absente de run_record.v1 : {value!r}.")
    if isinstance(value, dict):
        fields = schema.get("properties", {})
        if set(schema.get("required", ())) - value.keys():
            raise ValueError("Champ obligatoire absent de run_record.v1.")
        for name, item in value.items():
            constraints = fields.get(name, schema.get("additionalProperties", {}))
            if constraints is False:
                raise ValueError(f"Champ inconnu de run_record.v1 : {name}.")
            validate_fields(item, constraints)
    if isinstance(value, list) and "items" in schema:
        for item in value:
            validate_fields(item, schema["items"])
