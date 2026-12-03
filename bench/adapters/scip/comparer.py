"""Mesure quatre oracles sur les cellules de développement, en série."""

from argparse import ArgumentParser
import json
from pathlib import Path

from bench.generator import generate
from bench.public.cbctt import convert

from .. import cbc, cpsat, highs, scip

ORACLES = (highs, cbc, scip, cpsat)
CELLULES = ("S1-easy", "S2-easy", "comp05", "comp11")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--cbctt", required=True, type=Path)
    parser.add_argument("--sortie", required=True, type=Path)
    args = parser.parse_args()
    with args.sortie.open("x", encoding="utf-8") as sortie:
        for cellule in CELLULES:
            instance = convert(args.cbctt / f"{cellule}.ctt") if cellule.startswith("comp") else generate(cellule, seed=1)
            for oracle in ORACLES:
                record, _ = oracle.solve(instance, 60, 1, 1)
                record["campaign"] = "cx08-scip"
                sortie.write(json.dumps(record, ensure_ascii=False) + "\n")
                sortie.flush()
                print(cellule, record["solver"], record["status"], record["objective"], record["bound"],
                      f"{record['t_total']:.2f} s", record["error"] or "", flush=True)


if __name__ == "__main__":
    main()
