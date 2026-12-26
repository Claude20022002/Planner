"""Oracle du prototype MiniZinc (proto/), à l'interface des autres adaptateurs. Solveur choisi par PROTO_SOLVEUR (cp-sat par défaut).

Statut et coût viennent du vérificateur. Une optimalité n'est dite que si le solveur l'a prouvée **et** que son coût égale le coût vérifié. `warm_start` est refusé.
"""
from __future__ import annotations

import math
import os
from time import monotonic

from bench.adapters.common import reconcile, validate_options
from bench.adapters.pinned import refus_epinglees
from bench.adapters.records import gap, initial, validate_record
from proto.donnees import Refus, SansValeur, preparer, relire
from proto.resoudre import lancer

VERSION = "minizinc-2.10.0"


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None):
    """Rend (run_record, solution ou None)."""
    validate_options(profile, time_limit, threads, seed)
    engine = os.environ.get("PROTO_SOLVEUR", "cp-sat")
    record, solution, began = initial(instance, "proto", profile, seed, threads, time_limit, warm_start), None, monotonic()
    result = {"solver_version": f"{VERSION}/{engine}", "status_claimed": "unknown"}
    try:
        if "calendrier" in instance["problem"]:
            raise Refus("Le prototype ne prend pas en charge le calendrier v1.3.")
        if erreur := refus_epinglees(instance):
            raise Refus(erreur)
        if warm_start is not None:
            raise Refus("le prototype n'accepte pas de départ")
        data, index = preparer(instance, profile)
        record["t_build"] = monotonic() - began
        remaining = time_limit - record["t_build"]
        out = lancer(data, engine, max(1, remaining), threads, seed)
        result.update(status_claimed=out["statut"], t_search=out["secondes"], error=out["erreur"])
        if out["borne"] is not None and out["statut"] != "infeasible":
            result["bound"] = math.ceil(out["borne"] - 1e-6)
        if out["objectif"] is not None:
            result.update(assignments=relire(index, out["c"], out["r"]), native_objective=out["objectif"], gap_native=gap(out["objectif"], result.get("bound")),
                          trajectory=[[record["t_build"] + t, c, None] for t, c in out["trajectoire"]],
                          t_first=record["t_build"] + out["trajectoire"][0][0], t_best=record["t_build"] + out["trajectoire"][-1][0])
        solution = reconcile(record, result, instance, warm_start, out["statut"] == "timeout")
        # Sans preuve, les variables auxiliaires peuvent être lâches : le coût vérifié peut être plus bas que l'annoncé, jamais plus haut
        if solution is not None and (record["objective"] > out["objectif"] or out["statut"] == "optimal" and record["objective"] != out["objectif"]):
            record.update(status="error", invalid=True, error=f"Coût annoncé {out['objectif']}, vérifié {record['objective']}.", bound=None, gap_unified=None)
            solution = None
    except SansValeur:
        record.update(status="infeasible", status_claimed="infeasible", solver_version=result["solver_version"])
    except Refus as refusal:
        record.update(status="error", solver_version=result["solver_version"], error=str(refusal))
    except OSError as failure:
        record.update(status="error", error=f"MiniZinc introuvable : {failure}")
    record["t_total"] = monotonic() - began
    record["gap_unified"] = gap(record["objective"], record["best_known_bound"])
    validate_record(record)
    return record, solution


__all__ = ["solve"]
