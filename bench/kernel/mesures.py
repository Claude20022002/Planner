"""Joue les cellules de développement du noyau, une à la fois."""

from argparse import ArgumentParser
import json
from pathlib import Path

from psutil import cpu_count, cpu_percent

from bench.generator import generate
from bench.public.cbctt import DEVELOPMENT, convert
from . import solve


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("cellules", nargs="+")
    parser.add_argument("--cbctt", type=Path)
    parser.add_argument("--seconds", type=float, default=60)
    parser.add_argument("--seeds", type=int, nargs="+", default=[101, 102])
    parser.add_argument("--sortie", type=Path, required=True)
    args = parser.parse_args()
    print(f"CPU : {cpu_count(logical=False)} cœurs, {cpu_count()} processeurs logiques.", flush=True)
    with args.sortie.open("x", encoding="utf-8") as sortie:
        for cellule in args.cellules:
            for graine in args.seeds:
                if cellule.startswith("comp"):
                    if cellule not in DEVELOPMENT or args.cbctt is None:
                        parser.error("Indiquer un dossier CB-CTT et une instance impaire de développement.")
                    instance = convert(args.cbctt / f"{cellule}.ctt")
                else:
                    instance = generate(cellule, seed=graine)
                cpu_percent()
                record, _ = solve(instance, args.seconds, 1, graine)
                charge = cpu_percent()
                record["campaign"] = "kernel-dev"
                sortie.write(json.dumps(record, ensure_ascii=False) + "\n")
                sortie.flush()
                print(cellule, graine, record["status"], record["objective"], record["t_search"],
                      record["nodes_or_iterations"], f"{charge:.1f} % CPU", record["error"] or "", flush=True)


if __name__ == "__main__":
    main()
