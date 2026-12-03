"""Lance le prototype avec un solveur de MiniZinc et relit sa solution, sa borne et son statut.

Exécutable : variable PROTO_MINIZINC (« minizinc » sur le serveur) ; à défaut, l'image Docker officielle. Temps imposé de l'extérieur.
"""
from __future__ import annotations

import json
import os
import pathlib
import subprocess
import tempfile
from time import monotonic
from uuid import uuid4

MODELE = pathlib.Path(__file__).with_name("modele")
IMAGE = os.environ.get("PROTO_IMAGE", "minizinc/minizinc@sha256:2f91e7f5244997ca887c4886d5fc5b7888fda1ac6a31308c28d868d1a1c10af8")
SOLVEURS = {"cp-sat": "cp-sat", "chuffed": "org.chuffed.chuffed", "gecode": "org.gecode.gecode", "highs": "org.minizinc.mip.highs"}


def lancer(donnees: dict, solveur: str, secondes: float, fils: int = 1, graine: int = 1) -> dict:
    """{statut, c, r, objectif, borne, secondes, erreur, trajectoire}. statut : optimal, feasible, infeasible, unknown, error, timeout."""
    with tempfile.TemporaryDirectory(prefix="proto-") as dossier:
        pathlib.Path(dossier, "d.json").write_text(json.dumps(donnees), encoding="utf8")
        for f in MODELE.glob("*.mzn"):
            pathlib.Path(dossier, f.name).write_text(f.read_text(encoding="utf8"), encoding="utf8")
        options = ["--solver", SOLVEURS[solveur], "--time-limit", str(int(secondes * 1000)), "-s", "-a" if solveur in ("cp-sat", "chuffed", "gecode") else "-i", "--json-stream", "--output-mode", "json",
                   *(["-r", str(graine)] if solveur != "highs" else []), *(["-p", str(fils)] if solveur in ("cp-sat", "highs", "gecode") and fils > 1 else [])]
        natif = os.environ.get("PROTO_MINIZINC")
        nom = f"proto-{uuid4().hex[:8]}"
        commande = [natif, *options, "planner.mzn", "d.json"] if natif else ["docker", "run", "--rm", "--name", nom, "-v", f"{dossier}:/w", "-w", "/w", IMAGE, "minizinc", *options, "planner.mzn", "d.json"]
        debut = monotonic()
        try:
            sortie = subprocess.run(commande, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=secondes + 30, cwd=dossier)
        except subprocess.TimeoutExpired:
            if not natif:
                subprocess.run(["docker", "kill", nom], capture_output=True)
            return {"statut": "timeout", "secondes": monotonic() - debut, "erreur": None, "objectif": None, "borne": None, "trajectoire": []}
        return lire(sortie.stdout, sortie.stderr, monotonic() - debut)


def lire(texte: str, erreurs: str, secondes: float) -> dict:
    """Le flux JSON de MiniZinc : solutions, statut final, statistiques (borne) et erreurs."""
    r = {"statut": "unknown", "secondes": secondes, "erreur": None, "objectif": None, "borne": None, "trajectoire": []}
    final = None
    for ligne in texte.splitlines():
        try:
            m = json.loads(ligne)
        except json.JSONDecodeError:
            continue
        if m["type"] == "solution":
            s = m["output"]["json"]
            r.update(c=s["c"], r=s["r"], objectif=s.get("C", s.get("_objective")))
            r["trajectoire"].append([m.get("time", 0) / 1000, r["objectif"]])
        elif m["type"] == "status":
            final = m["status"]
        elif m["type"] == "statistics":
            borne = m["statistics"].get("objectiveBound")
            if isinstance(borne, (int, float)) and abs(borne) < 1e15:
                r["borne"] = borne
        elif m["type"] == "error":
            r["erreur"] = m.get("message") or m.get("what")
    trouve = r["objectif"] is not None
    if final == "OPTIMAL_SOLUTION":
        r.update(statut="optimal", borne=r["objectif"])
    elif final == "UNSATISFIABLE":
        r["statut"] = "infeasible"
    elif r["erreur"] and not trouve:
        r["statut"] = "error"
    else:
        r["statut"] = "feasible" if trouve else "unknown"
    if r["statut"] in ("unknown", "error") and not r["erreur"] and erreurs.strip():
        r["erreur"] = erreurs.strip()[-300:]
    return r
