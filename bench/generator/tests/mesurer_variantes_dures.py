"""Rejoue séquentiellement la recette CP-SAT et noyau des 60 instances CX-11."""

import argparse
from itertools import product
import json
from pathlib import Path

from bench.adapters.cpsat import solve as cpsat
from bench.generator import generate
from bench.generator.specs import HARD_VARIANTS, normalize
from bench.kernel import solve as noyau


def main():
    """Conserve tous les statuts initiaux et les temps de preuve natifs."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    ecarts = 0
    with args.out.open("x", encoding="utf-8") as fichier:
        for variante, taille, graine in product(HARD_VARIANTS, range(1, 5), range(401, 404)):
            spec = dict(normalize(f"S{taille}-medium"), variant=variante)
            instance = generate(spec, seed=graine)
            for nom, solveur, limite, attendu in (
                ("cpsat", cpsat, 120, "infeasible"), ("kernel", noyau, 10, "unknown"),
            ):
                rapport, solution = solveur(instance, limite, 1, graine, profile="core")
                ok = (rapport["status"] == rapport["status_claimed"] == attendu and solution is None
                      and rapport["t_search"] is not None and rapport["t_search"] > 0)
                ecarts += int(not ok)
                ligne = dict(variante=variante, taille=taille, graine=graine,
                             empreinte=instance["instance_hash"], moteur=nom, conforme=ok)
                ligne.update({cle: rapport[cle] for cle in (
                    "status", "status_claimed", "t_search", "t_total", "error", "solver_version"
                )})
                sortie = json.dumps(ligne, ensure_ascii=False)
                print(sortie, flush=True)
                fichier.write(sortie + "\n")
                fichier.flush()
    return int(bool(ecarts))


if __name__ == "__main__":
    raise SystemExit(main())
