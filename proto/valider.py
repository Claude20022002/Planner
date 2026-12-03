"""Validation croisée du prototype : plusieurs solveurs, micro-instances à optimum énuméré, S1 et S2, vérificateur indépendant. Écrit proto/ECARTS.json.

    python -m proto.valider micro            (optimum énuméré par bench/adapters/tests/fixtures.py, deux profils)
    python -m proto.valider petites          (S1 et S2 : mêmes optimums prouvés par deux solveurs, borne et coût du vérificateur)
"""
from __future__ import annotations

import json
import pathlib
import sys
from itertools import product

from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.verifier import verify
from proto.donnees import SansValeur, preparer, relire
from proto.resoudre import SOLVEURS, lancer

SORTIE = pathlib.Path(__file__).with_name("resultats.jsonl")


def jouer(nom: str, instance: dict, profil: str, solveur: str, secondes: float, drapeaux: dict | None = None, fils: int = 1) -> dict:
    """Une exécution, jugée par le vérificateur : statut, objectif annoncé, coût vérifié, écart."""
    ligne = {"instance": nom, "profil": profil, "solveur": solveur, "secondes": secondes, "fils": fils}
    try:
        donnees, index = preparer(instance, profil, drapeaux)
    except SansValeur:
        return {**ligne, "statut": "infeasible", "objectif": None, "borne": None, "verifie": None, "duree": 0.0, "erreur": None, "ecart": None}
    out = lancer(donnees, solveur, secondes, fils)
    ligne.update(statut=out["statut"], objectif=out["objectif"], borne=out["borne"], duree=round(out["secondes"], 1), erreur=out["erreur"], verifie=None, ecart=None)
    if out["objectif"] is not None:
        solution = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": "proto", "assignments": relire(index, out["c"], out["r"])}
        rapport = verify(profile_instance(instance, profil), solution)
        ligne["verifie"] = rapport["objective"]
        if not rapport["feasible"]:
            ligne["ecart"] = {k: v for k, v in rapport["hard"].items() if v} or "incomplet"
        elif rapport["objective"] > out["objectif"] or out["statut"] == "optimal" and rapport["objective"] != out["objectif"]:
            # Sans preuve d'optimum, les variables auxiliaires (≥) peuvent être lâches : un coût vérifié plus bas est normal, plus haut est un écart
            ligne["ecart"] = f"coût {out['objectif']} annoncé, {rapport['objective']} vérifié"
    return ligne


def micro() -> list[dict]:
    from bench.adapters.tests.fixtures import cases, costs
    from bench.adapters.tests.test_adapters import bench_instance
    lignes = []
    for profil, (numero, probleme) in product(("core", "full"), enumerate(cases())):
        attendus = costs(probleme, profil)
        optimum = min(attendus.values()) if attendus else None
        for solveur in SOLVEURS:
            ligne = jouer(f"micro-{numero}", bench_instance(probleme), profil, solveur, 30)
            lignes.append({**ligne, "optimum_enumere": optimum, "accord": ligne["ecart"] is None and (ligne["statut"] == ("optimal" if attendus else "infeasible")) and ligne["objectif"] == optimum})
    return lignes


def petites(secondes: float = 300) -> list[dict]:
    lignes = []
    for spec, graine in product(("S1-easy", "S1-medium", "S1-tight", "S2-easy"), (1, 2)):
        instance = generate(spec, seed=graine)
        for solveur in ("cp-sat", "highs"):
            lignes.append(jouer(f"{spec}-{graine}", instance, "core", solveur, secondes, fils=4))
            print(json.dumps(lignes[-1], ensure_ascii=False), flush=True)
    return lignes


def main() -> int:
    lignes = micro() if sys.argv[1] == "micro" else petites(float(sys.argv[2]) if len(sys.argv) > 2 else 300)
    with SORTIE.open("a", encoding="utf8", newline="\n") as sortie:
        for ligne in lignes:
            sortie.write(json.dumps({**ligne, "campagne": sys.argv[1]}, ensure_ascii=False) + "\n")
    print(len(lignes), "exécutions ;", sum(x.get("ecart") is not None for x in lignes), "écart(s) au vérificateur ;",
          sum(x.get("accord") is False for x in lignes), "désaccord(s) avec l'optimum énuméré")
    return 0


if __name__ == "__main__":
    sys.exit(main())
