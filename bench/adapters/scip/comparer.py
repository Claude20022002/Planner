"""Mesure quatre oracles sur les cellules de développement, en série."""

from argparse import ArgumentParser
import json
from pathlib import Path

from bench.generator import generate
from bench.public.cbctt import convert

from .. import cbc, cpsat, highs, scip
from ..milp_model import build_model
from ..records import gap

ORACLES = (highs, cbc, scip, cpsat)
CELLULES = ("S1-easy", "S2-easy", "comp05", "comp11")


def borne_par_choix(instance):
    """Relaxe les contraintes qui couplent les choix de leçons."""
    matrice = build_model(instance)
    minimums = {}
    for colonne, choix in matrice.choices.items():
        cout = matrice.cost.get(colonne, 0)
        minimums[choix.lesson] = min(minimums.get(choix.lesson, cout), cout)
    auxiliaires = sum(min(0, coeff * matrice.variables[i])
                      for i, coeff in matrice.cost.items() if i not in matrice.choices)
    return max(0, matrice.offset + sum(minimums.values()) + auxiliaires)


def retenir_borne(record, borne):
    """Garde séparées la borne native et celle calculée par relaxation."""
    if record["status"] not in ("unknown", "timeout", "optimal", "feasible"):
        return
    cout = record["objective"]
    native = record["bound"]
    meilleure = max(borne, native) if native is not None else borne
    if cout is not None and meilleure > cout:
        raise ValueError("Une borne dépasse le coût du témoin vérifié.")
    if native is None or borne > native:
        record.update(best_known_bound=borne, bound_source="choix_independants", gap_unified=gap(cout, borne))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--cbctt", required=True, type=Path)
    parser.add_argument("--sortie", required=True, type=Path)
    args = parser.parse_args()
    with args.sortie.open("x", encoding="utf-8") as sortie:
        for cellule in CELLULES:
            instance = convert(args.cbctt / f"{cellule}.ctt") if cellule.startswith("comp") else generate(cellule, seed=1)
            borne = borne_par_choix(instance)
            for oracle in ORACLES:
                record, _ = oracle.solve(instance, 60, 1, 1)
                record["campaign"] = "cx08-scip"
                retenir_borne(record, borne)
                sortie.write(json.dumps(record, ensure_ascii=False) + "\n")
                sortie.flush()
                print(cellule, record["solver"], record["status"], record["objective"],
                      record["bound"], record["best_known_bound"], record["bound_source"],
                      f"{record['t_total']:.2f} s", record["error"] or "", flush=True)


if __name__ == "__main__":
    main()
