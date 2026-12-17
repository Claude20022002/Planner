"""Ligne de commande du vérificateur MOT-14."""

import argparse
import json
from pathlib import Path
import sys

from . import InputError, verify


def main(argv=None):
    parser = argparse.ArgumentParser(description="Vérifie une solution du banc MOT-14.")
    parser.add_argument("instance", type=Path)
    parser.add_argument("solution", type=Path)
    args = parser.parse_args(argv)
    try:
        report = verify(json.loads(args.instance.read_text(encoding="utf-8")),
                        json.loads(args.solution.read_text(encoding="utf-8")))
    except (OSError, ValueError, InputError) as error:
        print(str(error), file=sys.stderr)
        return 2
    print(json.dumps(report, ensure_ascii=False, sort_keys=True))
    return 0 if report["feasible"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
