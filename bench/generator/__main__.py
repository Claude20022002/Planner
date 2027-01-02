"""Ligne de commande du générateur MOT-14."""

import argparse
import json
from pathlib import Path
import sys
from re import fullmatch

from . import GenerationError, generate
from .calendar import FAMILIES
from .instance import canonical
from .specs import PROFILS_REGLES, VARIANTS, normalize


def main(argv=None):
    parser = argparse.ArgumentParser(description="Génère une instance synthétique MOT-14.")
    parser.add_argument("--spec", required=True, help="Scénario nommé ou fichier JSON contenant la spécification.")
    parser.add_argument("--seed", type=int)
    parser.add_argument("--profile", type=Path, help="Profil préparé du supérieur privé.")
    parser.add_argument("--rule-profile", choices=PROFILS_REGLES, help="Profil de règles des scénarios synthétiques S1 à S6.")
    parser.add_argument("--pinned-share", type=int, help="Pourcentage des séances plantées à épingler.")
    parser.add_argument("--variant", choices=VARIANTS)
    parser.add_argument("--margin", type=json.loads, help="Objet JSON : tolerance et/ou hard_cap, hors laboratoires.")
    parser.add_argument("--calendar", choices=FAMILIES, help="Famille de calendrier (options dans la spécification JSON).")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        raw = json.loads(Path(args.spec).read_text(encoding="utf-8")) if args.spec.endswith(".json") else args.spec
        prive = fullmatch(r"private_higher_ed-(\d+)-(easy|medium|tight)", raw) if isinstance(raw, str) else None
        if prive:
            raw = dict(scenario="private_higher_ed", students=int(prive[1]), tension=prive[2])
        if isinstance(raw, dict) and raw.get("scenario") == "private_higher_ed":
            spec = raw
            if args.profile:
                spec["profile"] = json.loads(args.profile.read_text(encoding="utf-8"))
        else:
            if args.profile:
                raise GenerationError("--profile est réservé au scénario private_higher_ed.")
            spec = normalize(raw)
        if args.variant:
            spec["variant"] = args.variant
        if args.rule_profile is not None:
            spec["rule_profile"] = args.rule_profile
        if args.pinned_share is not None:
            spec["pinned_share"] = args.pinned_share
        if args.margin is not None:
            spec["margin"] = args.margin
        if args.calendar is not None:
            spec["calendar"] = args.calendar
        result = generate(spec, seed=args.seed)
        args.out.write_bytes((canonical(result) + "\n").encode("utf-8"))
    except (OSError, ValueError) as error:
        print(str(error), file=sys.stderr)
        return 1 if isinstance(error, GenerationError) and str(error).startswith("Tension non atteinte") else 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
