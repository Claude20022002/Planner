"""Ligne de commande du générateur MOT-14."""

import argparse
import json
from pathlib import Path
import sys

from . import GenerationError, generate
from .instance import canonical
from .specs import VARIANTS, normalize


def main(argv=None):
    parser = argparse.ArgumentParser(description="Génère une instance synthétique MOT-14.")
    parser.add_argument("--spec", required=True, help="Scénario nommé ou fichier JSON contenant la spécification.")
    parser.add_argument("--seed", type=int)
    parser.add_argument("--variant", choices=VARIANTS)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        raw = json.loads(Path(args.spec).read_text(encoding="utf-8")) if args.spec.endswith(".json") else args.spec
        spec = normalize(raw)
        if args.variant:
            spec["variant"] = args.variant
        result = generate(spec, seed=args.seed)
        args.out.write_bytes((canonical(result) + "\n").encode("utf-8"))
    except (OSError, ValueError) as error:
        print(str(error), file=sys.stderr)
        return 1 if isinstance(error, GenerationError) and str(error).startswith("Tension non atteinte") else 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
